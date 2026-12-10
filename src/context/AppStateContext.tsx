import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  DEMO_PATIENT,
  INITIAL_APPOINTMENTS,
  INITIAL_BLOOD_BATCHES,
  INITIAL_BLOOD_REQUESTS,
  INITIAL_DOCTORS,
  INITIAL_LOCAL_DONORS,
  INITIAL_VOLUNTEER_APPLICATIONS,
  VOLUNTEER_OPPORTUNITIES,
} from '../data/puneData';
import {
  AppointmentBooking,
  BloodBatch,
  BloodGroup,
  BloodRequest,
  DoctorService,
  LocalDonor,
  PatientProfile,
  ReallocationResultItem,
  RequestStatus,
  TimeSlot,
  UrgencyLevel,
  VolunteerApplication,
  VolunteerOpportunity,
  VolunteerStage,
} from '../types';

interface AppStateContextValue {
  currentUser: PatientProfile | null;
  registeredPatients: PatientProfile[];
  isAdmin: boolean;
  doctors: DoctorService[];
  appointments: AppointmentBooking[];
  bloodBatches: BloodBatch[];
  localDonors: LocalDonor[];
  bloodRequests: BloodRequest[];
  volunteerOpportunities: VolunteerOpportunity[];
  volunteerApplications: VolunteerApplication[];
  requestedDonorIds: string[];

  loginPatient: (email: string) => { ok: boolean; error?: string };
  loginDemoPatient: () => void;
  registerPatient: (profile: Omit<PatientProfile, 'id' | 'createdAt'>) => PatientProfile;
  logoutPatient: () => void;

  loginAdmin: (email: string, password: string) => { ok: boolean; error?: string };
  loginDemoAdmin: () => void;
  logoutAdmin: () => void;

  bookAppointment: (params: {
    doctor: DoctorService;
    slotId: string;
    slotTime: string;
    appointmentDate: string;
    reasonForVisit: string;
    patientOverride?: PatientProfile;
  }) => AppointmentBooking;
  updateAppointmentStatus: (appointmentId: string, status: RequestStatus) => void;

  previewSmartReallocation: (doctorId: string) => ReallocationResultItem[];
  markDoctorUnavailable: (
    doctorId: string,
    reason?: string
  ) => { doctorName: string; results: ReallocationResultItem[] };
  markDoctorAvailable: (doctorId: string) => void;
  getSubstituteDoctorsForBooking: (appointmentId: string) => {
    doctor: DoctorService;
    exactSlot: TimeSlot | null;
    otherOpenSlots: TimeSlot[];
    distanceKm: number;
  }[];
  reassignBookingToSubstitute: (params: {
    appointmentId: string;
    substituteDoctorId: string;
    substituteSlotId: string;
    reason?: string;
    alsoMarkDoctorUnavailable?: boolean;
  }) => AppointmentBooking | null;

  submitBloodRequest: (params: {
    bloodGroup: BloodGroup;
    unitsNeeded: number;
    hospitalName: string;
    locality: PatientProfile['locality'];
    urgency: UrgencyLevel;
    requiredByDate: string;
    clinicalNotes: string;
    patientOverride?: PatientProfile;
  }) => BloodRequest;
  updateBloodRequestStatus: (requestId: string, status: RequestStatus) => void;

  applyForVolunteer: (params: {
    opportunity: VolunteerOpportunity;
    applicantName: string;
    applicantPhone: string;
    availability: string;
    note: string;
  }) => VolunteerApplication;
  advanceVolunteerStatus: (applicationId: string) => void;

  requestDonorContact: (donorId: string) => void;
}

const STORAGE_KEY = 'punecare_app_state_v1';

interface PersistedState {
  currentUser: PatientProfile | null;
  registeredPatients: PatientProfile[];
  isAdmin: boolean;
  doctors: DoctorService[];
  appointments: AppointmentBooking[];
  bloodRequests: BloodRequest[];
  volunteerApplications: VolunteerApplication[];
  requestedDonorIds: string[];
}

function getDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function findBestReplacementForAppointment(
  appointment: AppointmentBooking,
  unavailableDoc: DoctorService,
  allDoctors: DoctorService[],
  reservedSlotKeys: Set<string>
): { doctor: DoctorService; slot: TimeSlot; rationale: string } | null {
  const candidates = allDoctors.filter(
    (d) =>
      d.id !== unavailableDoc.id &&
      d.isAvailable !== false &&
      d.specialty === unavailableDoc.specialty
  );

  let best: { doctor: DoctorService; slot: TimeSlot; score: number; rationale: string } | null =
    null;

  for (const cand of candidates) {
    const openSlots = cand.slots.filter(
      (s) => s.available && !reservedSlotKeys.has(`${cand.id}:${s.id}`)
    );
    if (openSlots.length === 0) continue;

    const distKm = getDistanceKm(
      unavailableDoc.lat,
      unavailableDoc.lng,
      cand.lat,
      cand.lng
    );

    const sameHospital = cand.hospitalName === unavailableDoc.hospitalName;
    const sameLocality = cand.locality === unavailableDoc.locality;

    // Pick best matching time slot (exact match > same period > first available)
    const originalSlot = unavailableDoc.slots.find((s) => s.id === appointment.slotId);
    const matchedSlot =
      openSlots.find((s) => s.time === appointment.slotTime) ??
      (originalSlot ? openSlots.find((s) => s.period === originalSlot.period) : undefined) ??
      openSlots[0];

    let score = 100 - distKm * 3 + cand.rating * 5;
    if (sameHospital) score += 30;
    if (sameLocality) score += 20;
    if (matchedSlot.time === appointment.slotTime) score += 15;
    else if (originalSlot && matchedSlot.period === originalSlot.period) score += 8;

    const parts: string[] = [`Same specialty (${cand.specialty})`];
    if (sameLocality) {
      parts.push(`Same locality (${cand.locality})`);
    } else {
      parts.push(`${cand.locality} (~${distKm.toFixed(1)} km away)`);
    }
    if (matchedSlot.time === appointment.slotTime) {
      parts.push(`Exact slot match (${matchedSlot.time})`);
    } else {
      parts.push(`Next open slot (${matchedSlot.time})`);
    }

    if (!best || score > best.score) {
      best = {
        doctor: cand,
        slot: matchedSlot,
        score,
        rationale: parts.join(' · '),
      };
    }
  }

  return best ? { doctor: best.doctor, slot: best.slot, rationale: best.rationale } : null;
}

function loadPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        currentUser: parsed.currentUser ?? null,
        registeredPatients:
          parsed.registeredPatients && parsed.registeredPatients.length > 0
            ? parsed.registeredPatients
            : [DEMO_PATIENT],
        isAdmin: Boolean(parsed.isAdmin),
        doctors:
          parsed.doctors && parsed.doctors.length > 0
            ? parsed.doctors.map((d) => {
                const seed = INITIAL_DOCTORS.find((sd) => sd.id === d.id);
                const mergedSlots = seed
                  ? [
                      ...d.slots,
                      ...seed.slots.filter((ss) => !d.slots.some((ds) => ds.id === ss.id)),
                    ]
                  : d.slots;
                return { ...d, slots: mergedSlots, isAvailable: d.isAvailable ?? true };
              })
            : INITIAL_DOCTORS.map((d) => ({ ...d, isAvailable: true })),
        appointments:
          parsed.appointments && parsed.appointments.length > 0
            ? parsed.appointments
            : INITIAL_APPOINTMENTS,
        bloodRequests:
          parsed.bloodRequests && parsed.bloodRequests.length > 0
            ? parsed.bloodRequests
            : INITIAL_BLOOD_REQUESTS,
        volunteerApplications:
          parsed.volunteerApplications && parsed.volunteerApplications.length > 0
            ? parsed.volunteerApplications
            : INITIAL_VOLUNTEER_APPLICATIONS,
        requestedDonorIds: parsed.requestedDonorIds ?? [],
      };
    }
  } catch {
    // Ignore malformed localStorage state and fall back to defaults
  }

  return {
    currentUser: null,
    registeredPatients: [DEMO_PATIENT],
    isAdmin: false,
    doctors: INITIAL_DOCTORS.map((d) => ({ ...d, isAvailable: true })),
    appointments: INITIAL_APPOINTMENTS,
    bloodRequests: INITIAL_BLOOD_REQUESTS,
    volunteerApplications: INITIAL_VOLUNTEER_APPLICATIONS,
    requestedDonorIds: [],
  };
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadPersistedState());
  const [bloodBatches] = useState<BloodBatch[]>(INITIAL_BLOOD_BATCHES);
  const [localDonors] = useState<LocalDonor[]>(INITIAL_LOCAL_DONORS);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const loginPatient = (email: string) => {
    const normalized = email.trim().toLowerCase();
    const match = state.registeredPatients.find(
      (p) => p.email.toLowerCase() === normalized || p.fullName.toLowerCase() === normalized
    );
    if (!match) {
      return {
        ok: false,
        error: 'No patient profile found for that email. Try Demo Sign In or Create Account.',
      };
    }
    setState((prev) => ({ ...prev, currentUser: match }));
    return { ok: true };
  };

  const loginDemoPatient = () => {
    setState((prev) => {
      const exists = prev.registeredPatients.some((p) => p.id === DEMO_PATIENT.id);
      return {
        ...prev,
        currentUser: DEMO_PATIENT,
        registeredPatients: exists
          ? prev.registeredPatients
          : [DEMO_PATIENT, ...prev.registeredPatients],
      };
    });
  };

  const registerPatient = (profile: Omit<PatientProfile, 'id' | 'createdAt'>): PatientProfile => {
    const newPatient: PatientProfile = {
      ...profile,
      id: `pat-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      currentUser: newPatient,
      registeredPatients: [newPatient, ...prev.registeredPatients],
    }));
    return newPatient;
  };

  const logoutPatient = () => {
    setState((prev) => ({ ...prev, currentUser: null }));
  };

  const loginAdmin = (email: string, password: string) => {
    if (email.trim().toLowerCase() === 'admin@punecare.in' && password === 'admin123') {
      setState((prev) => ({ ...prev, isAdmin: true }));
      return { ok: true };
    }
    return {
      ok: false,
      error: 'Invalid credentials. Use admin@punecare.in / admin123 or Demo Admin Login.',
    };
  };

  const loginDemoAdmin = () => {
    setState((prev) => ({ ...prev, isAdmin: true }));
  };

  const logoutAdmin = () => {
    setState((prev) => ({ ...prev, isAdmin: false }));
  };

  const bookAppointment: AppStateContextValue['bookAppointment'] = ({
    doctor,
    slotId,
    slotTime,
    appointmentDate,
    reasonForVisit,
    patientOverride,
  }) => {
    const patient = patientOverride ?? state.currentUser ?? DEMO_PATIENT;
    const booking: AppointmentBooking = {
      id: `APT-${Math.floor(2100 + Math.random() * 7800)}`,
      patientId: patient.id,
      patientSnapshot: patient,
      doctorId: doctor.id,
      doctorName: doctor.doctorName,
      hospitalName: doctor.hospitalName,
      locality: doctor.locality,
      specialty: doctor.specialty,
      slotId,
      slotTime,
      appointmentDate,
      feeInr: doctor.feeInr,
      reasonForVisit: reasonForVisit.trim() || 'General specialist consultation',
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      appointments: [booking, ...prev.appointments],
      doctors: prev.doctors.map((d) =>
        d.id === doctor.id
          ? {
              ...d,
              slots: d.slots.map((s) => (s.id === slotId ? { ...s, available: false } : s)),
            }
          : d
      ),
    }));

    return booking;
  };

  const updateAppointmentStatus = (appointmentId: string, status: RequestStatus) => {
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((apt) =>
        apt.id === appointmentId ? { ...apt, status } : apt
      ),
    }));
  };

  const previewSmartReallocation = (doctorId: string): ReallocationResultItem[] => {
    const unavailableDoc = state.doctors.find((d) => d.id === doctorId);
    if (!unavailableDoc) return [];

    const impacted = state.appointments.filter(
      (a) =>
        a.doctorId === doctorId &&
        (a.status === 'Pending' || a.status === 'Approved' || a.status === 'Reallocated')
    );

    const reservedSlotKeys = new Set<string>();
    return impacted.map((apt) => {
      const match = findBestReplacementForAppointment(
        apt,
        unavailableDoc,
        state.doctors,
        reservedSlotKeys
      );
      if (match) {
        reservedSlotKeys.add(`${match.doctor.id}:${match.slot.id}`);
        return {
          appointmentId: apt.id,
          patientName: apt.patientSnapshot.fullName,
          outcome: 'reallocated',
          newDoctorName: match.doctor.doctorName,
          newHospitalName: match.doctor.hospitalName,
          newSlotTime: match.slot.time,
          matchRationale: match.rationale,
        };
      }
      return {
        appointmentId: apt.id,
        patientName: apt.patientSnapshot.fullName,
        outcome: 'needs_reschedule',
      };
    });
  };

  const markDoctorUnavailable = (doctorId: string, reason?: string) => {
    const unavailableDoc = state.doctors.find((d) => d.id === doctorId);
    if (!unavailableDoc) {
      return { doctorName: '', results: [] };
    }

    const cleanReason =
      reason?.trim() || 'Unexpected clinical schedule change / emergency coverage';
    const nowIso = new Date().toISOString();

    const reservedSlotKeys = new Set<string>();
    const results: ReallocationResultItem[] = [];
    const reassignmentMap = new Map<
      string,
      { doctor: DoctorService; slot: TimeSlot; rationale: string } | null
    >();

    for (const apt of state.appointments) {
      if (
        apt.doctorId === doctorId &&
        (apt.status === 'Pending' || a.isReallocatableStatus(apt.status))
      ) {
        const match = findBestReplacementForAppointment(
          apt,
          unavailableDoc,
          state.doctors,
          reservedSlotKeys
        );
        reassignmentMap.set(apt.id, match);
        if (match) {
          reservedSlotKeys.add(`${match.doctor.id}:${match.slot.id}`);
          results.push({
            appointmentId: apt.id,
            patientName: apt.patientSnapshot.fullName,
            outcome: 'reallocated',
            newDoctorName: match.doctor.doctorName,
            newHospitalName: match.doctor.hospitalName,
            newSlotTime: match.slot.time,
            matchRationale: match.rationale,
          });
        } else {
          results.push({
            appointmentId: apt.id,
            patientName: apt.patientSnapshot.fullName,
            outcome: 'needs_reschedule',
          });
        }
      }
    }

    setState((prev) => ({
      ...prev,
      doctors: prev.doctors.map((doc) => {
        if (doc.id === doctorId) {
          return {
            ...doc,
            isAvailable: false,
            unavailabilityReason: cleanReason,
            unavailableMarkedAt: nowIso,
          };
        }
        return {
          ...doc,
          slots: doc.slots.map((s) =>
            reservedSlotKeys.has(`${doc.id}:${s.id}`) ? { ...s, available: false } : s
          ),
        };
      }),
      appointments: prev.appointments.map((apt) => {
        if (!reassignmentMap.has(apt.id)) return apt;
        const match = reassignmentMap.get(apt.id);
        if (!match) {
          return {
            ...apt,
            status: 'Needs Reschedule',
            reallocationInfo: {
              previousDoctorId: unavailableDoc.id,
              previousDoctorName: unavailableDoc.doctorName,
              previousHospitalName: unavailableDoc.hospitalName,
              previousLocality: unavailableDoc.locality,
              previousSlotTime: apt.slotTime,
              reason: cleanReason,
              reallocatedAt: nowIso,
              matchRationale:
                'No open same-specialty slots available immediately; flagged for manual reschedule.',
            },
          };
        }
        return {
          ...apt,
          doctorId: match.doctor.id,
          doctorName: match.doctor.doctorName,
          hospitalName: match.doctor.hospitalName,
          locality: match.doctor.locality,
          slotId: match.slot.id,
          slotTime: match.slot.time,
          feeInr: match.doctor.feeInr,
          status: 'Reallocated',
          reallocationInfo: {
            previousDoctorId: unavailableDoc.id,
            previousDoctorName: unavailableDoc.doctorName,
            previousHospitalName: unavailableDoc.hospitalName,
            previousLocality: unavailableDoc.locality,
            previousSlotTime: apt.slotTime,
            reason: cleanReason,
            reallocatedAt: nowIso,
            matchRationale: match.rationale,
          },
        };
      }),
    }));

    return {
      doctorName: unavailableDoc.doctorName,
      results,
    };
  };

  const markDoctorAvailable = (doctorId: string) => {
    setState((prev) => ({
      ...prev,
      doctors: prev.doctors.map((doc) =>
        doc.id === doctorId
          ? {
              ...doc,
              isAvailable: true,
              unavailabilityReason: undefined,
              unavailableMarkedAt: undefined,
            }
          : doc
      ),
    }));
  };

  const getSubstituteDoctorsForBooking: AppStateContextValue['getSubstituteDoctorsForBooking'] = (
    appointmentId
  ) => {
    const apt = state.appointments.find((a) => a.id === appointmentId);
    if (!apt) return [];
    const currentDoc = state.doctors.find((d) => d.id === apt.doctorId);

    return state.doctors
      .filter(
        (d) =>
          d.id !== apt.doctorId &&
          d.isAvailable !== false &&
          d.specialty === apt.specialty
      )
      .map((doc) => {
        const openSlots = doc.slots.filter((s) => s.available);
        const exactSlot = openSlots.find((s) => s.time === apt.slotTime) ?? null;
        const otherOpenSlots = openSlots.filter((s) => s.id !== exactSlot?.id);
        const distanceKm = currentDoc
          ? getDistanceKm(currentDoc.lat, currentDoc.lng, doc.lat, doc.lng)
          : 0;
        return {
          doctor: doc,
          exactSlot,
          otherOpenSlots,
          distanceKm,
        };
      })
      .filter((item) => item.exactSlot !== null || item.otherOpenSlots.length > 0)
      .sort((a, b) => {
        if (a.exactSlot && !b.exactSlot) return -1;
        if (!a.exactSlot && b.exactSlot) return 1;
        return a.distanceKm - b.distanceKm;
      });
  };

  const reassignBookingToSubstitute: AppStateContextValue['reassignBookingToSubstitute'] = ({
    appointmentId,
    substituteDoctorId,
    substituteSlotId,
    reason,
    alsoMarkDoctorUnavailable,
  }) => {
    const apt = state.appointments.find((a) => a.id === appointmentId);
    const subDoc = state.doctors.find((d) => d.id === substituteDoctorId);
    const subSlot = subDoc?.slots.find((s) => s.id === substituteSlotId && s.available);
    if (!apt || !subDoc || !subSlot) return null;

    const cleanReason = reason?.trim() || 'Doctor marked unavailable for requested time slot';
    const nowIso = new Date().toISOString();
    const isExactMatch = subSlot.time === apt.slotTime;
    const rationale = `${subDoc.specialty} · ${subDoc.locality} · ${
      isExactMatch
        ? `Exact time slot match (${subSlot.time})`
        : `Reassigned to ${subSlot.time}`
    }`;

    const updatedBooking: AppointmentBooking = {
      ...apt,
      doctorId: subDoc.id,
      doctorName: subDoc.doctorName,
      hospitalName: subDoc.hospitalName,
      locality: subDoc.locality,
      slotId: subSlot.id,
      slotTime: subSlot.time,
      feeInr: subDoc.feeInr,
      status: 'Reallocated',
      reallocationInfo: {
        previousDoctorId: apt.doctorId,
        previousDoctorName: apt.doctorName,
        previousHospitalName: apt.hospitalName,
        previousLocality: apt.locality,
        previousSlotTime: apt.slotTime,
        reason: cleanReason,
        reallocatedAt: nowIso,
        matchRationale: rationale,
      },
    };

    setState((prev) => ({
      ...prev,
      doctors: prev.doctors.map((doc) => {
        if (doc.id === subDoc.id) {
          return {
            ...doc,
            slots: doc.slots.map((s) =>
              s.id === subSlot.id ? { ...s, available: false } : s
            ),
          };
        }
        if (alsoMarkDoctorUnavailable && doc.id === apt.doctorId) {
          return {
            ...doc,
            isAvailable: false,
            unavailabilityReason: cleanReason,
            unavailableMarkedAt: nowIso,
          };
        }
        return doc;
      }),
      appointments: prev.appointments.map((item) =>
        item.id === appointmentId ? updatedBooking : item
      ),
    }));

    return updatedBooking;
  };

  const submitBloodRequest: AppStateContextValue['submitBloodRequest'] = ({
    bloodGroup,
    unitsNeeded,
    hospitalName,
    locality,
    urgency,
    requiredByDate,
    clinicalNotes,
    patientOverride,
  }) => {
    const patient = patientOverride ?? state.currentUser ?? DEMO_PATIENT;
    const req: BloodRequest = {
      id: `BLD-${Math.floor(910 + Math.random() * 890)}`,
      patientId: patient.id,
      patientSnapshot: {
        ...patient,
        bloodGroup: patient.bloodGroup || bloodGroup,
      },
      bloodGroup,
      unitsNeeded,
      hospitalName,
      locality: locality ?? 'Deccan Gymkhana',
      urgency,
      requiredByDate,
      clinicalNotes: clinicalNotes.trim() || 'Cross-match requested via Aarogya Seva Blood Network.',
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      bloodRequests: [req, ...prev.bloodRequests],
    }));

    return req;
  };

  const updateBloodRequestStatus = (requestId: string, status: RequestStatus) => {
    setState((prev) => ({
      ...prev,
      bloodRequests: prev.bloodRequests.map((req) =>
        req.id === requestId ? { ...req, status } : req
      ),
    }));
  };

  const applyForVolunteer: AppStateContextValue['applyForVolunteer'] = ({
    opportunity,
    applicantName,
    applicantPhone,
    availability,
    note,
  }) => {
    const application: VolunteerApplication = {
      id: `VOL-APP-${Math.floor(200 + Math.random() * 799)}`,
      opportunityId: opportunity.id,
      opportunityTitle: opportunity.title,
      localityLabel: opportunity.localityLabel,
      applicantName: applicantName.trim(),
      applicantPhone: applicantPhone.trim(),
      availability: availability.trim(),
      note: note.trim() || 'Ready to support Pune community health outreach.',
      stage: 'Applied',
      appliedAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      volunteerApplications: [application, ...prev.volunteerApplications],
    }));

    return application;
  };

  const advanceVolunteerStatus = (applicationId: string) => {
    const nextStage: Record<VolunteerStage, VolunteerStage> = {
      Applied: 'Under Review',
      'Under Review': 'Approved & Scheduled',
      'Approved & Scheduled': 'Approved & Scheduled',
    };

    setState((prev) => ({
      ...prev,
      volunteerApplications: prev.volunteerApplications.map((app) =>
        app.id === applicationId ? { ...app, stage: nextStage[app.stage] } : app
      ),
    }));
  };

  const requestDonorContact = (donorId: string) => {
    setState((prev) => ({
      ...prev,
      requestedDonorIds: prev.requestedDonorIds.includes(donorId)
        ? prev.requestedDonorIds
        : [...prev.requestedDonorIds, donorId],
    }));
  };

  return (
    <AppStateContext.Provider
      value={{
        currentUser: state.currentUser,
        registeredPatients: state.registeredPatients,
        isAdmin: state.isAdmin,
        doctors: state.doctors,
        appointments: state.appointments,
        bloodBatches,
        localDonors,
        bloodRequests: state.bloodRequests,
        volunteerOpportunities: VOLUNTEER_OPPORTUNITIES,
        volunteerApplications: state.volunteerApplications,
        requestedDonorIds: state.requestedDonorIds,
        loginPatient,
        loginDemoPatient,
        registerPatient,
        logoutPatient,
        loginAdmin,
        loginDemoAdmin,
        logoutAdmin,
        bookAppointment,
        updateAppointmentStatus,
        previewSmartReallocation,
        markDoctorUnavailable,
        markDoctorAvailable,
        getSubstituteDoctorsForBooking,
        reassignBookingToSubstitute,
        submitBloodRequest,
        updateBloodRequestStatus,
        applyForVolunteer,
        advanceVolunteerStatus,
        requestDonorContact,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

const a = {
  isReallocatableStatus: (status: RequestStatus) =>
    status === 'Approved' || status === 'Reallocated' || status === 'Needs Reschedule',
};

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return ctx;
}
