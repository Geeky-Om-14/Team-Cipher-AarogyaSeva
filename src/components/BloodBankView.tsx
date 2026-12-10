import { FormEvent, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Droplets,
  PhoneCall,
  PlusCircle,
  UserCheck,
  X,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { FlyThroughSection } from './FlyThrough3D';
import { BloodNetworkIllustration, VibraniumFacetIcon } from './HealthcareIllustrations';
import { BLOOD_GROUPS, PUNE_LOCALITIES } from '../data/puneData';
import {
  BloodGroup,
  BloodRequest,
  Gender,
  PageView,
  PuneLocality,
  UrgencyLevel,
} from '../types';

interface BloodBankViewProps {
  onNavigate: (page: PageView) => void;
}

const REFERENCE_TODAY = new Date('2026-12-08T00:00:00Z');

function getDaysUntilExpiry(expiryIso: string): number {
  const exp = new Date(`${expiryIso}T00:00:00Z`);
  return Math.ceil((exp.getTime() - REFERENCE_TODAY.getTime()) / (1000 * 60 * 60 * 24));
}

function getStockStatus(units: number): {
  label: 'Adequate' | 'Low Stock' | 'Critical';
  colorClass: string;
} {
  if (units <= 4) {
    return {
      label: 'Critical',
      colorClass: 'text-[#FDA4AF] bg-[#29151B] border-[#FB7185]/40',
    };
  }
  if (units <= 10) {
    return {
      label: 'Low Stock',
      colorClass: 'text-[#C4BBFF] bg-[#241D12] border-[#7C6BF2]/40',
    };
  }
  return {
    label: 'Adequate',
    colorClass: 'text-[#6EE7B7] bg-[#122420] border-[#34D399]/35',
  };
}

export function BloodBankView({ onNavigate }: BloodBankViewProps) {
  const {
    bloodBatches,
    localDonors,
    currentUser,
    requestedDonorIds,
    requestDonorContact,
    submitBloodRequest,
    registerPatient,
    loginDemoPatient,
  } = useAppState();

  const [selectedGroup, setSelectedGroup] = useState<BloodGroup>('O-');
  const [requestModalOpen, setRequestModalOpen] = useState(false);

  // Blood request form state
  const [reqBloodGroup, setReqBloodGroup] = useState<BloodGroup>('O-');
  const [unitsNeeded, setUnitsNeeded] = useState('2');
  const [hospitalName, setHospitalName] = useState('Deenanath Mangeshkar Hospital');
  const [locality, setLocality] = useState<PuneLocality>('Deccan Gymkhana');
  const [urgency, setUrgency] = useState<UrgencyLevel>('Urgent');
  const [requiredByDate, setRequiredByDate] = useState('2026-12-09');
  const [clinicalNotes, setClinicalNotes] = useState('');

  // Guest fallback fields when not logged in
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestAge, setGuestAge] = useState('42');
  const [guestGender, setGuestGender] = useState<Gender>('Male');

  const [submittedRequest, setSubmittedRequest] = useState<BloodRequest | null>(null);
  const [donorToast, setDonorToast] = useState<string | null>(null);

  const inventorySummary = useMemo(() => {
    return BLOOD_GROUPS.map((bg) => {
      const batches = bloodBatches.filter((b) => b.bloodGroup === bg);
      const totalUnits = batches.reduce((acc, b) => acc + b.unitsAvailable, 0);
      const expiringSoonCount = batches.filter(
        (b) => getDaysUntilExpiry(b.expiryDate) <= 5
      ).length;
      const donorsCount = localDonors.filter((d) => d.bloodGroup === bg && d.availableNow).length;
      return {
        bloodGroup: bg,
        totalUnits,
        expiringSoonCount,
        donorsCount,
        status: getStockStatus(totalUnits),
      };
    });
  }, [bloodBatches, localDonors]);

  const selectedBatches = useMemo(
    () =>
      bloodBatches
        .filter((b) => b.bloodGroup === selectedGroup)
        .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate)),
    [bloodBatches, selectedGroup]
  );

  const selectedDonors = useMemo(
    () => localDonors.filter((d) => d.bloodGroup === selectedGroup),
    [localDonors, selectedGroup]
  );

  const openRequestModal = (preselectedGroup: BloodGroup) => {
    setReqBloodGroup(preselectedGroup);
    setSubmittedRequest(null);
    setClinicalNotes('');
    setRequestModalOpen(true);
  };

  const handleRequestSubmit = (e: FormEvent) => {
    e.preventDefault();
    let patientOverride = currentUser ?? undefined;
    if (!patientOverride) {
      patientOverride = registerPatient({
        fullName: guestName.trim() || 'Pune Emergency Patient',
        email: `${(guestName.trim() || 'emergency').toLowerCase().replace(/\s+/g, '.')}@punecare.in`,
        age: Math.max(1, Number(guestAge) || 40),
        bloodGroup: reqBloodGroup,
        gender: guestGender,
        contactNumber: guestPhone.trim() || '+91 98220 99111',
        locality,
        puneAddress: `${locality}, Pune, Maharashtra`,
      });
    }

    const created = submitBloodRequest({
      bloodGroup: reqBloodGroup,
      unitsNeeded: Math.max(1, Number(unitsNeeded) || 1),
      hospitalName,
      locality,
      urgency,
      requiredByDate,
      clinicalNotes,
      patientOverride,
    });
    setSubmittedRequest(created);
  };

  const handleRequestDonor = (donorId: string, donorName: string) => {
    requestDonorContact(donorId);
    setDonorToast(
      `Contact relay sent to verified donor ${donorName}. Hospital blood desk will coordinate callback within 15 minutes.`
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-rose-500/20 pb-6 md:flex-row md:items-center">
        <div className="flex items-center gap-4">
          <div className="hidden sm:block">
            <BloodNetworkIllustration />
          </div>
          <div>
            <p className="text-xs font-semibold text-rose-400">
              Pune Live Blood Bank &amp; Donor Network
            </p>
            <h1 className="mt-1 font-headline text-4xl font-extrabold text-slate-50 leading-[1.05]">
              Blood Inventory, Expiry &amp; Local Donors
            </h1>
            <p className="mt-1.5 text-sm text-slate-300">
              Click any blood group below to inspect storage batches across Pune blood banks, expiry
              countdowns, and verified neighborhood donors.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => openRequestModal(selectedGroup)}
          className="btn-vibranium-crimson inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Raise Emergency Blood Request</span>
        </button>
      </div>

      {/* 8 Blood Group Interactive Grid */}
      <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:grid-cols-8">
        {inventorySummary.map((item) => {
          const isSelected = selectedGroup === item.bloodGroup;
          return (
            <button
              key={item.bloodGroup}
              type="button"
              onClick={() => setSelectedGroup(item.bloodGroup)}
              className={`wakanda-panel flex flex-col justify-between rounded-xl p-4 text-left transition-all duration-200 cursor-pointer ${
                isSelected
                  ? 'border-[#7C6BF2] ring-2 ring-cyan-400/35 shadow-[0_0_24px_rgba(34,211,238,0.22)] -translate-y-0.5'
                  : 'hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-2xl font-extrabold text-slate-50">
                  {item.bloodGroup}
                </span>
                <Droplets
                  className={`h-4 w-4 ${
                    item.status.label === 'Critical'
                      ? 'text-rose-400'
                      : item.status.label === 'Low Stock'
                      ? 'text-amber-400'
                      : 'text-emerald-400'
                  }`}
                />
              </div>

              <div className="mt-3">
                <p className="font-display text-lg font-bold text-slate-100 tabular-nums">
                  {item.totalUnits} units
                </p>
                <span
                  className={`mt-1.5 inline-block rounded border px-2 py-0.5 text-[11px] font-semibold ${item.status.colorClass}`}
                >
                  {item.status.label}
                </span>
                {item.expiringSoonCount > 0 && (
                  <p className="mt-1.5 text-[11px] font-semibold text-rose-400">
                    {item.expiringSoonCount} batch expiring ≤5d
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {donorToast && (
        <div className="mt-5 flex items-center justify-between gap-4 rounded-xl border border-emerald-400/40 bg-emerald-950/35 px-4 py-3 text-sm text-emerald-100">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>{donorToast}</span>
          </div>
          <button
            type="button"
            onClick={() => setDonorToast(null)}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Drill-Down Section for Selected Blood Group */}
      <FlyThroughSection>
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Storage Batches Table */}
          <div className="wakanda-panel rounded-xl lg:col-span-7 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-6 py-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-50">
                  Available {selectedGroup} Storage Batches in Pune
                </h2>
                <p className="text-xs text-slate-400">
                  Sorted by earliest expiry date · Reference date 08 Dec 2026
                </p>
              </div>
              <button
                type="button"
                onClick={() => openRequestModal(selectedGroup)}
                className="btn-vibranium-crimson rounded-lg px-3.5 py-1.5 text-xs font-bold whitespace-nowrap cursor-pointer"
              >
                Request {selectedGroup} Units
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/[0.08] bg-[#090E1B] text-xs font-semibold text-slate-400">
                    <th className="px-5 py-3">Pune Blood Bank</th>
                    <th className="px-4 py-3 text-right">Units</th>
                    <th className="px-4 py-3">Collection Range</th>
                    <th className="px-5 py-3">Expiry Date &amp; Countdown</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {selectedBatches.map((batch) => {
                    const daysLeft = getDaysUntilExpiry(batch.expiryDate);
                    const isCriticalExpiry = daysLeft <= 5;
                    return (
                      <tr key={batch.id} className="hover:bg-slate-800/35">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-slate-100">{batch.bloodBankName}</p>
                          <p className="text-xs text-slate-400">
                            {batch.locality} · {batch.componentType}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono font-semibold text-[#A99BFF] tabular-nums">
                          {batch.unitsAvailable}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-300 tabular-nums">
                          {batch.collectionDateStart} → {batch.collectionDateEnd}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex flex-col">
                            <span
                              className={`font-mono text-xs font-semibold tabular-nums ${
                                isCriticalExpiry ? 'text-rose-400' : 'text-slate-200'
                              }`}
                            >
                              {batch.expiryDate}
                            </span>
                            {isCriticalExpiry ? (
                              <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-bold text-rose-400">
                                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                                <span>Expiring in {daysLeft} days (Use Priority)</span>
                              </span>
                            ) : (
                              <span className="mt-0.5 text-xs text-emerald-300 tabular-nums">
                                {daysLeft} days remaining
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Verified Local Donors List */}
          <div className="wakanda-panel rounded-xl lg:col-span-5 overflow-hidden">
            <div className="border-b border-white/[0.08] px-6 py-4">
              <h2 className="font-display text-lg font-bold text-slate-50">
                Verified {selectedGroup} Pune Donors
              </h2>
              <p className="text-xs text-slate-400">
                Identity-verified residents eligible after 90-day donation interval
              </p>
            </div>

            <div className="divide-y divide-slate-800/70">
              {selectedDonors.length === 0 ? (
                <div className="p-6 text-center text-sm text-slate-400">
                  No verified donors currently listed for {selectedGroup}. Raise an emergency request
                  to alert regional blood banks.
                </div>
              ) : (
                selectedDonors.map((donor) => {
                  const isRequested = requestedDonorIds.includes(donor.id);
                  return (
                    <div
                      key={donor.id}
                      className="flex flex-col justify-between gap-3 px-6 py-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-slate-100">{donor.name}</p>
                          <span className="text-xs text-slate-400">· {donor.locality}</span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-400 tabular-nums">
                          Last donated: {donor.lastDonatedDate} · {donor.donationCount} donations
                        </p>
                        <p className="mt-1 text-xs font-semibold">
                          {donor.availableNow ? (
                            <span className="text-emerald-300">
                              Available Now · {donor.phoneMasked}
                            </span>
                          ) : (
                            <span className="text-slate-500">In 90-day recovery cooldown</span>
                          )}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={!donor.availableNow || isRequested}
                        onClick={() => handleRequestDonor(donor.id, donor.name)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                          isRequested
                            ? 'border border-emerald-400/35 bg-emerald-950/50 text-emerald-300 cursor-default'
                            : donor.availableNow
                            ? 'btn-vibranium cursor-pointer font-bold'
                            : 'border border-white/[0.08] bg-slate-900/60 text-slate-600 cursor-not-allowed'
                        }`}
                      >
                        {isRequested ? (
                          <>
                            <UserCheck className="h-3.5 w-3.5" />
                            <span>Contact Requested</span>
                          </>
                        ) : (
                          <>
                            <PhoneCall className="h-3.5 w-3.5" />
                            <span>Request Donor Contact</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
      </div>
      </FlyThroughSection>

      {/* Emergency Blood Request Modal */}
      {requestModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Raise Blood Unit Request"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="wakanda-modal max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
              <div>
                <p className="text-xs font-semibold text-rose-400">
                  Aarogya Seva Emergency Blood Desk
                </p>
                <h3 className="font-display text-lg font-bold text-slate-50">
                  Raise Blood Unit Request
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setRequestModalOpen(false)}
                aria-label="Close blood request modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {submittedRequest ? (
              <div className="space-y-4 p-6">
                <div className="flex items-start gap-3 rounded-xl border border-emerald-400/40 bg-emerald-950/35 p-4">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-400 shrink-0" />
                  <div>
                    <p className="font-display text-base font-bold text-slate-50">
                      Blood Request Logged ({submittedRequest.id})
                    </p>
                    <p className="mt-1 text-sm text-slate-300">
                      Requested {submittedRequest.unitsNeeded} unit(s) of{' '}
                      {submittedRequest.bloodGroup} for {submittedRequest.hospitalName}. It is now
                      visible live in the Admin Dashboard for dispatch review.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setRequestModalOpen(false);
                      onNavigate('admin-portal');
                    }}
                    className="btn-vibranium rounded-lg px-4 py-2 text-sm font-bold cursor-pointer"
                  >
                    Inspect in Admin Portal
                  </button>
                  <button
                    type="button"
                    onClick={() => setRequestModalOpen(false)}
                    className="btn-vibranium-dark rounded-lg px-4 py-2 text-sm font-medium cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleRequestSubmit} className="space-y-4 p-6">
                {!currentUser && (
                  <div className="space-y-3 rounded-xl border border-white/[0.08] bg-[#090715] p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-slate-200">Patient Details</p>
                      <button
                        type="button"
                        onClick={loginDemoPatient}
                        className="text-xs font-semibold text-[#A99BFF] hover:underline cursor-pointer"
                      >
                        Pre-fill Demo Patient
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="Patient Full Name *"
                        className="rounded-lg border border-white/[0.12] bg-[#060510] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500"
                      />
                      <input
                        type="tel"
                        required
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                        placeholder="Contact Number *"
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
                      <select
                        value={guestGender}
                        onChange={(e) => setGuestGender(e.target.value as Gender)}
                        className="rounded-lg border border-white/[0.12] bg-[#060510] px-3 py-2 text-sm text-slate-100"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Non-binary">Other</option>
                      </select>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      Blood Group Needed
                    </label>
                    <select
                      value={reqBloodGroup}
                      onChange={(e) => setReqBloodGroup(e.target.value as BloodGroup)}
                      className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3 py-2 text-sm text-slate-100"
                    >
                      {BLOOD_GROUPS.map((bg) => (
                        <option key={bg} value={bg}>
                          {bg}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      Units Required
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      required
                      value={unitsNeeded}
                      onChange={(e) => setUnitsNeeded(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3 py-2 text-sm text-slate-100 tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      Admitted Hospital (Pune)
                    </label>
                    <input
                      type="text"
                      required
                      value={hospitalName}
                      onChange={(e) => setHospitalName(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3 py-2 text-sm text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      Pune Locality
                    </label>
                    <select
                      value={locality}
                      onChange={(e) => setLocality(e.target.value as PuneLocality)}
                      className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3 py-2 text-sm text-slate-100"
                    >
                      {PUNE_LOCALITIES.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      Urgency Priority
                    </label>
                    <select
                      value={urgency}
                      onChange={(e) => setUrgency(e.target.value as UrgencyLevel)}
                      className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3 py-2 text-sm text-slate-100"
                    >
                      <option value="Standard">Standard</option>
                      <option value="Urgent">Urgent</option>
                      <option value="Critical Emergency">Critical Emergency</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      Required By Date
                    </label>
                    <input
                      type="date"
                      value={requiredByDate}
                      onChange={(e) => setRequiredByDate(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3 py-2 text-sm text-slate-100 tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Clinical Notes / Ward Info
                  </label>
                  <textarea
                    rows={2}
                    value={clinicalNotes}
                    onChange={(e) => setClinicalNotes(e.target.value)}
                    placeholder="e.g., ICU Bed 4, cross-match sample sent to Jankalyan..."
                    className="mt-1 w-full rounded-lg border border-white/[0.12] bg-[#060510] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setRequestModalOpen(false)}
                    className="btn-vibranium-dark rounded-lg px-4 py-2.5 text-sm font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-vibranium-crimson inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold cursor-pointer"
                  >
                    <VibraniumFacetIcon color="crimson" />
                    <span>Submit Blood Request</span>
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
