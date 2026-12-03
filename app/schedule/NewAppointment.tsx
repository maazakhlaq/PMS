"use client";

import React, { useEffect, useState } from "react";
import Button from "@/app/component/Button";
import Input from "@/app/component/Input";
import Dropdown from "@/app/component/Dropdown";
import CommonFormCard from "@/app/component/CommonFormCard";
import TextAea from "../component/TextAea";

const doctors = [
  { id: 1, label: "BEECHLER, LAURI" },
  { id: 2, label: "Dr. John Doe" },
  { id: 3, label: "Dr. Jane Smith" },
];

const locations = [
  { id: "aspire", label: "Aspire Regenerative Wound Care" },
  { id: "cityclinic", label: "City Clinic" },
  { id: "healthcenter", label: "Health Center" },
];

const statusOptions = [
  { id: "pending", label: "Pending" },
  { id: "scheduled", label: "Scheduled" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
];

const durationOptions = [
  { id: "10", label: "10 min" },
  { id: "20", label: "20 min" },
  { id: "30", label: "30 min" },
  { id: "60", label: "60 min" },
];

const appointmentTypes = [
  { id: "office", label: "Office Visit" },
  { id: "tele", label: "Tele Visit" },
];

type Option = { id: string | number; label: string };

const NewAppointmentForm = ({
  onSaved,
  initialDate = "",
  initialTime = "",
}: {
  onSaved?: () => void;
  initialDate?: string;
  initialTime?: string;
}) => {
  const [formData, setFormData] = useState({
    patient: "",
    location: "",
    provider: "",
    date: initialDate,
    startTime: initialTime,
    duration: "",
    status: "pending",
    appointmentType: "",
    reason: "",
    comments: "",
  });
  const [providerOptions, setProviderOptions] = useState<Option[]>(doctors);
  const [locationOptions, setLocationOptions] = useState<Option[]>(locations);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const savedProviders = JSON.parse(localStorage.getItem("providers") || "[]");
      const savedPractices = JSON.parse(localStorage.getItem("practices") || "[]");
      if (savedProviders.length) setProviderOptions(savedProviders.map((item: { id: string | number; name: string }) => ({ id: item.id, label: item.name })));
      if (savedPractices.length) setLocationOptions(savedPractices.map((item: { id: string | number; name: string }) => ({ id: item.id, label: item.name })));
    } catch (reason) {
      console.error("Unable to load appointment options", reason);
      setError("Provider or practice options could not be loaded.");
    }
  }, []);

  const handleChange = (name: string, value: any) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.patient.trim() || !formData.date || !formData.startTime) {
      setError("Patient, date, and start time are required.");
      return;
    }
    try {
      const stored = JSON.parse(localStorage.getItem("appointments") || "[]");
      const locationName = locationOptions.find((option) => String(option.id) === formData.location)?.label || formData.location;
      const providerName = providerOptions.find((option) => String(option.id) === formData.provider)?.label || formData.provider;
      localStorage.setItem("appointments", JSON.stringify([
        ...stored,
        { id: Date.now(), patientName: formData.patient.trim(), ...formData, locationName, providerName },
      ]));
    } catch (reason) {
      console.error("Unable to save appointment", reason);
      setError("Appointment could not be saved. Check browser storage and try again.");
      return;
    }
    window.dispatchEvent(new Event("appointments-updated"));
    setError("");
    setFormData({
      patient: "",
      location: "",
      provider: "",
      date: "",
      startTime: "",
      duration: "",
      status: "scheduled",
      appointmentType: "",
      reason: "",
      comments: "",
    });
    onSaved?.();
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <p role="alert" className="m-2 rounded bg-red-50 p-2 text-xs text-red-700">{error}</p>}
      <CommonFormCard className="border-0 shadow-sm mb-0" cols={2}>
        <div className="col-span-2">
          <Input
            label="Search Patient"
            value={formData.patient}
            onChange={(e) => handleChange("patient", e.target.value)}
            placeholder="Search Patient"
            required
          />
        </div>

        <Dropdown
          label="Location"
          options={locationOptions}
          value={formData.location}
          onChange={(val) => handleChange("location", val.target.value)}
        />

        <Dropdown
          label="Provider"
          options={providerOptions}
          value={formData.provider}
          onChange={(val) => handleChange("provider", val.target.value)}
        />

        <Input
          label="Date"
          type="date"
          value={formData.date}
          onChange={(e) => handleChange("date", e.target.value)}
          required
        />

        <Input
          label="Start Time"
          type="time"
          value={formData.startTime}
          onChange={(e) => handleChange("startTime", e.target.value)}
          required
        />

        <Dropdown
          label="Duration"
          options={durationOptions}
          value={formData.duration}
          onChange={(val) => handleChange("duration", val.target.value)}
        />

        <Dropdown
          label="Status"
          options={statusOptions}
          value={formData.status}
          onChange={(val) => handleChange("status", val.target.value)}
        />

        <Dropdown
          label="Appointment Type"
          options={appointmentTypes}
          value={formData.appointmentType}
          onChange={(val) => handleChange("appointmentType", val.target.value)}
        />

        <Input
          label="Visit Reason"
          value={formData.reason}
          onChange={(e) => handleChange("reason", e.target.value)}
          placeholder="Enter visit reason"
        />
        <div className="col-span-2">
          <TextAea
            label="Comments"
            value={formData.comments}
            onChange={(e) => handleChange("comments", e.target.value)}
            placeholder="Additional comments"
          />
        </div>
        <div className="text-right col-span-2">
          <Button type="submit">Save</Button>
        </div>
      </CommonFormCard>
    </form>
  );
};

export default NewAppointmentForm;
