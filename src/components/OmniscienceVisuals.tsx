import { useState } from 'react';
import { motion } from 'motion/react';

/**
 * Screenshot 1 Inspired Visual:
 * Deep obsidian-indigo refractive glass sphere with violet/magenta/cobalt Fresnel light,
 * warm amber edge refraction, and the signature hollow orbital ring.
 */
export function IridescentSphereScene() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({ x: nx * 10, y: ny * 10 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      className="relative flex h-[380px] w-full items-center justify-center overflow-visible sm:h-[460px] lg:h-[520px]"
      aria-hidden="true"
    >
      {/* Ambient deep violet & cobalt halo */}
      <div
        className="pointer-events-none absolute right-[-8%] top-[6%] h-[420px] w-[420px] rounded-full opacity-75 blur-[70px]"
        style={{
          background:
            'radial-gradient(circle at 45% 45%, rgba(139, 92, 246, 0.55) 0%, rgba(59, 130, 246, 0.35) 45%, rgba(3, 2, 8, 0) 75%)',
        }}
      />

      <motion.div
        animate={{ x: tilt.x, y: tilt.y }}
        transition={{ type: 'spring', stiffness: 90, damping: 20 }}
        className="relative flex h-[360px] w-[360px] items-center justify-center sm:h-[440px] sm:w-[440px] lg:h-[500px] lg:w-[500px]"
      >
        <svg viewBox="0 0 600 600" className="h-full w-full overflow-visible">
          <defs>
            {/* Outer warm-violet-indigo Fresnel rim */}
            <linearGradient id="omni-rim-outer" x1="0.15" y1="0.05" x2="0.88" y2="0.92">
              <stop offset="0%" stopColor="#A855F7" />
              <stop offset="22%" stopColor="#F59E0B" stopOpacity="0.85" />
              <stop offset="48%" stopColor="#D946EF" />
              <stop offset="76%" stopColor="#4F46E5" />
              <stop offset="100%" stopColor="#2563EB" />
            </linearGradient>

            {/* Primary inner glass glow */}
            <radialGradient id="omni-orb-core" cx="62%" cy="48%" r="58%">
              <stop offset="0%" stopColor="#3B1D8E" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#1E1158" stopOpacity="0.96" />
              <stop offset="78%" stopColor="#09051F" stopOpacity="0.98" />
              <stop offset="100%" stopColor="#030208" />
            </radialGradient>

            {/* Luminous magenta/peach specular bloom */}
            <radialGradient id="omni-specular-top" cx="64%" cy="31%" r="36%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="28%" stopColor="#F0ABFC" stopOpacity="0.82" />
              <stop offset="62%" stopColor="#6366F1" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#312E81" stopOpacity="0" />
            </radialGradient>

            {/* Warm amber refraction crescent */}
            <radialGradient id="omni-warm-refract" cx="35%" cy="32%" r="32%">
              <stop offset="0%" stopColor="#FED7AA" stopOpacity="0.82" />
              <stop offset="42%" stopColor="#FB7185" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#7C3AED" stopOpacity="0" />
            </radialGradient>

            {/* Lower cobalt/lavender ribbon light */}
            <linearGradient id="omni-lower-arc" x1="0.1" y1="0.8" x2="0.95" y2="0.45">
              <stop offset="0%" stopColor="#0284C7" stopOpacity="0.9" />
              <stop offset="38%" stopColor="#FFFFFF" stopOpacity="0.96" />
              <stop offset="68%" stopColor="#E879F9" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#6D28D9" stopOpacity="0.85" />
            </linearGradient>

            <filter id="omni-glow-soft" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <clipPath id="omni-sphere-clip">
              <circle cx="330" cy="300" r="245" />
            </clipPath>
          </defs>

          {/* Outer luminous glass shell */}
          <circle
            cx="330"
            cy="300"
            r="247"
            fill="url(#omni-orb-core)"
            stroke="url(#omni-rim-outer)"
            strokeWidth="3.2"
          />

          {/* Clipped refractive liquid-glass interior */}
          <g clipPath="url(#omni-sphere-clip)">
            {/* Deep blue-violet volumetric nebula */}
            <ellipse
              cx="395"
              cy="345"
              rx="200"
              ry="175"
              fill="#312E81"
              opacity="0.72"
            />
            <ellipse
              cx="415"
              cy="260"
              rx="170"
              ry="130"
              fill="url(#omni-specular-top)"
            />
            <ellipse
              cx="235"
              cy="225"
              rx="120"
              ry="105"
              fill="url(#omni-warm-refract)"
            />

            {/* Signature curved glowing refractive rib */}
            <path
              d="M 105 465 C 185 335, 365 305, 575 375"
              fill="none"
              stroke="url(#omni-lower-arc)"
              strokeWidth="10"
              strokeLinecap="round"
              filter="url(#omni-glow-soft)"
            />
            <path
              d="M 108 468 C 190 342, 368 312, 572 380"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.88"
              strokeWidth="2.6"
            />

            {/* Subtle secondary blue horizon line at lower left */}
            <path
              d="M 40 375 C 125 320, 200 345, 235 415"
              fill="none"
              stroke="#3B82F6"
              strokeOpacity="0.75"
              strokeWidth="4.5"
              filter="url(#omni-glow-soft)"
            />
          </g>

          {/* Inner crisp rim highlight */}
          <circle
            cx="330"
            cy="300"
            r="243"
            fill="none"
            stroke="url(#omni-rim-outer)"
            strokeOpacity="0.55"
            strokeWidth="1.2"
          />

          {/* Signature floating small hollow glass ring intersecting the left edge */}
          <g className="omni-float">
            <circle
              cx="118"
              cy="245"
              r="52"
              fill="rgba(12, 8, 32, 0.2)"
              stroke="url(#omni-rim-outer)"
              strokeWidth="1.4"
              strokeOpacity="0.82"
            />
            <circle
              cx="118"
              cy="245"
              r="50.5"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.22"
              strokeWidth="0.6"
            />
          </g>
        </svg>
      </motion.div>
    </div>
  );
}

