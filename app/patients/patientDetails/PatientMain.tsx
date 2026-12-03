"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle, ArrowLeft, Download, FilePlus2, Printer, RefreshCw,
  Save, Search, ShieldCheck,
} from "lucide-react";

type Patient = {
  id: number;
  name: string;
  gender: string;
  age: number;
  phone: string;
  city: string;
  status: string;
};

type ClinicalRecord = {
  id: string;
  createdAt: string;
  createdBy: string;
  status: string;
  [key: string]: string;
};

type PatientRecord = {
  demographic: Record<string, string>;
  lists: Record<string, ClinicalRecord[]>;
  audit: { id: string; action: string; user: string; at: string }[];
};

const tabs = [
  "Demographic", "Encounter", "Vitals", "Allergies", "Medications",
  "Diagnosis", "Labs", "Imaging", "Notes", "Billing", "Summary",
] as const;
type Tab = (typeof tabs)[number];

const fields: Record<Exclude<Tab, "Demographic" | "Summary">, string[]> = {
  Encounter: ["Type", "Date", "Location", "Provider", "Chief complaint"],
  Vitals: ["Blood pressure", "Heart rate", "Respiratory rate", "Temperature", "SpO2", "Weight", "Height", "Pain score"],
  Allergies: ["Allergen", "Type", "Reaction", "Severity", "Onset"],
  Medications: ["Medication", "Dose", "Route", "Frequency", "Start date", "Prescriber"],
  Diagnosis: ["Diagnosis", "Code", "Onset date", "Provider"],
  Labs: ["Test", "Value", "Unit", "Reference range", "Flag", "Collected date"],
  Imaging: ["Modality", "Body part", "Date", "Ordering provider", "Impression"],
  Notes: ["Type", "Title", "Author", "Date", "Note"],
  Billing: ["Code", "Description", "Date", "Quantity", "Amount", "Diagnosis"],
};

const emptyRecord = (): PatientRecord => ({
  demographic: {},
  lists: {},
  audit: [],
});

const storeKey = (id: number) => `patient-record-${id}`;
const today = () => new Date().toISOString().slice(0, 10);

