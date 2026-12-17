import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, FileSignature, Stethoscope, Video } from 'lucide-react';
import { Appointment, Prescription, User } from '../../types';
import { api } from '../../services/api';
import { VideoConsultationRoom } from '../patient/VideoConsultationRoom';
import { useNotifications } from '../../context/NotificationContext';

interface DoctorDashboardProps {
  user: User;
}

export const DoctorDashboard: React.FC<DoctorDashboardProps> = ({ user }) => {
  const { notify } = useNotifications();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [showVideo, setShowVideo] = useState(false);

  // New Rx state
  const [patientName, setPatientName] = useState('Aarav Sharma');
  const [diagnosisNotes, setDiagnosisNotes] = useState('');
  const [medicineName, setMedicineName] = useState('');
  const [dosage, setDosage] = useState('20 mg');
  const [frequency, setFrequency] = useState('Once daily');
  const [duration, setDuration] = useState('30 days');
  const [advice, setAdvice] = useState('');
  const [rxStatus, setRxStatus] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.getAppointments(), api.getPrescriptions()])
      .then(([apts, rxs]) => {
        setAppointments(apts);
        setPrescriptions(rxs);
      })
      .catch(() => {});
  }, []);

  const updateApt = async (id: string, status: Appointment['status']) => {
    try {
      const updated = await api.updateAppointmentStatus(id, status, user.id);
      setAppointments((prev) => prev.map((a) => (a.id === id ? updated : a)));
      notify({
        title: 'Appointment Updated',
        message: `${updated.patientName} visit marked as ${updated.status}.`,
        type: status === 'cancelled' ? 'warning' : 'success',
      });
    } catch {}
  };

  const issuePrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!medicineName.trim()) return;
    setRxStatus(null);
    try {
      const rx = await api.createPrescription({
        patientId: 'user-patient-1',
        patientName,
        doctorId: user.id,
        doctorName: user.name,
        diagnosisNotes,
        advice,
        items: [
          {
            medicineName: medicineName.trim(),
            dosage,
            frequency,
            duration,
            instructions: 'Take as directed by physician.',
          },
        ],
      });
      setPrescriptions((prev) => [rx, ...prev]);
      const msg = `Signed e-Prescription ${rx.id} issued (${rx.digitalSignature.slice(0, 28)}...).`;
      setRxStatus(msg);
      notify({ title: 'Prescription Issued', message: msg, type: 'success' });
      setMedicineName('');
      setDiagnosisNotes('');
      setAdvice('');
    } catch {}
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-semibold text-sky-400">
            <Stethoscope className="h-4 w-4" />
            Clinician Command Console
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white">{user.name}</h1>
          <p className="text-xs text-slate-400">
            {user.specialization || 'Board Certified Physician'} • License:{' '}
            {user.licenseNumber || 'VERIFIED-MD'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowVideo(!showVideo)}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-sky-400"
        >
          <Video className="h-4 w-4" />
          {showVideo ? 'Back to Clinical Queue' : 'Open Telehealth Room'}
        </button>
      </div>

      {showVideo ? (
        <VideoConsultationRoom user={user} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Consultation Queue */}
          <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-5 lg:col-span-6">
            <h2 className="flex items-center gap-2 text-sm font-bold text-white">
              <Calendar className="h-4 w-4 text-sky-400" />
              Patient Consultation Queue
            </h2>
            <div className="space-y-3">
              {appointments.map((apt) => (
                <div
                  key={apt.id}
                  className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{apt.patientName}</span>
                    <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-semibold text-sky-300">
                      {apt.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-400">
                    {apt.date} • {apt.timeSlot} ({apt.type})
                  </p>
                  <p className="mt-1 text-slate-300">{apt.symptomsNote}</p>
                  {apt.status === 'confirmed' && (
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => updateApt(apt.id, 'completed')}
                        className="rounded-lg bg-emerald-500 px-3 py-1 font-bold text-slate-950 hover:bg-emerald-400"
                      >
                        Mark Completed
                      </button>
                      <button
                        type="button"
                        onClick={() => updateApt(apt.id, 'cancelled')}
                        className="rounded-lg border border-slate-700 px-3 py-1 text-slate-300 hover:border-rose-500/40"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Digital Prescription Generator */}
          <div className="space-y-4 lg:col-span-6">
            <form
              onSubmit={issuePrescription}
              className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-5"
            >
              <h2 className="flex items-center gap-2 text-sm font-bold text-white">
                <FileSignature className="h-4 w-4 text-teal-400" />
                Issue Digitally Signed e-Prescription
              </h2>
              {rxStatus && (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-xs text-emerald-200">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{rxStatus}</span>
                </div>
              )}
              <input
                type="text"
                required
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="Patient Name"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                required
                value={diagnosisNotes}
                onChange={(e) => setDiagnosisNotes(e.target.value)}
                placeholder="Clinical assessment / diagnosis notes"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={medicineName}
                  onChange={(e) => setMedicineName(e.target.value)}
                  placeholder="Medication name"
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={dosage}
                  onChange={(e) => setDosage(e.target.value)}
                  placeholder="Dosage"
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  placeholder="Frequency"
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="Duration"
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>
              <input
                type="text"
                value={advice}
                onChange={(e) => setAdvice(e.target.value)}
                placeholder="Lifestyle & follow-up advice"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-teal-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-teal-400"
              >
                Sign & Transmit Prescription
              </button>
            </form>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <h3 className="mb-3 text-sm font-bold text-white">Recent Signed Prescriptions</h3>
              <div className="space-y-2.5">
                {prescriptions.map((rx) => (
                  <div
                    key={rx.id}
                    className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs"
                  >
                    <p className="font-bold text-white">
                      {rx.patientName} • {rx.date}
                    </p>
                    <p className="mt-0.5 text-slate-300">{rx.diagnosisNotes}</p>
                    <p className="mt-1 font-mono text-[10px] text-emerald-400">
                      {rx.digitalSignature}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