/**
 * Screenshot 2 Inspired Visual:
 * 6 Cobalt-Blue Hexagonal 3D Emblems with crisp white & obsidian geometric cut-ins.
 */
export type OmniHexKind =
  | 'hospitals'
  | 'blood'
  | 'expiry'
  | 'donors'
  | 'community'
  | 'assistant';

export function OmniHexEmblem({ kind }: { kind: OmniHexKind }) {
  return (
    <svg viewBox="0 0 64 64" className="h-12 w-12 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id={`omni-hex-${kind}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1D6BFF" />
          <stop offset="60%" stopColor="#0F4CE8" />
          <stop offset="100%" stopColor="#0936B8" />
        </linearGradient>
      </defs>

      {/* Crisp Cobalt Hexagon Base */}
      <polygon
        points="32,3 57,17.5 57,46.5 32,61 7,46.5 7,17.5"
        fill={`url(#omni-hex-${kind})`}
        stroke="#4D8BFF"
        strokeOpacity="0.45"
        strokeWidth="1"
      />

      {kind === 'hospitals' && (
        <g>
          <polygon points="7,31 57,17.5 57,26 7,39.5" fill="#FFFFFF" />
          <polygon points="32,18 44,25 44,39 32,46 20,39 20,25" fill="#0B0F1E" />
        </g>
      )}

      {kind === 'blood' && (
        <g>
          <circle cx="32" cy="32" r="14" fill="none" stroke="#FFFFFF" strokeWidth="6" />
          <circle cx="32" cy="32" r="6" fill="#0B0F1E" />
          <circle cx="32" cy="18" r="2.2" fill="#0F4CE8" />
          <circle cx="44" cy="25" r="2.2" fill="#0F4CE8" />
          <circle cx="44" cy="39" r="2.2" fill="#0F4CE8" />
          <circle cx="32" cy="46" r="2.2" fill="#0F4CE8" />
          <circle cx="20" cy="39" r="2.2" fill="#0F4CE8" />
          <circle cx="20" cy="25" r="2.2" fill="#0F4CE8" />
        </g>
      )}

      {kind === 'expiry' && (
        <g>
          <polygon points="32,3 50,48 14,48" fill="#FFFFFF" />
          <polygon points="32,3 41,48 23,48" fill="#0F4CE8" />
        </g>
      )}

      {kind === 'donors' && (
        <g>
          <polygon points="32,3 57,17.5 32,32 7,17.5" fill="#0B0F1E" />
          <polygon points="32,20 42,26 42,38 32,44 22,38 22,26" fill="#FFFFFF" />
        </g>
      )}

      {kind === 'community' && (
        <g>
          <polygon points="10,41 54,19 54,28 10,50" fill="#FFFFFF" />
          <polygon points="24,18 32,22 32,44 24,40" fill="#0B0F1E" />
          <polygon points="36,14 44,18 44,40 36,36" fill="#0B0F1E" />
        </g>
      )}

      {kind === 'assistant' && (
        <g>
          <rect
            x="20"
            y="20"
            width="24"
            height="24"
            rx="4"
            transform="rotate(-14 32 32)"
            fill="#0B0F1E"
          />
          <circle cx="26" cy="26" r="2.2" fill="#FFFFFF" />
          <circle cx="38" cy="26" r="2.2" fill="#FFFFFF" />
          <circle cx="32" cy="32" r="2.2" fill="#FFFFFF" />
          <circle cx="26" cy="38" r="2.2" fill="#FFFFFF" />
          <circle cx="38" cy="38" r="2.2" fill="#FFFFFF" />
        </g>
      )}
    </svg>
  );
}

