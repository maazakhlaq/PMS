"use client";

import { FormEvent, useEffect, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import CommonCard from "../component/CommonCard";

type CatalogItem = { id: string; [key: string]: string };

export default function CatalogManager({
  title,
  storageKey,
  fields,
}: {
  title: string;
  storageKey: string;
  fields: string[];
}) {
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<CatalogItem | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      setItems(saved ? JSON.parse(saved) as CatalogItem[] : []);
    } catch (error) {
      console.error(`Unable to load ${title.toLowerCase()}`, error);
    }
  }, [storageKey, title]);

  const save = (next: CatalogItem[]) => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setItems(next);
      setError("");
      return true;
    } catch (reason) {
      console.error(`Unable to save ${title.toLowerCase()}`, reason);
      setError("Changes could not be saved in this browser.");
      return false;
    }
  };

  const addItem = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const item = Object.fromEntries(fields.map((field) => [field, values[field]?.trim() || ""]));
    if (!item[fields[0]]) {
      setError(`${fields[0]} is required.`);
      return;
    }
    if (save([{ ...item, id: crypto.randomUUID() }, ...items])) setValues({});
  };

  const saveEdit = () => {
    if (!editing) return;
    if (!draft[fields[0]]?.trim()) {
      setError(`${fields[0]} is required.`);
      return;
    }
    if (save(items.map((item) => item.id === editing.id ? { ...item, ...draft } : item))) {
      setEditing(null);
      setDraft({});
    }
  };

  const filtered = items.filter((item) =>
    Object.values(item).join(" ").toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <CommonCard title={title}>
      <div className="space-y-4">
        {error && <p role="alert" className="rounded border border-red-200 bg-red-50 p-2 text-xs text-red-800">{error}</p>}
        <form onSubmit={addItem} className="grid gap-2 rounded border border-slate-200 bg-slate-50 p-3 sm:grid-cols-2 lg:grid-cols-4">
          {fields.map((field, index) => (
            <label key={field} className="text-xs font-medium text-slate-600">
              {field}{index === 0 && <span className="text-red-600"> *</span>}
              <input required={index === 0} value={values[field] || ""} onChange={(event) => setValues((current) => ({ ...current, [field]: event.target.value }))}
                className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-2 text-sm" />
            </label>
          ))}
          <div className="flex items-end">
            <button type="submit" className="inline-flex items-center gap-1 rounded bg-primary px-3 py-2 text-xs font-semibold text-white"><Plus size={14} /> Add {title.slice(0, -1)}</button>
          </div>
        </form>
        <label className="relative block max-w-sm">
          <Search size={14} className="absolute left-2 top-2.5 text-slate-400" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${title.toLowerCase()}`} className="w-full rounded border border-slate-300 py-2 pl-7 pr-2 text-xs" />
        </label>
        {filtered.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[500px] border-collapse text-left text-xs">
              <thead><tr className="bg-header text-white">{fields.map((field) => <th key={field} className="p-2">{field}</th>)}<th className="p-2">Actions</th></tr></thead>
              <tbody>{filtered.map((item, index) => <tr key={item.id} className={index % 2 ? "bg-white" : "bg-slate-50"}>
                {fields.map((field) => <td key={field} className="border-b p-2">
                  {editing?.id === item.id
                    ? <input aria-label={field} required={field === fields[0]} value={draft[field] || ""} onChange={(event) => setDraft((current) => ({ ...current, [field]: event.target.value }))} className="w-full rounded border px-2 py-1" />
                    : item[field]}
                </td>)}
                <td className="border-b p-2">
                  <div className="flex items-center gap-2">
                    {editing?.id === item.id ? <>
                      <button onClick={saveEdit} className="text-xs font-semibold text-blue-700">Save</button>
                      <button onClick={() => { setEditing(null); setDraft({}); setError(""); }} className="text-xs">Cancel</button>
                    </> : <button aria-label={`Edit ${item[fields[0]]}`} onClick={() => { setEditing(item); setDraft(Object.fromEntries(fields.map((field) => [field, item[field] || ""]))); }} className="text-blue-700"><Pencil size={14} /></button>}
                    <button aria-label={`Delete ${item[fields[0]]}`} onClick={() => {
                      if (window.confirm(`Delete ${item[fields[0]]}?`)) save(items.filter((entry) => entry.id !== item.id));
                    }} className="text-red-700"><Trash2 size={15} /></button>
                  </div>
                </td>
              </tr>)}</tbody>
            </table>
          </div>
        ) : <p className="rounded border border-dashed p-6 text-center text-xs text-slate-500">{query ? "No matching records." : `No ${title.toLowerCase()} have been added.`}</p>}
      </div>
    </CommonCard>
  );
}
