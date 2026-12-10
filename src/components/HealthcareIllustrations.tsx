export function VibraniumFacetIcon({
  color = 'cyan',
}: {
  color?: 'cyan' | 'violet' | 'gold' | 'crimson';
}) {
  const palette = {
    cyan: { top: '#C7D2FE', left: '#7C6BF2', right: '#312E81' },
    violet: { top: '#E9D5FF', left: '#9F8BFF', right: '#4C1D95' },
    gold: { top: '#BAE6FD', left: '#2563EB', right: '#1E3A8A' },
    crimson: { top: '#FECDD3', left: '#FB7185', right: '#9F1239' },
  }[color];

  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <polygon points="12,1 21,8 12,13 3,8" fill={palette.top} />
      <polygon points="3,8 12,13 12,23 5,17" fill={palette.left} />
      <polygon points="21,8 19,17 12,23 12,13" fill={palette.right} />
    </svg>
  );
}

export function DoctorSearchIllustration() {
  return (
    <svg viewBox="0 0 120 88" className="h-20 w-28 shrink-0" aria-hidden="true">
      <rect x="4" y="6" width="112" height="76" rx="14" fill="#0B0917" stroke="#7C6BF2" strokeOpacity="0.32" strokeWidth="1.2" />
      <rect x="16" y="17" width="56" height="54" rx="10" fill="#120F24" stroke="#4F46E5" strokeWidth="1.4" />
      <rect x="24" y="27" width="40" height="6" rx="3" fill="#A5B4FC" />
      <rect x="24" y="39" width="18" height="10" rx="4" fill="#165BFF" />
      <rect x="46" y="39" width="18" height="10" rx="4" fill="#7C6BF2" fillOpacity="0.65" />
      <rect x="24" y="54" width="30" height="5" rx="2.5" fill="#475569" />
      <path
        d="M91 21 C84 21 79 26 79 33 C79 43 91 56 91 56 C91 56 103 43 103 33 C103 26 98 21 91 21 Z"
        fill="#7C6BF2"
      />
      <polygon points="91,27 95,33 91,39 87,33" fill="#0B0917" />
    </svg>
  );
}

export function BloodNetworkIllustration() {
  return (
    <svg viewBox="0 0 120 88" className="h-20 w-28 shrink-0" aria-hidden="true">
      <rect x="4" y="6" width="112" height="76" rx="14" fill="#0D0916" stroke="#FB7185" strokeOpacity="0.32" strokeWidth="1.2" />
      <path
        d="M44 17 C44 17 62 37 62 49 C62 59 54 67 44 67 C34 67 26 59 26 49 C26 37 44 17 44 17 Z"
        fill="#E11D48"
        stroke="#FDA4AF"
        strokeWidth="1.1"
      />
      <path d="M41 41H47V46H52V52H47V57H41V52H36V46H41V41Z" fill="#FFF1F2" />
      <rect x="68" y="25" width="36" height="40" rx="8" fill="#120F24" stroke="#7C6BF2" strokeWidth="1.3" />
      <rect x="75" y="33" width="22" height="5" rx="2.5" fill="#FDA4AF" />
      <rect x="75" y="43" width="17" height="5" rx="2.5" fill="#93C5FD" />
      <rect x="75" y="53" width="22" height="4" rx="2" fill="#475569" />
    </svg>
  );
}

export function VolunteerHandsIllustration() {
  return (
    <svg viewBox="0 0 120 88" className="h-20 w-28 shrink-0" aria-hidden="true">
      <rect x="4" y="6" width="112" height="76" rx="14" fill="#0B0917" stroke="#7C6BF2" strokeOpacity="0.32" strokeWidth="1.2" />
      <circle cx="44" cy="40" r="18" fill="#165BFF" fillOpacity="0.24" stroke="#60A5FA" strokeOpacity="0.35" />
      <circle cx="76" cy="40" r="18" fill="#7C6BF2" fillOpacity="0.24" stroke="#A78BFA" strokeOpacity="0.35" />
      <path
        d="M60 56 C60 56 44 45 44 35.5 C44 31 47.6 28 51.8 28 C54.9 28 57.7 29.8 60 32.5 C62.3 29.8 65.1 28 68.2 28 C72.4 28 76 31 76 35.5 C76 45 60 56 60 56 Z"
        fill="#FB7185"
      />
      <circle cx="30" cy="60" r="5" fill="#38BDF8" />
      <circle cx="90" cy="60" r="5" fill="#7C6BF2" />
    </svg>
  );
}

export function AiCareAssistantIllustration() {
  return (
    <svg viewBox="0 0 120 88" className="h-20 w-28 shrink-0" aria-hidden="true">
      <rect x="4" y="6" width="112" height="76" rx="14" fill="#0B0917" stroke="#7C6BF2" strokeOpacity="0.32" strokeWidth="1.2" />
      <rect x="18" y="17" width="60" height="32" rx="10" fill="#120F24" stroke="#165BFF" strokeWidth="1.3" />
      <path
        d="M27 33 L35 33 L40 25 L45 40 L50 29 L55 33 L70 33"
        fill="none"
        stroke="#93C5FD"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="44" y="48" width="58" height="22" rx="8" fill="#7C6BF2" stroke="#DDD6FE" strokeOpacity="0.35" />
      <rect x="52" y="56" width="40" height="5" rx="2.5" fill="#FFFFFF" />
    </svg>
  );
}
