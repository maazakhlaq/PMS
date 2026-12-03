"use client";

import CommonCard from "../../component/CommonCard";
import CommonLink from "@/app/component/CommonLink";
import CrudTable, { CrudField, CrudRow } from "@/app/component/CrudTable";
import { SearchCheck } from "lucide-react";

const practices: CrudRow[] = [
  { id: 1, name: "Central Clinic", practiceId: "C101", type: "Clinic", phone: "123-456-7890", city: "Riyadh", status: "Active" },
  { id: 2, name: "City Hospital", practiceId: "H202", type: "Hospital", phone: "234-567-8901", city: "Jeddah", status: "Inactive" },
  { id: 3, name: "LabCare", practiceId: "L303", type: "Laboratory", phone: "345-678-9012", city: "Dammam", status: "Active" },
  { id: 4, name: "PharmaPlus", practiceId: "P404", type: "Pharmacy", phone: "456-789-0123", city: "Riyadh", status: "Active" },
];

const fields: CrudField[] = [
  { key: "id", label: "ID" }, { key: "name", label: "Practice Name" },
  { key: "practiceId", label: "Practice ID" }, { key: "type", label: "Practice Type" },
  { key: "phone", label: "Phone" }, { key: "city", label: "City" },
  { key: "status", label: "Status" },
];

export default function PracticeGridPage() {
  return (
    <CommonCard icon={<SearchCheck />} title="Search Practice" button={<CommonLink varient="primary" href="/settings/practice/create" title="Create Practice" />}>
      <CrudTable storageKey="practices" initialRows={practices} fields={fields} entityName="practices" />
    </CommonCard>
  );
}
