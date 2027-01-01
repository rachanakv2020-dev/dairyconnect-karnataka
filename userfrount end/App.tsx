import React from 'react';
import { AppProvider, useApp } from '../src/context/AppContext';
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
  const { page } = useApp();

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
