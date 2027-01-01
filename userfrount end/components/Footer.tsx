import React from 'react';
import { ExternalLink, Globe, Milk, ShieldCheck } from 'lucide-react';
import { useApp } from '../../src/context/AppContext';
import { OFFICIAL_REFERENCES } from '../../src/data/seedData';
import { OFFICIAL_REF_KN, tr } from '../../src/data/translations';
import { PageId } from '../../src/types/dairy';

export const Footer: React.FC = () => {
  const { setPage, language, toggleLanguage } = useApp();

  const quickLinks: { id: PageId; label: string }[] = [
    { id: 'guide', label: tr(language, 'navGuide') },
    { id: 'breeds', label: tr(language, 'navBreeds') },
    { id: 'feed', label: tr(language, 'navFeed') },
    { id: 'health', label: tr(language, 'navHealth') },
    { id: 'shed', label: tr(language, 'navShed') },
    { id: 'calculator', label: tr(language, 'navCalculator') },
    { id: 'schemes', label: tr(language, 'navSchemes') },
    { id: 'videos', label: tr(language, 'navVideos') },
    { id: 'community', label: tr(language, 'navCommunity') },
  ];

  return (
    <footer className="mt-20 border-t border-[#1d5d40] bg-[#0D2F20] text-[#E9F2EC]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D99B26] text-[#0D2F20]">
                <Milk className="h-5 w-5" />
              </div>
              <div>
                <div className="font-display text-xl font-semibold text-white">
                  {tr(language, 'brand')} {tr(language, 'brandSub')}
                </div>
                <div className="text-xs text-[#C6DCCD]">{tr(language, 'tagline')}</div>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[#C6DCCD]">
              {tr(language, 'footerEmpowerText')}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={toggleLanguage}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E7D4F] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#14452F] cursor-pointer"
              >
                <Globe className="h-3.5 w-3.5 text-[#D99B26]" />
                {language === 'en' ? 'ಕನ್ನಡದಲ್ಲಿ ನೋಡಿ' : 'View in English'}
              </button>
              <button
                onClick={() => setPage('login')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E7D4F] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#14452F] cursor-pointer"
              >
                {tr(language, 'navLogin')}
              </button>
              <a
                href="/admin%20frount%20end/index.html"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D99B26]/50 px-3 py-1.5 text-xs font-semibold text-[#FDF4E3] hover:bg-[#14452F] cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#D99B26]" />
                {tr(language, 'navAdmin')} ↗
              </a>
            </div>
          </div>

          {/* Modules */}
          <div className="md:col-span-3">
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#D99B26]">
              {tr(language, 'footerModulesHeading')}
            </h4>
            <ul className="grid grid-cols-2 md:grid-cols-1 gap-2 text-sm">
              {quickLinks.map((l) => (
                <li key={l.id}>
                  <button
                    onClick={() => setPage(l.id)}
                    className="text-[#C6DCCD] hover:text-white transition-colors cursor-pointer"
                  >
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Official Links */}
          <div className="md:col-span-5">
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#D99B26]">
              {tr(language, 'officialSources')}
            </h4>
            <ul className="space-y-2.5">
              {OFFICIAL_REFERENCES.map((ref) => {
                const knRef = OFFICIAL_REF_KN[ref.url];
                return (
                  <li key={ref.url}>
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-start justify-between gap-2 rounded-xl border border-[#1d5d40] bg-[#14452F]/50 px-3.5 py-2.5 transition-colors hover:border-[#4fa171]"
                    >
                      <div>
                        <div className="text-sm font-semibold text-white group-hover:text-[#FDF4E3]">
                          {language === 'kn' && knRef ? knRef.name : ref.name}
                        </div>
                        <div className="text-xs text-[#C6DCCD]">
                          {language === 'kn' && knRef ? knRef.desc : ref.desc}
                        </div>
                      </div>
                      <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-[#D99B26]" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-10 rounded-xl border border-[#1d5d40] bg-[#14452F]/40 p-4 text-xs leading-relaxed text-[#C6DCCD]">
          <strong className="text-[#FDF4E3]">{tr(language, 'disclaimerPrefix')}</strong>{' '}
          {tr(language, 'disclaimerGeneral')}
        </div>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-[#1d5d40] pt-6 text-xs text-[#A3C2AE]">
          <span>{tr(language, 'footerCopyright')}</span>
          <span>{tr(language, 'footerPrototypeNote')}</span>
        </div>
      </div>
    </footer>
  );
};
