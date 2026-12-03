"use client";

import { useEffect, useState } from "react";
import { SearchCheck } from "lucide-react";

import PatientTabs from "./patientTabs/PatientTabs";
import SearchPatient from "./Search/SearchPatient";
import PatientDetail from "./patientDetails/PatientMain";
import { dummyPatients } from "./Search/SearchPatient";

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

export default function PatientGridPage() {
  const [data, setData] = useState<Patient[]>([
    {
      id: 0,
      name: "Search Patient",
      gender: "Male",
      age: 35,
      phone: "055-123-4567",
      city: "Riyadh",
      status: "Active",
    },
  ]);
  const [screen, setScreen] = useState(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("patients") || "[]") as Patient[];
      setData((current) => [...current, ...saved.filter((patient) => !current.some((item) => item.id === patient.id))]);
      const patientId = Number(new URLSearchParams(window.location.search).get("patientId"));
      if (!patientId) return;
      const selected = [...saved, ...dummyPatients].find((item) => item.id === patientId);
      if (selected) {
        setData((current) => current.some((item) => item.id === selected.id) ? current : [...current, selected]);
        setScreen(selected.id);
        setActive(selected.id);
      }
    } catch (error) {
      console.error("Unable to load saved patients", error);
    }
  }, []);

  return (
    <>
      <PatientTabs
        icon={<SearchCheck />}
        setScreen={setScreen}
        tabData={data.map((item) => ({
          ...item,
          icon: <SearchCheck />,
        }))}
     
     active={active} setActive={setActive}/>
      {screen === 0 ? <SearchPatient setData={setData} setScreen={setScreen} setActive={setActive} /> : <PatientDetail patient={data.find((item) => item.id === screen)} />}
    </>
  );
}
