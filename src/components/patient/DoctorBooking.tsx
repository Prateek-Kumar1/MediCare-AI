import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Clock, MapPin, Search, Star, Stethoscope, Video } from 'lucide-react';
import { Appointment, Doctor, User } from '../../types';
import { api } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';

interface DoctorBookingProps {
  user: User;
  onJoinVideo?: () => void;
}

export const DoctorBooking: React.FC<DoctorBookingProps> = ({ user, onJoinVideo }) => {
  const { notify } = useNotifications();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('All');
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [date, setDate] = useState(() => new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState('10:30 AM');
  const [visitType, setVisitType] = useState<'video' | 'in_person'>('video');
  const [symptomsNote, setSymptomsNote] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const [docs, apts] = await Promise.all([
        api.getDoctors({ search, specialization }),
        api.getAppointments({ patientId: user.id }),
      ]);
      setDoctors(docs);
      setAppointments(apts);
    } catch {}
  };

  useEffect(() => {
    loadData();
  }, [search, specialization, user.id]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoctor) return;
    setError(null);
    setStatusMsg(null);
    try {
      const apt = await api.bookAppointment({
        patientId: user.id,
        patientName: user.name,
        patientEmail: user.email,
        doctorId: selectedDoctor.id,
        doctorName: selectedDoctor.name,
        doctorSpecialization: selectedDoctor.specialization,
        date,
        timeSlot,
        type: visitType,
        symptomsNote,
        consultationFee: selectedDoctor.consultationFee,
      });
      setAppointments((prev) => [apt, ...prev]);
      const msg = `Appointment confirmed with ${selectedDoctor.name} on ${date} at ${timeSlot}.`;
      setStatusMsg(msg);
      notify({ title: 'Appointment Confirmed', message: msg, type: 'success' });
      setSelectedDoctor(null);
      setSymptomsNote('');
    } catch (err: any) {
      setError(err.message || 'Booking failed.');
    }
  };

  const handleCancel = async (id: string) => {
    try {
      const updated = await api.updateAppointmentStatus(id, 'cancelled', user.id);
      setAppointments((prev) => prev.map((a) => (a.id === id ? updated : a)));
      notify({
        title: 'Appointment Cancelled',
        message: `Cancelled visit with ${updated.doctorName} (${updated.date}).`,
        type: 'warning',
      });
    } catch {}
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">Verified Physicians & Slot Booking</h2>
          <p className="text-xs text-slate-400">
            Search board-certified specialists and book video or clinic visits with live slot locking.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search doctor or hospital..."
              className="rounded-xl border border-slate-700 bg-slate-900 py-2 pr-3 pl-9 text-xs text-white focus:border-teal-400 focus:outline-none"
            />
          </div>
          <select
            value={specialization}
            onChange={(e) => setSpecialization(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
          >
            <option value="All">All Specialties</option>
            <option value="Cardiology">Cardiology</option>
            <option value="Internal Medicine">Internal Medicine</option>
            <option value="Neurology">Neurology</option>
            <option value="Pulmonology">Pulmonology</option>
            <option value="Dermatology">Dermatology</option>
          </select>
        </div>
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {doctors.map((doc) => (
          <div
            key={doc.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-5"
          >
            <div>
              <div className="flex items-start gap-3">
                <img
                  src={doc.avatar}
                  alt={doc.name}
                  className="h-14 w-14 rounded-xl object-cover ring-1 ring-slate-700"
                />
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-white">{doc.name}</h3>
                  <p className="text-xs font-medium text-teal-400">{doc.specialization}</p>
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
                    <span className="inline-flex items-center gap-1 text-amber-300">
                      <Star className="h-3 w-3 fill-amber-300" />
                      {doc.rating}
                    </span>
                    <span>• {doc.experienceYears} yrs exp</span>
                  </div>
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-300">{doc.bio}</p>
              <div className="mt-3 space-y-1 text-[11px] text-slate-400">
                <p className="flex items-center gap-1.5">
                  <Stethoscope className="h-3.5 w-3.5 text-slate-500" />
                  {doc.hospital}
                </p>
                <p className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-slate-500" />
                  {doc.city}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3">
              <span className="text-sm font-bold tabular-nums text-white">
                ${doc.consultationFee} <span className="text-[11px] font-normal text-slate-400">/ visit</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedDoctor(doc);
                  setTimeSlot(doc.availableSlots[0] || '09:00 AM');
                }}
                className="rounded-xl bg-teal-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-teal-400"
              >
                Book Slot
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Booking Form Drawer/Card */}
      {selectedDoctor && (
        <form
          onSubmit={handleBook}
          className="rounded-2xl border border-teal-500/40 bg-slate-900 p-5 shadow-xl"
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">
              Schedule Consultation with {selectedDoctor.name}
            </h3>
            <button
              type="button"
              onClick={() => setSelectedDoctor(null)}
              className="text-xs text-slate-400 hover:text-white"
            >
              Cancel
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs text-slate-400">Date</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Time Slot</label>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              >
                {selectedDoctor.availableSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Consultation Type</label>
              <select
                value={visitType}
                onChange={(e) => setVisitType(e.target.value as 'video' | 'in_person')}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              >
                <option value="video">Encrypted Video Call</option>
                <option value="in_person">In-Clinic Visit</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Reason / Symptoms</label>
              <input
                type="text"
                value={symptomsNote}
                onChange={(e) => setSymptomsNote(e.target.value)}
                placeholder="Brief clinical note..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              className="rounded-xl bg-teal-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-teal-400"
            >
              Confirm Booking (${selectedDoctor.consultationFee})
            </button>
          </div>
        </form>
      )}

      {/* My Appointments */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
          <Calendar className="h-4 w-4 text-teal-400" />
          My Scheduled Appointments
        </h3>
        {appointments.length === 0 ? (
          <p className="text-xs text-slate-400">No appointments booked yet.</p>
        ) : (
          <div className="space-y-2.5">
            {appointments.map((apt) => (
              <div
                key={apt.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs"
              >
                <div>
                  <p className="font-bold text-white">
                    {apt.doctorName}{' '}
                    <span className="font-normal text-teal-400">({apt.doctorSpecialization})</span>
                  </p>
                  <p className="mt-0.5 flex items-center gap-2 text-slate-400">
                    <Clock className="h-3.5 w-3.5" />
                    {apt.date} at {apt.timeSlot} • {apt.type === 'video' ? 'Video Visit' : 'Clinic'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      apt.status === 'confirmed'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : apt.status === 'cancelled'
                        ? 'bg-rose-500/15 text-rose-300'
                        : 'bg-slate-700 text-slate-200'
                    }`}
                  >
                    {apt.status.toUpperCase()}
                  </span>
                  {apt.status === 'confirmed' && apt.type === 'video' && onJoinVideo && (
                    <button
                      type="button"
                      onClick={onJoinVideo}
                      className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:bg-sky-400"
                    >
                      <Video className="h-3 w-3" />
                      Join
                    </button>
                  )}
                  {apt.status === 'confirmed' && (
                    <button
                      type="button"
                      onClick={() => handleCancel(apt.id)}
                      className="rounded-lg border border-slate-700 px-2.5 py-1 text-[11px] text-slate-300 hover:border-rose-500/40 hover:text-rose-300"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
