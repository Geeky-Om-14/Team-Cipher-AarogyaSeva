interface PuneCareLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

export function PuneCareLogo({ size = 'md' }: PuneCareLogoProps) {
  const iconBox =
    size === 'lg' ? 'h-11 w-11 rounded-xl' : size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-9 w-9 rounded-xl';
  const textSize =
    size === 'lg' ? 'text-xl sm:text-2xl' : size === 'sm' ? 'text-sm' : 'text-base sm:text-lg';

  return (
    <span className="inline-flex items-center gap-3 whitespace-nowrap shrink-0">
      {/* Uploaded Caring-Hand Logo adapted cleanly onto Obsidian Glass */}
      <span
        className={`relative flex ${iconBox} shrink-0 items-center justify-center overflow-hidden border border-white/15 bg-gradient-to-br from-[#191432] via-[#0B0818] to-[#060510] shadow-[0_6px_18px_-6px_rgba(124,107,242,0.5)]`}
      >
        <img
          src="/assets/aistudio/image_d97db5d1.png"
          alt="Aarogya Seva logo"
          referrerPolicy="no-referrer"
          className="h-full w-full scale-[2.15] -translate-y-[8%] object-contain invert mix-blend-screen brightness-125 contrast-125"
        />
      </span>

      <span
        className={`font-display ${textSize} font-bold tracking-[-0.02em] text-white`}
      >
        Aarogya <span className="font-semibold text-[#C4BBFF]">Seva</span>
      </span>
    </span>
  );
}