/**
 * Screenshot 3 Inspired Visual:
 * Square studio showcase of translucent & brushed iridescent metallic 3D blocks
 * illuminated by cobalt-cyan, lavender-violet, and warm amber edge light.
 */
export function IridescentCubesArtwork() {
  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-white/10 bg-[#070515] shadow-[0_28px_64px_-18px_rgba(67,56,202,0.35)]">
      {/* Studio backdrop gradients */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 22% 28%, rgba(56, 189, 248, 0.35), transparent 52%), radial-gradient(circle at 75% 75%, rgba(109, 40, 217, 0.55), transparent 58%), radial-gradient(circle at 60% 15%, rgba(251, 146, 60, 0.25), transparent 45%)',
        }}
      />

      <svg viewBox="0 0 500 500" className="relative h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="cube-cyan-face" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="45%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
          <linearGradient id="cube-amber-top" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7C2D12" />
            <stop offset="55%" stopColor="#C2410C" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#31102F" />
          </linearGradient>
          <linearGradient id="cube-violet-face" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#818CF8" />
            <stop offset="55%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#1E1B4B" />
          </linearGradient>
          <linearGradient id="cube-silver-top" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="50%" stopColor="#C4B5FD" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>
          <linearGradient id="cube-dark-side" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2E2A4A" />
            <stop offset="100%" stopColor="#090714" />
          </linearGradient>
          <linearGradient id="cube-blue-deep" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1E1B4B" />
          </linearGradient>
        </defs>

        {/* Back Large Left Block (Cyan + Warm Top) */}
        <g>
          <polygon points="30,115 220,78 345,112 165,155" fill="url(#cube-amber-top)" />
          <polygon points="30,115 165,155 165,335 30,285" fill="url(#cube-cyan-face)" opacity="0.92" />
          <polygon points="165,155 345,112 345,305 165,335" fill="url(#cube-dark-side)" />
          <line x1="30" y1="115" x2="165" y2="155" stroke="#BAE6FD" strokeWidth="1.5" />
        </g>

        {/* Back Right Monolith */}
        <g>
          <polygon points="340,175 470,152 505,180 390,208" fill="url(#cube-amber-top)" />
          <polygon points="340,175 390,208 390,410 340,380" fill="#18152E" />
          <polygon points="390,208 505,180 505,400 390,410" fill="url(#cube-dark-side)" />
        </g>

        {/* Center Hero Metallic-Iridescent Cube */}
        <g>
          <polygon points="155,212 285,188 370,224 245,254" fill="url(#cube-silver-top)" opacity="0.88" />
          <polygon points="155,212 245,254 245,392 155,346" fill="#231D42" />
          <polygon points="245,254 370,224 370,362 245,392" fill="url(#cube-violet-face)" />
          <polyline
            points="155,212 245,254 370,224"
            fill="none"
            stroke="#E0E7FF"
            strokeOpacity="0.85"
            strokeWidth="1.5"
          />
        </g>

        {/* Foreground Left Frosted Glass Prism */}
        <g>
          <polygon points="75,300 185,272 245,296 135,326" fill="#E0F2FE" opacity="0.9" />
          <polygon points="75,300 135,326 135,408 75,378" fill="#F5D0FE" opacity="0.72" />
          <polygon points="135,326 245,296 245,382 135,408" fill="url(#cube-cyan-face)" opacity="0.78" />
        </g>

        {/* Foreground Bottom Cobalt Pedestal */}
        <g>
          <polygon points="145,425 275,388 380,425 250,468" fill="url(#cube-silver-top)" />
          <polygon points="145,425 250,468 250,510 145,495" fill="url(#cube-blue-deep)" />
          <polygon points="250,468 380,425 380,510 250,510" fill="#1D164E" />
        </g>

        {/* Floating Small Accent Cubes (mirroring Screenshot 3) */}
        <g className="omni-float">
          {/* Top-center small cube */}
          <polygon points="215,96 248,86 272,98 238,108" fill="#E9D5FF" />
          <polygon points="215,96 238,108 238,136 215,124" fill="#312E81" />
          <polygon points="238,108 272,98 272,126 238,136" fill="#7C3AED" />

          {/* Upper-right translucent prism */}
          <polygon points="335,134 398,118 424,132 360,150" fill="#FFFFFF" />
          <polygon points="335,134 360,150 360,192 335,176" fill="#C4B5FD" />
          <polygon points="360,150 424,132 424,174 360,192" fill="#818CF8" opacity="0.9" />

          {/* Lower-right floating step cube */}
          <polygon points="258,348 345,328 408,350 322,374" fill="#DDD6FE" />
          <polygon points="258,348 322,374 322,408 258,382" fill="#1E1B4B" />
          <polygon points="322,374 408,350 408,384 322,408" fill="#4338CA" />

          {/* Tiny glowing cube bottom right */}
          <polygon points="408,425 432,418 446,426 422,434" fill="#FFFFFF" />
          <polygon points="408,425 422,434 422,455 408,446" fill="#C084FC" />
          <polygon points="422,434 446,426 446,447 422,455" fill="#4F46E5" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Screenshot 4 Inspired Visual:
 * Sweeping panoramic arc of 11 translucent dichroic iridescent glass discs/lenses
 * across the full viewport above a subtle floor hairline.
 */
