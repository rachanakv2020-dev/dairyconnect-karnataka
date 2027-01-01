import React from 'react';
import { ExternalLink, Globe, LogOut, ShieldCheck } from 'lucide-react';
import { AppProvider, useApp } from '../src/context/AppContext';
import { LoginPage } from '../src/pages/LoginPage';
import { AdminPage } from './pages/AdminPage';
import { tr, trRole } from '../src/data/translations';

const AdminShell: React.FC = () => {
  const { language, toggleLanguage, authSession, logout } = useApp();
  const isKn = language === 'kn';
  const isAdmin = !!authSession && authSession.role !== 'Farmer';

  return (
    <div className="flex min-h-screen flex-col bg-[#F2ECE0] text-[#1B2620]">
      {/* Dedicated Admin Frontend Header */}
      <header className="sticky top-0 z-40 border-b border-[#1d5d40] bg-[#0D2F20] text-white shadow-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D99B26] text-[#0D2F20]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <div className="font-display text-lg font-semibold text-white">
                {isKn ? 'ಡೈರಿಕನೆಕ್ಟ್ ಆಡಳಿತ ಕನ್ಸೋಲ್' : 'DairyConnect Admin Console'}
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D99B26]">
                {isKn ? 'ಪ್ರತ್ಯೇಕ ಆಡಳಿತ ಫ್ರಂಟ್‌ಎಂಡ್ (/admin frount end/)' : 'Dedicated Admin Frontend (/admin frount end/)'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/userfrount%20end/index.html"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E7D4F] bg-[#14452F] px-3 py-1.5 text-xs font-semibold text-[#E9F2EC] hover:border-[#D99B26] hover:text-white"
            >
              <span>{isKn ? 'ಸಾರ್ವಜನಿಕ ಸೈಟ್ ತೆರೆಯಿರಿ' : 'Open User Site'}</span>
              <ExternalLink className="h-3.5 w-3.5 text-[#D99B26]" />
            </a>

            <button
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E7D4F] bg-[#14452F] px-2.5 py-1.5 text-xs font-semibold text-white hover:border-[#D99B26] cursor-pointer"
              aria-label="Switch language between English and Kannada"
            >
              <Globe className="h-3.5 w-3.5 text-[#D99B26]" />
              <span>{tr(language, 'languageToggle')}</span>
            </button>

            {isAdmin && (
              <div className="flex items-center gap-2 pl-1">
                <span className="hidden sm:inline-block rounded-full bg-white/10 px-2.5 py-1 text-[11px] text-[#FDF4E3]">
                  {authSession.name} • {authSession.role !== 'Farmer' ? trRole(language, authSession.role) : ''}
                </span>
                <button
                  onClick={logout}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#B43C2F]/60 bg-[#B43C2F]/20 px-2.5 py-1.5 text-xs font-semibold text-[#FFD5D0] hover:bg-[#B43C2F]/40 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{tr(language, 'navSignOut')}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {isAdmin ? <AdminPage /> : <LoginPage variant="admin-only" />}
      </main>

      <footer className="border-t border-[#E2DDD0] bg-[#FAF7F0] px-4 py-5 text-center text-xs text-[#56655D]">
        {isKn
          ? '© 2026 ಡೈರಿಕನೆಕ್ಟ್ ಕರ್ನಾಟಕ • ಪ್ರತ್ಯೇಕ ಆಡಳಿತ CMS ಫ್ರಂಟ್‌ಎಂಡ್ (ಬ್ರೌಸರ್ ಸಿಂಕ್ ಮಾದರಿ)'
          : '© 2026 DairyConnect Karnataka • Standalone Admin CMS Frontend (synced across tabs via localStorage)'}
      </footer>
    </div>
  );
};

export function AdminApp() {
  return (
    <AppProvider>
      <AdminShell />
    </AppProvider>
  );
}

export default AdminApp;
