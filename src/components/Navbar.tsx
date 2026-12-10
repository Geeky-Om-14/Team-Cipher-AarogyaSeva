import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { PageView } from '../types';
import { PuneCareLogo } from './PuneCareLogo';

interface NavbarProps {
  activePage: PageView;
  onNavigate: (page: PageView) => void;
}

const NAV_ITEMS: { id: PageView; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'book-appointment', label: 'Book Appointment' },
  { id: 'blood-bank', label: 'Blood Bank' },
  { id: 'community-care', label: 'Community Care' },
  { id: 'admin-portal', label: 'Admin Portal' },
];

export function Navbar({ activePage, onNavigate }: NavbarProps) {
  const { currentUser } = useAppState();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (page: PageView) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  const firstName = currentUser ? currentUser.fullName.split(' ')[0] : null;

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#030208]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Clean Hexagonal Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="text-left whitespace-nowrap shrink-0 cursor-pointer transition-opacity duration-150 hover:opacity-90"
        >
          <PuneCareLogo size="md" />
        </button>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-gradient-to-r from-[#165BFF] via-[#7C6BF2] to-[#C084FC]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Signature Periwinkle Pill CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('patient-portal')}
            className="btn-omni-primary hidden sm:inline-flex items-center justify-center rounded-full px-5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            {firstName ? `${firstName} · Portal` : 'Patient Portal'}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-slate-200 hover:border-[#7C6BF2] md:hidden cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-white/[0.08] bg-[#070512] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#7C6BF2]/15 text-white font-semibold'
                      : 'text-slate-300 hover:bg-white/[0.05]'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav('patient-portal')}
              className="btn-omni-primary mt-2 w-full rounded-full px-5 py-2.5 text-center text-sm font-semibold cursor-pointer"
            >
              {firstName ? `${firstName} · Patient Portal` : 'Patient Portal'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
