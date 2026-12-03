"use client";

import CommonCard from "../../component/CommonCard";
import CommonLink from "@/app/component/CommonLink";
import CrudTable, { CrudField, CrudRow } from "@/app/component/CrudTable";
import { SearchCheck } from "lucide-react";

const providers: CrudRow[] = [
  { id: 1, name: "Dr. Ayesha Malik", specialty: "Cardiologist", phone: "055-123-4567", email: "ayesha.malik@clinic.com", city: "Riyadh", status: "Active" },
  { id: 2, name: "Dr. Fahad Khan", specialty: "Dermatologist", phone: "056-234-5678", email: "fahad.khan@hospital.com", city: "Jeddah", status: "Inactive" },
  { id: 3, name: "Dr. Mariam Ali", specialty: "Pediatrician", phone: "057-345-6789", email: "mariam.ali@healthcare.com", city: "Dammam", status: "Active" },
  { id: 4, name: "Dr. Omar Hassan", specialty: "Orthopedic", phone: "058-456-7890", email: "omar.hassan@hospital.com", city: "Makkah", status: "Active" },
];

const fields: CrudField[] = [
  { key: "id", label: "ID" }, { key: "name", label: "Name" },
  { key: "specialty", label: "Specialty" }, { key: "phone", label: "Phone" },
  { key: "email", label: "Email" }, { key: "city", label: "City" },
  { key: "status", label: "Status" },
];

export default function ProviderGridPage() {
  return (
    <CommonCard icon={<SearchCheck />} title="Search Provider" button={<CommonLink varient="primary" href="/settings/provider/create" title="Create Provider" />}>
      <CrudTable storageKey="providers" initialRows={providers} fields={fields} entityName="providers" />
    </CommonCard>
  );
}
