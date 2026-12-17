import React, { useEffect, useState } from 'react';
import {
  Activity,
  Building2,
  Plus,
  ShieldCheck,
  Stethoscope,
  Trash2,
  Users,
} from 'lucide-react';
import {
  AuditLog,
  Doctor,
  MedicineShop,
  PlatformStats,
  User,
} from '../../types';
import { api } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';

interface AdminDashboardProps {
  user: User;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ user }) => {
  const { notify } = useNotifications();
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [shops, setShops] = useState<MedicineShop[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // New doctor form
  const [docName, setDocName] = useState('');
  const [docSpec, setDocSpec] = useState('Cardiology');
  const [docCity, setDocCity] = useState('Bengaluru, Karnataka');
  const [docFee, setDocFee] = useState(95);

  // New pharmacy form
  const [shopName, setShopName] = useState('');
  const [shopCity, setShopCity] = useState('Bengaluru, Karnataka');

  const loadAll = async () => {
    try {
      const [st, d, s, u, l] = await Promise.all([
        api.getStats(),
        api.getDoctors(),
        api.getMedicineShops(),
        api.getUsers(),
        api.getAuditLogs(),
      ]);
      setStats(st);
      setDoctors(d);
      setShops(s);
      setUsers(u);
      setAuditLogs(l);
    } catch {}
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleAddDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName.trim()) return;
    try {
      const created = await api.createDoctor({
        name: docName.trim(),
        specialization: docSpec,
        city: docCity,
        consultationFee: docFee,
      });
      notify({
        title: 'Doctor Added',
        message: `${created.name} (${created.specialization}) added to registry.`,
        type: 'success',
      });
      setDocName('');
      loadAll();
    } catch {}
  };

  const handleDeleteDoctor = async (id: string) => {
    try {
      await api.deleteDoctor(id);
      notify({ title: 'Doctor Removed', message: 'Physician removed from directory.', type: 'info' });
      loadAll();
    } catch {}
  };

  const handleAddShop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopName.trim()) return;
    try {
      const created = await api.createMedicineShop({
        name: shopName.trim(),
        city: shopCity,
      });
      notify({
        title: 'Pharmacy Added',
        message: `${created.name} (${created.city}) added to dispensary list.`,
        type: 'success',
      });
      setShopName('');
      loadAll();
    } catch {}
  };

  const handleDeleteShop = async (id: string) => {
    try {
      await api.deleteMedicineShop(id);
      notify({ title: 'Pharmacy Removed', message: 'Dispensary removed from database.', type: 'info' });
      loadAll();
    } catch {}
  };

  const handleDeleteUser = async (id: string) => {
    if (id === user.id) return;
    try {
      await api.deleteUser(id);
      notify({ title: 'User Removed', message: 'User account removed from platform.', type: 'info' });
      loadAll();
    } catch {}
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
          <ShieldCheck className="h-4 w-4" />
          Master Administration & HIPAA Audit Console
        </p>
        <h1 className="mt-1 text-2xl font-bold text-white">{user.name}</h1>
      </div>

      {stats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
            <p className="text-xs text-slate-400">Total Patients</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-white">{stats.totalPatients}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
            <p className="text-xs text-slate-400">Verified Doctors</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-teal-300">
              {stats.verifiedDoctorsCount} / {stats.totalDoctors}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
            <p className="text-xs text-slate-400">Platform Orders</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-white">{stats.totalOrders}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
            <p className="text-xs text-slate-400">Cumulative Revenue</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-300">
              ${stats.totalRevenue.toLocaleString()}
            </p>
          </div>
        </div>
      )}

      {/* Doctors & Pharmacies Registry */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <Stethoscope className="h-4 w-4 text-sky-400" />
            Doctors Database ({doctors.length})
          </h2>
          <form onSubmit={handleAddDoctor} className="grid gap-2 sm:grid-cols-4">
            <input
              type="text"
              required
              value={docName}
              onChange={(e) => setDocName(e.target.value)}
              placeholder="Dr. Full Name"
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white sm:col-span-2"
            />
            <input
              type="text"
              value={docSpec}
              onChange={(e) => setDocSpec(e.target.value)}
              placeholder="Specialty"
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-sky-400"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
            <input
              type="text"
              value={docCity}
              onChange={(e) => setDocCity(e.target.value)}
              placeholder="City"
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white sm:col-span-2"
            />
            <input
              type="number"
              value={docFee}
              onChange={(e) => setDocFee(Number(e.target.value))}
              placeholder="Fee ($)"
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white sm:col-span-2"
            />
          </form>

          <div className="max-h-60 space-y-2 overflow-y-auto">
            {doctors.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs"
              >
                <div>
                  <p className="font-bold text-white">{d.name}</p>
                  <p className="text-slate-400">
                    {d.specialization} • {d.city} • ${d.consultationFee}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteDoctor(d.id)}
                  aria-label={`Remove ${d.name}`}
                  className="rounded p-1.5 text-slate-400 hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <Building2 className="h-4 w-4 text-violet-400" />
            Pharmacy Dispensaries ({shops.length})
          </h2>
          <form onSubmit={handleAddShop} className="grid gap-2 sm:grid-cols-3">
            <input
              type="text"
              required
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              placeholder="Pharmacy Name"
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
            />
            <input
              type="text"
              value={shopCity}
              onChange={(e) => setShopCity(e.target.value)}
              placeholder="City"
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-violet-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-violet-400"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Shop
            </button>
          </form>

          <div className="max-h-60 space-y-2 overflow-y-auto">
            {shops.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs"
              >
                <div>
                  <p className="font-bold text-white">{s.name}</p>
                  <p className="text-slate-400">
                    {s.city} • {s.licenseNumber}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteShop(s.id)}
                  aria-label={`Remove ${s.name}`}
                  className="rounded p-1.5 text-slate-400 hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* User Directory & Audit Logs */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
            <Users className="h-4 w-4 text-teal-400" />
            Registered Accounts ({users.length})
          </h2>
          <div className="max-h-64 space-y-2 overflow-y-auto">
            {users.map((u) => (
              <div
                key={u.id}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs"
              >
                <div>
                  <p className="font-bold text-white">{u.name}</p>
                  <p className="text-slate-400">
                    {u.email} • <span className="uppercase text-teal-300">{u.role}</span>
                  </p>
                </div>
                {u.id !== user.id && (
                  <button
                    type="button"
                    onClick={() => handleDeleteUser(u.id)}
                    aria-label={`Delete ${u.name}`}
                    className="rounded p-1.5 text-slate-400 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
            <Activity className="h-4 w-4 text-amber-400" />
            Live Security & Audit Logs
          </h2>
          <div className="max-h-64 space-y-2 overflow-y-auto">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold text-amber-300">
                    {log.action}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <p className="mt-0.5 text-slate-300">{log.details}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
