export type UserRole = 'patient' | 'doctor' | 'pharmacy' | 'donor' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  phone?: string;
  city?: string;
  address?: string;
  bloodGroup?: string;
  dateOfBirth?: string;
  gender?: string;
  chronicConditions?: string[];
  allergies?: string[];
  currentMedications?: string[];
  pastSurgeries?: string[];
  familyHistory?: string[];
  insuranceProvider?: string;
  insurancePolicyNumber?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
  specialization?: string;
  pharmacyName?: string;
  licenseNumber?: string;
  verified?: boolean;
  avatar?: string;
  createdAt: string;
}

export interface Doctor {
  id: string;
  name: string;
  email: string;
  specialization: string;
  experienceYears: number;
  qualification: string;
  hospital: string;
  rating: number;
  reviewsCount: number;
  consultationFee: number;
  avatar: string;
  verified: boolean;
  availableDays: string[];
  availableSlots: string[];
  bio: string;
  city: string;
}

export interface Medicine {
  id: string;
  name: string;
  genericName: string;
  category: string;
  manufacturer: string;
  price: number;
  stockQuantity: number;
  inStock: boolean;
  requiresPrescription: boolean;
  dosageForm: string;
  strength: string;
  description: string;
  pharmacyShopId?: string;
  pharmacyShopName?: string;
  city?: string;
  image?: string;
}

export interface MedicineShop {
  id: string;
  name: string;
  brand: string;
  city: string;
  address: string;
  phone: string;
  rating: number;
  reviewsCount: number;
  isOpen24x7: boolean;
  deliveryAvailable: boolean;
  deliveryTimeMinutes: number;
  licenseNumber: string;
  distanceKm: number;
  image: string;
  medicinesAvailableCount: number;
}

export interface OrderItem {
  medicineId: string;
  medicineName: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  patientId: string;
  patientName: string;
  items: OrderItem[];
  totalAmount: number;
  shippingAddress: string;
  paymentMethod: string;
  paymentStatus: 'pending' | 'paid' | 'failed';
  paymentId?: string;
  orderStatus: 'placed' | 'verified' | 'packing' | 'dispatched' | 'delivered';
  trackingNumber: string;
  estimatedDelivery: string;
  prescriptionUploaded: boolean;
  createdAt: string;
}

export interface BloodDonor {
  id: string;
  name: string;
  email: string;
  bloodGroup: string;
  city: string;
  phone: string;
  distanceKm: number;
  latitude: number;
  longitude: number;
  lastDonationDate: string;
  isAvailable: boolean;
  verified: boolean;
  donationsCount: number;
  age?: number;
  weightKg?: number;
}

export interface PledgedDonor {
  donorId: string;
  donorName: string;
  donorPhone?: string;
  donorBloodGroup?: string;
  unitsPledged: number;
  estimatedArrival: string;
  message: string;
  pledgedAt: string;
  status: string;
}

export interface BloodRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  patientName: string;
  bloodGroup: string;
  unitsNeeded: number;
  hospitalName: string;
  city: string;
  urgency: 'critical' | 'high' | 'moderate' | string;
  contactPhone: string;
  status: 'active' | 'fulfilled' | 'cancelled';
  createdAt: string;
  pledgedDonors: PledgedDonor[];
}

export interface Hospital {
  id: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  distanceKm: number;
  isEmergency24x7: boolean;
  rating: number;
  specialties: string[];
  icuBedsAvailable: number;
  oxygenBedsAvailable: number;
  ventilatorBedsAvailable: number;
  generalBedsAvailable: number;
  totalVacantBeds: number;
  traumaLevel?: string;
  image?: string;
}

