import React, { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Droplet,
  HeartPulse,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  Stethoscope,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { UserRole } from '../../types';

const DEMO_ACCOUNTS: {
  role: UserRole;
  label: string;
  email: string;
  password: string;
  desc: string;
  icon: React.ReactNode;
}[] = [
  {
    role: 'patient',
    label: 'Patient (Prateek)',
    email: 'prateek.roy@medicare.ai',
    password: 'PatientPass2026!',
    desc: 'EHR Vault, AI Risk, Doctors & Rx',
    icon: <HeartPulse className="h-4 w-4 text-teal-400" />,
  },
  {
    role: 'doctor',
    label: 'Doctor (Dr. Raushan)',
    email: 'dr.raushan@medicare.ai',
    password: 'DoctorPass2026!',
    desc: 'Video Visits & Digital Prescriptions',
    icon: <Stethoscope className="h-4 w-4 text-sky-400" />,
  },
  {
    role: 'pharmacy',
    label: 'Pharmacy (Apollo Flagship)',
    email: 'rx1042@apollopharmacy.in',
    password: 'PharmPass2026!',
    desc: 'Dispensary Orders & Inventory',
    icon: <Building2 className="h-4 w-4 text-violet-400" />,
  },
  {
    role: 'donor',
    label: 'Blood Donor (Navin)',
    email: 'navin.patel@medicare.ai',
    password: 'DonorPass2026!',
    desc: 'Emergency Transfusion Alerts',
    icon: <Droplet className="h-4 w-4 text-rose-400" />,
  },
  {
    role: 'admin',
    label: 'Admin (Dr. Vikramaditya Rao)',
    email: 'admin@medicare.ai',
    password: 'AdminPass2026!',
    desc: 'System Registry & Audit Logs',
    icon: <ShieldCheck className="h-4 w-4 text-amber-400" />,
  },
];

export const LoginPage: React.FC = () => {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [role, setRole] = useState<UserRole>('patient');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('prateek.roy@medicare.ai');
  const [password, setPassword] = useState('PatientPass2026!');
  const [city, setCity] = useState('Bengaluru, Karnataka');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [specialization, setSpecialization] = useState('Cardiology');
  const [pharmacyName, setPharmacyName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Forgot password state
  const [forgotStep, setForgotStep] = useState<'request' | 'reset'>('request');
  const [otp, setOtp] = useState('');
  const [generatedOtpHint, setGeneratedOtpHint] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const handleSelectDemo = (acc: (typeof DEMO_ACCOUNTS)[number]) => {
    setMode('login');
    setRole(acc.role);
    setEmail(acc.email);
    setPassword(acc.password);
    setError(null);
    setSuccessMsg(null);
  };

  const openForgotFlow = () => {
    setMode('forgot');
    setForgotStep('request');
    setOtp('');
    setGeneratedOtpHint(null);
    setNewPassword('');
    setConfirmNewPassword('');
    setError(null);
    setSuccessMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email.trim(), password, role);
      } else if (mode === 'register') {
        await register({
          name: name.trim(),
          email: email.trim(),
          password,
          role,
          city,
          bloodGroup,
          specialization: role === 'doctor' ? specialization : undefined,
          pharmacyName: role === 'pharmacy' ? pharmacyName || name : undefined,
        });
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const res = await api.forgotPassword(email.trim());
      setGeneratedOtpHint(res.verificationCode);
      setSuccessMsg(res.message);
      setForgotStep('reset');
    } catch (err: any) {
      setError(err.message || 'Could not initiate password reset.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.resetPassword({
        email: email.trim(),
        otp: otp.trim(),
        newPassword,
      });
      setMode('login');
      setPassword(newPassword);
      setSuccessMsg(res.message);
      setGeneratedOtpHint(null);
    } catch (err: any) {
      setError(err.message || 'Failed to reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-4 py-10 lg:grid-cols-12 lg:px-8">
        {/* Left Hero Panel */}
        <div className="space-y-6 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-3 py-1 text-xs font-semibold text-teal-300">
            <Activity className="h-4 w-4" />
            MediCare AI • Full-Stack Healthcare Platform
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Unified Clinical AI, Telehealth & Emergency Care Network
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
            Predict cardiovascular risk using the 13-biomarker UCI Cleveland pipeline, triage
            symptoms with clinical AI, consult specialists at AIIMS, Apollo, Manipal, Fortis, and
            Kokilaben, and coordinate emergency hospital beds &amp; blood donations.
          </p>

          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              1-Click Role Sign-In
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {DEMO_ACCOUNTS.map((acc) => {
                const active = mode === 'login' && email === acc.email && role === acc.role;
                return (
                  <button
                    key={acc.role}
                    type="button"
                    onClick={() => handleSelectDemo(acc)}
                    className={`flex items-start gap-3 rounded-xl border p-3 text-left transition ${
                      active
                        ? 'border-teal-400/70 bg-teal-500/10'
                        : 'border-slate-800 bg-slate-900/70 hover:border-slate-700 hover:bg-slate-900'
                    }`}
                  >
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800">
                      {acc.icon}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-white">{acc.label}</p>
                      <p className="truncate text-[11px] text-slate-400">{acc.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Auth Form */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl sm:p-8">
            {mode !== 'forgot' ? (
              <>
                <div className="mb-6 flex rounded-xl border border-slate-800 bg-slate-950 p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError(null);
                      setSuccessMsg(null);
                    }}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
                      mode === 'login'
                        ? 'bg-teal-500 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <UserCheck className="h-4 w-4" />
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setEmail('');
                      setPassword('');
                      setError(null);
                      setSuccessMsg(null);
                    }}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
                      mode === 'register'
                        ? 'bg-teal-500 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <UserPlus className="h-4 w-4" />
                    Create Account
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="auth-role"
                      className="mb-1.5 block text-xs font-medium text-slate-300"
                    >
                      Account Role
                    </label>
                    <select
                      id="auth-role"
                      value={role}
                      onChange={(e) => setRole(e.target.value as UserRole)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-teal-400 focus:outline-none"
                    >
                      <option value="patient">Patient</option>
                      <option value="doctor">Doctor / Clinician</option>
                      <option value="pharmacy">Pharmacy Dispensary</option>
                      <option value="donor">Blood Donor</option>
                      <option value="admin">Platform Admin</option>
                    </select>
                  </div>

                  {mode === 'register' && (
                    <div>
                      <label
                        htmlFor="auth-name"
                        className="mb-1.5 block text-xs font-medium text-slate-300"
                      >
                        Full Name
                      </label>
                      <input
                        id="auth-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={
                          role === 'doctor' ? 'Dr. Kavita Menon, MD' : 'Aarav Sharma'
                        }
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                      />
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="auth-email"
                      className="mb-1.5 block text-xs font-medium text-slate-300"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-500" />
                      <input
                        id="auth-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="prateek.roy@medicare.ai"
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pr-3.5 pl-10 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor="auth-password"
                        className="block text-xs font-medium text-slate-300"
                      >
                        Password
                      </label>
                      {mode === 'login' && (
                        <button
                          type="button"
                          onClick={openForgotFlow}
                          className="text-xs font-semibold text-teal-400 transition hover:text-teal-300"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-500" />
                      <input
                        id="auth-password"
                        type="password"
                        required
                        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password"
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pr-3.5 pl-10 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  {mode === 'register' && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="auth-city"
                          className="mb-1.5 block text-xs font-medium text-slate-300"
                        >
                          City
                        </label>
                        <input
                          id="auth-city"
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
                        />
                      </div>
                      {role === 'doctor' ? (
                        <div>
                          <label
                            htmlFor="auth-spec"
                            className="mb-1.5 block text-xs font-medium text-slate-300"
                          >
                            Specialization
                          </label>
                          <input
                            id="auth-spec"
                            type="text"
                            value={specialization}
                            onChange={(e) => setSpecialization(e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
                          />
                        </div>
                      ) : role === 'pharmacy' ? (
                        <div>
                          <label
                            htmlFor="auth-pharm"
                            className="mb-1.5 block text-xs font-medium text-slate-300"
                          >
                            Dispensary Name
                          </label>
                          <input
                            id="auth-pharm"
                            type="text"
                            value={pharmacyName}
                            onChange={(e) => setPharmacyName(e.target.value)}
                            placeholder="Apollo Wellness Pharmacy"
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
                          />
                        </div>
                      ) : (
                        <div>
                          <label
                            htmlFor="auth-blood"
                            className="mb-1.5 block text-xs font-medium text-slate-300"
                          >
                            Blood Group
                          </label>
                          <select
                            id="auth-blood"
                            value={bloodGroup}
                            onChange={(e) => setBloodGroup(e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
                          >
                            {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                              <option key={bg} value={bg}>
                                {bg}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  )}

                  {successMsg && (
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>{successMsg}</span>
                    </div>
                  )}

                  {error && (
                    <div
                      role="alert"
                      className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
                    >
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-teal-400 disabled:opacity-50"
                  >
                    {submitting
                      ? 'Authenticating...'
                      : mode === 'login'
                      ? `Enter ${role.charAt(0).toUpperCase() + role.slice(1)} Portal`
                      : 'Create Verified Account'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              </>
            ) : (
              /* Forgot Password / Reset Password Flow */
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                    setSuccessMsg(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 transition hover:text-white"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Sign In
                </button>

                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500/15 text-teal-400">
                    <KeyRound className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white">Reset Account Password</h2>
                    <p className="text-xs text-slate-400">
                      {forgotStep === 'request'
                        ? 'Enter your registered email to receive a 6-digit verification code.'
                        : 'Enter the 6-digit verification code and choose a new password.'}
                    </p>
                  </div>
                </div>

                {successMsg && (
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
                    <p>{successMsg}</p>
                    {generatedOtpHint && (
                      <p className="mt-1 font-mono font-bold text-teal-300">
                        Verification Code: {generatedOtpHint}
                      </p>
                    )}
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
                  >
                    {error}
                  </div>
                )}

                {forgotStep === 'request' ? (
                  <form onSubmit={handleRequestOtp} className="space-y-4">
                    <div>
                      <label
                        htmlFor="forgot-email"
                        className="mb-1.5 block text-xs font-medium text-slate-300"
                      >
                        Registered Email Address
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-500" />
                        <input
                          id="forgot-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="prateek.roy@medicare.ai"
                          className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pr-3.5 pl-10 text-sm text-white focus:border-teal-400 focus:outline-none"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-teal-400 disabled:opacity-50"
                    >
                      {submitting ? 'Sending Code...' : 'Send Verification Code'}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleResetPassword} className="space-y-4">
                    <div>
                      <label
                        htmlFor="reset-otp"
                        className="mb-1.5 block text-xs font-medium text-slate-300"
                      >
                        6-Digit Verification Code
                      </label>
                      <input
                        id="reset-otp"
                        type="text"
                        required
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        placeholder="Enter 6-digit code"
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-white focus:border-teal-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="reset-pass"
                        className="mb-1.5 block text-xs font-medium text-slate-300"
                      >
                        New Password (min 6 chars)
                      </label>
                      <input
                        id="reset-pass"
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter new password"
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-teal-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="reset-pass-confirm"
                        className="mb-1.5 block text-xs font-medium text-slate-300"
                      >
                        Confirm New Password
                      </label>
                      <input
                        id="reset-pass-confirm"
                        type="password"
                        required
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        placeholder="Confirm new password"
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-teal-400 focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-teal-400 disabled:opacity-50"
                    >
                      {submitting ? 'Updating Password...' : 'Reset Password'}
                      <CheckCircle2 className="h-4 w-4" />
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
