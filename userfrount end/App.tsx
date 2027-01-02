import React from 'react';
import { Globe } from 'lucide-react';
import { AppProvider, useApp } from '../src/context/AppContext';
import { tr } from '../src/data/translations';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { SearchModal } from './components/SearchModal';
import { FarmPlannerModal } from './components/FarmPlannerModal';
import { HomePage } from './pages/HomePage';
import { GuidePage } from './pages/GuidePage';
import { BreedsPage } from './pages/BreedsPage';
import { FeedPage } from './pages/FeedPage';
import { HealthPage } from './pages/HealthPage';
import { ShedDesignerPage } from './pages/ShedDesignerPage';
import { CalculatorPage } from './pages/CalculatorPage';
import { SchemesPage } from './pages/SchemesPage';
import { VideosPage } from './pages/VideosPage';
import { CommunityPage } from './pages/CommunityPage';
import { LoginPage } from '../src/pages/LoginPage';

const AppContent: React.FC = () => {
  const { page, authSession, language, toggleLanguage } = useApp();

  if (!authSession) {
    return (
      <div className="flex min-h-screen flex-col bg-[#FAF7F0] text-[#1B2620]">
        <header className="border-b border-[#E2DDD0]/90 bg-[#FAF7F0]/92 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
            <div className="flex items-center gap-2.5">
              <img
                src="/images/hasumitra-logo-light.jpg"
                alt="HasuMitra logo"
                className="h-10 w-10 shrink-0 rounded-xl border border-[#E2DDD0] bg-white object-cover shadow-xs"
              />
              <div className="leading-tight">
                <div className="font-display text-lg font-semibold tracking-tight text-[#14452F]">
                  {tr(language, 'brand')}
                </div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8A5D0A]">
                  {tr(language, 'brandSub')}
                </div>
              </div>
            </div>
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 rounded-lg border border-[#E2DDD0] bg-white px-3 py-1.5 text-xs font-semibold text-[#14452F] hover:border-[#2E7D4F] cursor-pointer"
              aria-label="Switch language between English and Kannada"
            >
              <Globe className="h-3.5 w-3.5 text-[#2E7D4F]" />
              <span>{tr(language, 'languageToggle')}</span>
            </button>
          </div>
        </header>
        <main className="flex flex-1 items-center justify-center">
          <LoginPage variant="user-only" />
        </main>
      </div>
    );
  }

  const renderPage = () => {
    switch (page) {
      case 'home':
        return <HomePage />;
      case 'guide':
        return <GuidePage />;
      case 'breeds':
        return <BreedsPage />;
      case 'feed':
        return <FeedPage />;
      case 'health':
        return <HealthPage />;
      case 'shed':
        return <ShedDesignerPage />;
      case 'calculator':
        return <CalculatorPage />;
      case 'schemes':
        return <SchemesPage />;
      case 'videos':
        return <VideosPage />;
      case 'community':
        return <CommunityPage />;
      case 'login':
        return <LoginPage variant="user-only" />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F0] text-[#1B2620]">
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
      <SearchModal />
      <FarmPlannerModal />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
