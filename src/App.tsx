import React, { useState } from 'react';
import {
  Bell,
  Brain,
  Building2,
  Droplet,
  FileText,
  HeartPulse,
  LayoutDashboard,
  Pill,
  ScanLine,
  Stethoscope,
  UserCog,
  Video,
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { LoginPage } from './components/auth/LoginPage';
import { Navbar } from './components/layout/Navbar';
import { EmergencyModal } from './components/layout/EmergencyModal';
import { RepositoryExportModal } from './components/exporter/RepositoryExportModal';
import { PatientOverview } from './components/patient/PatientOverview';
import { PatientMedicalProfile } from './components/patient/PatientMedicalProfile';
import { HeartRiskPredictor } from './components/patient/HeartRiskPredictor';
import { SymptomChecker } from './components/patient/SymptomChecker';
import { MedicalScanAnalyzer } from './components/patient/MedicalScanAnalyzer';
import { DoctorBooking } from './components/patient/DoctorBooking';
import { VideoConsultationRoom } from './components/patient/VideoConsultationRoom';
import { PharmacyStore } from './components/patient/PharmacyStore';
import { BloodNetwork } from './components/patient/BloodNetwork';
import { HospitalLocator } from './components/patient/HospitalLocator';
import { HealthRecordsVault } from './components/patient/HealthRecordsVault';
import { MedicationReminders } from './components/patient/MedicationReminders';
import { DoctorDashboard } from './components/doctor/DoctorDashboard';
import { PharmacyDashboard } from './components/pharmacy/PharmacyDashboard';
import { DonorDashboard } from './components/donor/DonorDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';

const PATIENT_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Medical Profile', icon: UserCog },
  { id: 'heart-ml', label: 'Heart Risk ML', icon: HeartPulse },
  { id: 'symptoms', label: 'Symptom AI', icon: Brain },
  { id: 'scan-ai', label: 'Scan & X-Ray AI', icon: ScanLine },
  { id: 'doctors', label: 'Book Doctor', icon: Stethoscope },
  { id: 'video', label: 'Video Visit', icon: Video },
  { id: 'pharmacy', label: 'Pharmacy', icon: Pill },
  { id: 'blood', label: 'Blood Network', icon: Droplet },
  { id: 'hospitals', label: 'Hospital Beds', icon: Building2 },
  { id: 'records', label: 'Health Vault', icon: FileText },
  { id: 'reminders', label: 'Med Reminders', icon: Bell },
];

const AppShell: React.FC = () => {
  const { user, isLoading, logout, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-sm text-slate-300">
        Initializing MediCare AI clinical workspace...
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  const renderPatientView = () => {
    switch (activeTab) {
      case 'overview':
        return <PatientOverview user={user} onNavigate={setActiveTab} />;
      case 'profile':
        return <PatientMedicalProfile user={user} onUserUpdated={updateUser} />;
      case 'heart-ml':
        return <HeartRiskPredictor user={user} />;
      case 'symptoms':
        return <SymptomChecker user={user} onBookDoctor={() => setActiveTab('doctors')} />;
      case 'scan-ai':
        return <MedicalScanAnalyzer user={user} />;
      case 'doctors':
        return <DoctorBooking user={user} onJoinVideo={() => setActiveTab('video')} />;
      case 'video':
        return <VideoConsultationRoom user={user} />;
      case 'pharmacy':
        return <PharmacyStore user={user} />;
      case 'blood':
        return <BloodNetwork user={user} />;
      case 'hospitals':
        return <HospitalLocator user={user} />;
      case 'records':
        return <HealthRecordsVault user={user} />;
      case 'reminders':
        return <MedicationReminders user={user} />;
      default:
        return <PatientOverview user={user} onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar
        user={user}
        onOpenEmergency={() => setEmergencyOpen(true)}
        onOpenExport={() => setExportOpen(true)}
        onLogout={logout}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {user.role === 'patient' && (
          <nav
            aria-label="Patient sections"
            className="mb-6 flex gap-1.5 overflow-x-auto pb-2"
          >
            {PATIENT_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    active
                      ? 'border-teal-400 bg-teal-500 text-slate-950 shadow-sm'
                      : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        )}

        {user.role === 'patient' && renderPatientView()}
        {user.role === 'doctor' && <DoctorDashboard user={user} />}
        {user.role === 'pharmacy' && <PharmacyDashboard user={user} />}
        {user.role === 'donor' && <DonorDashboard user={user} />}
        {user.role === 'admin' && <AdminDashboard user={user} />}
      </main>

      <EmergencyModal
        isOpen={emergencyOpen}
        onClose={() => setEmergencyOpen(false)}
        onNavigateTab={(tab) => {
          if (user.role === 'patient') setActiveTab(tab);
        }}
      />

      <RepositoryExportModal isOpen={exportOpen} onClose={() => setExportOpen(false)} />
    </div>
  );
};

export function App() {
  return (
    <NotificationProvider>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </NotificationProvider>
  );
}

export default App;
