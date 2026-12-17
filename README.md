# MediCare AI - Full-Stack Healthcare Platform (Frontend + Backend)

Production-grade, HIPAA/GDPR-compliant AI Healthcare Web Application built with an **Express.js TypeScript Backend** and a **React 19 + TypeScript + Tailwind CSS Frontend**.

---

## 🌟 Key Features

1. **Role-Based Access Control (RBAC):**
   - **Patient:** Personal health record vault, appointment booking, teleconsultation room, medicine dispensary order tracking, blood requests, AI triage.
   - **Doctor:** Clinical consultation dashboard, encrypted WebRTC video visits, digital prescription generation, appointment calendar.
   - **Pharmacy:** Dispensary inventory, prescription verification, order dispatch, express delivery tracking.
   - **Blood Donor:** Urgent transfusion alerts, radar donor map, response pledges, blood type availability.
   - **Admin:** Master command center, add/remove real doctors & pharmacies in live database, patient directory, audit logs, demo data purging.

2. **Patient Medical History & Encrypted Vault:**
   - Patient profile with authenticated Email ID and Password credentials.
   - Clinical EHR records for chronic conditions, drug allergies, medications, past surgeries, and family medical history.
   - Add new medical records (Lab Reports, Prescriptions, Radiology, Discharge Summaries, ECGs) with file attachment metadata and notes.

3. **Clinical AI & Multimodal Diagnostics:**
   - **UCI Cleveland Heart Disease Risk Model:** 13-biomarker real-time cardiac risk prediction.
   - **AI Symptom Checker & Remedies:** Interactive triage with severity categorization and specialty referral.
   - **Medical Scan & X-Ray AI:** Multimodal Gemini Vision analysis for chest X-rays, MRIs, and skin lesions.

---

## 🏗️ Project Architecture & Directory Layout

```
medicare-ai/
├── package.json               # All project dependencies (frontend + backend)
├── server.ts                  # Full-Stack Express.js Node backend with REST API & DB
├── vite.config.ts             # Vite configuration with React & Tailwind plugins
├── tsconfig.json              # TypeScript configuration
├── index.html                 # HTML5 SPA entry point
├── metadata.json              # Applet metadata & permissions
├── .env.example               # Environment variables template
│
└── src/                       # Frontend React Application
    ├── main.tsx               # Client React entry point
    ├── App.tsx                # Master app shell, navigation & role switcher
    ├── index.css              # Global styles & Tailwind CSS imports
    │
    ├── components/
    │   ├── admin/             # AdminDashboard (add doctor, add pharmacy, patient directory)
    │   ├── auth/              # LoginPage & AuthModal (RBAC login & register for all roles)
    │   ├── doctor/            # DoctorDashboard (consultation queue, prescriptions)
    │   ├── donor/             # DonorDashboard (blood requests, donation radar)
    │   ├── exporter/          # RepositoryExportModal (1-click source zip download)
    │   ├── layout/            # Navbar, EmergencyModal, badges, notifications
    │   ├── patient/           # Patient modules:
    │   │   ├── PatientOverview.tsx       # Landing summary
    │   │   ├── PatientMedicalProfile.tsx  # Patient details, email/pass & records
    │   │   ├── HeartRiskPredictor.tsx     # ML 13-biomarker cardiac model
    │   │   ├── SymptomChecker.tsx         # AI symptom diagnosis
    │   │   ├── MedicalScanAnalyzer.tsx    # X-ray & imaging analysis
    │   │   ├── DoctorBooking.tsx          # Real doctor directory & slot booking
    │   │   ├── VideoConsultationRoom.tsx  # Telehealth video room
    │   │   ├── PharmacyStore.tsx          # Medicine catalog & pharmacy dispensaries
    │   │   ├── BloodNetwork.tsx           # Blood donor network & emergency alerts
    │   │   ├── HospitalLocator.tsx        # Hospital beds locator
    │   │   ├── HealthRecordsVault.tsx     # Medical documents vault
    │   │   └── MedicationReminders.tsx    # Daily pill compliance alarms
    │   └── pharmacy/          # PharmacyDashboard (orders, dispatch)
    │
    ├── context/
    │   └── AuthContext.tsx    # Client authentication & RBAC session provider
    │
    ├── data/
    │   └── mockData.ts        # Seed data for initial database hydration
    │
    ├── services/
    │   ├── api.ts             # Typed REST API client for backend communication
    │   ├── mlHeartModel.ts    # ML model logic for cardiac scoring
    │   └── zipExporter.ts     # Standalone code generation engine
    │
    └── types/
        └── index.ts           # Shared TypeScript interfaces & types
```

