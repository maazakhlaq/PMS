"use client";

import CommonCard from "../../component/CommonCard";
import CommonLink from "@/app/component/CommonLink";
import CrudTable, { CrudField, CrudRow } from "@/app/component/CrudTable";
import { SearchCheck } from "lucide-react";

const patients: CrudRow[] = [
  { id: 1, name: "Ahmed Khan", gender: "Male", age: 35, phone: "055-123-4567", city: "Riyadh", status: "Active" },
  { id: 2, name: "Fatima Ali", gender: "Female", age: 29, phone: "056-234-5678", city: "Jeddah", status: "Inactive" },
  { id: 3, name: "Omar Hassan", gender: "Male", age: 42, phone: "057-345-6789", city: "Dammam", status: "Active" },
  { id: 4, name: "Sara Ahmed", gender: "Female", age: 31, phone: "058-456-7890", city: "Makkah", status: "Active" },
];

const fields: CrudField[] = [
  { key: "id", label: "ID" }, { key: "name", label: "Name" },
  { key: "gender", label: "Gender" }, { key: "age", label: "Age" },
  { key: "phone", label: "Phone" }, { key: "city", label: "City" },
  { key: "status", label: "Status" },
];

export default function PatientGridPage() {
  return (
    <CommonCard icon={<SearchCheck />} title="Search Patient" button={<CommonLink varient="primary" href="/settings/patients/create" title="Create Patient" />}>
      <CrudTable storageKey="patients" initialRows={patients} fields={fields} entityName="patients" />
    </CommonCard>
  );
}
