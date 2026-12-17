import React, { useEffect, useState } from 'react';
import { Activity, BarChart3, HeartPulse, Info, ShieldAlert } from 'lucide-react';
import {
  HeartDiseaseInput,
  HeartPredictionResult,
  ModelBenchmark,
  User,
} from '../../types';
import { api } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';

interface HeartRiskPredictorProps {
  user: User;
}

const DEFAULT_INPUT: HeartDiseaseInput = {
  age: 54,
  sex: 1,
  cp: 1,
  trestbps: 136,
  chol: 238,
  fbs: 0,
  restecg: 1,
  thalach: 148,
  exang: 0,
  oldpeak: 1.2,
  slope: 1,
  ca: 0,
  thal: 2,
};

export const HeartRiskPredictor: React.FC<HeartRiskPredictorProps> = ({ user }) => {
  const { notify } = useNotifications();
  const [input, setInput] = useState<HeartDiseaseInput>(DEFAULT_INPUT);
  const [preferredModel, setPreferredModel] = useState('XGBoost');
  const [benchmarks, setBenchmarks] = useState<ModelBenchmark[]>([]);
  const [result, setResult] = useState<HeartPredictionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getModelBenchmarks().then(setBenchmarks).catch(() => {});
  }, []);

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.predictHeartRisk({
        input,
        preferredModel,
        userId: user.id,
        userName: user.name,
      });
      setResult(res);
      notify({
        title: 'Cardiac ML Risk Computed',
        message: `${res.modelUsed}: ${res.riskScore}% (${res.riskLevel} risk tier).`,
        type: 'success',
      });
    } catch (err: any) {
      setError(err.message || 'Prediction failed.');
    } finally {
      setLoading(false);
    }
  };

  const levelBadgeColor = (level: HeartPredictionResult['riskLevel']) => {
    switch (level) {
      case 'Critical':
        return 'border-rose-500/40 bg-rose-500/15 text-rose-300';
      case 'High':
        return 'border-orange-500/40 bg-orange-500/15 text-orange-300';
      case 'Moderate':
        return 'border-amber-500/40 bg-amber-500/15 text-amber-300';
      default:
        return 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">
          Heart Disease Risk Predictor (UCI Cleveland 13-Biomarker Pipeline)
        </h2>
        <p className="text-xs text-slate-400">
          Real-time cardiovascular risk scoring with model selection and SHAP-style feature
          attribution.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handlePredict}
          className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white">
              <HeartPulse className="h-4 w-4 text-rose-400" />
              Clinical Biomarker Inputs
            </h3>
            <select
              value={preferredModel}
              onChange={(e) => setPreferredModel(e.target.value)}
              aria-label="Select ML Model"
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-white focus:border-teal-400 focus:outline-none"
            >
              <option value="XGBoost">XGBoost (92.4% Acc)</option>
              <option value="Neural Ensemble (MLP)">Neural Ensemble MLP (91.1%)</option>
              <option value="Random Forest">Random Forest (89.7%)</option>
              <option value="Logistic Regression">Logistic Regression (85.2%)</option>
            </select>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-slate-400">Age (yrs)</label>
              <input
                type="number"
                min={18}
                max={110}
                value={input.age}
                onChange={(e) => setInput({ ...input, age: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm tabular-nums text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">Biological Sex</label>
              <select
                value={input.sex}
                onChange={(e) => setInput({ ...input, sex: Number(e.target.value) as 0 | 1 })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                <option value={1}>Male</option>
                <option value={0}>Female</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">Chest Pain Type (CP)</label>
              <select
                value={input.cp}
                onChange={(e) =>
                  setInput({ ...input, cp: Number(e.target.value) as 0 | 1 | 2 | 3 })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                <option value={0}>0 - Typical Angina</option>
                <option value={1}>1 - Atypical Angina</option>
                <option value={2}>2 - Non-Anginal Pain</option>
                <option value={3}>3 - Asymptomatic</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">Resting BP (mm Hg)</label>
              <input
                type="number"
                min={70}
                max={240}
                value={input.trestbps}
                onChange={(e) => setInput({ ...input, trestbps: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm tabular-nums text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">Cholesterol (mg/dL)</label>
              <input
                type="number"
                min={100}
                max={600}
                value={input.chol}
                onChange={(e) => setInput({ ...input, chol: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm tabular-nums text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">Fasting Sugar &gt; 120</label>
              <select
                value={input.fbs}
                onChange={(e) => setInput({ ...input, fbs: Number(e.target.value) as 0 | 1 })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                <option value={0}>No (&le; 120 mg/dL)</option>
                <option value={1}>Yes (&gt; 120 mg/dL)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">Resting ECG</label>
              <select
                value={input.restecg}
                onChange={(e) =>
                  setInput({ ...input, restecg: Number(e.target.value) as 0 | 1 | 2 })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                <option value={0}>0 - Normal</option>
                <option value={1}>1 - ST-T Abnormality</option>
                <option value={2}>2 - LV Hypertrophy</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">Max Heart Rate (bpm)</label>
              <input
                type="number"
                min={60}
                max={220}
                value={input.thalach}
                onChange={(e) => setInput({ ...input, thalach: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm tabular-nums text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">Exercise Angina</label>
              <select
                value={input.exang}
                onChange={(e) => setInput({ ...input, exang: Number(e.target.value) as 0 | 1 })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                <option value={0}>No</option>
                <option value={1}>Yes</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">ST Depression (Oldpeak)</label>
              <input
                type="number"
                step="0.1"
                min={0}
                max={7}
                value={input.oldpeak}
                onChange={(e) => setInput({ ...input, oldpeak: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm tabular-nums text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">ST Slope</label>
              <select
                value={input.slope}
                onChange={(e) =>
                  setInput({ ...input, slope: Number(e.target.value) as 0 | 1 | 2 })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                <option value={0}>0 - Upsloping</option>
                <option value={1}>1 - Flat</option>
                <option value={2}>2 - Downsloping</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">Major Vessels (CA: 0-3)</label>
              <select
                value={input.ca}
                onChange={(e) =>
                  setInput({ ...input, ca: Number(e.target.value) as 0 | 1 | 2 | 3 })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                <option value={0}>0 Vessels</option>
                <option value={1}>1 Vessel</option>
                <option value={2}>2 Vessels</option>
                <option value={3}>3 Vessels</option>
              </select>
            </div>

            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs text-slate-400">
                Thalassemia Stress Result
              </label>
              <select
                value={input.thal}
                onChange={(e) => setInput({ ...input, thal: Number(e.target.value) as 1 | 2 | 3 })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                <option value={1}>1 - Normal Perfusion</option>
                <option value={2}>2 - Fixed Defect</option>
                <option value={3}>3 - Reversible Defect</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-rose-400 disabled:opacity-50"
          >
            <Activity className="h-4 w-4" />
            {loading ? 'Running ML Inference...' : 'Calculate Cardiac Risk Score'}
          </button>
        </form>

        {/* Results Panel */}
        <div className="space-y-4 lg:col-span-5">
          {result ? (
            <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400">Predicted Risk Score</p>
                  <p className="text-4xl font-extrabold tabular-nums text-white">
                    {result.riskScore}%
                  </p>
                </div>
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-bold ${levelBadgeColor(
                    result.riskLevel
                  )}`}
                >
                  {result.riskLevel} Risk
                </span>
              </div>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full transition-all ${
                    result.riskScore >= 75
                      ? 'bg-rose-500'
                      : result.riskScore >= 50
                      ? 'bg-orange-500'
                      : result.riskScore >= 25
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                  }`}
                  style={{ width: `${result.riskScore}%` }}
                />
              </div>

              <div className="flex justify-between text-xs text-slate-400">
                <span>Model: {result.modelUsed}</span>
                <span>Confidence: {result.confidence}%</span>
              </div>

              <div>
                <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Top Contributing Factors
                </h4>
                <div className="space-y-2">
                  {result.topRiskFactors.map((f) => (
                    <div
                      key={f.feature}
                      className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-white">{f.feature}</span>
                        <span className="ml-2 text-slate-400">({f.value})</span>
                      </div>
                      <span
                        className={
                          f.direction === 'risk'
                            ? 'font-semibold text-rose-400'
                            : 'font-semibold text-emerald-400'
                        }
                      >
                        {f.direction === 'risk' ? '+' : '-'}
                        {f.impact} impact
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Clinical Guidance
                </h4>
                <ul className="space-y-1 text-xs text-slate-300">
                  {result.recommendations.map((rec, i) => (
                    <li key={i}>• {rec}</li>
                  ))}
                </ul>
              </div>

              <div className="flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-[11px] text-amber-200">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{result.disclaimer}</span>
              </div>
            </div>
          ) : (
            <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-6 text-center">
              <Info className="mb-2 h-8 w-8 text-slate-500" />
              <p className="text-sm font-semibold text-slate-200">Ready for Cardiac Scoring</p>
              <p className="mt-1 text-xs text-slate-400">
                Adjust the 13 clinical biomarkers on the left and run the ML inference model.
              </p>
            </div>
          )}

          {benchmarks.length > 0 && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <h4 className="mb-3 flex items-center gap-2 text-xs font-bold text-white">
                <BarChart3 className="h-4 w-4 text-teal-400" />
                Model Validation Benchmarks
              </h4>
              <div className="space-y-2">
                {benchmarks.map((b) => (
                  <div
                    key={b.name}
                    className="flex items-center justify-between rounded-lg bg-slate-950 px-3 py-2 text-xs"
                  >
                    <span className="font-medium text-white">{b.name}</span>
                    <span className="tabular-nums text-teal-300">
                      Acc {b.accuracy}% • AUC {b.rocAuc}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
