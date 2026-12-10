import { FormEvent, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  Search,
  Star,
  X,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { FlyThroughSection } from './FlyThrough3D';
import { DoctorSearchIllustration, VibraniumFacetIcon } from './HealthcareIllustrations';
import {
  BLOOD_GROUPS,
  MEDICAL_SPECIALTIES,
  PUNE_LOCALITIES,
} from '../data/puneData';
import {
  AppointmentBooking,
  BloodGroup,
  DoctorService,
  Gender,
  MedicalSpecialty,
  PageView,
  PuneLocality,
  TimeSlot,
} from '../types';

interface BookAppointmentViewProps {
  onNavigate: (page: PageView) => void;
}

export function BookAppointmentView({ onNavigate }: BookAppointmentViewProps) {
  const { doctors, currentUser, bookAppointment, registerPatient, loginDemoPatient } =
    useAppState();

  const [selectedLocality, setSelectedLocality] = useState<'All' | PuneLocality>('All');
  const [selectedSpecialty, setSelectedSpecialty] = useState<'All' | MedicalSpecialty>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Map modal state
  const [mapDoctor, setMapDoctor] = useState<DoctorService | null>(null);

  // Booking modal state
  const [bookingTarget, setBookingTarget] = useState<{
    doctor: DoctorService;
    slot: TimeSlot;
  } | null>(null);
  const [appointmentDate, setAppointmentDate] = useState('2026-12-09');
  const [reasonForVisit, setReasonForVisit] = useState('');

  // Quick inline patient info if not logged in
  const [guestName, setGuestName] = useState('');
  const [guestAge, setGuestAge] = useState('32');
  const [guestBloodGroup, setGuestBloodGroup] = useState<BloodGroup>('O+');
  const [guestGender, setGuestGender] = useState<Gender>('Female');
  const [guestPhone, setGuestPhone] = useState('');

  const [confirmedBooking, setConfirmedBooking] = useState<AppointmentBooking | null>(null);

  const filteredDoctors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return doctors.filter((doc) => {
      const matchLocality = selectedLocality === 'All' || doc.locality === selectedLocality;
      const matchSpecialty = selectedSpecialty === 'All' || doc.specialty === selectedSpecialty;
      const matchQuery =
        !q ||
        doc.doctorName.toLowerCase().includes(q) ||
        doc.hospitalName.toLowerCase().includes(q) ||
        doc.locality.toLowerCase().includes(q) ||
        doc.specialty.toLowerCase().includes(q);
      return matchLocality && matchSpecialty && matchQuery;
    });
  }, [doctors, selectedLocality, selectedSpecialty, searchQuery]);

  const handleOpenBooking = (doctor: DoctorService, slot: TimeSlot) => {
    if (doctor.isAvailable === false || !slot.available) return;
    setConfirmedBooking(null);
    setReasonForVisit('');
    setBookingTarget({ doctor, slot });
  };

  const handleConfirmBooking = (e: FormEvent) => {
    e.preventDefault();
    if (!bookingTarget) return;

    let patientOverride = currentUser ?? undefined;
    if (!patientOverride) {
      const newProfile = registerPatient({
        fullName: guestName.trim() || 'Pune Guest Patient',
        email: `${(guestName.trim() || 'guest').toLowerCase().replace(/\s+/g, '.')}@punecare.in`,
        age: Math.max(1, Number(guestAge) || 30),
        bloodGroup: guestBloodGroup,
        gender: guestGender,
        contactNumber: guestPhone.trim() || '+91 98220 11000',
        locality: bookingTarget.doctor.locality,
        puneAddress: `${bookingTarget.doctor.locality}, Pune`,
      });
      patientOverride = newProfile;
    }

    const booking = bookAppointment({
      doctor: bookingTarget.doctor,
      slotId: bookingTarget.slot.id,
      slotTime: bookingTarget.slot.time,
      appointmentDate,
      reasonForVisit,
      patientOverride,
    });

    setConfirmedBooking(booking);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 md:flex-row md:items-center">
        <div className="flex items-center gap-4">
          <div className="hidden sm:block">
            <DoctorSearchIllustration />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#A99BFF]">
              Pune Specialists &amp; Multi-Specialty Hospitals
            </p>
            <h1 className="mt-1 font-headline text-4xl font-extrabold text-slate-50 leading-[1.05]">
              Book an Appointment in Pune
            </h1>
            <p className="mt-1.5 text-sm text-slate-300">
              Select an available time slot to reserve instantly. Fees are transparent in INR with
              real hospital locations across 10 Pune neighborhoods.
            </p>
          </div>
        </div>

        {currentUser ? (
          <div className="rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-4 py-2.5 text-xs text-slate-200">
            Booking as <span className="font-semibold text-white">{currentUser.fullName}</span>{' '}
            ({currentUser.bloodGroup} · {currentUser.age} yrs)
          </div>
        ) : (
          <button
            type="button"
            onClick={loginDemoPatient}
            className="btn-vibranium-dark rounded-lg px-4 py-2 text-xs font-semibold text-[#A99BFF] whitespace-nowrap cursor-pointer"
          >
            Quick Sign-in as Aarav Mahajan (Demo)
          </button>
        )}
      </div>

      {/* Filters Bar */}
      <div className="wakanda-panel mt-6 grid grid-cols-1 gap-4 rounded-xl p-4 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search doctor, hospital (Sahyadri, Ruby Hall)..."
            className="w-full rounded-lg border border-white/[0.12] bg-[#060510] py-2.5 pr-3.5 pl-10 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#7C6BF2] focus:outline-none"
          />
        </div>

        <div className="md:col-span-4">
          <select
            aria-label="Filter by Pune Locality"
            value={selectedLocality}
            onChange={(e) => setSelectedLocality(e.target.value as 'All' | PuneLocality)}
            className="w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3.5 py-2.5 text-sm text-slate-100 focus:border-[#7C6BF2] focus:outline-none"
          >
            <option value="All">All Pune Localities (10)</option>
            {PUNE_LOCALITIES.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            aria-label="Filter by Medical Specialty"
            value={selectedSpecialty}
            onChange={(e) => setSelectedSpecialty(e.target.value as 'All' | MedicalSpecialty)}
            className="w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3.5 py-2.5 text-sm text-slate-100 focus:border-[#7C6BF2] focus:outline-none"
          >
            <option value="All">All Specialties (7)</option>
            {MEDICAL_SPECIALTIES.map((spec) => (
              <option key={spec} value={spec}>
                {spec}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Specialty Quick Filter Chips */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedSpecialty('All')}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
            selectedSpecialty === 'All'
              ? 'btn-vibranium'
              : 'border border-white/[0.12] bg-[#0B0917] text-slate-300 hover:border-[#7C6BF2]/50 hover:text-white'
          }`}
        >
          All Specialties
        </button>
        {MEDICAL_SPECIALTIES.map((spec) => (
          <button
            key={spec}
            type="button"
            onClick={() => setSelectedSpecialty(spec)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              selectedSpecialty === spec
                ? 'btn-vibranium'
                : 'border border-white/[0.12] bg-[#0B0917] text-slate-300 hover:border-[#7C6BF2]/50 hover:text-white'
            }`}
          >
            {spec}
          </button>
        ))}
      </div>

      <p className="mt-5 text-xs font-medium text-slate-400 tabular-nums">
        Showing {filteredDoctors.length} verified Pune specialist
        {filteredDoctors.length === 1 ? '' : 's'}
      </p>

      {/* Doctor Cards Grid */}
      {filteredDoctors.length === 0 ? (
        <div className="wakanda-panel mt-4 rounded-xl p-10 text-center">
          <p className="text-base font-semibold text-slate-200">
            No specialists match your current locality and specialty filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedLocality('All');
              setSelectedSpecialty('All');
              setSearchQuery('');
            }}
            className="btn-vibranium mt-4 rounded-lg px-4 py-2 text-sm font-bold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filteredDoctors.map((doc, idx) => {
            const availableCount = doc.slots.filter((s) => s.available).length;
            return (
              <FlyThroughSection key={doc.id} delay={(idx % 4) * 0.04}>
                <article className="wakanda-card flex h-full flex-col justify-between rounded-2xl p-6 hover:-translate-y-0.5">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                      <span className="font-semibold text-[#A99BFF]">
                        {doc.specialty} · {doc.locality}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#C4BBFF] tabular-nums">
                        <Star className="h-3.5 w-3.5 fill-[#7C6BF2] text-[#7C6BF2]" />
                        {doc.rating.toFixed(1)} ({doc.reviewCount})
                      </span>
                    </div>

                    <div className="mt-2 flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                      <div>
                        <h2 className="font-display text-xl font-bold text-slate-50">
                          {doc.doctorName}
                        </h2>
                        <p className="text-xs font-medium text-slate-400">{doc.qualification}</p>
                        <p className="mt-1 text-sm font-semibold text-slate-200">
                          {doc.hospitalName}
                        </p>
                      </div>
                      <div className="sm:text-right">
                        <p className="font-display text-xl font-extrabold text-[#6EE7B7] tabular-nums">
                          ₹{doc.feeInr.toLocaleString('en-IN')}
                        </p>
                        <p className="text-xs text-slate-400 tabular-nums">
                          {doc.experienceYears}+ Years Exp.
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-3 text-xs text-slate-300">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#7C6BF2] shrink-0" />
                        <span>{doc.landmark}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setMapDoctor(doc)}
                        className="inline-flex items-center gap-1 font-semibold text-[#A99BFF] hover:underline whitespace-nowrap cursor-pointer"
                      >
                        <span>View on Google Maps</span>
                        <ExternalLink className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  {/* Interactive Time Slots */}
                  <div className="mt-5 border-t border-white/[0.08] pt-4">
                    {doc.isAvailable === false ? (
                      <div className="rounded-xl border border-rose-500/40 bg-rose-950/35 p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-rose-400">
                            Doctor Temporarily Unavailable
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedLocality('All');
                              setSelectedSpecialty(doc.specialty);
                            }}
                            className="text-xs font-semibold text-[#A99BFF] hover:underline cursor-pointer"
                          >
                            Show Available {doc.specialty} Doctors →
                          </button>
                        </div>
                        <p className="mt-1 text-xs text-slate-300">
                          {doc.unavailabilityReason ||
                            'Schedule temporarily paused. Existing bookings have been smart-reallocated.'}
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between text-xs">
                          <span className="flex items-center gap-1.5 font-semibold text-slate-200">
                            <Clock className="h-3.5 w-3.5 text-emerald-400" />
                            <span>Tomorrow · 09 Dec Slots</span>
                          </span>
                          <span className="text-slate-400 tabular-nums">
                            {availableCount} available
                          </span>
                        </div>

                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {doc.slots.map((slot) =>
                            slot.available ? (
                              <button
                                key={slot.id}
                                type="button"
                                onClick={() => handleOpenBooking(doc, slot)}
                                className="btn-vibranium-dark rounded-lg border-[#7C6BF2]/45 px-3 py-1.5 text-xs font-semibold text-[#C4BBFF] hover:border-[#A99BFF] tabular-nums whitespace-nowrap cursor-pointer"
                              >
                                {slot.time}
                              </button>
                            ) : (
                              <button
                                key={slot.id}
                                type="button"
                                disabled
                                title="Slot already booked"
                                className="rounded-lg border border-white/[0.08] bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-600 line-through tabular-nums whitespace-nowrap cursor-not-allowed"
                              >
                                {slot.time}
                              </button>
                            )
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </article>
              </FlyThroughSection>
            );
          })}
        </div>
      )}

      {/* Interactive Google Maps Locality Modal */}
      {mapDoctor && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Location map for ${mapDoctor.hospitalName}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="wakanda-modal w-full max-w-xl overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
              <div>
                <p className="text-xs font-semibold text-[#A99BFF]">
                  {mapDoctor.locality}, Pune
                </p>
                <h3 className="font-display text-lg font-bold text-slate-50">
                  {mapDoctor.hospitalName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setMapDoctor(null)}
                aria-label="Close map modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Interactive SVG Pune Wakandan Holo-Grid Map Preview */}
            <div className="relative h-64 w-full overflow-hidden border-b border-white/[0.08] bg-[#080E1C]">
              <svg
                viewBox="0 0 600 260"
                className="h-full w-full"
                aria-label="Pune locality street grid preview"
              >
                {/* Mula-Mutha River curve */}
                <path
                  d="M0,180 Q160,120 320,165 T600,130"
                  fill="none"
                  stroke="#0284C7"
                  strokeOpacity="0.45"
                  strokeWidth="18"
                />
                {/* Major Pune arterial roads */}
                <line x1="60" y1="0" x2="140" y2="260" stroke="#1E293B" strokeWidth="4" />
                <line x1="0" y1="85" x2="600" y2="115" stroke="#1E293B" strokeWidth="5" />
                <line x1="340" y1="0" x2="310" y2="260" stroke="#1E293B" strokeWidth="4" />
                <line x1="470" y1="0" x2="510" y2="260" stroke="#334155" strokeWidth="3" />
                <circle cx="322" cy="100" r="10" fill="#0F172A" stroke="#7C6BF2" strokeWidth="2.5" />

                {/* Locality markers */}
                <text x="85" y="65" fill="#94A3B8" fontSize="11" fontWeight="600">
                  Baner / Aundh
                </text>
                <text x="195" y="210" fill="#94A3B8" fontSize="11" fontWeight="600">
                  Kothrud / Deccan
                </text>
                <text x="415" y="75" fill="#94A3B8" fontSize="11" fontWeight="600">
                  Koregaon Park / Viman Nagar
                </text>

                {/* Active Hospital Pin */}
                <g transform="translate(300, 118)">
                  <circle cx="0" cy="0" r="24" fill="#7C6BF2" fillOpacity="0.2" />
                  <path
                    d="M0,-26 C-10,-26 -17,-18 -17,-8 C-17,5 0,20 0,20 C0,20 17,5 17,-8 C17,-18 10,-26 0,-26 Z"
                    fill="#7C6BF2"
                  />
                  <circle cx="0" cy="-9" r="5" fill="#0B0F19" />
                </g>
              </svg>

              <div className="absolute bottom-3 left-3 rounded-lg border border-[#7C6BF2]/30 bg-[#090715]/95 px-3 py-2 text-xs shadow-lg">
                <p className="font-semibold text-slate-100">{mapDoctor.hospitalName}</p>
                <p className="text-[#A99BFF] tabular-nums">
                  GPS: {mapDoctor.lat.toFixed(4)}° N, {mapDoctor.lng.toFixed(4)}° E
                </p>
              </div>
            </div>

            <div className="space-y-4 p-6">
              <div>
                <p className="text-xs font-medium text-slate-400">Full Hospital Address</p>
                <p className="mt-1 text-sm font-medium text-slate-100">{mapDoctor.address}</p>
                <p className="mt-1 text-xs text-slate-300">Landmark: {mapDoctor.landmark}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${mapDoctor.hospitalName}, ${mapDoctor.locality}, Pune`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-vibranium inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold"
                >
                  <span>Open Directions in Google Maps</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
                <button
                  type="button"
                  onClick={() => setMapDoctor(null)}
                  className="btn-vibranium-dark rounded-lg px-4 py-2.5 text-sm font-medium cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Appointment Confirmation Modal */}
      {bookingTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm Appointment Booking"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="wakanda-modal w-full max-w-lg overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
              <div>
                <p className="text-xs font-semibold text-[#A99BFF]">Confirm Specialist Slot</p>
                <h3 className="font-display text-lg font-bold text-slate-50">
                  {bookingTarget.doctor.doctorName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setBookingTarget(null)}
                aria-label="Close booking modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {confirmedBooking ? (
              <div className="space-y-4 p-6">
                <div className="flex items-start gap-3 rounded-xl border border-emerald-400/40 bg-emerald-950/35 p-4">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-400 shrink-0" />
                  <div>
                    <p className="font-display text-base font-bold text-slate-50">
                      Appointment Request Submitted ({confirmedBooking.id})
                    </p>
                    <p className="mt-1 text-sm text-slate-300">
                      Reserved {confirmedBooking.slotTime} on {confirmedBooking.appointmentDate} at{' '}
                      {confirmedBooking.hospitalName}. Synced to My Bookings and the Admin Portal.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setBookingTarget(null);
                      onNavigate('patient-portal');
                    }}
                    className="btn-vibranium rounded-lg px-4 py-2.5 text-sm font-bold cursor-pointer"
                  >
                    View in My Bookings
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookingTarget(null)}
                    className="btn-vibranium-dark rounded-lg px-4 py-2.5 text-sm font-medium cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmBooking} className="space-y-4 p-6">
                <div className="rounded-lg border border-white/[0.08] bg-[#090715] p-3.5 text-xs text-slate-300">
                  <p className="font-semibold text-slate-100">
                    {bookingTarget.doctor.hospitalName} ({bookingTarget.doctor.locality})
                  </p>
                  <p className="mt-1 tabular-nums">
                    Selected Slot:{' '}
                    <span className="font-semibold text-[#A99BFF]">{bookingTarget.slot.time}</span> ·
                    Fee:{' '}
                    <span className="font-semibold text-amber-300">
                      ₹{bookingTarget.doctor.feeInr}
                    </span>
                  </p>
                </div>

                {!currentUser && (
                  <div className="space-y-3 rounded-xl border border-white/[0.08] bg-[#090715] p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-slate-200">
                        Patient Details (or Sign In)
                      </p>
                      <button
                        type="button"
                        onClick={loginDemoPatient}
                        className="text-xs font-semibold text-[#A99BFF] hover:underline cursor-pointer"
                      >
                        Use Demo Profile
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="Full Name *"
                        className="rounded-lg border border-white/[0.12] bg-[#060510] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500"
                      />
                      <input
                        type="tel"
                        required
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                        placeholder="Phone (+91) *"
                        className="rounded-lg border border-white/[0.12] bg-[#060510] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 tabular-nums"
                      />
                      <input
                        type="number"
                        min={1}
                        max={120}
                        required
                        value={guestAge}
                        onChange={(e) => setGuestAge(e.target.value)}
                        placeholder="Age *"
                        className="rounded-lg border border-white/[0.12] bg-[#060510] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 tabular-nums"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={guestBloodGroup}
                          onChange={(e) => setGuestBloodGroup(e.target.value as BloodGroup)}
                          className="rounded-lg border border-white/[0.12] bg-[#060510] px-2.5 py-2 text-sm text-slate-100"
                        >
                          {BLOOD_GROUPS.map((bg) => (
                            <option key={bg} value={bg}>
                              {bg}
                            </option>
                          ))}
                        </select>
                        <select
                          value={guestGender}
                          onChange={(e) => setGuestGender(e.target.value as Gender)}
                          className="rounded-lg border border-white/[0.12] bg-[#060510] px-2.5 py-2 text-sm text-slate-100"
                        >
                          <option value="Female">Female</option>
                          <option value="Male">Male</option>
                          <option value="Non-binary">Other</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      Preferred Date
                    </label>
                    <input
                      type="date"
                      value={appointmentDate}
                      onChange={(e) => setAppointmentDate(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3 py-2 text-sm text-slate-100 tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      Patient Name
                    </label>
                    <input
                      type="text"
                      disabled
                      value={currentUser ? currentUser.fullName : guestName || 'New Guest Profile'}
                      className="mt-1 w-full rounded-lg border border-white/[0.08] bg-[#0A0F1B] px-3 py-2 text-sm text-slate-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Reason for Visit / Symptoms
                  </label>
                  <textarea
                    rows={2}
                    value={reasonForVisit}
                    onChange={(e) => setReasonForVisit(e.target.value)}
                    placeholder="e.g., Mild fever for 2 days, routine blood pressure checkup..."
                    className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setBookingTarget(null)}
                    className="btn-vibranium-dark rounded-lg px-4 py-2.5 text-sm font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-vibranium inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold cursor-pointer"
                  >
                    <VibraniumFacetIcon color="cyan" />
                    <span>Confirm Appointment</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
