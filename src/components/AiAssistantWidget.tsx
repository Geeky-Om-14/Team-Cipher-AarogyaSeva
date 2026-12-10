import { FormEvent, useEffect, useRef, useState } from 'react';
import { Bot, MessageSquare, Send, X } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { BLOOD_GROUPS, PUNE_LOCALITIES } from '../data/puneData';
import { BloodGroup, ChatMessage, MedicalSpecialty, PageView } from '../types';
import { VibraniumFacetIcon } from './HealthcareIllustrations';

interface AiAssistantWidgetProps {
  isOpen: boolean;
  onToggle: (open: boolean) => void;
  onNavigate: (page: PageView) => void;
}

const QUICK_PROMPTS = [
  'How do I book a doctor in Baner?',
  'Check O- blood availability',
  'How to register as a volunteer?',
  'I have a mild fever, which specialist should I see?',
];

export function AiAssistantWidget({
  isOpen,
  onToggle,
  onNavigate,
}: AiAssistantWidgetProps) {
  const { doctors, bloodBatches, localDonors, volunteerOpportunities } = useAppState();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-welcome',
      sender: 'assistant',
      text: 'Namaskar! I am the Aarogya Seva Assistant. Ask me about doctors in any Pune locality, live blood unit counts, volunteering, or general symptom guidance.',
      timestamp: 'Now',
    },
  ]);
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const buildContextualReply = (
    query: string
  ): { text: string; suggestedAction?: { label: string; page: PageView } } => {
    const q = query.trim();
    const lower = q.toLowerCase();

    // 1. Check for specific Blood Group queries
    const matchedGroup = BLOOD_GROUPS.find((bg) => {
      const escaped = bg.replace('+', '\\+');
      const regex = new RegExp(`(^|\\s)${escaped}(\\s|\\?|!|,|$)`, 'i');
      return regex.test(q);
    });

    if (matchedGroup || lower.includes('blood') || lower.includes('donor') || lower.includes('platelet')) {
      const targetGroup: BloodGroup = matchedGroup ?? 'O-';
      const batches = bloodBatches.filter((b) => b.bloodGroup === targetGroup);
      const totalUnits = batches.reduce((s, b) => s + b.unitsAvailable, 0);
      const banksList = batches
        .map((b) => `${b.bloodBankName} (${b.unitsAvailable}u, exp ${b.expiryDate})`)
        .join('; ');
      const readyDonors = localDonors.filter(
        (d) => d.bloodGroup === targetGroup && d.availableNow
      );

      return {
        text: `Live ${targetGroup} Blood Stock in Pune: ${totalUnits} total unit(s) available across ${
          batches.length
        } storage batch(es) — ${banksList || 'Currently depleted'}. Verified donors ready now: ${
          readyDonors.length
        } (${
          readyDonors.map((d) => `${d.name} in ${d.locality}`).join(', ') || 'None available'
        }). You can inspect expiry dates or raise an emergency request in the Blood Bank tab.`,
        suggestedAction: { label: 'Open Live Blood Bank', page: 'blood-bank' },
      };
    }

    // 2. Check for Symptom Guidance
    const symptomMap: {
      keywords: string[];
      specialty: MedicalSpecialty;
      guidance: string;
    }[] = [
      {
        keywords: ['fever', 'cold', 'cough', 'flu', 'weakness', 'body ache', 'infection'],
        specialty: 'General Medicine',
        guidance:
          'For a mild fever or viral symptoms, a General Medicine physician is the right first consultation.',
      },
      {
        keywords: ['chest', 'heart', 'bp', 'blood pressure', 'palpitation', 'ecg'],
        specialty: 'Cardiology',
        guidance:
          'For blood pressure, chest discomfort, or heart checkups, consult a Cardiologist (seek immediate emergency care if chest pain is severe).',
      },
      {
        keywords: ['knee', 'back', 'joint', 'bone', 'fracture', 'sprain', 'spine'],
        specialty: 'Orthopedics',
        guidance:
          'For joint, spine, or sports injury evaluations, an Orthopedic specialist can help.',
      },
      {
        keywords: ['skin', 'rash', 'allergy', 'acne', 'itch', 'eczema'],
        specialty: 'Dermatology',
        guidance: 'For skin rashes or allergic reactions, book a Dermatologist.',
      },
      {
        keywords: ['child', 'baby', 'kid', 'pediatric', 'infant'],
        specialty: 'Pediatrics',
        guidance: 'For children and infants, please consult a Pediatrician.',
      },
      {
        keywords: ['headache', 'migraine', 'dizzy', 'nerve', 'numbness'],
        specialty: 'Neurology',
        guidance: 'For persistent migraines or nerve symptoms, consult a Neurologist.',
      },
      {
        keywords: ['pregnan', 'gynec', 'period', 'women', 'maternity'],
        specialty: 'Gynecology',
        guidance: 'For women’s health and maternity care, consult a Gynecologist.',
      },
    ];

    const matchedSymptom = symptomMap.find((s) =>
      s.keywords.some((kw) => lower.includes(kw))
    );

    if (matchedSymptom) {
      const matchingDocs = doctors.filter(
        (d) => d.specialty === matchedSymptom.specialty && d.isAvailable !== false
      );
      const docSummary = matchingDocs
        .slice(0, 3)
        .map((d) => {
          const openSlots = d.slots.filter((s) => s.available).length;
          return `${d.doctorName} (${d.hospitalName}, ${d.locality} · ₹${d.feeInr} · ${openSlots} slots open)`;
        })
        .join(' | ');

      return {
        text: `${matchedSymptom.guidance}\n\nRecommended Pune specialists: ${docSummary}.\n\nDisclaimer: This guidance is informational only and is not a medical diagnosis. In an emergency, visit the nearest Pune casualty ward immediately.`,
        suggestedAction: { label: 'Book Specialist Appointment', page: 'book-appointment' },
      };
    }

    // 3. Check for Pune Locality or Doctor Booking questions
    const matchedLocality = PUNE_LOCALITIES.find((loc) =>
      lower.includes(loc.toLowerCase())
    );

    if (matchedLocality || lower.includes('book') || lower.includes('doctor') || lower.includes('appointment')) {
      const availableDocs = doctors.filter((d) => d.isAvailable !== false);
      const localDocs = matchedLocality
        ? availableDocs.filter((d) => d.locality === matchedLocality)
        : availableDocs.slice(0, 3);

      const listText = localDocs
        .map((d) => {
          const firstSlot = d.slots.find((s) => s.available)?.time ?? 'Waitlist';
          return `${d.doctorName} (${d.specialty} at ${d.hospitalName} · ₹${d.feeInr} · Next slot ${firstSlot})`;
        })
        .join(' | ');

      return {
        text: matchedLocality
          ? `Doctors available in ${matchedLocality}, Pune: ${listText}. To book: open Book Appointment, select "${matchedLocality}" in the locality filter, and click any available time slot.`
          : `To book a doctor: go to Book Appointment, filter by your Pune locality and specialty, and click any available time slot. Featured doctors: ${listText}.`,
        suggestedAction: { label: 'Go to Book Appointment', page: 'book-appointment' },
      };
    }

    // 4. Volunteering / Community Care
    if (lower.includes('volunteer') || lower.includes('community') || lower.includes('camp') || lower.includes('help')) {
      const driveSummary = volunteerOpportunities
        .slice(0, 3)
        .map((v) => `${v.title} (${v.localityLabel})`)
        .join('; ');
      return {
        text: `To register as a volunteer: open the Community Care page, choose an active Pune drive, and click "Apply for Task". You can track your application from Applied to Approved & Scheduled in the "My Volunteer Tasks & Status" tab. Active drives include: ${driveSummary}.`,
        suggestedAction: { label: 'Open Community Care', page: 'community-care' },
      };
    }

    // 5. Admin / Patient Portal fallback
    if (lower.includes('admin') || lower.includes('login') || lower.includes('register')) {
      return {
        text: 'You can create or access your Patient Profile in the Patient Portal (pre-fills your blood group, allergies, and Pune address). Hospital staff can test the Admin Portal using Demo Admin Login or admin@punecare.in / admin123.',
        suggestedAction: { label: 'Open Patient Portal', page: 'patient-portal' },
      };
    }

    return {
      text: 'I can help you find doctors across 10 Pune localities (like Baner, Kothrud, Deccan, Koregaon Park), check live blood bank stock & expiry alerts, guide you on symptoms, or help you volunteer. Try asking about a locality or blood group!',
      suggestedAction: { label: 'Explore Pune Doctors', page: 'book-appointment' },
    };
  };

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const reply = buildContextualReply(trimmed);
    const botMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      sender: 'assistant',
      text: reply.text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestedAction: reply.suggestedAction,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed right-4 bottom-4 z-50 sm:right-6 sm:bottom-6">
      {!isOpen ? (
        <button
          type="button"
          onClick={() => onToggle(true)}
          aria-label="Open Aarogya Seva AI Assistant"
          className="btn-omni-primary inline-flex items-center gap-2.5 rounded-full px-5 py-3 text-sm font-bold cursor-pointer"
        >
          <VibraniumFacetIcon color="violet" />
          <MessageSquare className="h-4 w-4" aria-hidden="true" />
          <span className="whitespace-nowrap">Aarogya Seva Assistant</span>
        </button>
      ) : (
        <div
          role="dialog"
          aria-label="Aarogya Seva AI Health and Navigation Assistant"
          className="wakanda-modal flex h-[520px] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl sm:w-96"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/[0.08] bg-gradient-to-r from-[#110D28] via-[#0F1028] to-[#0C0E24] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#7C6BF2]/35 bg-[#7C6BF2]/15 text-[#A99BFF]">
                <Bot className="h-4 w-4" />
              </span>
              <div>
                <p className="font-display text-sm font-bold leading-tight text-slate-50">
                  Aarogya Seva AI Assistant
                </p>
                <p className="text-[11px] text-[#C4BBFF]">
                  Live Pune doctors, blood stock &amp; care guide
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onToggle(false)}
              aria-label="Minimize assistant"
              className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-[#030208] p-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] whitespace-pre-line rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'border border-[#7C6BF2]/35 bg-[#191538] text-slate-100'
                      : 'border border-white/[0.08] bg-[#0E0C1D] text-slate-200'
                  }`}
                >
                  {msg.text}
                </div>

                {msg.suggestedAction && (
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate(msg.suggestedAction!.page);
                      onToggle(false);
                    }}
                    className="btn-vibranium-dark mt-1.5 rounded-lg border-[#7C6BF2]/40 px-3 py-1 text-xs font-semibold text-[#A99BFF] cursor-pointer"
                  >
                    {msg.suggestedAction.label} →
                  </button>
                )}
              </div>
            ))}
            <div ref={endRef} />
          </div>

          {/* Quick Prompt Chips */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-white/[0.08] bg-[#05040D] px-3 py-2">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                className="rounded-lg border border-white/[0.12] bg-[#0E0C1E] px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:border-[#7C6BF2] hover:text-[#C4BBFF] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Form */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-white/[0.08] bg-[#05040D] p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about Baner doctors, O- stock..."
              className="flex-1 rounded-lg border border-white/[0.12] bg-[#05040C] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-[#7C6BF2] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="btn-vibranium flex h-9 w-9 items-center justify-center rounded-lg shrink-0 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
