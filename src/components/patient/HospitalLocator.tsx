import React, { useEffect, useState } from 'react';
import { BedDouble, Building2, CheckCircle2, MapPin, Phone, Search } from 'lucide-react';
import { Hospital, User } from '../../types';
import { api } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';

interface HospitalLocatorProps {
  user: User;
}

export const HospitalLocator: React.FC<HospitalLocatorProps> = ({ user }) => {
  const { notify } = useNotifications();
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [search, setSearch] = useState('');
  const [emergencyOnly, setEmergencyOnly] = useState(false);
  const [reservationPass, setReservationPass] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadHospitals = async () => {
    try {
      const list = await api.getHospitals({ search, emergencyOnly });
      setHospitals(list);
    } catch {}
  };

  useEffect(() => {
    loadHospitals();
  }, [search, emergencyOnly]);

  const handleReserve = async (hospitalId: string, bedType: string) => {
    setError(null);
    setReservationPass(null);
    try {
      const res = await api.reserveHospitalBed(hospitalId, {
        bedType,
        patientName: user.name,
        patientPhone: user.phone,
        urgency: 'high',
      });
      const msg = `Bed Pass ${res.passId} reserved (${res.bedType.toUpperCase()}) at ${res.hospitalName}.`;
      setReservationPass(msg);
      notify({ title: 'Hospital Bed Reserved', message: msg, type: 'success' });
      loadHospitals();
    } catch (err: any) {
      setError(err.message || 'Bed reservation failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">Hospital Locator & Live Bed Vacancy</h2>
          <p className="text-xs text-slate-400">
            Track real-time ICU, Oxygen, Ventilator, and General ward capacity and reserve a bed
            pass.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search hospital or specialty..."
              className="rounded-xl border border-slate-700 bg-slate-900 py-2 pr-3 pl-9 text-xs text-white"
            />
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-200">
            <input
              type="checkbox"
              checked={emergencyOnly}
              onChange={(e) => setEmergencyOnly(e.target.checked)}
              className="accent-teal-400"
            />
            24/7 Emergency Only
          </label>
        </div>
      </div>

      {reservationPass && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{reservationPass}</span>
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {hospitals.map((h) => (
          <div key={h.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-2 text-base font-bold text-white">
                  <Building2 className="h-4 w-4 text-teal-400" />
                  {h.name}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                  <MapPin className="h-3.5 w-3.5" />
                  {h.address} ({h.distanceKm} km)
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
                  <Phone className="h-3.5 w-3.5" />
                  {h.phone}
                </p>
              </div>
              {h.isEmergency24x7 && (
                <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300">
                  24/7 ER
                </span>
              )}
            </div>

            <div className="mt-4 grid grid-cols-4 gap-2 text-center text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <p className="text-[11px] text-slate-400">ICU</p>
                <p className="mt-0.5 text-base font-bold tabular-nums text-rose-300">
                  {h.icuBedsAvailable}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <p className="text-[11px] text-slate-400">Oxygen</p>
                <p className="mt-0.5 text-base font-bold tabular-nums text-sky-300">
                  {h.oxygenBedsAvailable}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <p className="text-[11px] text-slate-400">Ventilator</p>
                <p className="mt-0.5 text-base font-bold tabular-nums text-amber-300">
                  {h.ventilatorBedsAvailable}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <p className="text-[11px] text-slate-400">General</p>
                <p className="mt-0.5 text-base font-bold tabular-nums text-emerald-300">
                  {h.generalBedsAvailable}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {(['icu', 'oxygen', 'general'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleReserve(h.id, type)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white transition hover:border-teal-400 hover:text-teal-300"
                >
                  <BedDouble className="h-3.5 w-3.5" />
                  Reserve {type.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
