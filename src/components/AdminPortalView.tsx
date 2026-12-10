import { FormEvent, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  CalendarCheck,
  CheckCircle2,
  Droplets,
  LogOut,
  MapPin,
  Phone,
  RotateCcw,
  Search,
  ShieldCheck,
  Stethoscope,
  UserX,
  X,
  XCircle,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import {
  AppointmentBooking,
  BloodRequest,
  DoctorService,
  ReallocationResultItem,
  RequestStatus,
} from '../types';
import { FlyThroughSection } from './FlyThrough3D';
import { VibraniumFacetIcon } from './HealthcareIllustrations';
import { StatusTextBadge } from './PatientPortalView';

type AdminTab = 'appointments' | 'blood' | 'doctors';

const UNAVAILABILITY_PRESETS = [
  'Emergency Surgery Coverage',
  'Sudden Medical Leave',
  'Hospital Shift Reassignment',
  'Out-of-Station Medical Conference',
];

export function AdminPortalView() {
  const {
    isAdmin,
    loginAdmin,
    loginDemoAdmin,
    logoutAdmin,
    doctors,
    appointments,
    bloodRequests,
    volunteerApplications,
    updateAppointmentStatus,
    updateBloodRequestStatus,
    previewSmartReallocation,
    markDoctorUnavailable,
    markDoctorAvailable,
    getSubstituteDoctorsForBooking,
    reassignBookingToSubstitute,
  } = useAppState();

  const [email, setEmail] = useState('admin@punecare.in');
  const [password, setPassword] = useState('admin123');
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('appointments');
  const [statusFilter, setStatusFilter] = useState<'All' | RequestStatus>('All');
  const [doctorSearch, setDoctorSearch] = useState('');
  const [doctorAvailFilter, setDoctorAvailFilter] = useState<'All' | 'Available' | 'Unavailable'>(
    'All'
  );

  const [inspectingAppointment, setInspectingAppointment] = useState<AppointmentBooking | null>(
    null
  );
  const [inspectingBlood, setInspectingBlood] = useState<BloodRequest | null>(null);

  // Doctor Unavailability Confirmation Modal state
  const [confirmingDoctor, setConfirmingDoctor] = useState<DoctorService | null>(null);
  const [unavailabilityReason, setUnavailabilityReason] = useState('');
  const [reallocationSummary, setReallocationSummary] = useState<{
    doctorName: string;
    reason: string;
    results: ReallocationResultItem[];
  } | null>(null);

  // Per-Booking Substitute Doctor Modal state
  const [substituteModalApt, setSubstituteModalApt] = useState<AppointmentBooking | null>(null);
  const [selectedSubstitute, setSelectedSubstitute] = useState<{
    doctorId: string;
    slotId: string;
  } | null>(null);
  const [subReason, setSubReason] = useState('');
  const [alsoMarkDocOut, setAlsoMarkDocOut] = useState(false);

  const filteredDoctors = useMemo(() => {
    const q = doctorSearch.trim().toLowerCase();
    return doctors.filter((doc) => {
      const isAvail = doc.isAvailable !== false;
      const matchAvail =
        doctorAvailFilter === 'All' ||
        (doctorAvailFilter === 'Available' && isAvail) ||
        (doctorAvailFilter === 'Unavailable' && !isAvail);
      const matchQuery =
        !q ||
        doc.doctorName.toLowerCase().includes(q) ||
        doc.hospitalName.toLowerCase().includes(q) ||
        doc.specialty.toLowerCase().includes(q) ||
        doc.locality.toLowerCase().includes(q);
      return matchAvail && matchQuery;
    });
  }, [doctors, doctorSearch, doctorAvailFilter]);

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const res = loginAdmin(email, password);
    if (!res.ok) {
      setAuthError(res.error ?? 'Invalid admin credentials.');
    }
  };

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <div className="wakanda-card rounded-2xl p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/20 text-amber-300">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h1 className="mt-4 font-headline text-3xl font-extrabold text-slate-50 leading-[1.05]">
            Admin Clinical Portal
          </h1>
          <p className="mt-1.5 text-sm text-slate-300">
            Review incoming Pune patient appointments, manage doctor availability, and approve urgent
            blood unit dispatches.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300">Admin Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3.5 py-2.5 text-sm text-slate-100 focus:border-[#7C6BF2] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3.5 py-2.5 text-sm text-slate-100 focus:border-[#7C6BF2] focus:outline-none"
              />
            </div>

            {authError && (
              <p className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-xs text-rose-300">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="btn-vibranium w-full rounded-lg px-4 py-2.5 text-sm font-bold cursor-pointer"
            >
              Sign In as Admin
            </button>
          </form>

          <div className="mt-4 border-t border-white/[0.08] pt-4">
            <button
              type="button"
              onClick={loginDemoAdmin}
              className="btn-vibranium-gold inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold cursor-pointer"
            >
              <VibraniumFacetIcon color="gold" />
              <span>One-Click Demo Admin Login</span>
            </button>
            <p className="mt-2 text-center text-xs text-slate-400">
              Demo credentials: <span className="font-mono text-[#A99BFF]">admin@punecare.in</span> /{' '}
              <span className="font-mono text-[#A99BFF]">admin123</span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  const pendingAppointmentsCount = appointments.filter((a) => a.status === 'Pending').length;
  const pendingBloodCount = bloodRequests.filter((b) => b.status === 'Pending').length;
  const approvedTotal =
    appointments.filter(
      (a) => a.status === 'Approved' || a.status === 'Completed' || a.status === 'Reallocated'
    ).length +
    bloodRequests.filter((b) => b.status === 'Approved' || b.status === 'Completed').length;
  const unavailableDoctorsCount = doctors.filter((d) => d.isAvailable === false).length;

  const filteredAppointments =
    statusFilter === 'All'
      ? appointments
      : appointments.filter((a) => a.status === statusFilter);

  const filteredBlood =
    statusFilter === 'All'
      ? bloodRequests
      : bloodRequests.filter((b) => b.status === statusFilter);

  const handleAppointmentAction = (id: string, status: RequestStatus) => {
    updateAppointmentStatus(id, status);
    if (inspectingAppointment?.id === id) {
      setInspectingAppointment({ ...inspectingAppointment, status });
    }
  };

  const handleBloodAction = (id: string, status: RequestStatus) => {
    updateBloodRequestStatus(id, status);
    if (inspectingBlood?.id === id) {
      setInspectingBlood({ ...inspectingBlood, status });
    }
  };

  const openUnavailableConfirm = (doc: DoctorService) => {
    setUnavailabilityReason('');
    setConfirmingDoctor(doc);
  };

  const handleConfirmMarkUnavailable = (e: FormEvent) => {
    e.preventDefault();
    if (!confirmingDoctor) return;
    const reasonText = unavailabilityReason.trim();
    const outcome = markDoctorUnavailable(confirmingDoctor.id, reasonText || undefined);
    setReallocationSummary({
      doctorName: outcome.doctorName,
      reason: reasonText || 'Unexpected clinical schedule change / emergency coverage',
      results: outcome.results,
    });
    setConfirmingDoctor(null);
    setUnavailabilityReason('');
  };

  const previewPlan = confirmingDoctor ? previewSmartReallocation(confirmingDoctor.id) : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold text-[#A99BFF]">
            Aarogya Seva Hospital Operations Desk
          </p>
          <h1 className="mt-1 font-headline text-3xl font-extrabold text-slate-50 sm:text-4xl leading-[1.05]">
            Admin Request, Doctor Availability &amp; Triage Dashboard
          </h1>
        </div>
        <button
          type="button"
          onClick={logoutAdmin}
          className="btn-vibranium-dark inline-flex items-center gap-2 self-start rounded-lg px-4 py-2 text-sm font-medium cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out Admin</span>
        </button>
      </div>

      {/* Summary KPI Strip */}
      <FlyThroughSection>
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="wakanda-panel rounded-xl border-[#7C6BF2]/25 p-5">
            <p className="text-xs font-medium text-slate-400">Pending Appointments</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-[#A99BFF] tabular-nums">
              {pendingAppointmentsCount}
            </p>
          </div>
          <div className="wakanda-panel rounded-xl border-[#FB7185]/25 p-5">
            <p className="text-xs font-medium text-slate-400">Pending Blood Requests</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-[#FDA4AF] tabular-nums">
              {pendingBloodCount}
            </p>
          </div>
          <div className="wakanda-panel rounded-xl border-[#34D399]/25 p-5">
            <p className="text-xs font-medium text-slate-400">Approved &amp; Reallocated</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-[#6EE7B7] tabular-nums">
              {approvedTotal}
            </p>
          </div>
          <div className="wakanda-panel rounded-xl border-[#7C6BF2]/25 p-5">
            <p className="text-xs font-medium text-slate-400">
              Doctors Unavailable / Volunteer Pool
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-[#A99BFF] tabular-nums">
              {unavailableDoctorsCount} / {volunteerApplications.length}
            </p>
          </div>
        </div>
      </FlyThroughSection>

      {/* Post-action Smart Reallocation Banner */}
      {reallocationSummary && (
        <div className="mt-6 rounded-2xl border border-[#7C6BF2]/35 bg-[#110E22] p-5 shadow-lg">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl border border-[#7C6BF2]/35 bg-[#5B4AE6] text-white shrink-0">
                <ArrowRightLeft className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-display text-base font-bold text-slate-50">
                  {reallocationSummary.doctorName} marked unavailable — Smart Reallocation Complete
                </h2>
                <p className="mt-0.5 text-xs text-slate-300">
                  Reason: {reallocationSummary.reason}
                </p>

                {reallocationSummary.results.length === 0 ? (
                  <p className="mt-2 text-sm text-slate-200">
                    No active upcoming appointments were impacted. Future bookings for this doctor
                    are now paused.
                  </p>
                ) : (
                  <div className="mt-3 space-y-2">
                    {reallocationSummary.results.map((res) => (
                      <div
                        key={res.appointmentId}
                        className="rounded-lg border border-white/[0.12] bg-[#090715] px-3.5 py-2.5 text-xs"
                      >
                        <span className="font-mono font-semibold text-[#A99BFF] tabular-nums">
                          {res.appointmentId}
                        </span>{' '}
                        · <span className="font-semibold text-slate-100">{res.patientName}</span>:{' '}
                        {res.outcome === 'reallocated' ? (
                          <span className="text-emerald-300">
                            Reallocated to{' '}
                            <span className="font-semibold text-white">{res.newDoctorName}</span> at{' '}
                            {res.newHospitalName} ({res.newSlotTime}) — {res.matchRationale}
                          </span>
                        ) : (
                          <span className="font-semibold text-rose-400">
                            Flagged as Needs Reschedule (no immediate same-specialty slot open).
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setReallocationSummary(null)}
              aria-label="Dismiss reallocation summary"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Controls Bar */}
      <div className="mt-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="inline-flex flex-wrap rounded-xl border border-white/[0.12] bg-[#070512] p-1">
          <button
            type="button"
            onClick={() => setActiveTab('appointments')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'appointments'
                ? 'btn-vibranium'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <CalendarCheck className="h-4 w-4" />
            <span>Appointments ({appointments.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('blood')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'blood'
                ? 'btn-vibranium-crimson'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Droplets className="h-4 w-4" />
            <span>Blood Requests ({bloodRequests.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('doctors')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'doctors'
                ? 'btn-vibranium-violet'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Stethoscope className="h-4 w-4" />
            <span>
              Doctors &amp; Availability ({doctors.length}
              {unavailableDoctorsCount > 0 ? ` · ${unavailableDoctorsCount} Out` : ''})
            </span>
          </button>
        </div>

        {activeTab !== 'doctors' ? (
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                'All',
                'Pending',
                'Approved',
                'Reallocated',
                'Needs Reschedule',
                'Completed',
                'Rejected',
              ] as const
            ).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  statusFilter === status
                    ? 'btn-vibranium-gold'
                    : 'border border-white/[0.12] bg-[#0B0917] text-slate-300 hover:border-slate-500 hover:text-white'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={doctorSearch}
                onChange={(e) => setDoctorSearch(e.target.value)}
                placeholder="Search doctor or hospital..."
                className="rounded-lg border border-white/[0.12] bg-[#060510] py-1.5 pr-3 pl-8 text-xs text-slate-100 placeholder:text-slate-500 focus:border-purple-400 focus:outline-none"
              />
            </div>
            {(['All', 'Available', 'Unavailable'] as const).map((avail) => (
              <button
                key={avail}
                type="button"
                onClick={() => setDoctorAvailFilter(avail)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  doctorAvailFilter === avail
                    ? 'btn-vibranium-violet'
                    : 'border border-white/[0.12] bg-[#0B0917] text-slate-300 hover:border-slate-500 hover:text-white'
                }`}
              >
                {avail}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Data Table */}
      <div className="wakanda-panel mt-4 overflow-hidden rounded-xl">
        {activeTab === 'appointments' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] bg-[#090E1B] text-xs font-semibold text-slate-400">
                  <th className="px-5 py-3.5">Request ID</th>
                  <th className="px-4 py-3.5">Patient &amp; Blood Group</th>
                  <th className="px-4 py-3.5">Doctor &amp; Hospital</th>
                  <th className="px-4 py-3.5">Schedule</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredAppointments.map((apt) => (
                  <tr
                    key={apt.id}
                    onClick={() => setInspectingAppointment(apt)}
                    className="cursor-pointer transition-colors hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#A99BFF] tabular-nums">
                      {apt.id}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-100">
                        {apt.patientSnapshot.fullName}
                      </p>
                      <p className="text-xs text-slate-400 tabular-nums">
                        {apt.patientSnapshot.age} yrs · {apt.patientSnapshot.gender} ·{' '}
                        <span className="font-semibold text-rose-400">
                          {apt.patientSnapshot.bloodGroup}
                        </span>
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-100">{apt.doctorName}</p>
                      <p className="text-xs text-slate-400">
                        {apt.hospitalName} ({apt.locality})
                      </p>
                      {apt.reallocationInfo && (
                        <p className="mt-0.5 text-[11px] font-medium text-purple-300">
                          Reassigned from {apt.reallocationInfo.previousDoctorName}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-300 tabular-nums">
                      {apt.appointmentDate} · {apt.slotTime}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusTextBadge status={apt.status} />
                    </td>
                    <td
                      className="px-5 py-3.5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex flex-wrap items-center justify-end gap-2">
                        {apt.status !== 'Completed' && apt.status !== 'Rejected' && (
                          <button
                            type="button"
                            onClick={() => {
                              setInspectingAppointment(null);
                              setSelectedSubstitute(null);
                              setSubReason('');
                              setAlsoMarkDocOut(false);
                              setSubstituteModalApt(apt);
                            }}
                            className="btn-vibranium-crimson inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold whitespace-nowrap cursor-pointer"
                          >
                            <UserX className="h-3.5 w-3.5" />
                            <span>Doctor Unavailable</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setInspectingAppointment(apt)}
                          className="btn-vibranium-dark rounded-lg px-3 py-1.5 text-xs font-semibold text-[#A99BFF] whitespace-nowrap cursor-pointer"
                        >
                          Inspect &amp; Review
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'blood' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] bg-[#090E1B] text-xs font-semibold text-slate-400">
                  <th className="px-5 py-3.5">Request ID</th>
                  <th className="px-4 py-3.5">Patient</th>
                  <th className="px-4 py-3.5">Blood &amp; Units</th>
                  <th className="px-4 py-3.5">Hospital &amp; Urgency</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredBlood.map((req) => (
                  <tr
                    key={req.id}
                    onClick={() => setInspectingBlood(req)}
                    className="cursor-pointer transition-colors hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-rose-400 tabular-nums">
                      {req.id}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-100">
                        {req.patientSnapshot.fullName}
                      </p>
                      <p className="text-xs text-slate-400 tabular-nums">
                        {req.patientSnapshot.age} yrs · {req.patientSnapshot.contactNumber}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-display text-base font-extrabold text-rose-400 tabular-nums">
                        {req.bloodGroup} · {req.unitsNeeded} unit(s)
                      </p>
                      <p className="text-xs text-slate-400 tabular-nums">
                        Needed by {req.requiredByDate}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-100">
                        {req.hospitalName} ({req.locality})
                      </p>
                      <p
                        className={`text-xs font-semibold ${
                          req.urgency === 'Critical Emergency'
                            ? 'text-rose-400'
                            : req.urgency === 'Urgent'
                            ? 'text-amber-300'
                            : 'text-slate-400'
                        }`}
                      >
                        {req.urgency}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusTextBadge status={req.status} />
                    </td>
                    <td
                      className="px-5 py-3.5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => setInspectingBlood(req)}
                        className="btn-vibranium-dark rounded-lg px-3 py-1.5 text-xs font-semibold text-[#A99BFF] whitespace-nowrap cursor-pointer"
                      >
                        Inspect &amp; Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'doctors' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] bg-[#090E1B] text-xs font-semibold text-slate-400">
                  <th className="px-5 py-3.5">Registered Doctor</th>
                  <th className="px-4 py-3.5">Specialty &amp; Hospital</th>
                  <th className="px-4 py-3.5 text-right">Active Bookings</th>
                  <th className="px-4 py-3.5 text-right">Open Slots</th>
                  <th className="px-4 py-3.5">Availability Status</th>
                  <th className="px-5 py-3.5 text-right">Schedule Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredDoctors.map((doc) => {
                  const isAvailable = doc.isAvailable !== false;
                  const activeCount = appointments.filter(
                    (a) =>
                      a.doctorId === doc.id &&
                      (a.status === 'Pending' ||
                        a.status === 'Approved' ||
                        a.status === 'Reallocated')
                  ).length;
                  const openSlotsCount = doc.slots.filter((s) => s.available).length;

                  return (
                    <tr key={doc.id} className="hover:bg-slate-800/40">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-100">{doc.doctorName}</p>
                        <p className="text-xs text-slate-400">{doc.qualification}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[#A99BFF]">{doc.specialty}</p>
                        <p className="text-xs text-slate-400">
                          {doc.hospitalName} · {doc.locality}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono font-semibold text-slate-100 tabular-nums">
                        {activeCount}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-300 tabular-nums">
                        {isAvailable ? `${openSlotsCount} open` : 'Paused'}
                      </td>
                      <td className="px-4 py-3.5">
                        {isAvailable ? (
                          <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/40 bg-emerald-950/50 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                            Available
                          </span>
                        ) : (
                          <div>
                            <span className="inline-flex items-center gap-1.5 rounded-md border border-rose-500/45 bg-rose-950/55 px-2.5 py-1 text-xs font-semibold text-rose-300">
                              Unavailable
                            </span>
                            {doc.unavailabilityReason && (
                              <p className="mt-1 max-w-xs text-xs text-slate-400">
                                {doc.unavailabilityReason}
                              </p>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {isAvailable ? (
                          <button
                            type="button"
                            onClick={() => openUnavailableConfirm(doc)}
                            className="btn-vibranium-crimson inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap cursor-pointer"
                          >
                            <UserX className="h-3.5 w-3.5" />
                            <span>Mark Unavailable</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => markDoctorAvailable(doc.id)}
                            className="btn-vibranium inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap cursor-pointer"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Restore Available</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Confirmation Modal for Marking Doctor Unavailable */}
      {confirmingDoctor && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Confirm marking ${confirmingDoctor.doctorName} unavailable`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="wakanda-modal max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-4">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl border border-rose-500/40 bg-rose-950/60 text-rose-400 shrink-0">
                  <AlertTriangle className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-rose-400">
                    Confirm Unexpected Unavailability
                  </p>
                  <h3 className="font-display text-lg font-bold text-slate-50">
                    Mark {confirmingDoctor.doctorName} Unavailable?
                  </h3>
                  <p className="text-xs text-slate-400">
                    {confirmingDoctor.specialty} · {confirmingDoctor.hospitalName} (
                    {confirmingDoctor.locality})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setConfirmingDoctor(null)}
                aria-label="Close confirmation modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmMarkUnavailable} className="space-y-5 p-6">
              {/* Impacted Appointments Preview */}
              <div className="rounded-xl border border-white/[0.08] bg-[#090715] p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-slate-200">
                    Smart Appointment Reallocation Preview
                  </p>
                  <span className="text-xs font-semibold text-purple-300 tabular-nums">
                    {previewPlan.length} active appointment(s) impacted
                  </span>
                </div>

                {previewPlan.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-400">
                    This doctor currently has no active pending or approved bookings. Marking
                    unavailable will pause new bookings immediately.
                  </p>
                ) : (
                  <div className="mt-3 space-y-2">
                    {previewPlan.map((item) => (
                      <div
                        key={item.appointmentId}
                        className="rounded-lg border border-white/[0.08] bg-[#060510] px-3 py-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-100">
                            {item.appointmentId} · {item.patientName}
                          </span>
                          {item.outcome === 'reallocated' ? (
                            <span className="font-semibold text-emerald-300">Auto-Reallocate</span>
                          ) : (
                            <span className="font-semibold text-rose-400">Needs Reschedule</span>
                          )}
                        </div>
                        {item.outcome === 'reallocated' ? (
                          <p className="mt-1 text-slate-300">
                            → <span className="font-semibold text-white">{item.newDoctorName}</span> (
                            {item.newHospitalName} · {item.newSlotTime})
                            <span className="block text-[11px] text-slate-400">
                              {item.matchRationale}
                            </span>
                          </p>
                        ) : (
                          <p className="mt-1 text-slate-400">
                            No open same-specialty slots available; patient will be notified to
                            reschedule.
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Optional Reason */}
              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  Reason for Unavailability (Optional)
                </label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {UNAVAILABILITY_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setUnavailabilityReason(preset)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                        unavailabilityReason === preset
                          ? 'border-[#7C6BF2] bg-cyan-950/60 text-[#C4BBFF]'
                          : 'border-white/[0.12] bg-[#0B0917] text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  value={unavailabilityReason}
                  onChange={(e) => setUnavailabilityReason(e.target.value)}
                  placeholder="Optional: Add schedule note shared with affected patients..."
                  className="mt-2.5 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#7C6BF2] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/[0.08] pt-4">
                <button
                  type="button"
                  onClick={() => setConfirmingDoctor(null)}
                  className="btn-vibranium-dark rounded-lg px-4 py-2.5 text-sm font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-vibranium-crimson inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold cursor-pointer"
                >
                  <ArrowRightLeft className="h-4 w-4" />
                  <span>Confirm Unavailable &amp; Reallocate</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Per-Booking Doctor Unavailable & Substitute Picker Modal */}
      {substituteModalApt && (() => {
        const subOptions = getSubstituteDoctorsForBooking(substituteModalApt.id);
        const exactMatchOptions = subOptions.filter((o) => o.exactSlot !== null);
        const otherSlotOptions = subOptions.filter((o) => o.exactSlot === null);

        const handleConfirmSubstitute = (e: FormEvent) => {
          e.preventDefault();
          if (!selectedSubstitute) return;
          const updated = reassignBookingToSubstitute({
            appointmentId: substituteModalApt.id,
            substituteDoctorId: selectedSubstitute.doctorId,
            substituteSlotId: selectedSubstitute.slotId,
            reason: subReason || undefined,
            alsoMarkDoctorUnavailable: alsoMarkDocOut,
          });
          if (updated) {
            setReallocationSummary({
              doctorName: updated.reallocationInfo?.previousDoctorName ?? substituteModalApt.doctorName,
              reason: updated.reallocationInfo?.reason ?? 'Doctor marked unavailable for requested time slot',
              results: [
                {
                  appointmentId: updated.id,
                  patientName: updated.patientSnapshot.fullName,
                  outcome: 'reallocated',
                  newDoctorName: updated.doctorName,
                  newHospitalName: updated.hospitalName,
                  newSlotTime: updated.slotTime,
                  matchRationale: updated.reallocationInfo?.matchRationale,
                },
              ],
            });
          }
          setSubstituteModalApt(null);
          setSelectedSubstitute(null);
        };

        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Assign substitute doctor for ${substituteModalApt.id}`}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <div className="wakanda-modal max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl">
              <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-4">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl border border-rose-500/40 bg-rose-950/60 text-rose-400 shrink-0">
                    <ArrowRightLeft className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-rose-400">
                      Doctor Unavailable · Booking {substituteModalApt.id}
                    </p>
                    <h3 className="font-display text-lg font-bold text-slate-50">
                      Select Substitute Doctor for {substituteModalApt.slotTime}
                    </h3>
                    <p className="text-xs text-slate-300">
                      Patient:{' '}
                      <span className="font-semibold text-white">
                        {substituteModalApt.patientSnapshot.fullName}
                      </span>{' '}
                      · {substituteModalApt.specialty} · Original Doctor:{' '}
                      <span className="font-semibold text-amber-300">
                        {substituteModalApt.doctorName}
                      </span>{' '}
                      ({substituteModalApt.appointmentDate})
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSubstituteModalApt(null)}
                  aria-label="Close substitute doctor modal"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleConfirmSubstitute} className="space-y-5 p-6">
                {/* Exact Slot Matches */}
                <div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-slate-100">
                      Substitute {substituteModalApt.specialty} Doctors Available at{' '}
                      <span className="text-[#A99BFF]">{substituteModalApt.slotTime}</span>
                    </p>
                    <span className="text-xs font-semibold text-emerald-300 tabular-nums">
                      {exactMatchOptions.length} exact slot match(es)
                    </span>
                  </div>

                  {exactMatchOptions.length === 0 ? (
                    <p className="mt-2 rounded-lg border border-white/[0.08] bg-[#090715] px-3.5 py-2.5 text-xs text-slate-400">
                      No other {substituteModalApt.specialty} doctor is free at exactly{' '}
                      {substituteModalApt.slotTime}. Choose an alternate open slot below.
                    </p>
                  ) : (
                    <div className="mt-2.5 space-y-2.5">
                      {exactMatchOptions.map(({ doctor, exactSlot, distanceKm }) => {
                        if (!exactSlot) return null;
                        const isPicked =
                          selectedSubstitute?.doctorId === doctor.id &&
                          selectedSubstitute?.slotId === exactSlot.id;
                        return (
                          <div
                            key={doctor.id}
                            className={`flex flex-col justify-between gap-3 rounded-xl border p-4 transition-colors sm:flex-row sm:items-center ${
                              isPicked
                                ? 'border-[#7C6BF2] bg-cyan-950/40'
                                : 'border-white/[0.12] bg-[#090715] hover:border-[#7C6BF2]/50'
                            }`}
                          >
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-display text-sm font-bold text-slate-50">
                                  {doctor.doctorName}
                                </p>
                                <span className="rounded border border-emerald-500/40 bg-emerald-950/60 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                                  Free at {exactSlot.time}
                                </span>
                              </div>
                              <p className="mt-0.5 text-xs text-slate-300">
                                {doctor.hospitalName} · {doctor.locality} (~{distanceKm.toFixed(1)} km away) · Fee ₹{doctor.feeInr}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedSubstitute({
                                  doctorId: doctor.id,
                                  slotId: exactSlot.id,
                                })
                              }
                              className={`rounded-lg px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                                isPicked
                                  ? 'btn-vibranium'
                                  : 'btn-vibranium-dark text-[#A99BFF]'
                              }`}
                            >
                              {isPicked ? 'Selected' : `Select (${exactSlot.time})`}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Other Open Slots from Same-Specialty Doctors */}
                {(otherSlotOptions.length > 0 || exactMatchOptions.some((o) => o.otherOpenSlots.length > 0)) && (
                  <div className="border-t border-white/[0.08] pt-4">
                    <p className="text-xs font-bold text-slate-200">
                      Other Open Same-Specialty Time Slots ({substituteModalApt.specialty})
                    </p>
                    <div className="mt-2.5 space-y-2.5">
                      {subOptions
                        .filter((o) => o.otherOpenSlots.length > 0)
                        .map(({ doctor, otherOpenSlots, distanceKm }) => (
                          <div
                            key={`${doctor.id}-other`}
                            className="rounded-xl border border-white/[0.08] bg-[#090715] p-3.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-xs font-bold text-slate-100">
                                {doctor.doctorName} — {doctor.hospitalName} ({doctor.locality})
                              </p>
                              <span className="text-[11px] text-slate-400 tabular-nums">
                                ~{distanceKm.toFixed(1)} km · ₹{doctor.feeInr}
                              </span>
                            </div>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {otherOpenSlots.map((slot) => {
                                const isPicked =
                                  selectedSubstitute?.doctorId === doctor.id &&
                                  selectedSubstitute?.slotId === slot.id;
                                return (
                                  <button
                                    key={slot.id}
                                    type="button"
                                    onClick={() =>
                                      setSelectedSubstitute({
                                        doctorId: doctor.id,
                                        slotId: slot.id,
                                      })
                                    }
                                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold tabular-nums cursor-pointer ${
                                      isPicked
                                        ? 'btn-vibranium'
                                        : 'border border-white/[0.12] bg-[#060510] text-slate-200 hover:border-[#7C6BF2] hover:text-[#C4BBFF]'
                                    }`}
                                  >
                                    {slot.time}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* Reason & Optional Doctor-Wide Toggle */}
                <div className="space-y-3 border-t border-white/[0.08] pt-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300">
                      Reason for Doctor Unavailability (Optional)
                    </label>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {UNAVAILABILITY_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setSubReason(preset)}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                            subReason === preset
                              ? 'border-[#7C6BF2] bg-cyan-950/60 text-[#C4BBFF]'
                              : 'border-white/[0.12] bg-[#0B0917] text-slate-300 hover:border-slate-500'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={subReason}
                      onChange={(e) => setSubReason(e.target.value)}
                      placeholder="Optional note shared with the patient..."
                      className="mt-2 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#7C6BF2] focus:outline-none"
                    />
                  </div>

                  <label className="flex items-center gap-2 text-xs font-medium text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={alsoMarkDocOut}
                      onChange={(e) => setAlsoMarkDocOut(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-600 bg-[#060510] text-[#7C6BF2]"
                    />
                    <span>
                      Also mark {substituteModalApt.doctorName} as unavailable for new bookings
                    </span>
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/[0.08] pt-4">
                  <button
                    type="button"
                    onClick={() => setSubstituteModalApt(null)}
                    className="btn-vibranium-dark rounded-lg px-4 py-2.5 text-sm font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!selectedSubstitute}
                    className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold transition-all ${
                      selectedSubstitute
                        ? 'btn-vibranium cursor-pointer'
                        : 'border border-white/[0.08] bg-slate-900 text-slate-600 cursor-not-allowed'
                    }`}
                  >
                    <ArrowRightLeft className="h-4 w-4" />
                    <span>Confirm Substitute Assignment</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}

      {/* Patient Medical Inspection Modal (Appointment) */}
      {inspectingAppointment && (
        <PatientInspectionModal
          title={`Appointment ${inspectingAppointment.id}`}
          subtitle={`${inspectingAppointment.doctorName} · ${inspectingAppointment.hospitalName} (${inspectingAppointment.appointmentDate} at ${inspectingAppointment.slotTime})`}
          clinicalContext={`Reason for Visit: ${inspectingAppointment.reasonForVisit}`}
          reallocationInfo={inspectingAppointment.reallocationInfo}
          patient={inspectingAppointment.patientSnapshot}
          status={inspectingAppointment.status}
          onApprove={() => handleAppointmentAction(inspectingAppointment.id, 'Approved')}
          onComplete={() => handleAppointmentAction(inspectingAppointment.id, 'Completed')}
          onReject={() => handleAppointmentAction(inspectingAppointment.id, 'Rejected')}
          onDoctorUnavailable={
            inspectingAppointment.status !== 'Completed' &&
            inspectingAppointment.status !== 'Rejected'
              ? () => {
                  const target = inspectingAppointment;
                  setInspectingAppointment(null);
                  setSelectedSubstitute(null);
                  setSubReason('');
                  setAlsoMarkDocOut(false);
                  setSubstituteModalApt(target);
                }
              : undefined
          }
          onClose={() => setInspectingAppointment(null)}
        />
      )}

      {/* Patient Medical Inspection Modal (Blood Request) */}
      {inspectingBlood && (
        <PatientInspectionModal
          title={`Blood Request ${inspectingBlood.id} — ${inspectingBlood.bloodGroup} (${inspectingBlood.unitsNeeded} Units)`}
          subtitle={`${inspectingBlood.hospitalName} (${inspectingBlood.locality}) · Priority: ${inspectingBlood.urgency} · Needed by ${inspectingBlood.requiredByDate}`}
          clinicalContext={`Clinical Notes: ${inspectingBlood.clinicalNotes}`}
          patient={inspectingBlood.patientSnapshot}
          status={inspectingBlood.status}
          onApprove={() => handleBloodAction(inspectingBlood.id, 'Approved')}
          onComplete={() => handleBloodAction(inspectingBlood.id, 'Completed')}
          onReject={() => handleBloodAction(inspectingBlood.id, 'Rejected')}
          onClose={() => setInspectingBlood(null)}
        />
      )}
    </div>
  );
}

interface PatientInspectionModalProps {
  title: string;
  subtitle: string;
  clinicalContext: string;
  reallocationInfo?: AppointmentBooking['reallocationInfo'];
  patient: AppointmentBooking['patientSnapshot'];
  status: RequestStatus;
  onApprove: () => void;
  onComplete: () => void;
  onReject: () => void;
  onDoctorUnavailable?: () => void;
  onClose: () => void;
}

function PatientInspectionModal({
  title,
  subtitle,
  clinicalContext,
  reallocationInfo,
  patient,
  status,
  onApprove,
  onComplete,
  onReject,
  onDoctorUnavailable,
  onClose,
}: PatientInspectionModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div className="wakanda-modal max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-4">
          <div>
            <p className="text-xs font-semibold text-[#A99BFF]">
              Full Patient Medical Dossier
            </p>
            <h3 className="mt-0.5 font-display text-lg font-bold text-slate-50">{title}</h3>
            <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inspection modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#090715] p-4">
            <div>
              <p className="font-display text-xl font-bold text-slate-50">{patient.fullName}</p>
              <p className="mt-0.5 text-xs text-slate-300 tabular-nums">
                Age: {patient.age} yrs · Gender: {patient.gender} · Blood Group:{' '}
                <span className="font-bold text-rose-400">{patient.bloodGroup}</span>
              </p>
            </div>
            <StatusTextBadge status={status} />
          </div>

          {reallocationInfo && (
            <div className="rounded-xl border border-purple-400/40 bg-purple-950/35 p-4 text-xs text-slate-200">
              <p className="font-display text-sm font-bold text-purple-300">
                Smart Appointment Reallocation Audit
              </p>
              <p className="mt-1">
                Originally scheduled with{' '}
                <span className="font-semibold text-white">
                  {reallocationInfo.previousDoctorName}
                </span>{' '}
                ({reallocationInfo.previousHospitalName} · {reallocationInfo.previousSlotTime}).
              </p>
              <p className="mt-1">
                <span className="font-semibold text-white">Unavailability Reason:</span>{' '}
                {reallocationInfo.reason}
              </p>
              <p className="mt-1 text-slate-300">
                <span className="font-semibold text-white">Match Logic:</span>{' '}
                {reallocationInfo.matchRationale}
              </p>
            </div>
          )}

          <div className="rounded-xl border border-white/[0.08] bg-[#090715] p-4 text-sm text-slate-200">
            <p className="font-semibold text-slate-50">Request Context</p>
            <p className="mt-1 text-slate-300">{clinicalContext}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-white/[0.08] bg-[#090715] p-4">
              <p className="text-xs font-medium text-slate-400">Existing Medical Conditions</p>
              <p className="mt-1 text-sm font-medium text-slate-100">
                {patient.existingConditions || 'None reported'}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#090715] p-4">
              <p className="text-xs font-medium text-slate-400">Known Allergies</p>
              <p className="mt-1 text-sm font-semibold text-rose-400">
                {patient.allergies || 'None known'}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#090715] p-4">
              <p className="text-xs font-medium text-slate-400">Past Injuries / Surgeries</p>
              <p className="mt-1 text-sm font-medium text-slate-100">
                {patient.pastInjuries || 'None reported'}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#090715] p-4">
              <p className="text-xs font-medium text-slate-400">Contact &amp; Pune Address</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-slate-100 tabular-nums">
                <Phone className="h-3.5 w-3.5 text-[#7C6BF2]" />
                <span>{patient.contactNumber || 'Not provided'}</span>
              </p>
              <p className="mt-1 flex items-start gap-1.5 text-xs text-slate-400">
                <MapPin className="mt-0.5 h-3.5 w-3.5 text-amber-400 shrink-0" />
                <span>{patient.puneAddress || 'Pune, Maharashtra'}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onApprove}
                className="btn-vibranium inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Approve</span>
              </button>
              <button
                type="button"
                onClick={onComplete}
                className="btn-vibranium-gold inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Mark Completed</span>
              </button>
              <button
                type="button"
                onClick={onReject}
                className="btn-vibranium-crimson inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold cursor-pointer"
              >
                <XCircle className="h-4 w-4" />
                <span>Reject</span>
              </button>
              {onDoctorUnavailable && (
                <button
                  type="button"
                  onClick={onDoctorUnavailable}
                  className="btn-vibranium-violet inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold cursor-pointer"
                >
                  <ArrowRightLeft className="h-4 w-4" />
                  <span>Doctor Unavailable · Assign Substitute</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="btn-vibranium-dark rounded-lg px-4 py-2 text-sm font-medium cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
