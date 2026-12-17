import React, { useState } from 'react';
import { CheckCircle2, FilePlus2, Save, ShieldAlert, UserCheck } from 'lucide-react';
import { User } from '../../types';
import { api } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';

interface PatientMedicalProfileProps {
  user: User;
  onUserUpdated: (u: User) => void;
}

export const PatientMedicalProfile: React.FC<PatientMedicalProfileProps> = ({
  user,
  onUserUpdated,
}) => {
  const { notify } = useNotifications();
  const [name, setName] = useState(user.name || '');
  const [email, setEmail] = useState(user.email || '');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState(user.phone || '');
  const [city, setCity] = useState(user.city || '');
  const [address, setAddress] = useState(user.address || '');
  const [bloodGroup, setBloodGroup] = useState(user.bloodGroup || 'O+');
  const [dateOfBirth, setDateOfBirth] = useState(user.dateOfBirth || '1990-01-01');
  const [gender, setGender] = useState(user.gender || 'Other');
  const [chronicConditions, setChronicConditions] = useState(
    (user.chronicConditions || []).join(', ')
  );
  const [allergies, setAllergies] = useState((user.allergies || []).join(', '));
  const [currentMedications, setCurrentMedications] = useState(
    (user.currentMedications || []).join(', ')
  );
  const [pastSurgeries, setPastSurgeries] = useState((user.pastSurgeries || []).join(', '));
  const [familyHistory, setFamilyHistory] = useState((user.familyHistory || []).join(', '));
  const [insuranceProvider, setInsuranceProvider] = useState(user.insuranceProvider || '');
  const [insurancePolicyNumber, setInsurancePolicyNumber] = useState(
    user.insurancePolicyNumber || ''
  );
  const [emergencyContactName, setEmergencyContactName] = useState(user.emergencyContactName || '');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState(
    user.emergencyContactPhone || ''
  );
  const [emergencyContactRelation, setEmergencyContactRelation] = useState(
    user.emergencyContactRelation || ''
  );

  // Optional record attachment
  const [recordTitle, setRecordTitle] = useState('');
  const [recordType, setRecordType] = useState('lab_report');
  const [recordNotes, setRecordNotes] = useState('');
  const [recordFileName, setRecordFileName] = useState('');

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const splitCsv = (val: string) =>
    val
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const res = await api.savePatientMedicalProfile({
        email,
        password: password || undefined,
        name,
        phone,
        city,
        address,
        bloodGroup,
        dateOfBirth,
        gender,
        chronicConditions: splitCsv(chronicConditions),
        allergies: splitCsv(allergies),
        currentMedications: splitCsv(currentMedications),
        pastSurgeries: splitCsv(pastSurgeries),
        familyHistory: splitCsv(familyHistory),
        insuranceProvider,
        insurancePolicyNumber,
        emergencyContactName,
        emergencyContactPhone,
        emergencyContactRelation,
        newRecord: recordTitle.trim()
          ? {
              title: recordTitle.trim(),
              recordType,
              doctorNotes: recordNotes,
              fileName: recordFileName || 'Patient_Attachment.pdf',
            }
          : undefined,
      });

      onUserUpdated(res.user);
      const confirmationText = res.record
        ? `Profile saved and encrypted record "${res.record.title}" added to your Vault.`
        : 'Comprehensive patient medical profile saved.';
      setMessage(confirmationText);
      notify({ title: 'Medical Profile Saved', message: confirmationText, type: 'success' });
      setRecordTitle('');
      setRecordNotes('');
      setRecordFileName('');
      setPassword('');
    } catch (err: any) {
      setError(err.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">Patient Medical Profile & EHR</h2>
          <p className="text-xs text-slate-400">
            Manage authenticated demographics, clinical history, emergency contacts, and attach EHR
            records.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-teal-400 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving EHR...' : 'Save Medical Profile'}
        </button>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
        >
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-white">
            <UserCheck className="h-4 w-4 text-teal-400" />
            Demographics & Credentials
          </h3>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-400">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Email ID</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Verify / Update Password (Optional)
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Leave blank to keep current"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Blood Group</label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
              >
                {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Date of Birth</label>
              <input
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-400">Residential Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <h3 className="text-sm font-bold text-white">Clinical History & Emergency Contact</h3>

          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Chronic Conditions (comma-separated)
              </label>
              <input
                type="text"
                value={chronicConditions}
                onChange={(e) => setChronicConditions(e.target.value)}
                placeholder="Hypertension, Asthma"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Drug & Food Allergies (comma-separated)
              </label>
              <input
                type="text"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                placeholder="Penicillin, Sulfa"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Current Medications (comma-separated)
              </label>
              <input
                type="text"
                value={currentMedications}
                onChange={(e) => setCurrentMedications(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-slate-400">Past Surgeries</label>
                <input
                  type="text"
                  value={pastSurgeries}
                  onChange={(e) => setPastSurgeries(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Family Medical History</label>
                <input
                  type="text"
                  value={familyHistory}
                  onChange={(e) => setFamilyHistory(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-slate-400">Insurance Provider</label>
                <input
                  type="text"
                  value={insuranceProvider}
                  onChange={(e) => setInsuranceProvider(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Policy Number</label>
                <input
                  type="text"
                  value={insurancePolicyNumber}
                  onChange={(e) => setInsurancePolicyNumber(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs text-slate-400">Emergency Contact</label>
                <input
                  type="text"
                  value={emergencyContactName}
                  onChange={(e) => setEmergencyContactName(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Emergency Phone</label>
                <input
                  type="text"
                  value={emergencyContactPhone}
                  onChange={(e) => setEmergencyContactPhone(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Relationship</label>
                <input
                  type="text"
                  value={emergencyContactRelation}
                  onChange={(e) => setEmergencyContactRelation(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Optional New Medical Record Attachment */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
          <FilePlus2 className="h-4 w-4 text-sky-400" />
          Attach New Medical Record (Optional)
        </h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            value={recordTitle}
            onChange={(e) => setRecordTitle(e.target.value)}
            placeholder="Record title (e.g., CBC Lab Report)"
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
          />
          <select
            value={recordType}
            onChange={(e) => setRecordType(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
          >
            <option value="lab_report">Lab Report</option>
            <option value="prescription">Prescription</option>
            <option value="radiology">Radiology / X-Ray</option>
            <option value="ecg">ECG Strip</option>
            <option value="discharge_summary">Discharge Summary</option>
          </select>
          <input
            type="text"
            value={recordFileName}
            onChange={(e) => setRecordFileName(e.target.value)}
            placeholder="Attachment file name (e.g., report.pdf)"
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
          />
        </div>
        <textarea
          rows={2}
          value={recordNotes}
          onChange={(e) => setRecordNotes(e.target.value)}
          placeholder="Clinical notes or physician remarks..."
          className="mt-3 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
        />
      </div>
    </form>
  );
};
