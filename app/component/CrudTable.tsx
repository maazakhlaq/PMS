"use client";

import { useEffect, useMemo, useState } from "react";
import { Pencil, Search, Trash2 } from "lucide-react";

export type CrudRow = { id: string | number; [key: string]: string | number };
export type CrudField = { key: string; label: string };

export default function CrudTable({
  storageKey,
  initialRows,
  fields,
  entityName,
}: {
  storageKey: string;
  initialRows: CrudRow[];
  fields: CrudField[];
  entityName: string;
}) {
  const [rows, setRows] = useState<CrudRow[]>(initialRows);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<CrudRow | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved === null) {
        localStorage.setItem(storageKey, JSON.stringify(initialRows));
      } else {
        const parsed: unknown = JSON.parse(saved);
        if (!Array.isArray(parsed)) throw new Error(`Invalid ${entityName} data`);
        const loadedRows = parsed as CrudRow[];
        const normalizedRows = storageKey === "appointments"
          ? loadedRows.map((row) => ({
              ...row,
              patientName: row.patientName || row.patient || "",
              locationName: row.locationName || row.location || "",
              providerName: row.providerName || row.provider || "",
            }))
          : loadedRows;
        setRows(normalizedRows);
        if (normalizedRows !== loadedRows) localStorage.setItem(storageKey, JSON.stringify(normalizedRows));
      }
    } catch (reason) {
      console.error(`Unable to load ${entityName} list`, reason);
      setError(`Could not load ${entityName}. Try refreshing the page.`);
    }
  }, [entityName, initialRows, storageKey]);

  const persist = (nextRows: CrudRow[]) => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(nextRows));
      setRows(nextRows);
      setError("");
      return true;
    } catch (reason) {
      console.error(`Unable to save ${entityName} list`, reason);
      setError(`Could not save ${entityName}. Check browser storage and try again.`);
      return false;
    }
  };

  const filteredRows = useMemo(() => rows.filter((row) =>
    fields.some((field) => String(row[field.key] ?? "").toLowerCase().includes(query.toLowerCase())),
  ), [rows, fields, query]);

  const startEdit = (row: CrudRow) => {
    setEditing(row);
    setDraft(Object.fromEntries(fields.map((field) => [field.key, String(row[field.key] ?? "")])));
  };

  const saveEdit = () => {
    if (!editing) return;
    const requiredField = fields[0];
    if (!draft[requiredField.key]?.trim()) {
      setError(`${requiredField.label} is required.`);
      return;
    }
    if (draft.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email)) {
      setError("Enter a valid email address.");
      return;
    }
    const updated = { ...editing, ...draft, id: editing.id } as CrudRow;
    if ("age" in updated) updated.age = Number(draft.age) || 0;
    if (persist(rows.map((row) => row.id === editing.id ? updated : row))) {
      setEditing(null);
      setDraft({});
    }
  };

  const remove = (row: CrudRow) => {
    if (!window.confirm(`Delete ${row[fields[0].key]}? This cannot be undone.`)) return;
    const next = rows.filter((item) => item.id !== row.id);
    if (persist(next) && storageKey === "patients") {
      try {
        localStorage.removeItem(`patient-record-${row.id}`);
      } catch (reason) {
        console.error("Patient was removed but the browser could not clear its saved chart", reason);
        setError("Patient was deleted, but the saved chart could not be cleared.");
      }
    }
  };

  return (
    <div className="space-y-3">
      {error && <p role="alert" className="rounded border border-red-200 bg-red-50 p-2 text-xs text-red-800">{error}</p>}
      {editing && (
        <form onSubmit={(event) => { event.preventDefault(); saveEdit(); }} className="rounded border border-blue-200 bg-blue-50 p-3">
          <h2 className="mb-2 text-sm font-semibold">Edit {entityName}</h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {fields.map((field, index) => (
              <label key={field.key} className="text-xs font-medium text-slate-600">
                {field.label}{index === 0 && <span className="text-red-600"> *</span>}
                {field.key === "status" ? (
                  <select value={draft.status || ""} onChange={(event) => setDraft((current) => ({ ...current, status: event.target.value }))}
                    className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-2 text-sm">
                    {(entityName === "appointments"
                      ? ["pending", "scheduled", "completed", "cancelled"]
                      : ["Active", "Inactive", "Suspended"]).map((status) => <option key={status} value={status}>{status}</option>)}
                  </select>
                ) : <input required={index === 0} readOnly={field.key === "id"} type={field.key === "email" ? "email" : field.key === "age" ? "number" : "text"}
                  value={draft[field.key] || ""} onChange={(event) => setDraft((current) => ({ ...current, [field.key]: event.target.value }))}
                  className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-2 text-sm" />}
              </label>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <button type="submit" className="rounded bg-primary px-3 py-1.5 text-xs font-semibold text-white">Save changes</button>
            <button type="button" onClick={() => { setEditing(null); setError(""); }} className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs">Cancel</button>
          </div>
        </form>
      )}
      <label className="relative block max-w-sm">
        <Search size={14} className="absolute left-2 top-2.5 text-slate-400" />
        <input aria-label={`Search ${entityName}`} value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${entityName}`}
          className="w-full rounded border border-slate-300 py-2 pl-7 pr-2 text-xs" />
      </label>
      {filteredRows.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] border-collapse text-left text-xs">
            <thead><tr className="bg-header text-white">{fields.map((field) => <th key={field.key} className="p-2">{field.label}</th>)}<th className="p-2">Actions</th></tr></thead>
            <tbody>{filteredRows.map((row, index) => (
              <tr key={row.id} className={index % 2 ? "bg-white" : "bg-slate-50"}>
                {fields.map((field) => <td key={field.key} className="border-b p-2">{row[field.key] || "—"}</td>)}
                <td className="border-b p-2">
                  <div className="flex gap-2">
                    <button aria-label={`Edit ${row[fields[0].key]}`} onClick={() => startEdit(row)} className="inline-flex items-center gap-1 rounded border border-slate-300 px-2 py-1 hover:bg-slate-100"><Pencil size={13} /> Edit</button>
                    <button aria-label={`Delete ${row[fields[0].key]}`} onClick={() => remove(row)} className="inline-flex items-center gap-1 rounded border border-red-200 px-2 py-1 text-red-700 hover:bg-red-50"><Trash2 size={13} /> Delete</button>
                  </div>
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      ) : <p className="rounded border border-dashed p-6 text-center text-xs text-slate-500">{query ? "No matching records." : `No ${entityName} found.`}</p>}
    </div>
  );
}
