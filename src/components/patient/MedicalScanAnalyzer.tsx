import React, { useState } from 'react';
import { FileImage, ScanLine, ShieldAlert, Sparkles, Upload } from 'lucide-react';
import { ScanAnalysisResult, User } from '../../types';
import { api } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';

interface MedicalScanAnalyzerProps {
  user: User;
}

export const MedicalScanAnalyzer: React.FC<MedicalScanAnalyzerProps> = ({ user }) => {
  const { notify } = useNotifications();
  const [scanType, setScanType] = useState('Chest X-Ray');
  const [patientNotes, setPatientNotes] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [mimeType, setMimeType] = useState<string>('image/png');
  const [result, setResult] = useState<ScanAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMimeType(file.type || 'image/png');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const generateRadiologyPreview = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 240;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 320, 240);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.strokeRect(20, 20, 280, 200);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '13px monospace';
      ctx.fillText(`AIIMS RADIOLOGY: ${scanType.toUpperCase()}`, 32, 60);
      ctx.fillText('DICOM CLINICAL VIEWPORT', 32, 90);
      ctx.beginPath();
      ctx.arc(160, 145, 42, 0, Math.PI * 2);
      ctx.stroke();
    }
    setMimeType('image/png');
    setPreviewUrl(canvas.toDataURL('image/png'));
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!previewUrl) {
      setError('Upload a scan/lab image or load a clinical DICOM preview first.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await api.analyzeScan({
        imageBase64: previewUrl,
        mimeType,
        scanType,
        patientNotes,
        userId: user.id,
        userName: user.name,
      });
      setResult(res);
      notify({
        title: 'Scan Analysis Complete',
        message: `${res.scanType} analyzed. Specialist: ${res.recommendedDoctorSpecialty}.`,
        type: 'success',
      });
    } catch (err: any) {
      setError(err.message || 'Scan analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">Multimodal Medical Scan & Report AI</h2>
        <p className="text-xs text-slate-400">
          Upload a Chest X-Ray, ECG strip, dermatology photo, or lab report for AI optical pattern
          analysis.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleAnalyze}
          className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 lg:col-span-5"
        >
          <div>
            <label className="mb-1 block text-xs text-slate-400">Scan / Document Category</label>
            <select
              value={scanType}
              onChange={(e) => setScanType(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            >
              <option value="Chest X-Ray">Chest X-Ray</option>
              <option value="Blood Lipid Panel">Blood Lipid Panel</option>
              <option value="12-Lead ECG Strip">12-Lead ECG Strip</option>
              <option value="Brain MRI">Brain MRI</option>
              <option value="Skin Lesion Dermoscopy">Skin Lesion Dermoscopy</option>
            </select>
          </div>

          <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950 p-4 text-center">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Medical scan preview"
                className="mx-auto max-h-48 rounded-lg object-contain"
              />
            ) : (
              <div className="py-6 text-slate-400">
                <FileImage className="mx-auto mb-2 h-8 w-8 text-slate-500" />
                <p className="text-xs">PNG, JPG, or WEBP medical document</p>
              </div>
            )}
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700">
                <Upload className="h-3.5 w-3.5 text-teal-400" />
                Choose Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
              <button
                type="button"
                onClick={generateRadiologyPreview}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
              >
                Load AIIMS DICOM Preview
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-400">Clinical Context / Notes</label>
            <textarea
              rows={2}
              value={patientNotes}
              onChange={(e) => setPatientNotes(e.target.value)}
              placeholder="e.g., Persistent cough for 5 days, check lung fields..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2.5 text-xs text-rose-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-sky-400 disabled:opacity-50"
          >
            <ScanLine className="h-4 w-4" />
            {loading ? 'Processing Multimodal Vision...' : 'Analyze Medical Scan'}
          </button>
        </form>

        <div className="lg:col-span-7">
          {result ? (
            <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                  <Sparkles className="h-4 w-4 text-sky-400" />
                  {result.scanType} — AI Findings
                </h3>
                <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
                  {result.recommendedDoctorSpecialty}
                </span>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs leading-relaxed text-slate-200 whitespace-pre-line">
                {result.differentialSummary}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <p className="mb-1.5 text-xs font-bold text-white">Primary Observations</p>
                  <ul className="space-y-1 text-xs text-slate-300">
                    {result.primaryObservations.map((obs, i) => (
                      <li key={i}>• {obs}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <p className="mb-1.5 text-xs font-bold text-white">Recommended Next Steps</p>
                  <ul className="space-y-1 text-xs text-slate-300">
                    {result.recommendedNextSteps.map((step, i) => (
                      <li key={i}>• {step}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-[11px] text-amber-200">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{result.disclaimer}</span>
              </div>
            </div>
          ) : (
            <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-6 text-center">
              <ScanLine className="mb-2 h-8 w-8 text-slate-500" />
              <p className="text-sm font-semibold text-slate-200">Awaiting Diagnostic Image</p>
              <p className="mt-1 text-xs text-slate-400">
                Upload an imaging study or click &quot;Load AIIMS DICOM Preview&quot; to test the
                vision pipeline.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
