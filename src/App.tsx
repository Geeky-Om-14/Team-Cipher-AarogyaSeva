import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AiAssistantWidget } from './components/AiAssistantWidget';
import { AdminPortalView } from './components/AdminPortalView';
import { BloodBankView } from './components/BloodBankView';
import { BookAppointmentView } from './components/BookAppointmentView';
import { CommunityCareView } from './components/CommunityCareView';
import { ScrollDepthBar } from './components/FlyThrough3D';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { Navbar } from './components/Navbar';
import { PatientPortalView } from './components/PatientPortalView';
import { ThorHammerTransition3D } from './components/ThorHammerTransition3D';
import { AppStateProvider } from './context/AppStateContext';
import { PageView } from './types';

function AarogyaSevaShell() {
  const [activePage, setActivePage] = useState<PageView>('home');
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [hammerTrigger, setHammerTrigger] = useState(0);

  const handleNavigate = (page: PageView) => {
    if (page !== activePage) {
      setHammerTrigger((prev) => prev + 1);
    }
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const titles: Record<PageView, string> = {
      home: 'Aarogya Seva — Healthcare & Community Care for Pune',
      'patient-portal': 'Patient Portal · Aarogya Seva',
      'book-appointment': 'Book Pune Specialists · Aarogya Seva',
      'blood-bank': 'Live Blood Bank & Donors · Aarogya Seva',
      'community-care': 'Community Care & Volunteering · Aarogya Seva',
      'admin-portal': 'Admin Clinical Portal · Aarogya Seva',
    };
    document.title = titles[activePage];
  }, [activePage]);

  return (
    <div className="omni-canvas flex min-h-screen flex-col text-slate-100">
      <ScrollDepthBar />
      <ThorHammerTransition3D triggerKey={hammerTrigger} />
      <Navbar activePage={activePage} onNavigate={handleNavigate} />

      <main
        className="flex-1 overflow-x-hidden"
        style={{ perspective: '1500px', transformStyle: 'preserve-3d' }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activePage}
            initial={{ opacity: 0, z: -260, scale: 0.91, rotateX: -5 }}
            animate={{ opacity: 1, z: 0, scale: 1, rotateX: 0 }}
            exit={{ opacity: 0, z: 180, scale: 1.06, rotateX: 4 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformStyle: 'preserve-3d', transformOrigin: '50% 42%' }}
          >
            {activePage === 'home' && (
              <HomeView
                onNavigate={handleNavigate}
                onOpenAiAssistant={() => setAssistantOpen(true)}
              />
            )}
            {activePage === 'patient-portal' && (
              <PatientPortalView onNavigate={handleNavigate} />
            )}
            {activePage === 'book-appointment' && (
              <BookAppointmentView onNavigate={handleNavigate} />
            )}
            {activePage === 'blood-bank' && (
              <BloodBankView onNavigate={handleNavigate} />
            )}
            {activePage === 'community-care' && <CommunityCareView />}
            {activePage === 'admin-portal' && <AdminPortalView />}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer onNavigate={handleNavigate} />

      <AiAssistantWidget
        isOpen={assistantOpen}
        onToggle={setAssistantOpen}
        onNavigate={handleNavigate}
      />
    </div>
  );
}

export default function App() {
  return (
    <AppStateProvider>
      <AarogyaSevaShell />
    </AppStateProvider>
  );
}
