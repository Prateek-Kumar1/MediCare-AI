import React, { useEffect, useState } from 'react';
import {
  Activity,
  Brain,
  Building2,
  Calendar,
  Droplet,
  FileText,
  HeartPulse,
  Pill,
  ScanLine,
  ShieldCheck,
  Stethoscope,
  Video,
} from 'lucide-react';
import { Appointment, MedicalRecord, MedicationReminder, Order, User } from '../../types';
import { api } from '../../services/api';

interface PatientOverviewProps {
  user: User;
  onNavigate: (tab: string) => void;
}

export const PatientOverview: React.FC<PatientOverviewProps> = ({ user, onNavigate }) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [reminders, setReminders] = useState<MedicationReminder[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    Promise.all([
      api.getAppointments({ patientId: user.id }),
      api.getRecords(user.id),
      api.getReminders(user.id),
      api.getOrders(user.id),
    ])
      .then(([apts, recs, rems, ords]) => {
        setAppointments(apts);
        setRecords(recs);
        setReminders(rems);
        setOrders(ords);
      })
      .catch(() => {});
  }, [user.id]);

  const takenCount = reminders.filter((r) => r.takenToday).length;
  const upcomingApt = appointments.find((a) => a.status === 'confirmed');

  const quickActions = [
    {
      id: 'heart-ml',
      title: 'Heart Risk ML',
      subtitle: '13-biomarker UCI Cleveland model',
      icon: <HeartPulse className="h-5 w-5 text-rose-400" />,
      accent: 'hover:border-rose-500/40',
    },
    {
      id: 'symptoms',
      title: 'AI Symptom Triage',
      subtitle: 'Clinical differential & remedies',
      icon: <Brain className="h-5 w-5 text-teal-400" />,
      accent: 'hover:border-teal-500/40',
    },
    {
      id: 'scan-ai',
      title: 'X-Ray & Lab AI',
      subtitle: 'Multimodal report interpretation',
      icon: <ScanLine className="h-5 w-5 text-sky-400" />,
      accent: 'hover:border-sky-500/40',
    },
    {
      id: 'doctors',
      title: 'Book Specialist',
      subtitle: 'Verified MDs & video slots',
      icon: <Stethoscope className="h-5 w-5 text-emerald-400" />,
      accent: 'hover:border-emerald-500/40',
    },
    {
      id: 'pharmacy',
      title: 'Pharmacy Store',
      subtitle: 'Express dispensary delivery',
      icon: <Pill className="h-5 w-5 text-violet-400" />,
      accent: 'hover:border-violet-500/40',
    },
    {
      id: 'hospitals',
      title: 'Hospital Beds',
      subtitle: 'Live ICU & trauma bed locator',
      icon: <Building2 className="h-5 w-5 text-amber-400" />,
      accent: 'hover:border-amber-500/40',
    },
    {
      id: 'blood',
      title: 'Blood Network',
      subtitle: 'Verified donors & SOS requests',
      icon: <Droplet className="h-5 w-5 text-rose-400" />,
      accent: 'hover:border-rose-500/40',
    },
    {
      id: 'records',
      title: 'Encrypted Vault',
      subtitle: 'AES-GCM-256 clinical records',
      icon: <FileText className="h-5 w-5 text-cyan-400" />,
      accent: 'hover:border-cyan-500/40',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950/40 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-semibold text-teal-400">
              <ShieldCheck className="h-4 w-4" />
              Encrypted Patient Health Workspace
            </div>
            <h1 className="text-2xl font-bold text-white">Welcome back, {user.name}</h1>
            <p className="mt-1 text-sm text-slate-300">
              Blood Group:{' '}
              <span className="font-semibold text-rose-300">{user.bloodGroup || 'O+'}</span> • City:{' '}
              <span className="font-medium text-white">{user.city || 'Bengaluru, Karnataka'}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-700"
            >
              Edit Medical Profile
            </button>
            <button
              type="button"
              onClick={() => onNavigate('video')}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-teal-400"
            >
              <Video className="h-4 w-4" />
              Join Telehealth Room
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Confirmed Visits</span>
            <Calendar className="h-4 w-4 text-teal-400" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-white">
            {appointments.filter((a) => a.status === 'confirmed').length}
          </p>
          <p className="mt-1 truncate text-xs text-slate-400">
            {upcomingApt ? `Next: ${upcomingApt.date} (${upcomingApt.timeSlot})` : 'No upcoming visit'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Today&apos;s Medications</span>
            <Pill className="h-4 w-4 text-violet-400" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-white">
            {takenCount}/{reminders.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">Doses logged today</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Vault Records</span>
            <FileText className="h-4 w-4 text-sky-400" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-white">{records.length}</p>
          <p className="mt-1 text-xs text-slate-400">AES-GCM-256 encrypted files</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Active Pharmacy Orders</span>
            <Activity className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-white">{orders.length}</p>
          <p className="mt-1 truncate text-xs text-slate-400">
            {orders[0] ? `Latest: ${orders[0].orderStatus.toUpperCase()}` : 'No orders yet'}
          </p>
        </div>
      </div>

      {/* Clinical Profile Snapshot */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="text-sm font-bold text-white">Clinical History Snapshot</h2>
          <div className="mt-4 space-y-3 text-xs">
            <div>
              <span className="font-semibold text-slate-400">Chronic Conditions:</span>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {(user.chronicConditions?.length ? user.chronicConditions : ['None recorded']).map(
                  (c) => (
                    <span
                      key={c}
                      className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-amber-200"
                    >
                      {c}
                    </span>
                  )
                )}
              </div>
            </div>
            <div>
              <span className="font-semibold text-slate-400">Known Drug Allergies:</span>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {(user.allergies?.length ? user.allergies : ['NKDA']).map((a) => (
                  <span
                    key={a}
                    className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-rose-200"
                  >
                    {a}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <span className="font-semibold text-slate-400">Current Medications:</span>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {(user.currentMedications?.length ? user.currentMedications : ['None']).map((m) => (
                  <span
                    key={m}
                    className="rounded-lg border border-teal-500/30 bg-teal-500/10 px-2.5 py-1 text-teal-200"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="text-sm font-bold text-white">Quick Clinical & Care Launchpad</h2>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {quickActions.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-left transition ${item.accent} hover:bg-slate-800/70`}
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-800">
                  {item.icon}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-white">{item.title}</p>
                  <p className="truncate text-[11px] text-slate-400">{item.subtitle}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
