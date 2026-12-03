"use client";

import { UserPlusIcon } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/app/component/Button";
import Input from "@/app/component/Input";
import CommonCard from "@/app/component/CommonCard";
import CommonLink from "@/app/component/CommonLink";
import Dropdown from "@/app/component/Dropdown";
import CheckBox from "@/app/component/CheckBox";
import CommonFormCard from "@/app/component/CommonFormCard";

type Option = { label: string; value: string };
const genderOptions: Option[] = [
  { label: "Male", value: "male" }, { label: "Female", value: "female" }, { label: "Other", value: "other" },
];
const providerTypeOptions: Option[] = [
  { label: "Physician", value: "physician" }, { label: "Nurse", value: "nurse" },
  { label: "Technician", value: "technician" }, { label: "Therapist", value: "therapist" },
  { label: "Other", value: "other" },
];
const statusOptions: Option[] = [
  { label: "Active", value: "Active" }, { label: "Inactive", value: "Inactive" },
  { label: "Suspended", value: "Suspended" },
];

export default function ProviderCreation() {
  const router = useRouter();
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [languages, setLanguages] = useState<string[]>([]);
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [workingDays, setWorkingDays] = useState<string[]>([]);
  const [error, setError] = useState("");

  const setField = (name: string, value: string) =>
    setFormData((current) => ({ ...current, [name]: value }));
  const renderInput = (label: string, type = "text") => (
    <Input label={label} type={type} value={formData[label] || ""} onChange={(event) => setField(label, event.target.value)} />
  );
  const renderDropdown = (label: string, options: Option[]) => (
    <Dropdown label={label} options={options} value={formData[label] || ""} onChange={(event) => setField(label, event.target.value)} />
  );

  const handleSubmit = () => {
    if (!formData["First Name"]?.trim() || !formData["Last Name"]?.trim()) {
      setError("First name and last name are required.");
      return;
    }
    if (formData.Email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.Email)) {
      setError("Enter a valid email address.");
      return;
    }
    try {
      const stored = JSON.parse(localStorage.getItem("providers") || "[]");
      const fullName = [
        formData["Prefix/Title"],
        formData["First Name"]?.trim(),
        formData["Last Name"]?.trim(),
        formData.Suffix,
      ].filter(Boolean).join(" ");
      const provider = {
        id: Date.now(),
        name: fullName,
        specialty: specialties.join(", ") || "General",
        phone: formData["Phone Number"] || "",
        email: formData.Email || "",
        city: formData.City || "",
        status: formData.Status || "Active",
        gender: formData.Gender || "",
        providerType: formData["Provider Type"] || "",
        department: formData.Department || "",
        npi: formData["National Provider Identifier (NPI)"] || "",
        licenseNumber: formData["License Number"] || "",
        address: [formData["Address Line 1"], formData["Address Line 2"], formData.City, formData.State, formData["Zip Code"], formData.Country].filter(Boolean).join(", "),
        practice: formData["Affiliated Practice/Hospital"] || "",
        startTime: formData["Start Time"] || "",
        endTime: formData["End Time"] || "",
        workingDays,
        languages,
        insuranceProvider: formData["Insurance Provider"] || "",
        insurancePolicyNumber: formData["Insurance Policy Number"] || "",
        insuranceGroupNumber: formData["Insurance Group Number"] || "",
        insurancePhone: formData["Insurance Phone"] || "",
        notes: formData["Notes / Comments"] || "",
      };
      localStorage.setItem("providers", JSON.stringify([...stored, provider]));
      router.push("/settings/provider");
    } catch (reason) {
      console.error("Unable to save provider", reason);
      setError("Provider could not be saved. Check browser storage and try again.");
    }
  };

  return (
    <CommonCard icon={<UserPlusIcon />} title="Create New Provider" button={
      <div className="flex gap-2">
        <Button varient="primary" onClick={handleSubmit}>Save</Button>
        <CommonLink varient="danger" href="/settings/provider" title="Cancel" />
      </div>
    }>
      {error && <p role="alert" className="mb-2 rounded bg-red-50 p-2 text-xs text-red-700">{error}</p>}
      <CommonFormCard cols={3} title="Personal Information">
        <div className="grid gap-2">
          <div className="grid grid-cols-2 gap-2">{renderInput("First Name")} {renderInput("Last Name")}</div>
          <div className="grid grid-cols-2 gap-2">{renderInput("Prefix/Title")} {renderInput("Suffix")}</div>
          {renderInput("Date of Birth", "date")}
          {renderDropdown("Gender", genderOptions)}
          {renderInput("National Provider Identifier (NPI)")}
          {renderInput("License Number")}
        </div>
      </CommonFormCard>
      <CommonFormCard title="Professional Information">
        <div className="grid gap-2">
          {renderDropdown("Provider Type", providerTypeOptions)}
          <CheckBox label="Specialties" values={["Cardiology", "Dermatology", "Pediatrics", "Radiology", "Orthopedics"]}
            checked={specialties} onClick={(value) => setSpecialties(Array.isArray(value) ? value : [])} />
          {renderInput("Department")}
          {renderDropdown("Status", statusOptions)}
        </div>
      </CommonFormCard>
      <CommonFormCard title="Contact Information">
        <div className="grid gap-2">
          {renderInput("Phone Number", "tel")}
          {renderInput("Email", "email")}
          {renderInput("Address Line 1")}
          {renderInput("Address Line 2")}
          <div className="grid grid-cols-2 gap-2">{renderInput("City")} {renderInput("State")}</div>
          {renderInput("Zip Code")}
          {renderInput("Country")}
        </div>
      </CommonFormCard>
      <CommonFormCard title="Work Information">
        <div className="grid gap-2">
          {renderInput("Affiliated Practice/Hospital")}
          <div className="grid grid-cols-2 gap-2">{renderInput("Start Time", "time")} {renderInput("End Time", "time")}</div>
          <CheckBox label="Working Days" values={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}
            checked={workingDays} onClick={(value) => setWorkingDays(Array.isArray(value) ? value : [])} />
        </div>
      </CommonFormCard>
      <CommonFormCard title="Languages">
        <CheckBox label="Languages Spoken" values={["English", "Arabic", "Urdu", "Hindi", "French"]}
          checked={languages} onClick={(value) => setLanguages(Array.isArray(value) ? value : [])} />
      </CommonFormCard>
      <CommonFormCard title="Insurance Information">
        <div className="grid gap-2">
          {renderInput("Insurance Provider")}
          {renderInput("Insurance Policy Number")}
          {renderInput("Insurance Group Number")}
          {renderInput("Insurance Phone", "tel")}
        </div>
      </CommonFormCard>
      <CommonFormCard title="Additional Information">{renderInput("Notes / Comments")}</CommonFormCard>
    </CommonCard>
  );
}
