import {
  Appointment,
  AuditLog,
  BloodDonor,
  BloodRequest,
  Doctor,
  HeartDiseaseInput,
  HeartPredictionResult,
  Hospital,
  MedicalRecord,
  MedicationReminder,
  Medicine,
  MedicineShop,
  ModelBenchmark,
  Order,
  OrderItem,
  PlatformStats,
  Prescription,
  ScanAnalysisResult,
  SymptomAssessmentResult,
  User,
  UserRole,
} from '../types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  // Health & Stats
  getHealth: () =>
    request<{
      status: string;
      platform: string;
      timestamp: string;
      services: { database: string; mlService: string; geminiService: string };
    }>('/api/health'),

  getStats: () => request<PlatformStats>('/api/stats'),

  // Auth & Users
  login: (payload: { email: string; password: string; role?: UserRole }) =>
    request<{ success: boolean; user: User; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  register: (payload: Partial<User> & {
    password?: string;
    hospital?: string;
    qualification?: string;
    experienceYears?: number;
    consultationFee?: number;
    brand?: string;
  }) =>
    request<{ success: boolean; user: User; token: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  forgotPassword: (email: string) =>
    request<{ success: boolean; message: string; verificationCode: string }>(
      '/api/auth/forgot-password',
      {
        method: 'POST',
        body: JSON.stringify({ email }),
      }
    ),

  resetPassword: (payload: { email: string; otp: string; newPassword: string }) =>
    request<{ success: boolean; message: string }>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getUsers: (role?: string) => {
    const qs = role && role !== 'All' ? `?role=${encodeURIComponent(role)}` : '';
    return request<User[]>(`/api/users${qs}`);
  },

  updateUserProfile: (id: string, payload: Partial<User>) =>
    request<{ success: boolean; user: User }>(`/api/users/${encodeURIComponent(id)}/profile`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteUser: (id: string) =>
    request<{ success: boolean; message: string }>(`/api/users/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  savePatientMedicalProfile: (
    payload: Partial<User> & {
      newRecord?: {
        title: string;
        recordType: string;
        date?: string;
        doctorNotes?: string;
        fileName?: string;
        fileSize?: string;
        fileUrl?: string;
        sharedWithDoctorIds?: string[];
      };
    }
  ) =>
    request<{ success: boolean; user: User; record: MedicalRecord | null }>(
      '/api/patient/medical-profile',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),

  // ML & AI
  predictHeartRisk: (payload: {
    input: HeartDiseaseInput;
    preferredModel?: string;
    userId?: string;
    userName?: string;
  }) =>
    request<HeartPredictionResult>('/api/ml/heart-disease', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getModelBenchmarks: () => request<ModelBenchmark[]>('/api/ml/benchmarks'),

  assessSymptoms: (payload: {
    symptoms: string[];
    duration?: string;
    severity?: string;
    additionalNotes?: string;
    patientAge?: number;
    patientGender?: string;
  }) =>
    request<SymptomAssessmentResult>('/api/ai/symptom-assessment', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  analyzeScan: (payload: {
    imageBase64: string;
    mimeType?: string;
    scanType?: string;
    patientNotes?: string;
    userId?: string;
    userName?: string;
  }) =>
    request<ScanAnalysisResult>('/api/ai/analyze-scan', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Doctors
  getDoctors: (params?: {
    specialization?: string;
    city?: string;
    search?: string;
    verifiedOnly?: boolean;
  }) => {
    const q = new URLSearchParams();
    if (params?.specialization && params.specialization !== 'All') {
      q.set('specialization', params.specialization);
    }
    if (params?.city && params.city !== 'All') q.set('city', params.city);
    if (params?.search) q.set('search', params.search);
    if (params?.verifiedOnly) q.set('verifiedOnly', 'true');
    const qs = q.toString();
    return request<Doctor[]>(`/api/doctors${qs ? `?${qs}` : ''}`);
  },

  createDoctor: (payload: Partial<Doctor> & { licenseNumber?: string }) =>
    request<Doctor>('/api/doctors', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  verifyDoctor: (doctorId: string, verified: boolean) =>
    request<{ success: boolean; doctor: Doctor }>('/api/doctors/verify', {
      method: 'POST',
      body: JSON.stringify({ doctorId, verified }),
    }),

  deleteDoctor: (id: string) =>
    request<{ success: boolean; message: string }>(`/api/doctors/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Appointments
  getAppointments: (params?: { patientId?: string; doctorId?: string }) => {
    const q = new URLSearchParams();
    if (params?.patientId) q.set('patientId', params.patientId);
    if (params?.doctorId) q.set('doctorId', params.doctorId);
    const qs = q.toString();
    return request<Appointment[]>(`/api/appointments${qs ? `?${qs}` : ''}`);
  },

  bookAppointment: (payload: {
    patientId: string;
    patientName: string;
    patientEmail: string;
    doctorId: string;
    doctorName: string;
    doctorSpecialization: string;
    date: string;
    timeSlot: string;
    type: 'video' | 'in_person';
    symptomsNote?: string;
    consultationFee: number;
  }) =>
    request<Appointment>('/api/appointments', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateAppointmentStatus: (id: string, status: Appointment['status'], cancelledBy?: string) =>
    request<Appointment>(`/api/appointments/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, cancelledBy }),
    }),

  // Prescriptions
  getPrescriptions: (params?: { patientId?: string; doctorId?: string }) => {
    const q = new URLSearchParams();
    if (params?.patientId) q.set('patientId', params.patientId);
    if (params?.doctorId) q.set('doctorId', params.doctorId);
    const qs = q.toString();
    return request<Prescription[]>(`/api/prescriptions${qs ? `?${qs}` : ''}`);
  },

  createPrescription: (payload: Partial<Prescription>) =>
    request<Prescription>('/api/prescriptions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Pharmacy & Medicines
  getMedicineShops: (params?: { city?: string; search?: string }) => {
    const q = new URLSearchParams();
    if (params?.city && params.city !== 'All') q.set('city', params.city);
    if (params?.search) q.set('search', params.search);
    const qs = q.toString();
    return request<MedicineShop[]>(`/api/medicine-shops${qs ? `?${qs}` : ''}`);
  },

  createMedicineShop: (payload: Partial<MedicineShop>) =>
    request<MedicineShop>('/api/medicine-shops', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteMedicineShop: (id: string) =>
    request<{ success: boolean; message: string }>(
      `/api/medicine-shops/${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    ),

  getMedicines: (params?: {
    search?: string;
    category?: string;
    city?: string;
    pharmacyShopId?: string;
    inStockOnly?: boolean;
  }) => {
    const q = new URLSearchParams();
    if (params?.search) q.set('search', params.search);
    if (params?.category && params.category !== 'All') q.set('category', params.category);
    if (params?.city && params.city !== 'All') q.set('city', params.city);
    if (params?.pharmacyShopId && params.pharmacyShopId !== 'All') {
      q.set('pharmacyShopId', params.pharmacyShopId);
    }
    if (params?.inStockOnly) q.set('inStockOnly', 'true');
    const qs = q.toString();
    return request<Medicine[]>(`/api/medicines${qs ? `?${qs}` : ''}`);
  },

  updateMedicineStock: (id: string, payload: { stockQuantity?: number; price?: number }) =>
    request<Medicine>(`/api/medicines/${encodeURIComponent(id)}/stock`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  // Orders
  getOrders: (patientId?: string) => {
    const qs = patientId ? `?patientId=${encodeURIComponent(patientId)}` : '';
    return request<Order[]>(`/api/orders${qs}`);
  },

  placeOrder: (payload: {
    patientId: string;
    patientName: string;
    items: OrderItem[];
    totalAmount: number;
    shippingAddress: string;
    paymentMethod?: string;
  }) =>
    request<Order>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateOrderStatus: (id: string, orderStatus: Order['orderStatus']) =>
    request<Order>(`/api/orders/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ orderStatus }),
    }),

  // Blood Network
  getBloodDonors: (params?: { bloodGroup?: string; city?: string; maxDistanceKm?: number }) => {
    const q = new URLSearchParams();
    if (params?.bloodGroup && params.bloodGroup !== 'All') q.set('bloodGroup', params.bloodGroup);
    if (params?.city) q.set('city', params.city);
    if (params?.maxDistanceKm) q.set('maxDistanceKm', String(params.maxDistanceKm));
    const qs = q.toString();
    return request<BloodDonor[]>(`/api/blood-donors${qs ? `?${qs}` : ''}`);
  },

  registerBloodDonor: (payload: Partial<BloodDonor>) =>
    request<BloodDonor>('/api/blood-donors/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  toggleDonorAvailability: (donorId: string, isAvailable: boolean) =>
    request<BloodDonor>('/api/blood-donors/toggle', {
      method: 'POST',
      body: JSON.stringify({ donorId, isAvailable }),
    }),

  getBloodRequests: () => request<BloodRequest[]>('/api/blood-requests'),

  createBloodRequest: (payload: Partial<BloodRequest>) =>
    request<BloodRequest>('/api/blood-requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  acceptBloodRequest: (
    id: string,
    payload: {
      donorId?: string;
      donorName?: string;
      donorPhone?: string;
      donorBloodGroup?: string;
      unitsPledged?: number;
      estimatedArrival?: string;
      message?: string;
    }
  ) =>
    request<{ success: boolean; request: BloodRequest }>(
      `/api/blood-requests/${encodeURIComponent(id)}/accept`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),

  // Hospitals
  getHospitals: (params?: { emergencyOnly?: boolean; city?: string; search?: string }) => {
    const q = new URLSearchParams();
    if (params?.emergencyOnly) q.set('emergencyOnly', 'true');
    if (params?.city && params.city !== 'All') q.set('city', params.city);
    if (params?.search) q.set('search', params.search);
    const qs = q.toString();
    return request<Hospital[]>(`/api/hospitals${qs ? `?${qs}` : ''}`);
  },

  reserveHospitalBed: (
    hospitalId: string,
    payload: { bedType: string; patientName: string; patientPhone?: string; urgency?: string }
  ) =>
    request<{
      passId: string;
      hospitalId: string;
      hospitalName: string;
      patientName: string;
      bedType: string;
      timestamp: string;
      status: string;
      remainingIcuBeds: number;
      remainingTotalVacant: number;
    }>(`/api/hospitals/${encodeURIComponent(hospitalId)}/reserve-bed`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Medical Records
  getRecords: (patientId?: string) => {
    const qs = patientId ? `?patientId=${encodeURIComponent(patientId)}` : '';
    return request<MedicalRecord[]>(`/api/records${qs}`);
  },

  createRecord: (payload: Partial<MedicalRecord>) =>
    request<MedicalRecord>('/api/records', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteRecord: (id: string) =>
    request<{ success: boolean; message: string }>(`/api/records/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Medication Reminders
  getReminders: (patientId?: string) => {
    const qs = patientId ? `?patientId=${encodeURIComponent(patientId)}` : '';
    return request<MedicationReminder[]>(`/api/reminders${qs}`);
  },

  createReminder: (payload: Partial<MedicationReminder>) =>
    request<MedicationReminder>('/api/reminders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  toggleReminder: (id: string) =>
    request<MedicationReminder>(`/api/reminders/${encodeURIComponent(id)}/toggle`, {
      method: 'PATCH',
    }),

  // Audit Logs
  getAuditLogs: () => request<AuditLog[]>('/api/audit-logs'),
};
