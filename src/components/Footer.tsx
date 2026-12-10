import { Heart } from 'lucide-react';
import { PageView } from '../types';
import { PuneCareLogo } from './PuneCareLogo';

interface FooterProps {
  onNavigate: (page: PageView) => void;
}

const TEAM_MEMBERS = ['Om Patil', 'Ninad Godse', 'Palak Ingole', 'Parth Rokade'];

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-white/[0.08] bg-[#030208]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="space-y-3">
            <PuneCareLogo size="md" />
            <p className="max-w-md text-xs leading-relaxed text-slate-400">
              Aarogya Seva — Accessible, transparent, and community-driven healthcare navigation
              across Kothrud, Deccan, Baner, Koregaon Park, Hadapsar, and greater Pune.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-400">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate('book-appointment')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Book Appointment
            </button>
            <button
              type="button"
              onClick={() => onNavigate('blood-bank')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Blood Bank
            </button>
            <button
              type="button"
              onClick={() => onNavigate('community-care')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Community Care
            </button>
            <button
              type="button"
              onClick={() => onNavigate('patient-portal')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Patient Portal
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admin-portal')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Admin Portal
            </button>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-4 border-t border-white/[0.06] pt-6 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-300">
            <Heart className="h-4 w-4 fill-[#7C6BF2] text-[#7C6BF2] shrink-0" aria-hidden="true" />
            <span className="font-display font-semibold text-white">
              Made by Team Cipher
            </span>
            <span className="text-slate-600" aria-hidden="true">
              —
            </span>
            <span className="text-slate-300">
              {TEAM_MEMBERS.join(', ')}
            </span>
          </div>

          <p className="text-xs text-slate-500">
            Pune, Maharashtra · Built for civic health transparency
          </p>
        </div>
      </div>
    </footer>
  );
}
