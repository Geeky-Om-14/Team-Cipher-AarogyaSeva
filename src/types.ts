export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-';

export type Gender = 'Female' | 'Male' | 'Non-binary' | 'Prefer not to say';

export type PuneLocality =
  | 'Kothrud'
  | 'Koregaon Park'
  | 'Baner'
  | 'Hinjawadi'
  | 'Bibwewadi'
  | 'Hadapsar'
  | 'Deccan Gymkhana'
  | 'Aundh'
  | 'Viman Nagar'
  | 'Kondhwa';

export type MedicalSpecialty =
  | 'Cardiology'
  | 'Orthopedics'
  | 'Dermatology'
  | 'Pediatrics'
  | 'General Medicine'
  | 'Neurology'
  | 'Gynecology';

export type PageView =
  | 'home'
  | 'patient-portal'
  | 'book-appointment'
  | 'blood-bank'
  | 'community-care'
  | 'admin-portal';

export interface PatientProfile {
  id: string;
  email: string;
  fullName: string;
  age: number;
  bloodGroup: BloodGroup;
  gender: Gender;
  existingConditions?: string;
  pastInjuries?: string;
  allergies?: string;
  contactNumber?: string;
  puneAddress?: string;
  locality?: PuneLocality;
  createdAt: string;
}

export interface TimeSlot {
  id: string;
  time: string;
  period: 'Morning' | 'Afternoon' | 'Evening';
  available: boolean;
}

export interface DoctorService {
  id: string;
  doctorName: string;
  qualification: string;
  specialty: MedicalSpecialty;
  hospitalName: string;
  locality: PuneLocality;
  address: string;
  landmark: string;
  lat: number;
  lng: number;
  rating: number;
  reviewCount: number;
  experienceYears: number;
  feeInr: number;
  languages: string[];
  slots: TimeSlot[];
  isAvailable?: boolean;
  unavailabilityReason?: string;
  unavailableMarkedAt?: string;
}

export type RequestStatus =
  | 'Pending'
  | 'Approved'
  | 'Completed'
  | 'Rejected'
  | 'Reallocated'
  | 'Needs Reschedule';

export interface ReallocationDetails {
  previousDoctorId: string;
  previousDoctorName: string;
  previousHospitalName: string;
  previousLocality: PuneLocality;
  previousSlotTime: string;
  reason: string;
  reallocatedAt: string;
  matchRationale: string;
}

export interface AppointmentBooking {
  id: string;
  patientId: string;
  patientSnapshot: PatientProfile;
  doctorId: string;
  doctorName: string;
  hospitalName: string;
  locality: PuneLocality;
  specialty: MedicalSpecialty;
  slotId: string;
  slotTime: string;
  appointmentDate: string;
  feeInr: number;
  reasonForVisit: string;
  status: RequestStatus;
  createdAt: string;
  reallocationInfo?: ReallocationDetails;
}

export interface ReallocationResultItem {
  appointmentId: string;
  patientName: string;
  outcome: 'reallocated' | 'needs_reschedule';
  newDoctorName?: string;
  newHospitalName?: string;
  newSlotTime?: string;
  matchRationale?: string;
}

export interface BloodBatch {
  id: string;
  bloodGroup: BloodGroup;
  bloodBankName: string;
  locality: PuneLocality;
  unitsAvailable: number;
  collectionDateStart: string;
  collectionDateEnd: string;
  expiryDate: string;
  componentType: 'Whole Blood' | 'Packed RBC' | 'Platelet Concentrate';
}

export interface LocalDonor {
  id: string;
  name: string;
  bloodGroup: BloodGroup;
  locality: PuneLocality;
  lastDonatedDate: string;
  availableNow: boolean;
  donationCount: number;
  phoneMasked: string;
}

export type UrgencyLevel = 'Standard' | 'Urgent' | 'Critical Emergency';

export interface BloodRequest {
  id: string;
  patientId: string;
  patientSnapshot: PatientProfile;
  bloodGroup: BloodGroup;
  unitsNeeded: number;
  hospitalName: string;
  locality: PuneLocality;
  urgency: UrgencyLevel;
  requiredByDate: string;
  clinicalNotes: string;
  status: RequestStatus;
  createdAt: string;
}

export type VolunteerStage = 'Applied' | 'Under Review' | 'Approved & Scheduled';

export interface VolunteerOpportunity {
  id: string;
  title: string;
  category: 'Senior Care' | 'Blood Drive' | 'Rural Outreach' | 'Pediatric Support' | 'Home Recovery';
  localityLabel: string;
  schedule: string;
  commitment: string;
  organizer: string;
  spotsRemaining: number;
  description: string;
  requirements: string;
}

export interface VolunteerApplication {
  id: string;
  opportunityId: string;
  opportunityTitle: string;
  localityLabel: string;
  applicantName: string;
  applicantPhone: string;
  availability: string;
  note: string;
  stage: VolunteerStage;
  appliedAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  suggestedAction?: {
    label: string;
    page: PageView;
  };
}