function ActionButton({
  children, onClick, disabled = false, secondary = false,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  secondary?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center gap-1 rounded px-3 py-1.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${
        secondary ? "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50" : "bg-primary text-white hover:opacity-90"
      }`}
    >
      {children}
    </button>
  );
}

export default function PatientDetail({ patient }: { patient?: Patient }) {
  const [activeTab, setActiveTab] = useState<Tab>("Summary");
  const [record, setRecord] = useState<PatientRecord>(emptyRecord);
  const [loaded, setLoaded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({});
  const [recordEditingId, setRecordEditingId] = useState("");
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("admin");
  const [trendMetric, setTrendMetric] = useState("Heart rate");
  const [page, setPage] = useState(0);
  const [message, setMessage] = useState("");
  const canEdit = role !== "viewer";
  const patientId = patient?.id ?? 0;
  const patientName = record.demographic["First name"]
    ? `${record.demographic["First name"]} ${record.demographic["Last name"] || ""}`.trim()
    : patient?.name || "Ahmed Khan";
  const patientAge = record.demographic["Date of birth"]
    ? Math.max(0, Math.floor((Date.now() - new Date(record.demographic["Date of birth"]).getTime()) / 31557600000))
    : patient?.age;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storeKey(patientId));
      setRecord(saved ? JSON.parse(saved) as PatientRecord : emptyRecord());
      const tab = new URLSearchParams(window.location.search).get("tab");
      const requestedTab = tabs.find((item) => item.toLowerCase() === tab?.toLowerCase());
      if (requestedTab) setActiveTab(requestedTab);
    } catch (error) {
      console.error("Unable to load patient record", error);
      setRecord(emptyRecord());
      setMessage("Saved record could not be loaded.");
    }
    setLoaded(true);
  }, [patientId]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(storeKey(patientId), JSON.stringify(record));
    } catch (error) {
      console.error("Unable to save patient record", error);
      setMessage("Changes could not be saved in this browser.");
    }
  }, [record, patientId, loaded]);

  const updateTab = (tab: Tab) => {
    if (editing && !window.confirm("Discard unsaved demographic changes?")) return;
    setEditing(false);
    setShowForm(false);
    setActiveTab(tab);
    setQuery("");
    setPage(0);
    const url = new URL(window.location.href);
    url.searchParams.set("patientId", String(patientId));
    url.searchParams.set("tab", tab.toLowerCase());
    window.history.replaceState({}, "", url.toString());
  };

  const addAudit = (action: string) => ({
    id: crypto.randomUUID(),
    action,
    user: role === "admin" ? "Clinic admin" : role === "physician" ? "Physician" : "Nurse",
    at: new Date().toISOString(),
  });

  const records = record.lists[activeTab] || [];
  const filteredRecords = useMemo(() => records.filter((item) =>
    Object.values(item).join(" ").toLowerCase().includes(query.toLowerCase()),
  ), [records, query]);
  const pageSize = 5;
  const pageCount = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const visibleRecords = filteredRecords.slice(page * pageSize, (page + 1) * pageSize);
  const trendValues = (record.lists.Vitals || []).slice(0, 8).reverse()
    .map((item) => Number.parseFloat(item[trendMetric] || ""))
    .filter((value) => Number.isFinite(value));
  const trendMin = Math.min(...trendValues);
  const trendMax = Math.max(...trendValues);
  const trendPoints = trendValues.map((value, index) => {
    const x = trendValues.length <= 1 ? 300 : 24 + index * (552 / (trendValues.length - 1));
    const y = trendMax === trendMin ? 90 : 160 - ((value - trendMin) / (trendMax - trendMin)) * 130;
    return `${x},${y}`;
  }).join(" ");
  const allergyCount = (record.lists.Allergies || []).filter((item) => item.status !== "Inactive").length;
  const currentEncounter = (record.lists.Encounter || []).find((item) => item.status === "Active");
  const allergyStatus = allergyCount
    ? `${allergyCount} allergy alert${allergyCount > 1 ? "s" : ""}`
    : record.demographic.noKnownAllergies === "true"
      ? "No known allergies"
      : "Allergies not recorded";

  const saveDemographic = () => {
    if (!draft["First name"]?.trim() || !draft["Last name"]?.trim()) {
      setMessage("First and last name are required.");
      return;
    }
    if (draft.Email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.Email)) {
      setMessage("Enter a valid email address.");
      return;
    }
    try {
      const savedPatients = JSON.parse(localStorage.getItem("patients") || "[]") as Patient[];
      const updatedPatient = {
        ...(savedPatients.find((item) => item.id === patientId) || patient || {
          id: patientId,
          name: patientName,
          gender: "",
          age: 0,
          phone: "",
          city: "",
          status: "Active",
        }),
        id: patientId,
        name: `${draft["First name"].trim()} ${draft["Last name"].trim()}`,
        gender: draft.Sex || patient?.gender || "",
        phone: draft.Phone || patient?.phone || "",
        city: draft.Address || patient?.city || "",
        age: draft["Date of birth"]
          ? Math.max(0, Math.floor((Date.now() - new Date(draft["Date of birth"]).getTime()) / 31557600000))
          : patient?.age || 0,
      };
      const updatedPatients = savedPatients.some((item) => item.id === patientId)
        ? savedPatients.map((item) => item.id === patientId ? updatedPatient : item)
        : [...savedPatients, updatedPatient];
      localStorage.setItem("patients", JSON.stringify(updatedPatients));
    } catch (error) {
      console.error("Unable to update patient directory", error);
      setMessage("Demographic changes could not be saved to the patient directory.");
      return;
    }
    setRecord((current) => ({
      ...current,
      demographic: { ...current.demographic, ...draft },
      audit: [addAudit("Updated demographic information"), ...current.audit],
    }));
    setEditing(false);
    setMessage("Demographic information saved.");
  };

  const updateForm = (field: string, value: string) => {
    const next = { ...form, [field]: value };
    setForm(next);
    if (activeTab === "Notes") {
      try {
        localStorage.setItem(`${storeKey(patientId)}-notes-draft`, JSON.stringify(next));
      } catch (error) {
        console.error("Unable to autosave note draft", error);
        setMessage("The note draft could not be autosaved.");
      }
    }
  };

  const saveRecord = () => {
    const fieldsForTab = fields[activeTab as keyof typeof fields];
    if (!fieldsForTab) return;
    const required = fieldsForTab[0];
    if (!form[required]?.trim()) {
      setMessage(`${required} is required.`);
      return;
    }
    if (activeTab === "Vitals") {
      const ranges: Record<string, [number, number]> = {
        "Heart rate": [20, 250],
        "Respiratory rate": [5, 60],
        Temperature: [30, 45],
        SpO2: [50, 100],
        Weight: [0.2, 500],
        Height: [30, 250],
        "Pain score": [0, 10],
      };
      for (const [field, [min, max]] of Object.entries(ranges)) {
        if (!form[field]) continue;
        const value = Number(form[field]);
        if (!Number.isFinite(value) || value < min || value > max) {
          setMessage(`${field} must be a number between ${min} and ${max}.`);
          return;
        }
      }
      if (form["Blood pressure"] && !/^\d{2,3}\/\d{2,3}$/.test(form["Blood pressure"])) {
        setMessage("Blood pressure must use systolic/diastolic format, for example 120/80.");
        return;
      }
    }
    const previous = records.find((item) => item.id === recordEditingId);
    const next: ClinicalRecord = {
      ...form,
      ...(activeTab === "Vitals" && form.Weight && form.Height
        ? { BMI: (Number(form.Weight) / (Number(form.Height) / 100) ** 2).toFixed(1) }
        : {}),
      id: previous?.id || crypto.randomUUID(),
      createdAt: previous?.createdAt || new Date().toISOString(),
      createdBy: previous?.createdBy || (role === "admin" ? "Clinic admin" : role === "physician" ? "Physician" : "Nurse"),
      updatedAt: new Date().toISOString(),
      status: previous?.status || form.Status || (activeTab === "Notes" ? "Draft" : activeTab === "Billing" ? "Draft" : "Active"),
    };
    const action = `${previous ? "Updated" : "Added"} ${activeTab.toLowerCase()} record`;
    setRecord((current) => ({
      ...current,
      lists: {
        ...current.lists,
        [activeTab]: previous
          ? (current.lists[activeTab] || []).map((item) => item.id === previous.id ? next : item)
          : [next, ...(current.lists[activeTab] || [])],
      },
      audit: [addAudit(action), ...current.audit],
    }));
    setForm({});
    setShowForm(false);
    setRecordEditingId("");
    if (activeTab === "Notes") localStorage.removeItem(`${storeKey(patientId)}-notes-draft`);
    setPage(0);
    setMessage(`${activeTab} record saved.`);
  };

  const updateRecordStatus = (item: ClinicalRecord, status: string) => {
    setRecord((current) => ({
      ...current,
      lists: {
        ...current.lists,
        [activeTab]: (current.lists[activeTab] || []).map((entry) =>
          entry.id === item.id ? { ...entry, status } : entry,
        ),
      },
      audit: [addAudit(`${status} ${activeTab.toLowerCase()} record`), ...current.audit],
    }));
    setMessage(`Record marked ${status.toLowerCase()}.`);
  };

  const exportCsv = () => {
    const headers = fields[activeTab as keyof typeof fields] || [];
    const rows = filteredRecords;
    const csv = [headers.join(","), ...rows.map((item) =>
      headers.map((header) => `"${String((item as Record<string, string>)[header] || "").replace(/"/g, '""')}"`).join(","),
    )].join("\r\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    link.download = `${patientName.replace(/\s+/g, "-").toLowerCase()}-${activeTab.toLowerCase()}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const renderDemographic = () => {
    const data = {
      "First name": patientName.split(" ")[0] || "",
      "Last name": patientName.split(" ").slice(1).join(" "),
      "Preferred name": "",
      "MRN": `MRN-${String(patientId).padStart(6, "0")}`,
      "Date of birth": "",
      "Age": String(patientAge ?? ""),
      "Sex": patient?.gender || "",
      "Gender identity": "",
      "Phone": patient?.phone || "",
      "Email": "",
      "Address": patient?.city || "",
      "Emergency contact": "",
      "Insurance / payer": "",
      "Primary care provider": "",
      "Preferred language": "",
      "Religion (optional)": "",
      ...record.demographic,
    };
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-800">Patient identity & contact</h2>
            <p className="text-xs text-slate-500">Review and update the patient's demographic profile.</p>
          </div>
          {canEdit && (editing ? (
            <div className="flex gap-2">
              <ActionButton onClick={saveDemographic}><Save size={14} /> Save changes</ActionButton>
              <ActionButton secondary onClick={() => { setEditing(false); setMessage(""); }}>Cancel</ActionButton>
            </div>
          ) : <ActionButton secondary onClick={() => { setDraft(data); setEditing(true); }}>Edit profile</ActionButton>)}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(data).map(([label, value]) => (
            <label key={label} className="space-y-1 text-xs font-medium text-slate-600">
              {label}
              {editing && label !== "MRN" && label !== "Age" ? (
                <input
                  type={label === "Date of birth" ? "date" : label === "Email" ? "email" : "text"}
                  value={draft[label] || ""}
                  onChange={(event) => setDraft((current) => ({ ...current, [label]: event.target.value }))}
                  className="w-full rounded border border-slate-300 px-2 py-2 text-sm text-slate-800"
                />
              ) : (
                <div className="rounded border border-slate-200 bg-slate-50 px-2 py-2 text-sm text-slate-800">{value || "Not recorded"}</div>
              )}
            </label>
          ))}
        </div>
        <section className="rounded border border-slate-200">
          <h3 className="border-b bg-slate-50 px-3 py-2 text-sm font-semibold">Recent change history</h3>
          {record.audit.length ? record.audit.slice(0, 5).map((entry) => (
            <div key={entry.id} className="flex justify-between gap-2 border-b px-3 py-2 text-xs last:border-0">
              <span>{entry.action} <span className="text-slate-500">by {entry.user}</span></span>
              <time className="whitespace-nowrap text-slate-500">{new Date(entry.at).toLocaleString()}</time>
            </div>
          )) : <p className="p-3 text-xs text-slate-500">No changes have been recorded.</p>}
        </section>
      </div>
    );
  };

  const renderSummary = () => {
    const cards: { title: string; tab: Tab; value: string }[] = [
      { title: "Demographics", tab: "Demographic", value: patientName },
      { title: "Encounters", tab: "Encounter", value: `${(record.lists.Encounter || []).length} recorded` },
      { title: "Active problems", tab: "Diagnosis", value: `${(record.lists.Diagnosis || []).filter((item) => item.status !== "Resolved").length} recorded` },
      { title: "Medications", tab: "Medications", value: `${(record.lists.Medications || []).filter((item) => item.status !== "Discontinued").length} active` },
      { title: "Allergies", tab: "Allergies", value: allergyCount ? `${allergyCount} active` : "No known allergies" },
      { title: "Latest vitals", tab: "Vitals", value: (record.lists.Vitals || [])[0]?.["Blood pressure"] || "Not recorded" },
      { title: "Lab results", tab: "Labs", value: `${(record.lists.Labs || []).length} recorded` },
      { title: "Recent notes", tab: "Notes", value: `${(record.lists.Notes || []).length} recorded` },
    ];
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <button key={card.title} onClick={() => updateTab(card.tab)} className="rounded-lg border border-slate-200 bg-white p-4 text-left shadow-sm hover:border-blue-300">
            <span className="text-xs font-medium text-slate-500">{card.title}</span>
            <span className="mt-2 block text-sm font-semibold text-slate-800">{card.value}</span>
            <span className="mt-3 block text-xs text-blue-700">Open {card.tab} →</span>
          </button>
        ))}
        <div className="rounded-lg border border-slate-200 bg-white p-4 sm:col-span-2 lg:col-span-4">
          <h3 className="mb-2 text-sm font-semibold">Recent activity</h3>
          {record.audit.slice(0, 5).map((entry) => (
            <div key={entry.id} className="flex justify-between border-t py-2 text-xs">
              <span>{entry.action} · {entry.user}</span><time>{new Date(entry.at).toLocaleString()}</time>
            </div>
          ))}
          {!record.audit.length && <p className="text-xs text-slate-500">No record activity yet.</p>}
        </div>
      </div>
    );
  };

  return (
    <section className="mx-2 mt-2 flex h-[calc(100%-0.5rem)] min-h-0 flex-col overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
      <header className="shrink-0 border-b border-slate-200 bg-white p-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-800">
              {patientName.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold text-slate-900">{patientName}</h1>
              <p className="text-xs text-slate-500">MRN-{String(patientId).padStart(6, "0")} · Age {patientAge ?? "—"} · {record.demographic.Sex || patient?.gender || "Sex not recorded"}</p>
            </div>
            <span className={`rounded-full px-2 py-1 text-xs font-semibold ${allergyCount || record.demographic.noKnownAllergies !== "true" ? "bg-amber-100 text-amber-900" : "bg-emerald-100 text-emerald-900"}`}>
              {allergyCount || record.demographic.noKnownAllergies !== "true"
                ? <><AlertTriangle className="mr-1 inline" size={13} />{allergyStatus}</>
                : <><ShieldCheck className="mr-1 inline" size={13} />{allergyStatus}</>}
            </span>
            <span className="hidden text-xs text-slate-500 sm:inline">
              {currentEncounter ? `${currentEncounter.Type} · ${currentEncounter.Location} · ${currentEncounter.status}` : "No active encounter"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-[10px] text-slate-500">Preview role
            <select aria-label="Preview role" value={role} onChange={(event) => setRole(event.target.value)} className="ml-1 rounded border border-slate-300 bg-white px-2 py-1.5 text-xs">
              <option value="admin">Admin</option><option value="physician">Physician</option><option value="nurse">Nurse</option><option value="viewer">Viewer</option>
            </select>
            </label>
            <ActionButton secondary onClick={() => window.print()}><Printer size={14} /> Print</ActionButton>
            <ActionButton secondary onClick={exportCsv}><Download size={14} /> Export CSV</ActionButton>
            <ActionButton secondary onClick={() => window.location.reload()}><RefreshCw size={14} /> Refresh</ActionButton>
            <ActionButton secondary onClick={() => { window.location.href = "/patients"; }}><ArrowLeft size={14} /> Patient list</ActionButton>
          </div>
        </div>
      </header>

      <nav aria-label="Patient record tabs" className="flex shrink-0 gap-1 overflow-x-auto border-b border-slate-200 px-2 pt-2">
        {tabs.map((tab) => (
          <button key={tab} onClick={() => updateTab(tab)} aria-current={activeTab === tab ? "page" : undefined}
            className={`whitespace-nowrap rounded-t px-3 py-2 text-xs font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              activeTab === tab ? "border-b-2 border-blue-700 bg-blue-50 text-blue-800" : "text-slate-600 hover:bg-slate-50"
            }`}>
            {tab}
          </button>
        ))}
      </nav>

      <main className="min-h-0 flex-1 overflow-y-auto p-3">
        {message && <div role="status" className="mb-3 flex justify-between rounded border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-900">{message}<button aria-label="Dismiss message" onClick={() => setMessage("")}>×</button></div>}
        {activeTab !== "Summary" && activeTab !== "Demographic" && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <label className="relative min-w-[180px] flex-1 sm:max-w-sm">
              <Search size={14} className="absolute left-2 top-2 text-slate-400" />
              <input aria-label={`Search ${activeTab}`} value={query} onChange={(event) => { setQuery(event.target.value); setPage(0); }}
                placeholder={`Search ${activeTab.toLowerCase()}...`} className="w-full rounded border border-slate-300 py-1.5 pl-7 pr-2 text-xs" />
            </label>
            <div className="flex gap-2">
              <ActionButton secondary onClick={exportCsv}><Download size={14} /> Export</ActionButton>
              {canEdit && <ActionButton onClick={() => {
                if (!showForm && activeTab === "Notes") {
                  try {
                    setForm(JSON.parse(localStorage.getItem(`${storeKey(patientId)}-notes-draft`) || "{}"));
                  } catch (error) {
                    console.error("Unable to restore note draft", error);
                    setMessage("The saved note draft could not be restored.");
                  }
                } else if (!showForm) {
                  setForm({ Date: today(), "Collected date": today(), "Start date": today(), "Onset date": today() });
                }
                setShowForm(!showForm);
              }}>
                <FilePlus2 size={14} /> Add {activeTab.slice(0, -1) || "record"}
              </ActionButton>}
            </div>
          </div>
        )}

        {activeTab === "Demographic" && renderDemographic()}
        {activeTab === "Summary" && renderSummary()}
        {activeTab !== "Summary" && activeTab !== "Demographic" && (
          <div className="space-y-3">
            {activeTab === "Allergies" && canEdit && (
              <label className="flex items-center gap-2 rounded border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-950">
                <input type="checkbox" checked={record.demographic.noKnownAllergies === "true"}
                  onChange={(event) => {
                    if (event.target.checked && !window.confirm("Confirm that this patient has no known allergies?")) return;
                    setRecord((current) => ({
                      ...current,
                      demographic: { ...current.demographic, noKnownAllergies: String(event.target.checked) },
                      audit: [addAudit(event.target.checked ? "Confirmed no known allergies" : "Removed no-known-allergies confirmation"), ...current.audit],
                    }));
                  }} />
                Confirm no known allergies
              </label>
            )}
            {showForm && (
              <form onSubmit={(event) => { event.preventDefault(); saveRecord(); }} className="rounded border border-blue-200 bg-blue-50/50 p-3">
                <h2 className="mb-2 text-sm font-semibold">{recordEditingId ? "Edit" : "Add"} {activeTab} record</h2>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {(fields[activeTab as keyof typeof fields] || []).map((field) => (
                    <label key={field} className="text-xs font-medium text-slate-600">
                      {field}{field === (fields[activeTab as keyof typeof fields] || [])[0] && <span className="text-red-600"> *</span>}
                      {field === "Note" || field === "Impression" || field === "Chief complaint" ? (
                        <textarea value={form[field] || ""} onChange={(event) => updateForm(field, event.target.value)} className="mt-1 min-h-20 w-full rounded border border-slate-300 p-2 text-sm" />
                      ) : (
                        <input type={["Date", "date", "Start date", "Onset date", "Collected date"].includes(field) ? "date" : "text"}
                          value={form[field] || ""} onChange={(event) => updateForm(field, event.target.value)}
                          className="mt-1 w-full rounded border border-slate-300 px-2 py-2 text-sm" />
                      )}
                    </label>
                  ))}
                </div>
                <div className="mt-3 flex gap-2"><ActionButton onClick={saveRecord}><Save size={14} /> Save record</ActionButton><ActionButton secondary onClick={() => { setShowForm(false); setRecordEditingId(""); }}>Cancel</ActionButton></div>
              </form>
            )}
            {activeTab === "Vitals" && records[0] && (
              <>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {["Blood pressure", "Heart rate", "Respiratory rate", "Temperature", "SpO2", "Weight", "Height", "BMI", "Pain score"].map((metric) => (
                    <div key={metric} className="rounded border border-slate-200 bg-slate-50 p-3"><p className="text-xs text-slate-500">{metric}</p><p className="font-semibold">{records[0][metric] || "—"}</p></div>
                  ))}
                </div>
                <section className="rounded border border-slate-200 p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold">Vitals trend</h2>
                    <select aria-label="Vitals chart metric" value={trendMetric} onChange={(event) => setTrendMetric(event.target.value)} className="rounded border border-slate-300 px-2 py-1 text-xs">
                      {["Heart rate", "Respiratory rate", "Temperature", "SpO2", "Weight", "Height", "Pain score"].map((metric) => <option key={metric}>{metric}</option>)}
                    </select>
                  </div>
                  {trendValues.length > 1 ? (
                    <svg role="img" aria-label={`${trendMetric} trend from recent readings`} viewBox="0 0 600 180" className="h-40 w-full">
                      <line x1="20" y1="160" x2="580" y2="160" stroke="#cbd5e1" />
                      <polyline points={trendPoints} fill="none" stroke="#2563eb" strokeWidth="3" />
                      {trendPoints.split(" ").map((point, index) => {
                        const [cx, cy] = point.split(",");
                        return <circle key={index} cx={cx} cy={cy} r="4" fill="#2563eb"><title>{trendValues[index]}</title></circle>;
                      })}
                    </svg>
                  ) : <p className="py-5 text-center text-xs text-slate-500">Add at least two readings to see a trend.</p>}
                </section>
              </>
            )}
            {activeTab === "Allergies" && allergyCount > 0 && (
              <div role="alert" className="flex items-center gap-2 rounded border border-red-300 bg-red-50 p-3 text-xs font-semibold text-red-800">
                <AlertTriangle size={16} /> Active allergy warning: review reactions and severity before prescribing.
              </div>
            )}
            {filteredRecords.length ? (
              <>
                <div className="space-y-2">
                  {visibleRecords.map((item) => (
                    <article key={item.id} className="rounded border border-slate-200 bg-white p-3 shadow-sm">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="grid flex-1 gap-x-4 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
                          {(fields[activeTab as keyof typeof fields] || []).map((field) => (
                            <div key={field}><p className="text-[11px] font-medium text-slate-500">{field}</p><p className="break-words text-sm text-slate-800">{item[field] || "—"}</p></div>
                          ))}
                          <div><p className="text-[11px] font-medium text-slate-500">Status</p><p className="text-sm text-slate-800">{item.status}</p></div>
                        </div>
                        {canEdit && (
                          <div className="flex gap-1">
                            {!(activeTab === "Notes" && item.status === "Signed") && (
                              <button onClick={() => {
                                setRecordEditingId(item.id);
                                setForm(Object.fromEntries((fields[activeTab as keyof typeof fields] || []).map((field) => [field, item[field] || ""])));
                                setShowForm(true);
                              }} className="rounded border border-slate-300 px-2 py-1 text-xs hover:bg-slate-50">Edit</button>
                            )}
                            {!["Resolved", "Discontinued", "Acknowledged", "Closed", "Submitted", "Signed", "Read", "Inactive"].includes(item.status) && (
                              <button onClick={() => updateRecordStatus(item,
                                activeTab === "Labs" ? "Acknowledged" :
                                  activeTab === "Diagnosis" ? "Resolved" :
                                    activeTab === "Encounter" ? "Closed" :
                                      activeTab === "Billing" ? "Submitted" :
                                        activeTab === "Notes" ? "Signed" :
                                          activeTab === "Imaging" ? "Read" :
                                            activeTab === "Allergies" ? "Inactive" : "Discontinued")}
                                className="rounded border border-slate-300 px-2 py-1 text-xs hover:bg-slate-50">
                                {activeTab === "Labs" ? "Acknowledge" : activeTab === "Diagnosis" ? "Resolve" : activeTab === "Encounter" ? "Close" : activeTab === "Billing" ? "Submit" : activeTab === "Notes" ? "Sign" : activeTab === "Imaging" ? "Mark read" : activeTab === "Allergies" ? "Deactivate" : "Discontinue"}
                              </button>
                            )}
                            {((activeTab === "Allergies" && item.status === "Inactive") ||
                              (activeTab === "Diagnosis" && item.status === "Resolved") ||
                              (activeTab === "Medications" && item.status === "Discontinued")) && (
                              <button onClick={() => updateRecordStatus(item, "Active")} className="rounded border border-emerald-200 px-2 py-1 text-xs text-emerald-800 hover:bg-emerald-50">Reactivate</button>
                            )}
                            {!(activeTab === "Notes" && item.status === "Signed") && <button onClick={() => {
                              if (!window.confirm("Delete this record?")) return;
                              setRecord((current) => ({
                                ...current,
                                lists: { ...current.lists, [activeTab]: (current.lists[activeTab] || []).filter((entry) => entry.id !== item.id) },
                                audit: [addAudit(`Deleted ${activeTab.toLowerCase()} record`), ...current.audit],
                              }));
                            }} className="rounded border border-red-200 px-2 py-1 text-xs text-red-700 hover:bg-red-50">Delete</button>}
                          </div>
                        )}
                      </div>
                      <p className="mt-2 border-t pt-2 text-[11px] text-slate-500">Recorded by {item.createdBy} · {new Date(item.createdAt).toLocaleString()}</p>
                    </article>
                  ))}
                </div>
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>{filteredRecords.length} record{filteredRecords.length === 1 ? "" : "s"}</span>
                  <div className="flex items-center gap-2">
                    <button disabled={page === 0} onClick={() => setPage(page - 1)} className="rounded border px-2 py-1 disabled:opacity-40">Previous</button>
                    <span>Page {page + 1} of {pageCount}</span>
                    <button disabled={page + 1 >= pageCount} onClick={() => setPage(page + 1)} className="rounded border px-2 py-1 disabled:opacity-40">Next</button>
                  </div>
                </div>
              </>
            ) : !showForm && (
              <div className="rounded border border-dashed border-slate-300 p-8 text-center">
                <p className="text-sm font-semibold text-slate-700">No {activeTab.toLowerCase()} recorded</p>
                <p className="mt-1 text-xs text-slate-500">{query ? "Try a different search." : "New records will be saved to this patient chart."}</p>
                {!query && canEdit && <button onClick={() => setShowForm(true)} className="mt-3 text-xs font-semibold text-blue-700 hover:underline">Add first record</button>}
              </div>
            )}
          </div>
        )}
      </main>
    </section>
  );
}
