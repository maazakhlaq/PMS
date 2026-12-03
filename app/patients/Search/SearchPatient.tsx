"use client";

import { useEffect, useState } from "react";
import Button from "@/app/component/Button";

import CommonSearch from "@/app/component/CommonSearch";
import CommonLink from "@/app/component/CommonLink";
import CommonDataGrid from "@/app/component/DataGrid";

import { ColumnDef } from "@tanstack/react-table";
import { SearchCheck } from "lucide-react";

// Define patient type
interface Patient {
  id: number;
  name: string;
  gender: string;
  age: number;
  phone: string;
  city: string;
  status: string;
}

// Define columns

// Dummy patient data
export const dummyPatients: Patient[] = [
  {
    id: 1,
    name: "Ahmed Khan",
    gender: "Male",
    age: 35,
    phone: "055-123-4567",
    city: "Riyadh",
    status: "Active",
  },
  {
    id: 2,
    name: "Fatima Ali",
    gender: "Female",
    age: 29,
    phone: "056-234-5678",
    city: "Jeddah",
    status: "Inactive",
  },
  {
    id: 3,
    name: "Omar Hassan",
    gender: "Male",
    age: 42,
    phone: "057-345-6789",
    city: "Dammam",
    status: "Active",
  },
  {
    id: 4,
    name: "Sara Ahmed",
    gender: "Female",
    age: 31,
    phone: "058-456-7890",
    city: "Makkah",
    status: "Active",
  },
];

function SearchPatient({ setData, setActive, setScreen }: any) {
  const [query, setQuery] = useState("");
  const [patients, setPatients] = useState<Patient[]>(dummyPatients);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("patients") || "[]") as Patient[];
      setPatients([...saved, ...dummyPatients.filter((patient) => !saved.some((item) => item.id === patient.id))]);
    } catch (error) {
      console.error("Unable to load saved patients", error);
    }
  }, []);

  const filteredPatients = patients.filter((patient) =>
    Object.values(patient).join(" ").toLowerCase().includes(query.toLowerCase()),
  );
  const columns: ColumnDef<Patient>[] = [
    { accessorKey: "id", header: "ID" },
    { accessorKey: "name", header: "Name" },
    { accessorKey: "gender", header: "Gender" },
    { accessorKey: "age", header: "Age" },
    { accessorKey: "phone", header: "Phone" },
    { accessorKey: "city", header: "City" },
    { accessorKey: "status", header: "Status" },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button
            varient="primary"
            onClick={() => {
              setData((data: any) =>
                data.some((i: any) => i.id == row.original.id)
                  ? data
                  : [...data, row.original]
              );
              setActive(row.original.id);
              setScreen(row.original.id);
            }}
          >
            View
          </Button>
        </div>
      ),
    },
  ];
  return (
    <>
      <div className="flex flex-col mt-1 rounded-md border border-border mx-2 shadow-md  ">
        {/* Header */}
        <div
          className={`flex flex-col sm:flex-row bg-primary items-center border-purple-600
    border-b-2 text-sm mb-1 text-white font-semibold p-[0.7px] gap-2 sm:gap-4`}
        >
          <div className="flex items-center w-full sm:w-auto">
            <SearchCheck />
            <div className="ml-1 whitespace-nowrap">Search Patient</div>
          </div>

          <CommonSearch
            aria-label="Search patients"
            placeholder="Search by name, ID, phone or city"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <CommonLink varient="secondary" href="/patients/create" title="Add patient" className="shrink-0" />
        </div>

        <CommonDataGrid
          columns={columns}
          data={filteredPatients}
          initialPageSize={5}
          maxHeight="400px"
        />
      </div>
    </>
  );
}

export default SearchPatient;