export interface SymptomRule {
  id: string;
  symptoms: string[];
  potentialCondition: string;
  urgency: 'low' | 'moderate' | 'high' | 'emergency';
  homeRemedies: string[];
  otcGuidance: string[];
  redFlagWarnings: string[];
  specialistToConsult: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialization: string;
  date: string;
  timeSlot: string;
  type: 'video' | 'in_person';
  status: 'confirmed' | 'completed' | 'cancelled' | 'pending';
  symptomsNote: string;
  createdAt: string;
  consultationFee: number;
  meetingRoomId?: string;
}

export interface PrescriptionItem {
  medicineName: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

export interface Prescription {
  id: string;
  appointmentId: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  diagnosisNotes: string;
  items: PrescriptionItem[];
  advice: string;
  digitalSignature: string;
  sentToPharmacy: boolean;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  title: string;
  recordType: 'lab_report' | 'prescription' | 'radiology' | 'discharge_summary' | 'ecg' | string;
  date: string;
  doctorNotes: string;
  fileName: string;
  fileSize: string;
  fileUrl?: string;
  encryptionTag: string;
  sharedWithDoctorIds: string[];
}

export interface MedicationReminder {
  id: string;
  patientId: string;
  medicineName: string;
  dosage: string;
  timeSlot: 'morning' | 'afternoon' | 'evening' | 'night' | string;
  time: string;
  frequency: string;
  beforeMeal: boolean;
  takenToday: boolean;
  streakDays: number;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole | string;
  action: string;
  resource: string;
  ipAddress: string;
  status: 'success' | 'warning' | 'error';
  details: string;
}

export interface HeartDiseaseInput {
  age: number;
  sex: 0 | 1; // 1 = male, 0 = female
  cp: 0 | 1 | 2 | 3; // chest pain type
  trestbps: number; // resting blood pressure (mm Hg)
  chol: number; // serum cholesterol (mg/dl)
  fbs: 0 | 1; // fasting blood sugar > 120 mg/dl
  restecg: 0 | 1 | 2; // resting ECG results
  thalach: number; // maximum heart rate achieved
  exang: 0 | 1; // exercise induced angina
  oldpeak: number; // ST depression induced by exercise
  slope: 0 | 1 | 2; // slope of peak exercise ST segment
  ca: 0 | 1 | 2 | 3; // number of major vessels colored by fluoroscopy
  thal: 1 | 2 | 3; // 1 = normal, 2 = fixed defect, 3 = reversible defect
}

export interface FeatureContribution {
  feature: string;
  value: string;
  impact: number;
  direction: 'risk' | 'protective';
}

export interface HeartPredictionResult {
  riskScore: number; // 0 - 100
  riskLevel: 'Low' | 'Moderate' | 'High' | 'Critical';
  probability: number;
  modelUsed: string;
  confidence: number;
  topRiskFactors: FeatureContribution[];
  recommendations: string[];
  disclaimer: string;
  timestamp: string;
}

export interface ModelBenchmark {
  name: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  rocAuc: number;
  trainingDataset: string;
}

export interface SymptomAssessmentResult {
  triageUrgency: 'low' | 'moderate' | 'high' | 'emergency' | string;
  urgencyLabel: string;
  possibleConditions: {
    condition: string;
    likelihood: string;
    description: string;
  }[];
  homeRemedies: string[];
  otcRecommendations: string[];
  redFlagWarning: string;
  recommendedSpecialist: string;
  aiInsights: string;
  disclaimer: string;
}

export interface ScanAnalysisResult {
  scanType: string;
  primaryObservations: string[];
  notableBiomarkers: {
    marker: string;
    value: string;
    status: 'normal' | 'elevated' | 'critical';
  }[];
  differentialSummary: string;
  recommendedDoctorSpecialty: string;
  recommendedNextSteps: string[];
  disclaimer: string;
}

export interface PlatformStats {
  totalPatients: number;
  totalDoctors: number;
  verifiedDoctorsCount: number;
  totalAppointments: number;
  activeVideoCalls: number;
  totalOrders: number;
  totalRevenue: number;
  activeBloodRequests: number;
  registeredDonors: number;
  aiPredictionsCount: number;
}
