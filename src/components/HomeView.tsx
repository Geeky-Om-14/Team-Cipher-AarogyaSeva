import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, MapPin } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { PUNE_LOCALITIES } from '../data/puneData';
import { PageView } from '../types';
import { FlyThroughHeroStage, FlyThroughSection } from './FlyThrough3D';
import { BlackPantherNecklace3D } from './BlackPantherNecklace3D';
import {
  IridescentDiscsRibbon,
  OmniHexEmblem,
  OmniHexKind,
} from './OmniscienceVisuals';

interface HomeViewProps {
  onNavigate: (page: PageView) => void;
  onOpenAiAssistant: () => void;
}

interface CapabilityItem {
  kind: OmniHexKind;
  title: string;
  description: string;
  meta: string;
  actionLabel: string;
  action: () => void;
}

const HERO_EMBERS = [
  { left: '14%', top: '72%', delay: 0, dur: 5.4, size: 4 },
  { left: '28%', top: '64%', delay: 1.1, dur: 6.2, size: 3 },
  { left: '46%', top: '78%', delay: 0.5, dur: 5.8, size: 5 },
  { left: '62%', top: '68%', delay: 1.8, dur: 6.6, size: 3.5 },
  { left: '76%', top: '75%', delay: 0.9, dur: 5.2, size: 4.5 },
  { left: '86%', top: '60%', delay: 2.1, dur: 6.0, size: 3 },
];

