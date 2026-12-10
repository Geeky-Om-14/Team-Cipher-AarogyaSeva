import { FormEvent, useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  Droplets,
  HandHeart,
  LogOut,
  MapPin,
  Phone,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { BLOOD_GROUPS, PUNE_LOCALITIES } from '../data/puneData';
import { BloodGroup, Gender, PageView, PuneLocality } from '../types';
import { FlyThroughSection } from './FlyThrough3D';
import { DoctorSearchIllustration, VibraniumFacetIcon } from './HealthcareIllustrations';

interface PatientPortalViewProps {
  onNavigate: (page: PageView) => void;
}

type AuthTab = 'signin' | 'register';
type ProfileTab = 'bookings' | 'blood' | 'volunteer';

export function PatientPortalView({ onNavigate }: PatientPortalViewProps) {
  const {
    currentUser,
    appointments,
    bloodRequests,
    volunteerApplications,
    loginPatient,
    loginDemoPatient,
    registerPatient,
    logoutPatient,
  } = useAppState();

  const [authTab, setAuthTab] = useState<AuthTab>('signin');
  const [profileTab, setProfileTab] = useState<ProfileTab>('bookings');

  // Sign in state
  const [signInEmail, setSignInEmail] = useState('aarav.mahajan@punecare.in');
  const [signInError, setSignInError] = useState('');

  // Registration state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [age, setAge] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O+');
  const [gender, setGender] = useState<Gender>('Female');
  const [existingConditions, setExistingConditions] = useState('');
  const [pastInjuries, setPastInjuries] = useState('');
  const [allergies, setAllergies] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [locality, setLocality] = useState<PuneLocality>('Kothrud');
  const [puneAddress, setPuneAddress] = useState('');
  const [regError, setRegError] = useState('');

  const handleSignIn = (e: FormEvent) => {
    e.preventDefault();
    setSignInError('');
    const res = loginPatient(signInEmail);
    if (!res.ok) {
      setSignInError(res.error ?? 'Could not sign in.');
    }
  };

  const handleRegister = (e: FormEvent) => {
    e.preventDefault();
    setRegError('');

    const parsedAge = Number(age);
    if (!fullName.trim()) {
      setRegError('Full Name is compulsory.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setRegError('Please provide a valid email address.');
      return;
    }
    if (!age || Number.isNaN(parsedAge) || parsedAge < 1 || parsedAge > 120) {
      setRegError('Please enter a valid Age between 1 and 120.');
      return;
    }

    registerPatient({
      fullName: fullName.trim(),
      email: email.trim(),
      age: parsedAge,
      bloodGroup,
      gender,
      existingConditions: existingConditions.trim() || 'None reported',
      pastInjuries: pastInjuries.trim() || 'None reported',
      allergies: allergies.trim() || 'None known',
      contactNumber: contactNumber.trim() || '+91 98220 00000',
      locality,
      puneAddress: puneAddress.trim() || `${locality}, Pune, Maharashtra`,
    });
  };

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center gap-4">
          <div className="hidden sm:block">
            <DoctorSearchIllustration />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#A99BFF]">Aarogya Seva Patient Portal</p>
            <h1 className="mt-1 font-headline text-4xl font-extrabold text-slate-50 leading-[1.05]">
              Your Unified Pune Health Profile
            </h1>
            <p className="mt-2 text-sm text-slate-300">
              Save your medical history once to pre-fill doctor bookings, urgent blood requests,
              and emergency reviews across Pune hospitals.
            </p>
          </div>
        </div>

        <div className="wakanda-panel overflow-hidden rounded-2xl">
          <div className="flex border-b border-white/[0.08] bg-[#060510] p-1.5">
            <button
              type="button"
              onClick={() => setAuthTab('signin')}
              className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                authTab === 'signin'
                  ? 'btn-vibranium'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthTab('register')}
              className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                authTab === 'register'
                  ? 'btn-vibranium'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Create Patient Account
            </button>
          </div>

          {authTab === 'signin' ? (
            <form onSubmit={handleSignIn} className="space-y-5 p-6 sm:p-8">
              <div>
                <label
                  htmlFor="patient-signin-email"
                  className="block text-sm font-medium text-slate-300"
                >
                  Registered Email or Full Name
                </label>
                <input
                  id="patient-signin-email"
                  type="text"
                  value={signInEmail}
                  onChange={(e) => setSignInEmail(e.target.value)}
                  placeholder="aarav.mahajan@punecare.in"
                  className="mt-1.5 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#7C6BF2] focus:outline-none"
                />
              </div>

              {signInError && (
                <p className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-3.5 py-2.5 text-sm text-rose-300">
                  {signInError}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="btn-vibranium inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold cursor-pointer"
                >
                  <UserCheck className="h-4 w-4" />
                  <span>Sign In to Portal</span>
                </button>
                <button
                  type="button"
                  onClick={loginDemoPatient}
                  className="btn-vibranium-gold inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold cursor-pointer"
                >
                  <VibraniumFacetIcon color="gold" />
                  <span>Demo Patient Sign In (Aarav Mahajan)</span>
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-6 p-6 sm:p-8">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-50">
                  Compulsory Patient Details
                </h2>
                <p className="text-xs text-slate-400">
                  Fields marked with * are required for clinical triage and blood group matching.
                </p>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-slate-300">
                      Full Name <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g., Priya Deshpande"
                      className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300">
                      Email Address <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g., priya.d@gmail.com"
                      className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300">
                      Age (Years) <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={120}
                      required
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="e.g., 32"
                      className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 tabular-nums"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-slate-300">
                        Blood Group <span className="text-rose-400">*</span>
                      </label>
                      <select
                        value={bloodGroup}
                        onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                        className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3 py-2.5 text-sm text-slate-100"
                      >
                        {BLOOD_GROUPS.map((bg) => (
                          <option key={bg} value={bg}>
                            {bg}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300">
                        Gender <span className="text-rose-400">*</span>
                      </label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value as Gender)}
                        className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3 py-2.5 text-sm text-slate-100"
                      >
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                        <option value="Non-binary">Non-binary</option>
                        <option value="Prefer not to say">Prefer not to say</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-white/[0.08] pt-5">
                <h2 className="font-display text-lg font-bold text-slate-50">
                  Optional Medical &amp; Pune Residential Context
                </h2>
                <p className="text-xs text-slate-400">
                  Shared only with hospitals and admins reviewing your appointments or blood
                  requests.
                </p>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-slate-300">
                      Existing Disease / Medical Conditions
                    </label>
                    <input
                      type="text"
                      value={existingConditions}
                      onChange={(e) => setExistingConditions(e.target.value)}
                      placeholder="e.g., Hypertension, Type 2 Diabetes"
                      className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300">
                      Past Injuries / Surgeries
                    </label>
                    <input
                      type="text"
                      value={pastInjuries}
                      onChange={(e) => setPastInjuries(e.target.value)}
                      placeholder="e.g., Right ankle fracture (2021)"
                      className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300">
                      Known Allergies
                    </label>
                    <input
                      type="text"
                      value={allergies}
                      onChange={(e) => setAllergies(e.target.value)}
                      placeholder="e.g., Penicillin, Sulfa drugs, Peanuts"
                      className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300">
                      Contact Number
                    </label>
                    <input
                      type="tel"
                      value={contactNumber}
                      onChange={(e) => setContactNumber(e.target.value)}
                      placeholder="+91 98220 XXXXX"
                      className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300">
                      Pune Locality
                    </label>
                    <select
                      value={locality}
                      onChange={(e) => setLocality(e.target.value as PuneLocality)}
                      className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3 py-2.5 text-sm text-slate-100"
                    >
                      {PUNE_LOCALITIES.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300">
                      Pune Residential Address
                    </label>
                    <input
                      type="text"
                      value={puneAddress}
                      onChange={(e) => setPuneAddress(e.target.value)}
                      placeholder="Flat / Society / Road, Pin Code"
                      className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500"
                    />
                  </div>
                </div>
              </div>

              {regError && (
                <p className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-3.5 py-2.5 text-sm text-rose-300">
                  {regError}
                </p>
              )}

              <button
                type="submit"
                className="btn-vibranium inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-bold cursor-pointer"
              >
                <UserPlus className="h-4 w-4" />
                <span>Create Patient Account &amp; Continue</span>
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // Logged-in Patient Dashboard
  const myAppointments = appointments.filter((a) => a.patientId === currentUser.id);
  const myBloodRequests = bloodRequests.filter((b) => b.patientId === currentUser.id);
  const myVolunteerApps = volunteerApplications.filter(
    (v) => v.applicantName.toLowerCase() === currentUser.fullName.toLowerCase()
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Patient Identity Banner */}
      <FlyThroughSection>
        <div className="wakanda-card rounded-2xl border-[#7C6BF2]/25 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                <span>Signed-in Patient Profile</span>
                <span className="text-slate-600">·</span>
                <span className="text-rose-400">Blood Group {currentUser.bloodGroup}</span>
              </div>
              <h1 className="mt-1.5 font-headline text-3xl font-extrabold text-slate-50 sm:text-4xl leading-[1.05]">
                {currentUser.fullName}
              </h1>
              <p className="mt-1 text-sm text-slate-300 tabular-nums">
                {currentUser.age} yrs · {currentUser.gender} · {currentUser.email}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('book-appointment')}
                className="btn-vibranium rounded-lg px-4 py-2.5 text-sm font-bold cursor-pointer"
              >
                Book Appointment
              </button>
              <button
                type="button"
                onClick={() => onNavigate('blood-bank')}
                className="btn-vibranium-crimson rounded-lg px-4 py-2.5 text-sm font-bold cursor-pointer"
              >
                Request Blood
              </button>
              <button
                type="button"
                onClick={logoutPatient}
                className="btn-vibranium-dark inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2.5 text-sm font-medium cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          {/* Medical Summary Grid */}
          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-white/[0.08] pt-6 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-xs font-medium text-slate-400">Existing Conditions</p>
              <p className="mt-1 text-sm font-medium text-slate-100">
                {currentUser.existingConditions || 'None reported'}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-400">Known Allergies</p>
              <p className="mt-1 text-sm font-medium text-rose-400">
                {currentUser.allergies || 'None known'}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-400">Past Injuries</p>
              <p className="mt-1 text-sm font-medium text-slate-100">
                {currentUser.pastInjuries || 'None reported'}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-400">Pune Contact &amp; Address</p>
              <p className="mt-1 flex items-center gap-1 text-sm font-medium text-slate-100">
                <Phone className="h-3.5 w-3.5 text-[#7C6BF2] shrink-0" />
                <span className="tabular-nums">{currentUser.contactNumber}</span>
              </p>
              <p className="mt-0.5 flex items-start gap-1 text-xs text-slate-400">
                <MapPin className="mt-0.5 h-3.5 w-3.5 text-amber-400 shrink-0" />
                <span>{currentUser.puneAddress}</span>
              </p>
            </div>
          </div>
        </div>
      </FlyThroughSection>

      {/* Patient Activity Tabs */}
      <div className="mt-8">
        <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-3">
          <button
            type="button"
            onClick={() => setProfileTab('bookings')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${
              profileTab === 'bookings'
                ? 'btn-vibranium'
                : 'border border-white/[0.12] bg-[#0B0917] text-slate-300 hover:text-white'
            }`}
          >
            <CalendarCheck className="h-4 w-4" />
            <span>My Bookings ({myAppointments.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setProfileTab('blood')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${
              profileTab === 'blood'
                ? 'btn-vibranium-crimson'
                : 'border border-white/[0.12] bg-[#0B0917] text-slate-300 hover:text-white'
            }`}
          >
            <Droplets className="h-4 w-4" />
            <span>My Blood Requests ({myBloodRequests.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setProfileTab('volunteer')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${
              profileTab === 'volunteer'
                ? 'btn-vibranium-violet'
                : 'border border-white/[0.12] bg-[#0B0917] text-slate-300 hover:text-white'
            }`}
          >
            <HandHeart className="h-4 w-4" />
            <span>My Volunteer Tasks ({myVolunteerApps.length})</span>
          </button>
        </div>

        <div className="mt-5">
          {profileTab === 'bookings' && (
            <div className="space-y-3">
              {myAppointments.length === 0 ? (
                <div className="wakanda-panel rounded-xl p-8 text-center">
                  <p className="text-sm font-medium text-slate-300">
                    No doctor appointments booked yet under this profile.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('book-appointment')}
                    className="btn-vibranium mt-3 rounded-lg px-4 py-2 text-sm font-bold cursor-pointer"
                  >
                    Browse Pune Specialists
                  </button>
                </div>
              ) : (
                myAppointments.map((apt) => (
                  <div
                    key={apt.id}
                    className="wakanda-panel rounded-xl p-5"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div>
                        <p className="text-xs font-medium text-[#A99BFF] tabular-nums">
                          {apt.id} · {apt.appointmentDate} at {apt.slotTime} · {apt.locality}
                        </p>
                        <h3 className="mt-1 font-display text-lg font-bold text-slate-50">
                          {apt.doctorName} — {apt.hospitalName}
                        </h3>
                        <p className="mt-1 text-sm text-slate-300">
                          {apt.specialty} · Fee ₹{apt.feeInr} · Reason: {apt.reasonForVisit}
                        </p>
                      </div>
                      <StatusTextBadge status={apt.status} />
                    </div>

                    {apt.reallocationInfo && (
                      <div className="mt-3 rounded-lg border border-purple-400/40 bg-purple-950/35 px-3.5 py-2.5 text-xs text-slate-200">
                        <p className="font-semibold text-purple-300">
                          Smart Reallocation Notice — Originally with{' '}
                          {apt.reallocationInfo.previousDoctorName} (
                          {apt.reallocationInfo.previousSlotTime})
                        </p>
                        <p className="mt-0.5 text-slate-300">
                          Reason: {apt.reallocationInfo.reason} · {apt.reallocationInfo.matchRationale}
                        </p>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {profileTab === 'blood' && (
            <div className="space-y-3">
              {myBloodRequests.length === 0 ? (
                <div className="wakanda-panel rounded-xl p-8 text-center">
                  <p className="text-sm font-medium text-slate-300">
                    No blood unit requests submitted under this profile.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('blood-bank')}
                    className="btn-vibranium-crimson mt-3 rounded-lg px-4 py-2 text-sm font-bold cursor-pointer"
                  >
                    Open Blood Bank
                  </button>
                </div>
              ) : (
                myBloodRequests.map((req) => (
                  <div
                    key={req.id}
                    className="wakanda-panel flex flex-col justify-between gap-4 rounded-xl p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-xs font-medium text-rose-300 tabular-nums">
                        {req.id} · Required by {req.requiredByDate} · {req.urgency}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-bold text-slate-50">
                        {req.bloodGroup} ({req.unitsNeeded} Units) — {req.hospitalName}
                      </h3>
                      <p className="mt-1 text-sm text-slate-300">{req.clinicalNotes}</p>
                    </div>
                    <StatusTextBadge status={req.status} />
                  </div>
                ))
              )}
            </div>
          )}

          {profileTab === 'volunteer' && (
            <div className="space-y-3">
              {myVolunteerApps.length === 0 ? (
                <div className="wakanda-panel rounded-xl p-8 text-center">
                  <p className="text-sm font-medium text-slate-300">
                    You have not applied to any Pune community volunteer drives yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('community-care')}
                    className="btn-vibranium-violet mt-3 rounded-lg px-4 py-2 text-sm font-bold cursor-pointer"
                  >
                    Explore Volunteer Drives
                  </button>
                </div>
              ) : (
                myVolunteerApps.map((app) => (
                  <div
                    key={app.id}
                    className="wakanda-panel flex flex-col justify-between gap-4 rounded-xl p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-xs font-medium text-slate-400">
                        {app.id} · {app.localityLabel}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-bold text-slate-50">
                        {app.opportunityTitle}
                      </h3>
                      <p className="mt-1 text-sm text-slate-300">
                        Availability: {app.availability}
                      </p>
                    </div>
                    <span className="inline-flex items-center rounded-md border border-emerald-400/35 bg-emerald-950/45 px-3 py-1.5 text-xs font-semibold text-emerald-300 shrink-0">
                      {app.stage}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function StatusTextBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Pending: 'bg-[#241E14] text-[#C4BBFF] border-[#7C6BF2]/35',
    Approved: 'bg-[#122420] text-[#6EE7B7] border-[#34D399]/35',
    Reallocated: 'bg-[#1C182B] text-[#A99BFF] border-[#7C6BF2]/40',
    'Needs Reschedule': 'bg-[#251816] text-[#DF9E82] border-[#C97A5C]/40',
    Completed: 'bg-[#102229] text-[#A99BFF] border-[#7C6BF2]/35',
    Rejected: 'bg-[#271419] text-[#FDA4AF] border-[#FB7185]/40',
  };

  return (
    <span
      className={`inline-flex items-center rounded-md border px-3 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
        styles[status] ?? 'bg-slate-800 text-slate-200 border-white/[0.12]'
      }`}
    >
      Status: {status}
    </span>
  );
}
