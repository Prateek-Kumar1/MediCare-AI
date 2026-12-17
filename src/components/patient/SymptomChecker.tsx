import React, { useState } from 'react';
import { AlertOctagon, Brain, Check, Sparkles, Stethoscope } from 'lucide-react';
import { SymptomAssessmentResult, User } from '../../types';
import { api } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';

const COMMON_SYMPTOMS = [
  'Fever',
  'Cough',
  'Sore Throat',
  'Fatigue',
  'Headache',
  'Chest Pain',
  'Shortness of Breath',
  'Dizziness',
  'Nausea',
  'Abdominal Pain',
  'Body Aches',
  'Congestion',
  'Palpitations',
];

interface SymptomCheckerProps {
  user: User;
  onBookDoctor?: () => void;
}

export const SymptomChecker: React.FC<SymptomCheckerProps> = ({ user, onBookDoctor }) => {
  const { notify } = useNotifications();
  const [selected, setSelected] = useState<string[]>(['Fever', 'Cough']);
  const [customSymptom, setCustomSymptom] = useState('');
  const [duration, setDuration] = useState('2-3 days');
  const [severity, setSeverity] = useState('Moderate');
  const [notes, setNotes] = useState('');
  const [result, setResult] = useState<SymptomAssessmentResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleSymptom = (sym: string) => {
    setSelected((prev) =>
      prev.includes(sym) ? prev.filter((s) => s !== sym) : [...prev, sym]
    );
  };

  const addCustom = () => {
    const val = customSymptom.trim();
    if (val && !selected.includes(val)) {
      setSelected([...selected, val]);
      setCustomSymptom('');
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selected.length === 0) {
      setError('Select at least one symptom to evaluate.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await api.assessSymptoms({
        symptoms: selected,
        duration,
        severity,
        additionalNotes: notes,
        patientGender: user.gender,
      });
      setResult(res);
      notify({
        title: 'AI Symptom Triage Complete',
        message: `Urgency: ${res.triageUrgency.toUpperCase()} • Suggested: ${res.recommendedSpecialist}.`,
        type: res.triageUrgency === 'emergency' ? 'warning' : 'success',
      });
    } catch (err: any) {
      setError(err.message || 'Symptom assessment failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">AI Symptom Triage & Clinical Guidance</h2>
        <p className="text-xs text-slate-400">
          Combines structured medical decision rules with Gemini clinical reasoning.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleAnalyze}
          className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 lg:col-span-6"
        >
          <div>
            <p className="mb-2 text-xs font-semibold text-slate-300">Select Active Symptoms</p>
            <div className="flex flex-wrap gap-2">
              {COMMON_SYMPTOMS.map((sym) => {
                const active = selected.includes(sym);
                return (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => toggleSymptom(sym)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'border-teal-400 bg-teal-500/20 text-teal-200'
                        : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {active && <Check className="h-3 w-3" />}
                    {sym}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={customSymptom}
              onChange={(e) => setCustomSymptom(e.target.value)}
              placeholder="Add another symptom..."
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={addCustom}
              className="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-700"
            >
              Add
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-400">Duration</label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                <option value="Less than 24 hours">Less than 24 hours</option>
                <option value="2-3 days">2-3 days</option>
                <option value="4-7 days">4-7 days</option>
                <option value="More than 1 week">More than 1 week</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Severity</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                <option value="Mild">Mild</option>
                <option value="Moderate">Moderate</option>
                <option value="Severe">Severe</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-400">Additional Context</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Describe onset, triggers, temperature, or relevant history..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-teal-400 disabled:opacity-50"
          >
            <Brain className="h-4 w-4" />
            {loading ? 'Analyzing Clinical Patterns...' : 'Run Symptom Assessment'}
          </button>
        </form>

        <div className="lg:col-span-6">
          {result ? (
            <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <div
                className={`rounded-xl border p-3.5 ${
                  result.triageUrgency === 'emergency'
                    ? 'border-rose-500/40 bg-rose-500/15 text-rose-200'
                    : 'border-teal-500/30 bg-teal-500/10 text-teal-200'
                }`}
              >
                <p className="text-xs font-bold uppercase tracking-wider">{result.urgencyLabel}</p>
                <p className="mt-1 flex items-center gap-1.5 text-xs">
                  <Stethoscope className="h-3.5 w-3.5" />
                  Recommended Specialist: <strong>{result.recommendedSpecialist}</strong>
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-teal-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI Clinical Synthesis
                </p>
                <p className="whitespace-pre-line text-xs leading-relaxed text-slate-200">
                  {result.aiInsights}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <p className="mb-1.5 text-xs font-bold text-white">Supportive Home Care</p>
                  <ul className="space-y-1 text-xs text-slate-300">
                    {result.homeRemedies.map((item, i) => (
                      <li key={i}>• {item}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <p className="mb-1.5 text-xs font-bold text-white">OTC Guidance</p>
                  <ul className="space-y-1 text-xs text-slate-300">
                    {result.otcRecommendations.map((item, i) => (
                      <li key={i}>• {item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-950/30 p-3 text-xs text-rose-200">
                <AlertOctagon className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <div>
                  <strong>Red Flags:</strong> {result.redFlagWarning}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <p className="text-[11px] text-slate-400">{result.disclaimer}</p>
                {onBookDoctor && (
                  <button
                    type="button"
                    onClick={onBookDoctor}
                    className="shrink-0 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-sky-400"
                  >
                    Book Doctor
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-6 text-center">
              <Brain className="mb-2 h-8 w-8 text-slate-500" />
              <p className="text-sm font-semibold text-slate-200">No Assessment Run Yet</p>
              <p className="mt-1 text-xs text-slate-400">
                Select your symptoms and run triage for urgency scoring, supportive care, and
                specialist guidance.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