---

## 🚀 Getting Started Locally

### 1. Prerequisites
- **Node.js** (version 18 or 20+ recommended)
- **npm** or **bun**

### 2. Installation
```bash
# Clone or unzip your downloaded project directory
cd medicare-ai

# Install all dependencies
npm install
```

### 3. Environment Setup
Copy the environment template:
```bash
cp .env.example .env
```
*(Optional: Add your `GEMINI_API_KEY` in `.env` if you want to use live Google Gemini multimodal vision features).*

### 4. Start Development Server
```bash
npm run dev
```
The server will start at:
👉 **`http://localhost:3000`**

In development mode:
- Express backend runs the API routes at `/api/*`.
- Vite serves the frontend SPA with instant hot reloads on port 3000.

### 5. Production Build & Deployment
```bash
# Build frontend assets into /dist
npm run build

# Start production server
npm start
```

---

## 📡 Backend API Endpoints (`server.ts`)

### Authentication & RBAC
- `POST /api/auth/login` - Authenticate any of the 5 roles (patient, doctor, pharmacy, donor, admin)
- `POST /api/auth/register` - Create real account with role-specific profile fields
- `GET /api/users` - Fetch registered users filtered by role
- `DELETE /api/users/:id` - Delete user account (Admin privilege)
- `PATCH /api/users/:id/profile` - Update user medical & contact profile
- `POST /api/patient/medical-profile` - Save full patient demographics, credentials, medical history & attach records

### Doctors & Appointments
- `GET /api/doctors` - Retrieve list of verified physicians
- `POST /api/doctors` - Add new doctor (Admin or onboarding)
- `DELETE /api/doctors/:id` - Remove doctor from database
- `PATCH /api/doctors/:id/verify` - Toggle doctor board verification
- `GET /api/appointments` - Retrieve appointment list
- `POST /api/appointments` - Book appointment slot

### Pharmacy & Orders
- `GET /api/medicines` - Search medicine catalog with stock & pricing
- `GET /api/medicine-shops` - Retrieve licensed pharmacy dispensaries
- `POST /api/medicine-shops` - Add pharmacy store (Admin)
- `DELETE /api/medicine-shops/:id` - Remove pharmacy store
- `POST /api/orders` - Place medicine order
- `GET /api/orders` - Fetch orders with delivery status

### Medical Records & Vault
- `GET /api/records` - Retrieve patient encrypted records
- `POST /api/records` - Add/upload medical diagnostic record
- `DELETE /api/records/:id` - Remove medical record

### Blood Network & Hospitals
- `GET /api/blood-donors` - Fetch nearby blood donors by blood type & city
- `GET /api/blood-requests` - Active emergency hospital transfusion requests
- `POST /api/blood-requests` - Post urgent blood request
- `GET /api/hospitals` - Hospital bed occupancy & emergency trauma centers

### AI & Diagnostics
- `POST /api/ai/predict-heart-risk` - 13-biomarker cardiac risk inference
- `POST /api/ai/symptom-checker` - Clinical symptom triage & doctor recommendation
- `POST /api/ai/analyze-scan` - Gemini Vision multimodal imaging analysis
- `GET /api/download/full-source-code` - 1-click download of the complete source code ZIP

---

## 🛡️ Role-Based Demo Credentials

| Role | Email ID | Password | Access Highlights |
|---|---|---|---|
| **Patient** | `aarav.sharma@medicare.ai` | `PatientPass2026!` | EHR history, doctors, pharmacy, records vault |
| **Doctor** | `dr.ananya@medicare.ai` | `DoctorPass2026!` | Video room, appointments, clinical notes |
| **Pharmacy** | `rx1042@apollopharmacy.in` | `PharmPass2026!` | Prescription verification, express delivery |
| **Donor** | `rohan.verma@medicare.ai` | `DonorPass2026!` | Emergency transfusion alerts, blood pledges |
| **Admin** | `admin@medicare.ai` | `AdminPass2026!` | Add/delete doctors & pharmacies, patient directory |
# MediCare-AI
