import { FormEvent, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  HandHeart,
  MapPin,
  Users,
  X,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { FlyThroughSection } from './FlyThrough3D';
import { VibraniumFacetIcon, VolunteerHandsIllustration } from './HealthcareIllustrations';
import { VolunteerApplication, VolunteerOpportunity, VolunteerStage } from '../types';

type CareTab = 'opportunities' | 'my-tasks';

const STAGES: VolunteerStage[] = ['Applied', 'Under Review', 'Approved & Scheduled'];

export function CommunityCareView() {
  const {
    volunteerOpportunities,
    volunteerApplications,
    currentUser,
    applyForVolunteer,
    advanceVolunteerStatus,
  } = useAppState();

  const [activeTab, setActiveTab] = useState<CareTab>('opportunities');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [applyingOpp, setApplyingOpp] = useState<VolunteerOpportunity | null>(null);

  const [applicantName, setApplicantName] = useState(currentUser?.fullName ?? '');
  const [applicantPhone, setApplicantPhone] = useState(currentUser?.contactNumber ?? '');
  const [availability, setAvailability] = useState('Weekends · Morning 08:30 AM – 12:30 PM');
  const [note, setNote] = useState('');
  const [submittedApp, setSubmittedApp] = useState<VolunteerApplication | null>(null);

  const categories = ['All', 'Senior Care', 'Blood Drive', 'Rural Outreach', 'Pediatric Support', 'Home Recovery'];

  const filteredOpportunities = useMemo(() => {
    if (selectedCategory === 'All') return volunteerOpportunities;
    return volunteerOpportunities.filter((o) => o.category === selectedCategory);
  }, [volunteerOpportunities, selectedCategory]);

  const handleOpenApply = (opp: VolunteerOpportunity) => {
    setApplicantName(currentUser?.fullName ?? '');
    setApplicantPhone(currentUser?.contactNumber ?? '');
    setNote('');
    setSubmittedApp(null);
    setApplyingOpp(opp);
  };

  const handleSubmitApplication = (e: FormEvent) => {
    e.preventDefault();
    if (!applyingOpp) return;
    const app = applyForVolunteer({
      opportunity: applyingOpp,
      applicantName: applicantName.trim() || 'Pune Resident Volunteer',
      applicantPhone: applicantPhone.trim() || '+91 98220 00000',
      availability,
      note,
    });
    setSubmittedApp(app);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header & Tab Switcher */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 md:flex-row md:items-center">
        <div className="flex items-center gap-4">
          <div className="hidden sm:block">
            <VolunteerHandsIllustration />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#A99BFF]">
              Pune Community Care &amp; Medical Volunteering
            </p>
            <h1 className="mt-1 font-headline text-4xl font-extrabold text-slate-50 leading-[1.05]">
              Care Together Across Pune
            </h1>
            <p className="mt-1.5 text-sm text-slate-300">
              Support elderly neighbors, blood drives, and rural screening camps across Kothrud,
              Bibwewadi, Koregaon Park, and Mulshi.
            </p>
          </div>
        </div>

        <div className="inline-flex rounded-xl border border-white/[0.12] bg-[#070512] p-1 self-start">
          <button
            type="button"
            onClick={() => setActiveTab('opportunities')}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'opportunities'
                ? 'btn-vibranium'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Volunteer Opportunities ({volunteerOpportunities.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('my-tasks')}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'my-tasks'
                ? 'btn-vibranium-violet'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            My Volunteer Tasks &amp; Status ({volunteerApplications.length})
          </button>
        </div>
      </div>

      {activeTab === 'opportunities' ? (
        <>
          {/* Category Filter Chips */}
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat
                    ? 'btn-vibranium-violet'
                    : 'border border-white/[0.12] bg-[#0B0917] text-slate-300 hover:border-purple-400/50 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            {filteredOpportunities.map((opp, idx) => (
              <FlyThroughSection key={opp.id} delay={(idx % 4) * 0.05}>
                <article className="wakanda-card flex h-full flex-col justify-between rounded-2xl border-[#7C6BF2]/22 p-6 hover:-translate-y-0.5">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#FDA4AF]">{opp.category}</span>
                      <span className="font-medium text-[#6EE7B7] tabular-nums">
                        {opp.spotsRemaining} volunteer spots open
                      </span>
                    </div>

                    <h2 className="mt-2 font-display text-xl font-bold text-slate-50">
                      {opp.title}
                    </h2>
                    <p className="mt-1 text-xs font-medium text-slate-400">
                      Organized by {opp.organizer}
                    </p>

                    <p className="mt-3 text-sm leading-relaxed text-slate-300">{opp.description}</p>

                    <div className="mt-4 space-y-1.5 border-t border-white/[0.08] pt-3 text-xs text-slate-300">
                      <p className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                        <span>{opp.localityLabel}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-[#7C6BF2] shrink-0" />
                        <span>
                          {opp.schedule} · {opp.commitment}
                        </span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Users className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                        <span>Requirements: {opp.requirements}</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => handleOpenApply(opp)}
                      className="btn-vibranium inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold cursor-pointer"
                    >
                      <HandHeart className="h-4 w-4" />
                      <span>Apply for Task</span>
                    </button>
                  </div>
                </article>
              </FlyThroughSection>
            ))}
          </div>
        </>
      ) : (
        <div className="mt-6 space-y-4">
          {volunteerApplications.length === 0 ? (
            <div className="wakanda-panel rounded-xl p-10 text-center">
              <p className="text-base font-semibold text-slate-200">
                No volunteer tasks applied for yet.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('opportunities')}
                className="btn-vibranium mt-4 rounded-lg px-4 py-2 text-sm font-bold cursor-pointer"
              >
                Browse Pune Volunteer Drives
              </button>
            </div>
          ) : (
            volunteerApplications.map((app) => {
              const currentIdx = STAGES.indexOf(app.stage);
              return (
                <div
                  key={app.id}
                  className="wakanda-panel rounded-xl p-6"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                      <p className="text-xs font-medium text-slate-400 tabular-nums">
                        {app.id} · {app.localityLabel} · Applied{' '}
                        {new Date(app.appliedAt).toLocaleDateString('en-IN')}
                      </p>
                      <h2 className="mt-1 font-display text-lg font-bold text-slate-50">
                        {app.opportunityTitle}
                      </h2>
                      <p className="mt-1 text-sm text-slate-300">
                        Volunteer: <span className="font-medium text-white">{app.applicantName}</span> (
                        {app.applicantPhone}) · Availability: {app.availability}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">Note: {app.note}</p>
                    </div>

                    {app.stage !== 'Approved & Scheduled' && (
                      <button
                        type="button"
                        onClick={() => advanceVolunteerStatus(app.id)}
                        className="btn-vibranium-gold inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Simulate Next Stage</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Live 3-Stage Progress Tracker */}
                  <div className="mt-5 grid grid-cols-1 gap-3 border-t border-white/[0.08] pt-4 sm:grid-cols-3">
                    {STAGES.map((stage, idx) => {
                      const isDone = idx <= currentIdx;
                      const isCurrent = idx === currentIdx;
                      return (
                        <div
                          key={stage}
                          className={`flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs font-semibold ${
                            isCurrent
                              ? 'border-[#7C6BF2]/60 bg-cyan-950/50 text-[#C4BBFF]'
                              : isDone
                              ? 'border-emerald-500/45 bg-emerald-950/35 text-emerald-300'
                              : 'border-white/[0.08] bg-[#090E1B] text-slate-500'
                          }`}
                        >
                          <CheckCircle2
                            className={`h-4 w-4 shrink-0 ${
                              isDone ? 'text-emerald-400' : 'text-slate-600'
                            }`}
                          />
                          <span>
                            {idx + 1}. {stage}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Volunteer Application Modal */}
      {applyingOpp && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Apply for Volunteer Task"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="wakanda-modal w-full max-w-lg overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
              <div>
                <p className="text-xs font-semibold text-rose-400">{applyingOpp.category}</p>
                <h3 className="font-display text-lg font-bold text-slate-50">
                  {applyingOpp.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setApplyingOpp(null)}
                aria-label="Close volunteer modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {submittedApp ? (
              <div className="space-y-4 p-6">
                <div className="flex items-start gap-3 rounded-xl border border-emerald-400/40 bg-emerald-950/35 p-4">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-400 shrink-0" />
                  <div>
                    <p className="font-display text-base font-bold text-slate-50">
                      Volunteer Application Recorded ({submittedApp.id})
                    </p>
                    <p className="mt-1 text-sm text-slate-300">
                      Your status is currently <span className="font-semibold text-white">Applied</span>. Track
                      review stages in the “My Volunteer Tasks &amp; Status” tab.
                    </p>
                  </div>
                </div>
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setApplyingOpp(null);
                      setActiveTab('my-tasks');
                    }}
                    className="btn-vibranium-violet rounded-lg px-4 py-2 text-sm font-bold cursor-pointer"
                  >
                    View Status Tracker
                  </button>
                  <button
                    type="button"
                    onClick={() => setApplyingOpp(null)}
                    className="btn-vibranium-dark rounded-lg px-4 py-2 text-sm font-medium cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitApplication} className="space-y-4 p-6">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      Full Name <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      Contact Number <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={applicantPhone}
                      onChange={(e) => setApplicantPhone(e.target.value)}
                      placeholder="+91 98220 XXXXX"
                      className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Preferred Availability
                  </label>
                  <input
                    type="text"
                    required
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3 py-2 text-sm text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Short Note / Local Familiarity
                  </label>
                  <textarea
                    rows={3}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Share your Pune locality, vehicle availability, or language fluency..."
                    className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setApplyingOpp(null)}
                    className="btn-vibranium-dark rounded-lg px-4 py-2.5 text-sm font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-vibranium inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold cursor-pointer"
                  >
                    <VibraniumFacetIcon color="cyan" />
                    <span>Submit Application</span>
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
