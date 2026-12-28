/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { BackToTop } from './components/BackToTop';
import { BilingualLightbox } from './components/BilingualLightbox';
import { ScrollProgressBar, VIP_EASE } from './components/MotionPrimitives';
import type { GalleryImageDoc } from './data/defaults';

import { HomeView } from './pages/HomeView';
import { AboutView } from './pages/AboutView';
import { FacilitiesView } from './pages/FacilitiesView';
import { ServicesView } from './pages/ServicesView';
import { PersonalTrainingView } from './pages/PersonalTrainingView';
import { TransformationsView } from './pages/TransformationsView';
import { GalleryView } from './pages/GalleryView';
import { MembershipsView } from './pages/MembershipsView';
import { ContactView } from './pages/ContactView';
import { AdminDashboard } from './pages/AdminDashboard';

function AppShell() {
  const { route, gallery } = useApp();
  const [lightboxList, setLightboxList] = useState<GalleryImageDoc[]>(gallery);
  const [lightboxId, setLightboxId] = useState<string | null>(null);

  const openLightbox = (item: GalleryImageDoc, list?: GalleryImageDoc[]) => {
    setLightboxList(list && list.length > 0 ? list : gallery);
    setLightboxId(item.id);
  };

  if (route === 'admin') {
    return <AdminDashboard />;
  }

  const renderView = () => {
    switch (route) {
      case 'about':
        return <AboutView />;
      case 'facilities':
        return <FacilitiesView />;
      case 'services':
        return <ServicesView />;
      case 'personal-training':
        return <PersonalTrainingView />;
      case 'transformations':
        return <TransformationsView />;
      case 'gallery':
        return <GalleryView onInspect={openLightbox} />;
      case 'memberships':
        return <MembershipsView />;
      case 'contact':
        return <ContactView />;
      case 'home':
      default:
        return <HomeView onInspect={openLightbox} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#070708] text-white">
      <ScrollProgressBar />
      <Navbar />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={route}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: VIP_EASE }}
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <BackToTop />
      <BilingualLightbox
        items={lightboxList}
        activeId={lightboxId}
        onClose={() => setLightboxId(null)}
        onSelect={(id) => setLightboxId(id)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AppProvider>
          <AppShell />
        </AppProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