const DISCS = [
  { x: 5, y: 120, rx: 46, ry: 78, rot: -14, tint: 'amber' },
  { x: 112, y: 95, rx: 56, ry: 88, rot: -11, tint: 'pearl' },
  { x: 205, y: 118, rx: 50, ry: 86, rot: -9, tint: 'violet' },
  { x: 315, y: 138, rx: 40, ry: 84, rot: -7, tint: 'cyan' },
  { x: 432, y: 152, rx: 24, ry: 82, rot: -2, tint: 'silver' },
  { x: 550, y: 145, rx: 28, ry: 82, rot: 4, tint: 'violet' },
  { x: 662, y: 122, rx: 42, ry: 84, rot: 8, tint: 'rose' },
  { x: 775, y: 90, rx: 54, ry: 88, rot: 11, tint: 'indigo' },
  { x: 878, y: 65, rx: 60, ry: 90, rot: 12, tint: 'amber' },
  { x: 992, y: 62, rx: 58, ry: 90, rot: 14, tint: 'cobalt' },
  { x: 1125, y: 88, rx: 38, ry: 84, rot: 15, tint: 'cyan' },
] as const;

export function IridescentDiscsRibbon() {
  return (
    <div className="relative w-full overflow-hidden pt-2 pb-1" aria-hidden="true">
      <svg
        viewBox="0 0 1200 290"
        preserveAspectRatio="xMidYMid slice"
        className="h-[190px] w-full sm:h-[250px] lg:h-[300px]"
      >
        <defs>
          <linearGradient id="disc-rim-prism" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="25%" stopColor="#FDE68A" />
            <stop offset="55%" stopColor="#E879F9" />
            <stop offset="80%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
          <radialGradient id="disc-glass-body" cx="35%" cy="35%" r="68%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
            <stop offset="45%" stopColor="#A5B4FC" stopOpacity="0.16" />
            <stop offset="80%" stopColor="#4338CA" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#1E1B4B" stopOpacity="0.55" />
          </radialGradient>
          <radialGradient id="disc-amber-body" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.36" />
            <stop offset="45%" stopColor="#FB7185" stopOpacity="0.2" />
            <stop offset="85%" stopColor="#312E81" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0.6" />
          </radialGradient>
          <radialGradient id="disc-cobalt-body" cx="65%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.4" />
            <stop offset="45%" stopColor="#60A5FA" stopOpacity="0.22" />
            <stop offset="85%" stopColor="#3730A3" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#09071A" stopOpacity="0.7" />
          </radialGradient>
        </defs>

        {DISCS.map((d, idx) => {
          const fillId =
            d.tint === 'amber' || d.tint === 'rose'
              ? 'url(#disc-amber-body)'
              : d.tint === 'cobalt' || d.tint === 'cyan' || d.tint === 'indigo'
                ? 'url(#disc-cobalt-body)'
                : 'url(#disc-glass-body)';
          return (
            <g
              key={idx}
              transform={`translate(${d.x + d.rx}, ${d.y + d.ry}) rotate(${d.rot})`}
            >
              {/* Beveled 3D outer cylinder thickness */}
              <ellipse
                cx="9"
                cy="3"
                rx={d.rx}
                ry={d.ry}
                fill="none"
                stroke="url(#disc-rim-prism)"
                strokeOpacity="0.65"
                strokeWidth="7"
              />
              {/* Main dichroic translucent lens */}
              <ellipse
                cx="0"
                cy="0"
                rx={d.rx}
                ry={d.ry}
                fill={fillId}
                stroke="url(#disc-rim-prism)"
                strokeWidth="2.4"
              />
              {/* Crisp inner specular rim */}
              <ellipse
                cx="-2"
                cy="-1"
                rx={Math.max(8, d.rx - 7)}
                ry={Math.max(16, d.ry - 8)}
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity="0.42"
                strokeWidth="1.1"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