export function HomeView({ onNavigate, onOpenAiAssistant }: HomeViewProps) {
  const { doctors, bloodBatches, localDonors, volunteerOpportunities } = useAppState();
  const [heroParallax, setHeroParallax] = useState({ x: 0, y: 0 });
  const [wakandaImgError, setWakandaImgError] = useState(false);

  const totalBloodUnits = bloodBatches.reduce((sum, b) => sum + b.unitsAvailable, 0);
  const readyDonorsCount = localDonors.filter((d) => d.availableNow).length;

  const handleHeroPointerMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setHeroParallax({ x: nx * -14, y: ny * -10 });
  };

  const capabilities: CapabilityItem[] = [
    {
      kind: 'hospitals',
      title: 'Hospital & OPD Discovery',
      description:
        'Filter verified specialists at Deenanath, Sahyadri, Ruby Hall, and Jehangir by locality, transparent INR fees, and live slots.',
      meta: `${doctors.length} Specialists · 10 Localities`,
      actionLabel: 'Find Doctors',
      action: () => onNavigate('book-appointment'),
    },
    {
      kind: 'blood',
      title: 'Live Blood Inventory',
      description:
        'Track real-time unit reserves across 8 blood groups from Pune Raktapedhis with immediate emergency request routing.',
      meta: `${totalBloodUnits} Units Live · 8 Blood Groups`,
      actionLabel: 'Inspect Stock',
      action: () => onNavigate('blood-bank'),
    },
    {
      kind: 'expiry',
      title: '5-Day Expiry Intelligence',
      description:
        'Automated batch countdown alerts highlight expiring platelets and red-cell units across Pune storage banks before waste occurs.',
      meta: `${bloodBatches.length} Verified Batches · Real-Time Alerts`,
      actionLabel: 'View Expiry Feed',
      action: () => onNavigate('blood-bank'),
    },
    {
      kind: 'donors',
      title: 'Verified Donor Dispatch',
      description:
        'Connect directly with screened local donors ready across Kothrud, Baner, Deccan, and Viman Nagar in urgent clinical windows.',
      meta: `${readyDonorsCount} Donors Ready Now`,
      actionLabel: 'Contact Donors',
      action: () => onNavigate('blood-bank'),
    },
    {
      kind: 'community',
      title: 'Community Care Escorts',
      description:
        'Coordinate senior citizen OPD escorts, rural screening camps, and neighborhood recovery support with 3-stage task tracking.',
      meta: `${volunteerOpportunities.length} Active Drives Across Pune`,
      actionLabel: 'Join Care Drive',
      action: () => onNavigate('community-care'),
    },
    {
      kind: 'assistant',
      title: '24/7 Care Assistant',
      description:
        'Query live Pune doctor slots, blood availability, or symptom-to-specialty guidance anytime from the integrated care assistant.',
      meta: 'Instant Local Care Guidance',
      actionLabel: 'Open Assistant',
      action: onOpenAiAssistant,
    },
  ];

  return (
    <div className="bg-transparent">
      {/* 1. Hero Section — Animated Black Panther Backdrop + 3D Moving Necklace */}
      <section
        onMouseMove={handleHeroPointerMove}
        onMouseLeave={() => setHeroParallax({ x: 0, y: 0 })}
        className="relative overflow-hidden bg-[#030208]"
      >
        {/* Lively Moving Backdrop Image Layer */}
        <motion.div
          aria-hidden="true"
          animate={{ x: heroParallax.x, y: heroParallax.y }}
          transition={{ type: 'spring', stiffness: 55, damping: 20 }}
          className="pointer-events-none absolute -inset-6 overflow-hidden"
        >
          <img
            src="/assets/aistudio/download__1__fde183dd.jpg"
            alt=""
            referrerPolicy="no-referrer"
            className="omni-backdrop-drift h-full w-full object-cover object-center opacity-55"
          />

          {/* Breathing Kinetic Violet Aura Overlay */}
          <div
            className="omni-aura-pulse absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 52% 42%, rgba(124, 107, 242, 0.32), rgba(76, 29, 149, 0.14) 45%, transparent 72%)',
            }}
          />

          {/* Floating Lively Vibranium Energy Embers */}
          {HERO_EMBERS.map((ember, idx) => (
            <motion.span
              key={idx}
              style={{
                left: ember.left,
                top: ember.top,
                width: `${ember.size}px`,
                height: `${ember.size}px`,
              }}
              animate={{
                y: [0, -68, -120],
                opacity: [0, 0.75, 0],
                scale: [0.7, 1.15, 0.6],
              }}
              transition={{
                duration: ember.dur,
                delay: ember.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="absolute rounded-full bg-[#C4BBFF] shadow-[0_0_12px_rgba(169,155,255,0.85)]"
            />
          ))}
        </motion.div>

        {/* Calibrated Contrast Scrims for Sharp Typography & Seamless Bottom Blending */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#030208]/92 via-[#030208]/62 to-[#030208]/55"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030208] via-transparent to-[#030208]/45"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 pt-14 pb-20 sm:px-6 lg:px-8 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 lg:col-span-6"
            >
              <p className="text-xs font-semibold tracking-wide text-[#A99BFF]">
                Pune Municipal Care Network · Civic Health Portal
              </p>

              <h1 className="mt-4 font-headline text-6xl font-extrabold text-white sm:text-7xl lg:text-[5.25rem] leading-[0.98]">
                Aarogya <span className="text-[#C4BBFF]">Seva</span>
              </h1>

              <p className="mt-3 font-display text-xl font-medium tracking-tight text-slate-200 sm:text-2xl">
                Healthcare and human care, transparent across Pune.
              </p>

              <p className="mt-5 max-w-[56ch] text-base leading-relaxed text-slate-300">
                Connect directly with verified specialists across 10 Pune neighborhoods, track
                live blood bank expiry windows and ready local donors, or volunteer for neighbors
                who need an escort to the clinic.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => onNavigate('patient-portal')}
                  className="btn-omni-primary inline-flex items-center gap-2.5 rounded-full px-6 py-3 text-sm font-semibold whitespace-nowrap cursor-pointer"
                >
                  <img
                    src="/assets/aistudio/download__2__363edb76.jpg"
                    alt=""
                    aria-hidden="true"
                    className="h-5 w-5 rounded-full object-cover border border-white/35 shadow-sm shrink-0"
                  />
                  <span>Get Started With Aarogya Seva</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('book-appointment')}
                  className="btn-shield-secondary inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold whitespace-nowrap cursor-pointer"
                >
                  <img
                    src="/assets/aistudio/download__2__363edb76.jpg"
                    alt=""
                    aria-hidden="true"
                    className="h-4 w-4 rounded-full object-cover border border-white/30 shrink-0"
                  />
                  <span>Book Specialist</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('admin-portal')}
                  className="text-sm font-medium text-slate-300 transition-colors hover:text-white whitespace-nowrap cursor-pointer"
                >
                  Admin Portal →
                </button>
              </div>
            </motion.div>

            <FlyThroughHeroStage className="lg:col-span-6">
              <BlackPantherNecklace3D />
            </FlyThroughHeroStage>
          </div>
        </div>
      </section>

      {/* 2. Unboxed 2x3 Cobalt-Hex Capability Grid */}
      <section className="relative border-t border-white/[0.05] bg-[#030208]">
        <div
          className="pointer-events-none absolute top-0 left-0 h-80 w-96 opacity-50 blur-[90px]"
          style={{
            background: 'radial-gradient(circle, rgba(99, 60, 215, 0.28), transparent 70%)',
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <FlyThroughSection className="mb-14 max-w-2xl">
            <p className="text-xs font-semibold text-[#7C6BF2]">
              Connected Care Capabilities
            </p>
            <h2 className="mt-2 font-headline text-3xl font-extrabold text-white sm:text-4xl leading-[1.06]">
              Six civic modules built for everyday Pune healthcare
            </h2>
          </FlyThroughSection>

          <div className="grid grid-cols-1 gap-x-16 gap-y-12 md:grid-cols-2">
            {capabilities.map((cap, idx) => (
              <FlyThroughSection key={cap.title} delay={(idx % 2) * 0.05}>
                <button
                  type="button"
                  onClick={cap.action}
                  className="group flex w-full items-start gap-5 rounded-2xl p-2 -m-2 text-left transition-colors hover:bg-white/[0.025] cursor-pointer"
                >
                  <div className="mt-0.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-105">
                    <OmniHexEmblem kind={cap.kind} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-display text-lg font-semibold text-white transition-colors group-hover:text-[#C4BBFF]">
                        {cap.title}
                      </h3>
                      <span className="text-xs font-medium text-[#A99BFF] opacity-0 transition-opacity duration-200 group-hover:opacity-100 whitespace-nowrap">
                        {cap.actionLabel} →
                      </span>
                    </div>
                    <p className="mt-1.5 max-w-[48ch] text-sm leading-relaxed text-slate-400">
                      {cap.description}
                    </p>
                    <p className="mt-2.5 text-xs font-medium text-slate-500 tabular-nums">
                      {cap.meta}
                    </p>
                  </div>
                </button>
              </FlyThroughSection>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Asymmetric Wakanda City Reference Showcase (Replacing Boxy Cubes) */}
      <section className="relative border-t border-white/[0.05] bg-[#030208]">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <FlyThroughSection className="lg:col-span-6">
              <div className="group relative aspect-square w-full overflow-hidden rounded-2xl border border-white/15 bg-[#070515] shadow-[0_28px_64px_-18px_rgba(124,107,242,0.35)]">
                {!wakandaImgError ? (
                  <img
                    src="/assets/aistudio/wakanda_ref_23f0d4d1.jpeg"
                    alt="Futuristic Wakanda Golden City spires with Royal Talon craft at sunrise"
                    referrerPolicy="no-referrer"
                    onError={() => setWakandaImgError(true)}
                    className="absolute top-1/2 left-1/2 h-[177.78%] w-full max-w-none -translate-x-1/2 -translate-y-1/2 -rotate-90 object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#120F26] to-[#060510] p-8 text-center">
                    <p className="font-display text-lg font-semibold text-[#C4BBFF]">
                      Civic Health Network · Pune
                    </p>
                  </div>
                )}

                {/* Subtle atmospheric vignette for visual cohesion */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030208]/70 via-transparent to-[#030208]/20"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10 rounded-2xl"
                />
              </div>
            </FlyThroughSection>

            <FlyThroughSection delay={0.08} className="lg:col-span-6">
              <p className="text-xs font-semibold text-[#7C6BF2]">
                Civic Care Infrastructure
              </p>
              <h2 className="mt-3 font-headline text-4xl font-extrabold text-white sm:text-[2.75rem] lg:text-[3.1rem] leading-[1.04]">
                Enterprise-grade Pune care &amp; clinical coordination
              </h2>
              <p className="mt-5 max-w-[58ch] text-sm leading-relaxed text-slate-300/85 sm:text-base">
                Aarogya Seva connects patients, hospital desks, blood banks, and neighborhood
                volunteers into one transparent operational layer. When an unexpected doctor
                unavailability occurs, administrators can reallocate appointments to verified
                same-slot substitutes in seconds.
              </p>
              <p className="mt-4 max-w-[58ch] text-sm leading-relaxed text-slate-300/85 sm:text-base">
                With real-time slot visibility, transparent INR consultation fees, and 5-day blood
                batch monitoring, residents across Pune receive reliable, uninterrupted medical
                coordination.
              </p>

              {/* Clean 4-Metric Tabular Row */}
              <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/[0.08] pt-7 sm:grid-cols-4">
                <div>
                  <p className="font-display text-2xl font-semibold text-white tabular-nums">
                    {doctors.length}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">Specialists</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-semibold text-white tabular-nums">
                    10
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">Pune Zones</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-semibold text-white tabular-nums">
                    {totalBloodUnits}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">Blood Units</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-semibold text-white tabular-nums">
                    {volunteerOpportunities.length}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">Care Drives</p>
                </div>
              </div>
            </FlyThroughSection>
          </div>
        </div>
      </section>

      {/* 4. Pune Localities & Resident Proof */}
      <section className="border-t border-white/[0.05] bg-[#04030B]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <FlyThroughSection>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold text-[#7C6BF2]">
                  Neighborhood Coverage
                </p>
                <h2 className="mt-1.5 font-headline text-3xl font-extrabold text-white sm:text-4xl leading-[1.06]">
                  Active across 10 Pune localities
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Select a neighborhood to inspect available specialists and live hospital OPD slots.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('book-appointment')}
                className="text-sm font-medium text-[#A99BFF] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                Explore all {doctors.length} specialists →
              </button>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              {PUNE_LOCALITIES.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => onNavigate('book-appointment')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.03] px-4 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-[#7C6BF2]/60 hover:bg-[#7C6BF2]/12 hover:text-white cursor-pointer"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#7C6BF2] shrink-0" />
                  <span>{loc}</span>
                </button>
              ))}
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="omni-panel rounded-2xl p-6">
                <p className="text-sm leading-relaxed text-slate-300">
                  “My father needed an urgent cardiology follow-up in Deccan. Seeing exact slot
                  times and consultation fees upfront saved us hours of phone calls.”
                </p>
                <p className="mt-5 text-sm font-semibold text-white">Nandini Kulkarni</p>
                <p className="text-xs text-slate-500">Resident · Kothrud, Pune</p>
              </div>
              <div className="omni-panel rounded-2xl p-6">
                <p className="text-sm leading-relaxed text-slate-300">
                  “During dengue season, checking which Pune blood bank held fresh platelets and
                  connecting with verified local donors gave our family immediate clarity.”
                </p>
                <p className="mt-5 text-sm font-semibold text-white">Prashant Deshmukh</p>
                <p className="text-xs text-slate-500">IT Engineer · Baner, Pune</p>
              </div>
              <div className="omni-panel rounded-2xl p-6">
                <p className="text-sm leading-relaxed text-slate-300">
                  “Volunteering as a weekend senior-escort in Bibwewadi and Deccan has connected our
                  college group directly with elders who genuinely need transit support.”
                </p>
                <p className="mt-5 text-sm font-semibold text-white">Tanaya Joshi</p>
                <p className="text-xs text-slate-500">Community Volunteer · Bibwewadi, Pune</p>
              </div>
            </div>
          </FlyThroughSection>
        </div>
      </section>

      {/* 5. Sculptural Floating Glass Discs Transition Band */}
      <section className="relative overflow-hidden border-t border-white/[0.05] bg-[#030208] pt-16">
        <div
          className="pointer-events-none absolute top-0 left-1/2 h-64 w-[620px] -translate-x-1/2 opacity-60 blur-[90px]"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(124, 107, 242, 0.35), rgba(22, 91, 255, 0.12), transparent 72%)',
          }}
        />
        <div className="relative mx-auto flex max-w-4xl flex-col items-center px-4 text-center">
          <button
            type="button"
            onClick={() => onNavigate('book-appointment')}
            className="btn-omni-primary inline-flex items-center gap-2.5 rounded-full px-7 py-3 text-sm font-semibold whitespace-nowrap cursor-pointer"
          >
            <img
              src="/assets/aistudio/download__2__363edb76.jpg"
              alt=""
              aria-hidden="true"
              className="h-5 w-5 rounded-full object-cover border border-white/35 shadow-sm shrink-0"
            />
            <span>Get Started With Aarogya Seva</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <FlyThroughSection className="mt-6">
          <IridescentDiscsRibbon />
        </FlyThroughSection>
      </section>
    </div>
  );
}
