import React, { useEffect, useState } from 'react';
import { CheckCircle2, Droplet, HeartHandshake } from 'lucide-react';
import { BloodDonor, BloodRequest, User } from '../../types';
import { api } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';

interface DonorDashboardProps {
  user: User;
}

export const DonorDashboard: React.FC<DonorDashboardProps> = ({ user }) => {
  const { notify } = useNotifications();
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [donorProfile, setDonorProfile] = useState<BloodDonor | null>(null);
  const [pledgeMsg, setPledgeMsg] = useState('En route to the transfusion center.');
  const [eta, setEta] = useState('Within 30 minutes');
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const [reqs, donors] = await Promise.all([api.getBloodRequests(), api.getBloodDonors()]);
      setRequests(reqs);
      const match = donors.find(
        (d) => d.email.toLowerCase() === user.email.toLowerCase()
      ) || donors[0];
      setDonorProfile(match || null);
    } catch {}
  };

  useEffect(() => {
    loadData();
  }, [user.email]);

  const toggleAvailability = async () => {
    if (!donorProfile) return;
    try {
      const updated = await api.toggleDonorAvailability(
        donorProfile.id,
        !donorProfile.isAvailable
      );
      setDonorProfile(updated);
      notify({
        title: 'Donor Availability Updated',
        message: updated.isAvailable
          ? 'You are now marked available for blood donation alerts.'
          : 'You are now marked unavailable.',
        type: 'info',
      });
    } catch {}
  };

  const acceptRequest = async (reqId: string) => {
    setFeedback(null);
    try {
      const res = await api.acceptBloodRequest(reqId, {
        donorId: donorProfile?.id || user.id,
        donorName: user.name,
        donorPhone: user.phone,
        donorBloodGroup: user.bloodGroup || donorProfile?.bloodGroup || 'O-',
        unitsPledged: 1,
        estimatedArrival: eta,
        message: pledgeMsg,
      });
      setRequests((prev) => prev.map((r) => (r.id === reqId ? res.request : r)));
      const msg = `Pledge confirmed for ${res.request.patientName} at ${res.request.hospitalName}.`;
      setFeedback(msg);
      notify({ title: 'Blood Pledge Confirmed', message: msg, type: 'success' });
    } catch {}
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-semibold text-rose-400">
            <Droplet className="h-4 w-4" />
            Verified Blood Donor Portal
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white">{user.name}</h1>
          <p className="text-xs text-slate-400">
            Blood Group:{' '}
            <span className="font-bold text-rose-300">
              {user.bloodGroup || donorProfile?.bloodGroup || 'O-'}
            </span>{' '}
            • City: {user.city || 'New Delhi, Delhi'}
          </p>
        </div>

        {donorProfile && (
          <button
            type="button"
            onClick={toggleAvailability}
            className={`rounded-xl px-4 py-2.5 text-xs font-bold transition ${
              donorProfile.isAvailable
                ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                : 'border border-slate-700 bg-slate-800 text-slate-300'
            }`}
          >
            {donorProfile.isAvailable ? 'Status: Available to Donate' : 'Status: Unavailable'}
          </button>
        )}
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs text-slate-400">Your Response Message</label>
          <input
            type="text"
            value={pledgeMsg}
            onChange={(e) => setPledgeMsg(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-400">Estimated Arrival</label>
          <input
            type="text"
            value={eta}
            onChange={(e) => setEta(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          />
        </div>
      </div>

      <div className="space-y-3">
        {requests.map((req) => (
          <div
            key={req.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-rose-500/20 px-2.5 py-1 text-xs font-bold text-rose-300">
                  {req.bloodGroup}
                </span>
                <h2 className="text-sm font-bold text-white">{req.patientName}</h2>
                <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-amber-300">
                  {req.urgency}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {req.hospitalName} ({req.city}) • {req.unitsNeeded} units needed •{' '}
                {req.pledgedDonors.length} pledge(s)
              </p>
            </div>
            <button
              type="button"
              onClick={() => acceptRequest(req.id)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500"
            >
              <HeartHandshake className="h-4 w-4" />
              Accept & Pledge 1 Unit
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
