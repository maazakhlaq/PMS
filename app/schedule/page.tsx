"use client";

import CommonCard from "../component/CommonCard";
import { CalendarDays } from "lucide-react";
import CustomCalendar from "../component/Scheduler";
import Dropdown from "../component/Dropdown";
import Modal from "../component/Modal";
import { useEffect, useState } from "react";
import Button from "../component/Button";
import NewAppointmentForm from "./NewAppointment";
 
 
 
export default function Index() {
  const [isOpen, setIsOpen] = useState(false);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [selectedTime, setSelectedTime] = useState("");
  const [practices, setPractices] = useState<{ id: string; label: string }[]>([]);
  const [providers, setProviders] = useState<{ id: string; label: string }[]>([]);
  const [selectedPractice, setSelectedPractice] = useState("");
  const [selectedProvider, setSelectedProvider] = useState("");
  const selectedDay = selectedDate
    ? `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, "0")}-${String(selectedDate.getDate()).padStart(2, "0")}`
    : "";
  const selectedPracticeName = practices.find((item) => item.id === selectedPractice)?.label;
  const selectedProviderName = providers.find((item) => item.id === selectedProvider)?.label;
  const dayAppointments = appointments.filter((appointment) =>
    appointment.date === selectedDay &&
    (!selectedProvider || appointment.provider === selectedProvider || appointment.providerName === selectedProviderName) &&
    (!selectedPractice || appointment.location === selectedPractice || appointment.locationName === selectedPracticeName),
  );

  useEffect(() => {
    const loadAppointments = () => {
      try {
        setAppointments(JSON.parse(localStorage.getItem("appointments") || "[]"));
        setPractices(JSON.parse(localStorage.getItem("practices") || "[]").map((item: any) => ({ id: String(item.id), label: item.name })));
        setProviders(JSON.parse(localStorage.getItem("providers") || "[]").map((item: any) => ({ id: String(item.id), label: item.name })));
      } catch (error) {
        console.error("Unable to load scheduling data", error);
      }
    };
    loadAppointments();
    window.addEventListener("appointments-updated", loadAppointments);
    return () => window.removeEventListener("appointments-updated", loadAppointments);
  }, []);

//  const count = useAppSelector((state) => state.counter.value); 
//   console.log(count);
   return (
    <>
      {" "}
      {isOpen && (
        <Modal
          close={() => setIsOpen(false)}
          title="New Appointment"
          icon={<span>📅</span>}
        >
          <NewAppointmentForm initialDate={selectedDay} initialTime={selectedTime} onSaved={() => {
            setIsOpen(false);
            setAppointments(JSON.parse(localStorage.getItem("appointments") || "[]"));
            setSelectedTime("");
          }} />
        </Modal>
      )}
      <CommonCard
        icon={<CalendarDays />}
        title="Schedule"
        button={
          <Button varient="primary" onClick={() => { setSelectedTime(""); setIsOpen(true); }}>
            New Appointment
          </Button>
        }
      >
        <div>
          <div className="flex flex-col gap-3 lg:flex-row">
            {" "}
            <div className="flex flex-col">
              <CustomCalendar selectedDate={selectedDate} onChange={setSelectedDate} />
              <Dropdown label="Practice" options={practices} value={selectedPractice} onChange={(event) => setSelectedPractice(event.target.value)} />
              <Dropdown label="Provider" options={providers} value={selectedProvider} onChange={(event) => setSelectedProvider(event.target.value)} />
              <section className="mt-3 rounded border border-border p-3">
                <h2 className="mb-2 text-sm font-semibold">Appointments for {selectedDay}</h2>
                {dayAppointments.length ? dayAppointments.map((appointment) => (
                  <article key={appointment.id} className="mb-2 rounded bg-blue-50 p-2 text-xs">
                    <p className="font-semibold">{appointment.startTime} · {appointment.patientName || appointment.patient}</p>
                    <p>{appointment.providerName || appointment.provider} · {appointment.locationName || appointment.location}</p>
                    <p>{appointment.reason || appointment.appointmentType} · {appointment.status}</p>
                  </article>
                )) : <p className="text-xs text-slate-500">No appointments on this date.</p>}
              </section>
            </div>
            <div className="border border-border w-full">
              <div className="p-4 max-h-screen overflow-y-auto w-full">
                {(() => {
                  const hours = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
                  const minutes = [0, 10, 20, 30, 40, 50];
                  const periods = ["AM", "PM"];

                  return periods.map((period) => (
                    <div key={period} className="mb-4 font-medium text-sm">
                      {hours.map((hour) => (
                        <div key={`${period}-${hour}`}>
                          {minutes.map((minute) => {
                            const hour24 = period === "PM" ? (hour % 12) + 12 : hour % 12;
                            const timeValue = `${String(hour24).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
                            const appointment = dayAppointments.find((item) => item.startTime === timeValue);
                            return (
                            <div
                              key={`${period}-${hour}-${minute}`}
                              className="flex flex-row items-stretch w-full"
                            >
                              {/* Time box */}
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedTime(timeValue);
                                  setIsOpen(true);
                                }}
                                className="bg-lime-100 text-black my-1 rounded-lg
                               h-24 w-24 border border-lime-300 
                               flex items-center justify-center flex-shrink-0 cursor-pointer hover:bg-lime-200"
                              >
                                {hour}:{minute.toString().padStart(2, "0")}{" "}
                                {period}
                              </button>
                              {appointment && <div className="m-1 flex-1 rounded-md bg-blue-100 p-2 text-xs">
                                <span className="font-semibold">{appointment.patientName || appointment.patient}</span>
                                <span className="ml-2">{appointment.providerName || appointment.provider}</span>
                                <span className="ml-2">{appointment.status}</span>
                              </div>}
                            </div>
                          );})}
                        </div>
                      ))}
                    </div>
                  ));
                })()}
              </div>
            </div>
          </div>
        </div>
      </CommonCard>
    </>
  );
}
