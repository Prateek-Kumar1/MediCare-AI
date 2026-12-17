import React, { useEffect, useState } from 'react';
import { Bell, CheckCircle2, Circle, Flame, Plus } from 'lucide-react';
import { MedicationReminder, User } from '../../types';
import { api } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';

interface MedicationRemindersProps {
  user: User;
}

export const MedicationReminders: React.FC<MedicationRemindersProps> = ({ user }) => {
  const { notify } = useNotifications();
  const [reminders, setReminders] = useState<MedicationReminder[]>([]);
  const [medicineName, setMedicineName] = useState('');
  const [dosage, setDosage] = useState('');
  const [time, setTime] = useState('08:00 AM');
  const [timeSlot, setTimeSlot] = useState('morning');
  const [beforeMeal, setBeforeMeal] = useState(false);

  useEffect(() => {
    api.getReminders(user.id).then(setReminders).catch(() => {});
  }, [user.id]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!medicineName.trim() || !dosage.trim()) return;
    try {
      const created = await api.createReminder({
        patientId: user.id,
        medicineName: medicineName.trim(),
        dosage: dosage.trim(),
        time,
        timeSlot,
        beforeMeal,
        frequency: 'Daily',
      });
      setReminders((prev) => [created, ...prev]);
      notify({
        title: 'Medication Alarm Added',
        message: `${created.medicineName} (${created.dosage}) scheduled for ${created.time}.`,
        type: 'success',
      });
      setMedicineName('');
      setDosage('');
    } catch {}
  };

  const handleToggle = async (id: string) => {
    try {
      const updated = await api.toggleReminder(id);
      setReminders((prev) => prev.map((r) => (r.id === id ? updated : r)));
      notify({
        title: updated.takenToday ? 'Dose Logged' : 'Dose Unmarked',
        message: `${updated.medicineName} marked as ${updated.takenToday ? 'taken' : 'pending'} (${updated.streakDays}d streak).`,
        type: updated.takenToday ? 'success' : 'info',
      });
    } catch {}
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">Medication Compliance & Pill Reminders</h2>
        <p className="text-xs text-slate-400">
          Track daily doses, meal timing, and adherence streaks.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:grid-cols-5"
      >
        <input
          type="text"
          required
          value={medicineName}
          onChange={(e) => setMedicineName(e.target.value)}
          placeholder="Medicine name..."
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
        />
        <input
          type="text"
          required
          value={dosage}
          onChange={(e) => setDosage(e.target.value)}
          placeholder="Dosage (e.g. 20 mg)"
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
        />
        <select
          value={timeSlot}
          onChange={(e) => setTimeSlot(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
        >
          <option value="morning">Morning</option>
          <option value="afternoon">Afternoon</option>
          <option value="evening">Evening</option>
          <option value="night">Night</option>
        </select>
        <input
          type="text"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          placeholder="08:00 AM"
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-teal-400"
        >
          <Plus className="h-4 w-4" />
          Add Alarm
        </button>
        <label className="inline-flex items-center gap-2 text-xs text-slate-300 sm:col-span-5">
          <input
            type="checkbox"
            checked={beforeMeal}
            onChange={(e) => setBeforeMeal(e.target.checked)}
            className="accent-teal-400"
          />
          Take before meal (empty stomach)
        </label>
      </form>

      <div className="grid gap-3 md:grid-cols-2">
        {reminders.map((rem) => (
          <button
            key={rem.id}
            type="button"
            onClick={() => handleToggle(rem.id)}
            className={`flex items-center justify-between rounded-2xl border p-4 text-left transition ${
              rem.takenToday
                ? 'border-emerald-500/40 bg-emerald-500/10'
                : 'border-slate-800 bg-slate-900 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-3">
              {rem.takenToday ? (
                <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-400" />
              ) : (
                <Circle className="h-6 w-6 shrink-0 text-slate-500" />
              )}
              <div>
                <p className="text-sm font-bold text-white">
                  {rem.medicineName} <span className="text-xs text-teal-300">({rem.dosage})</span>
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
                  <Bell className="h-3.5 w-3.5" />
                  {rem.time} ({rem.timeSlot}) • {rem.beforeMeal ? 'Before meal' : 'With/after meal'}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold tabular-nums text-amber-300">
              <Flame className="h-3.5 w-3.5" />
              {rem.streakDays}d
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
