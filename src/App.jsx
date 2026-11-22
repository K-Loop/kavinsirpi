import React, { useState, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { ArtworksProvider, useArtworks } from './context/ArtworksContext';
import IntroSplash from './components/IntroSplash';
import Navigation from './components/Navigation';
import ArtworkGallery from './components/ArtworkGallery';
import AboutArtist from './components/AboutArtist';
import Footer from './components/Footer';
import WhatsAppFloatingButton from './components/WhatsAppFloatingButton';
import PaletteSwitcher from './components/PaletteSwitcher';
import AdminPortal from './components/admin/AdminPortal';

function AppContent() {
  const { isAdminView } = useArtworks();
  const [introDismissed, setIntroDismissed] = useState(true);

  useEffect(() => {
    if (!isAdminView) {
      setIntroDismissed(true);
    }
  }, [isAdminView]);

  if (isAdminView) {
    return <AdminPortal />;
  }

  return (
    <div className="min-h-screen flex flex-col font-sans selection:bg-[#d48b4e]/30 selection:text-[#fbf8f3]">
      {!introDismissed && (
        <IntroSplash
          onComplete={() => {
            setIntroDismissed(true);
          }}
        />
      )}

      {/* Main Website Navigation (Frosted Glass, hides on scroll down) */}
      <Navigation />

      {/* Gallery-First Showcase */}
      <main className="flex-grow">
        <ArtworkGallery />
        <AboutArtist />
      </main>

      <Footer />
      <PaletteSwitcher />
      <WhatsAppFloatingButton />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ArtworksProvider>
        <AppContent />
      </ArtworksProvider>
    </ThemeProvider>
  );
}
