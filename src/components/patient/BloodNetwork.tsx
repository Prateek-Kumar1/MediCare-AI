import React, { useEffect, useState } from 'react';
import { Droplet, MapPin, Phone, PlusCircle } from 'lucide-react';
import { BloodDonor, BloodRequest, User } from '../../types';
import { api } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';

interface BloodNetworkProps {
  user: User;
}

export const BloodNetwork: React.FC<BloodNetworkProps> = ({ user }) => {
  const { notify } = useNotifications();
  const [donors, setDonors] = useState<BloodDonor[]>([]);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [bloodGroupFilter, setBloodGroupFilter] = useState('All');

  // New request state
  const [patientName, setPatientName] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O-');
  const [unitsNeeded, setUnitsNeeded] = useState(2);
  const [hospitalName, setHospitalName] = useState('AIIMS (All India Institute of Medical Sciences), New Delhi');
  const [contactPhone, setContactPhone] = useState(user.phone || '+91 11 2658 8500');
  const [urgency, setUrgency] = useState('high');

  const loadData = async () => {
    try {
      const [d, r] = await Promise.all([
        api.getBloodDonors({ bloodGroup: bloodGroupFilter }),
        api.getBloodRequests(),
      ]);
      setDonors(d);
      setRequests(r);
    } catch {}
  };

  useEffect(() => {
    loadData();
  }, [bloodGroupFilter]);

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim()) return;
    try {
      const created = await api.createBloodRequest({
        requesterId: user.id,
        requesterName: user.name,
        patientName,
        bloodGroup,
        unitsNeeded,
        hospitalName,
        city: user.city || 'New Delhi, Delhi',
        urgency,
        contactPhone,
      });
      setRequests((prev) => [created, ...prev]);
      notify({
        title: 'Blood SOS Broadcasted',
        message: `Urgent ${created.bloodGroup} request (${created.unitsNeeded} units) sent for ${created.hospitalName}.`,
        type: 'success',
      });
      setPatientName('');
    } catch {}
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">Emergency Blood Donor Network</h2>
          <p className="text-xs text-slate-400">
            Locate verified nearby blood donors and broadcast urgent hospital transfusion requests.
          </p>
        </div>

        <select
          value={bloodGroupFilter}
          onChange={(e) => setBloodGroupFilter(e.target.value)}
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
        >
          <option value="All">All Blood Groups</option>
          {['O-', 'O+', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
            <option key={bg} value={bg}>
              {bg}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Broadcast Form */}
        <form
          onSubmit={handleBroadcast}
          className="space-y-3 rounded-2xl border border-rose-500/30 bg-slate-900 p-5 lg:col-span-4"
        >
          <h3 className="flex items-center gap-2 text-sm font-bold text-white">
            <PlusCircle className="h-4 w-4 text-rose-400" />
            Broadcast Urgent Blood Request
          </h3>
          <input
            type="text"
            required
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
            placeholder="Patient Name / Case ID"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            >
              {['O-', 'O+', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              max={10}
              value={unitsNeeded}
              onChange={(e) => setUnitsNeeded(Number(e.target.value))}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            />
          </div>
          <input
            type="text"
            required
            value={hospitalName}
            onChange={(e) => setHospitalName(e.target.value)}
            placeholder="Hospital Name"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={urgency}
              onChange={(e) => setUrgency(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            >
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="moderate">Moderate</option>
            </select>
            <input
              type="text"
              required
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="Contact Phone"
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-rose-600 py-2.5 text-xs font-bold text-white hover:bg-rose-500"
          >
            Broadcast SOS Request
          </button>
        </form>

        {/* Active Requests & Nearby Donors */}
        <div className="space-y-4 lg:col-span-8">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <h3 className="mb-3 text-sm font-bold text-white">Active Hospital Blood Requests</h3>
            <div className="space-y-3">
              {requests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-rose-500/20 px-2.5 py-1 font-bold text-rose-300">
                        {req.bloodGroup}
                      </span>
                      <span className="font-bold text-white">{req.patientName}</span>
                    </div>
                    <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                      {req.unitsNeeded} units • {req.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="mt-1.5 text-slate-400">
                    {req.hospitalName} ({req.city}) • Pledges: {req.pledgedDonors.length}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <h3 className="mb-3 text-sm font-bold text-white">Verified Nearby Donors</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {donors.map((d) => (
                <div
                  key={d.id}
                  className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{d.name}</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2 py-0.5 font-bold text-rose-300">
                      <Droplet className="h-3 w-3" />
                      {d.bloodGroup}
                    </span>
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-slate-400">
                    <MapPin className="h-3.5 w-3.5" />
                    {d.city} ({d.distanceKm} km away)
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-slate-400">
                    <Phone className="h-3.5 w-3.5" />
                    {d.phone}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
