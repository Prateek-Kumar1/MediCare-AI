import React, { useEffect, useState } from 'react';
import { FileText, Lock, Plus, Trash2 } from 'lucide-react';
import { MedicalRecord, User } from '../../types';
import { api } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';

interface HealthRecordsVaultProps {
  user: User;
}

export const HealthRecordsVault: React.FC<HealthRecordsVaultProps> = ({ user }) => {
  const { notify } = useNotifications();
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [title, setTitle] = useState('');
  const [recordType, setRecordType] = useState('lab_report');
  const [fileName, setFileName] = useState('');
  const [doctorNotes, setDoctorNotes] = useState('');

  useEffect(() => {
    api.getRecords(user.id).then(setRecords).catch(() => {});
  }, [user.id]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const created = await api.createRecord({
        patientId: user.id,
        title: title.trim(),
        recordType,
        fileName: fileName.trim() || `${title.trim().replace(/\s+/g, '_')}.pdf`,
        doctorNotes: doctorNotes.trim(),
      });
      setRecords((prev) => [created, ...prev]);
      notify({
        title: 'Record Encrypted & Stored',
        message: `"${created.title}" stored in your AES-GCM-256 Health Vault.`,
        type: 'success',
      });
      setTitle('');
      setFileName('');
      setDoctorNotes('');
    } catch {}
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteRecord(id);
      setRecords((prev) => prev.filter((r) => r.id !== id));
      notify({
        title: 'Record Removed',
        message: 'Medical record permanently deleted from vault.',
        type: 'info',
      });
    } catch {}
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">Encrypted Health Records Vault</h2>
        <p className="text-xs text-slate-400">
          AES-GCM-256 tagged clinical documents, radiology studies, ECGs, and discharge summaries.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:grid-cols-4"
      >
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Document title..."
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
        />
        <select
          value={recordType}
          onChange={(e) => setRecordType(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
        >
          <option value="lab_report">Lab Report</option>
          <option value="prescription">Prescription</option>
          <option value="radiology">Radiology</option>
          <option value="ecg">ECG</option>
          <option value="discharge_summary">Discharge Summary</option>
        </select>
        <input
          type="text"
          value={fileName}
          onChange={(e) => setFileName(e.target.value)}
          placeholder="File name (e.g. Lab.pdf)"
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-teal-400"
        >
          <Plus className="h-4 w-4" />
          Encrypt & Store
        </button>
        <input
          type="text"
          value={doctorNotes}
          onChange={(e) => setDoctorNotes(e.target.value)}
          placeholder="Optional clinical summary or physician notes..."
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white sm:col-span-4"
        />
      </form>

      <div className="space-y-3">
        {records.map((rec) => (
          <div
            key={rec.id}
            className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">{rec.title}</h3>
                <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] uppercase text-slate-300">
                  {rec.recordType.replace('_', ' ')}
                </span>
              </div>
              <p className="text-xs text-slate-300">{rec.doctorNotes || 'Encrypted clinical file.'}</p>
              <p className="flex items-center gap-2 font-mono text-[11px] text-emerald-400">
                <Lock className="h-3 w-3" />
                {rec.encryptionTag} • {rec.fileName} ({rec.date})
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(rec.id)}
              aria-label={`Delete ${rec.title}`}
              className="rounded-lg border border-slate-700 p-2 text-slate-400 hover:border-rose-500/40 hover:text-rose-400"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
