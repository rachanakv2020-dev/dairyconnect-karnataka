import React from 'react';
import { ExternalLink, Globe, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../context/LanguageContext';
import { USER_SITE_URL, USE_MOCK_API } from '../../services/api';
import { Badge } from '../common/Badge';

export function Topbar({ onOpenMobile }) {
  const { user } = useAuth();
  const { lang, toggleLang } = useLang();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[#e7e0cf] bg-white/95 px-4 py-3 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobile}
          className="rounded-lg border border-[#ddd4be] p-2 text-[#155B35] hover:bg-[#FFF8E8] lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="truncate text-sm font-bold text-[#155B35]">
              HasuMitra Admin Portal
            </span>
            {USE_MOCK_API && (
              <Badge tone="gold" className="hidden sm:inline-flex">
                Dev Preview (Mock API)
              </Badge>
            )}
          </div>
          <p className="hidden sm:block text-[11px] text-[#5c6b60]">
            Your trusted dairy farming companion • Shared PostgreSQL API
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <a
          href={USER_SITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#ddd4be] bg-[#FFF8E8] px-3 py-1.5 text-xs font-semibold text-[#155B35] hover:bg-[#f4e9cf]"
        >
          <span>User Site</span>
          <ExternalLink className="h-3.5 w-3.5 text-[#68A832]" />
        </a>

        <button
          onClick={toggleLang}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#ddd4be] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#155B35] hover:bg-[#FFF8E8]"
          aria-label="Switch language"
        >
          <Globe className="h-3.5 w-3.5 text-[#68A832]" />
          <span>{lang === 'en' ? 'ಕನ್ನಡ' : 'English'}</span>
        </button>

        {user && (
          <div className="hidden md:flex items-center gap-2 rounded-xl border border-[#e7e0cf] bg-[#FFFCF4] px-3 py-1">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#155B35] text-xs font-bold text-white">
              {(user.name || 'A')[0].toUpperCase()}
            </div>
            <div className="leading-tight">
              <div className="text-xs font-semibold text-[#26332A]">{user.name}</div>
              <div className="text-[10px] font-medium text-[#68A832]">{user.role}</div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
