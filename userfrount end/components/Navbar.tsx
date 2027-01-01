import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  Globe,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  Search,
  ShieldCheck,
  Sparkles,
  X,
  Milk,
} from 'lucide-react';
import { useApp } from '../../src/context/AppContext';
import { tr, trDistrict } from '../../src/data/translations';
import { KARNATAKA_DISTRICTS } from '../../src/data/seedData';
import { PageId } from '../../src/types/dairy';

export const Navbar: React.FC = () => {
  const {
    page,
    setPage,
    language,
    toggleLanguage,
    selectedDistrict,
    setSelectedDistrict,
    setSearchOpen,
    setPlannerOpen,
    authSession,
    logout,
  } = useApp();

  const openAdmin = () => {
    window.open('/admin%20frount%20end/index.html', '_blank', 'noopener,noreferrer');
    setMobileOpen(false);
    setMoreOpen(false);
  };

  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const primaryLinks: { id: PageId; label: string }[] = [
    { id: 'home', label: tr(language, 'navHome') },
    { id: 'guide', label: tr(language, 'navGuide') },
    { id: 'breeds', label: tr(language, 'navBreeds') },
    { id: 'shed', label: tr(language, 'navShed') },
    { id: 'calculator', label: tr(language, 'navCalculator') },
  ];

  const moreLinks: { id: PageId; label: string; desc: string }[] = [
    { id: 'feed', label: tr(language, 'navFeed'), desc: tr(language, 'descFeed') },
    { id: 'health', label: tr(language, 'navHealth'), desc: tr(language, 'descHealth') },
    { id: 'schemes', label: tr(language, 'navSchemes'), desc: tr(language, 'descSchemes') },
    { id: 'videos', label: tr(language, 'navVideos'), desc: tr(language, 'descVideos') },
    { id: 'community', label: tr(language, 'navCommunity'), desc: tr(language, 'descCommunity') },
  ];

  const isMoreActive = moreLinks.some((m) => m.id === page);

  const navigate = (id: PageId) => {
    setPage(id);
    setMobileOpen(false);
    setMoreOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2DDD0]/90 bg-[#FAF7F0]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <button
          onClick={() => navigate('home')}
          className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14452F] rounded-lg"
          aria-label="DairyConnect Karnataka home"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#14452F] text-[#FDF4E3] shadow-sm">
            <Milk className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="font-display text-lg font-semibold tracking-tight text-[#14452F]">
              {tr(language, 'brand')}
            </div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B87E14]">
              {tr(language, 'brandSub')}
            </div>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {primaryLinks.map((link) => {
            const active = page === link.id;
            return (
              <button
                key={link.id}
                onClick={() => navigate(link.id)}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#14452F] text-white'
                    : 'text-[#1B2620] hover:bg-[#E9F2EC] hover:text-[#14452F]'
                }`}
              >
                {link.label}
              </button>
            );
          })}

          <div className="relative" ref={moreRef}>
            <button
              onClick={() => setMoreOpen((v) => !v)}
              className={`flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                isMoreActive
                  ? 'bg-[#14452F] text-white'
                  : 'text-[#1B2620] hover:bg-[#E9F2EC] hover:text-[#14452F]'
              }`}
              aria-expanded={moreOpen}
            >
              {tr(language, 'navMore')}
              <ChevronDown className={`h-4 w-4 transition-transform ${moreOpen ? 'rotate-180' : ''}`} />
            </button>

            {moreOpen && (
              <div className="absolute left-0 mt-2 w-72 rounded-2xl border border-[#E2DDD0] bg-white p-2 shadow-xl">
                {moreLinks.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => navigate(item.id)}
                    className={`w-full rounded-xl px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                      page === item.id ? 'bg-[#E9F2EC]' : 'hover:bg-[#FAF7F0]'
                    }`}
                  >
                    <div className="text-sm font-semibold text-[#14452F]">{item.label}</div>
                    <div className="text-xs text-[#56655D]">{item.desc}</div>
                  </button>
                ))}
                <div className="my-1.5 border-t border-[#E2DDD0]" />
                <button
                  onClick={openAdmin}
                  className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-left text-xs font-semibold text-[#56655D] hover:bg-[#FDF4E3] hover:text-[#14452F] cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4 text-[#B87E14]" />
                  {tr(language, 'navAdmin')}
                </button>
                <button
                  onClick={() => (authSession ? (logout(), setMoreOpen(false)) : navigate('login'))}
                  className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-left text-xs font-semibold text-[#56655D] hover:bg-[#E9F2EC] hover:text-[#14452F] cursor-pointer"
                >
                  {authSession ? <LogOut className="h-4 w-4 text-[#B43C2F]" /> : <LogIn className="h-4 w-4 text-[#2E7D4F]" />}
                  {authSession ? tr(language, 'navSignOut') : tr(language, 'navLogin')}
                </button>
              </div>
            )}
          </div>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* District Selector (Desktop) */}
          <div className="hidden xl:flex items-center gap-1 rounded-lg border border-[#E2DDD0] bg-white px-2.5 py-1.5 text-xs">
            <MapPin className="h-3.5 w-3.5 text-[#2E7D4F]" />
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="bg-transparent font-medium text-[#1B2620] focus:outline-none cursor-pointer"
              aria-label="Select Karnataka district"
            >
              {KARNATAKA_DISTRICTS.map((d) => (
                <option key={d.name} value={d.name}>
                  {trDistrict(language, d.name)}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => setSearchOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2DDD0] bg-white text-[#1B2620] hover:border-[#2E7D4F] hover:text-[#14452F] cursor-pointer"
            aria-label="Search platform"
            title="Search"
          >
            <Search className="h-4 w-4" />
          </button>

          <button
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 rounded-lg border border-[#E2DDD0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#14452F] hover:border-[#2E7D4F] cursor-pointer"
            aria-label="Switch language between English and Kannada"
          >
            <Globe className="h-3.5 w-3.5 text-[#2E7D4F]" />
            <span>{tr(language, 'languageToggle')}</span>
          </button>

          <button
            onClick={() => navigate('login')}
            className={`hidden md:flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
              page === 'login'
                ? 'border-[#14452F] bg-[#14452F] text-white'
                : 'border-[#E2DDD0] bg-white text-[#14452F] hover:border-[#2E7D4F]'
            }`}
          >
            <LogIn className="h-3.5 w-3.5 text-[#2E7D4F]" />
            <span>{authSession ? authSession.name.split(' ')[0] : tr(language, 'navLogin')}</span>
          </button>

          <button
            onClick={() => setPlannerOpen(true)}
            className="hidden sm:flex items-center gap-1.5 rounded-lg bg-[#D99B26] px-3 py-2 text-xs font-semibold text-[#1B2620] shadow-xs hover:bg-[#c58a1c] transition-colors cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{tr(language, 'plannerBtn')}</span>
          </button>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="flex lg:hidden h-9 w-9 items-center justify-center rounded-lg border border-[#E2DDD0] bg-white text-[#14452F]"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E2DDD0] bg-white px-4 py-4 lg:hidden">
          <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-3 py-2">
            <div className="flex items-center gap-2 text-xs font-medium text-[#56655D]">
              <MapPin className="h-4 w-4 text-[#2E7D4F]" />
              <span>{tr(language, 'districtLabel')}:</span>
            </div>
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="bg-transparent text-xs font-semibold text-[#14452F] focus:outline-none"
            >
              {KARNATAKA_DISTRICTS.map((d) => (
                <option key={d.name} value={d.name}>
                  {trDistrict(language, d.name)}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[...primaryLinks, ...moreLinks].map((link) => (
              <button
                key={link.id}
                onClick={() => navigate(link.id)}
                className={`rounded-xl px-3 py-2.5 text-left text-sm font-medium ${
                  page === link.id
                    ? 'bg-[#14452F] text-white'
                    : 'bg-[#FAF7F0] text-[#1B2620] hover:bg-[#E9F2EC]'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>

          <div className="mt-3 flex gap-2">
            <button
              onClick={() => {
                setPlannerOpen(true);
                setMobileOpen(false);
              }}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#D99B26] px-4 py-2.5 text-sm font-semibold text-[#1B2620]"
            >
              <Sparkles className="h-4 w-4" />
              {tr(language, 'plannerBtn')}
            </button>
            <button
              onClick={openAdmin}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#E2DDD0] px-3 py-2.5 text-sm font-medium text-[#14452F]"
            >
              <ShieldCheck className="h-4 w-4 text-[#B87E14]" />
              {tr(language, 'navAdmin')}
            </button>
            <button
              onClick={() => navigate('login')}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#E2DDD0] px-3 py-2.5 text-sm font-medium text-[#14452F]"
            >
              <LogIn className="h-4 w-4 text-[#2E7D4F]" />
              {tr(language, 'navLogin')}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
