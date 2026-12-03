"use client";

import { ClipboardList } from "lucide-react";
import CommonCard from "@/app/component/CommonCard";
import CommonLink from "@/app/component/CommonLink";
import CrudTable, { CrudField } from "@/app/component/CrudTable";

const fields: CrudField[] = [
  { key: "id", label: "ID" },
  { key: "patientName", label: "Patient" },
  { key: "locationName", label: "Location" },
  { key: "providerName", label: "Provider" },
  { key: "date", label: "Date" },
  { key: "startTime", label: "Time" },
  { key: "status", label: "Status" },
  { key: "appointmentType", label: "Type" },
  { key: "duration", label: "Duration" },
  { key: "reason", label: "Visit reason" },
  { key: "comments", label: "Comments" },
];

export default function AppointmentsPage() {
  return (
    <CommonCard
      icon={<ClipboardList />}
      title="Appointments"
      button={<CommonLink varient="primary" href="/schedule" title="Open Schedule" />}
    >
      <CrudTable
        storageKey="appointments"
        initialRows={[]}
        fields={fields}
        entityName="appointments"
      />
    </CommonCard>
  );
}
