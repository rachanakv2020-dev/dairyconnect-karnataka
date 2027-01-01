import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Building2, FileText, MessageSquare, Search, Video, X } from 'lucide-react';
import { useApp } from '../../src/context/AppContext';
import { BEGINNER_GUIDE_STEPS, SHED_COMPONENTS } from '../../src/data/seedData';
import { BREED_KN } from '../../src/data/kannadaData';
import { tr, trDistrict, trOrigin, trPurpose, trSchemeLevel, trSchemeStatus, trSchemeType, trVideoCat } from '../../src/data/translations';
import { PageId } from '../../src/types/dairy';

interface SearchResult {
  id: string;
  type: string;
  title: string;
  subtitle: string;
  page: PageId;
  icon: React.ReactNode;
}

export const SearchModal: React.FC = () => {
  const { searchOpen, setSearchOpen, setPage, language, breeds, schemes, videos, questions } = useApp();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const isKn = language === 'kn';

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
    }
  }, [searchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === 'Escape' && searchOpen) setSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen, setSearchOpen]);

  const allItems = useMemo<SearchResult[]>(() => {
    const list: SearchResult[] = [];
    breeds.forEach((b) =>
      list.push({
        id: `b-${b.id}`,
        type: isKn ? 'ತಳಿ' : 'Breed',
        title: `${isKn ? b.nameKn : b.name} (${isKn ? b.name : b.nameKn})`,
        subtitle: `${trOrigin(language, b.origin)} • ${trPurpose(language, b.purpose)} • ${
          isKn ? (BREED_KN[b.id]?.yieldRangeLitresPerDay ?? b.yieldRangeLitresPerDay) : b.yieldRangeLitresPerDay
        }`,
        page: 'breeds',
        icon: <BookOpen className="h-4 w-4 text-[#2E7D4F]" />,
      }),
    );
    BEGINNER_GUIDE_STEPS.forEach((s) =>
      list.push({
        id: `g-${s.id}`,
        type: isKn ? 'ಮಾರ್ಗದರ್ಶಿ ಹಂತ' : 'Guide Step',
        title: `${isKn ? 'ಹಂತ' : 'Step'} ${s.id}: ${isKn ? s.titleKn : s.title}`,
        subtitle: isKn ? s.summaryKn : s.summary,
        page: 'guide',
        icon: <FileText className="h-4 w-4 text-[#14452F]" />,
      }),
    );
    schemes.forEach((s) =>
      list.push({
        id: `s-${s.id}`,
        type: isKn ? 'ಯೋಜನೆ' : 'Scheme',
        title: isKn ? s.nameKn : s.name,
        subtitle: `${trSchemeLevel(language, s.level)} • ${trSchemeType(language, s.type)} • ${trSchemeStatus(language, s.status)}`,
        page: 'schemes',
        icon: <Building2 className="h-4 w-4 text-[#B87E14]" />,
      }),
    );
    SHED_COMPONENTS.forEach((c) =>
      list.push({
        id: `sc-${c.id}`,
        type: isKn ? '3D ಕೊಟ್ಟಿಗೆ ಭಾಗ' : '3D Shed Component',
        title: isKn ? c.nameKn : c.name,
        subtitle: isKn && c.purposeKn ? c.purposeKn : c.purpose,
        page: 'shed',
        icon: <Building2 className="h-4 w-4 text-[#2E7D4F]" />,
      }),
    );
    videos
      .filter((v) => v.status === 'Approved')
      .forEach((v) =>
        list.push({
          id: `v-${v.id}`,
          type: isKn ? 'ರೈತರ ವೀಡಿಯೊ' : 'Farmer Video',
          title: isKn && v.titleKn ? v.titleKn : v.title,
          subtitle: `${trDistrict(language, v.district)} • ${trVideoCat(language, v.category)}`,
          page: 'videos',
          icon: <Video className="h-4 w-4 text-[#3B7A8C]" />,
        }),
      );
    questions.forEach((q) =>
      list.push({
        id: `q-${q.id}`,
        type: isKn ? 'ಸಮುದಾಯ ಪ್ರಶ್ನೋತ್ತರ' : 'Community Q&A',
        title: q.title,
        subtitle: `${trDistrict(language, q.district)} • ${q.category}`,
        page: 'community',
        icon: <MessageSquare className="h-4 w-4 text-[#7A5438]" />,
      }),
    );
    return list;
  }, [breeds, schemes, videos, questions, language, isKn]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 8);
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.type.toLowerCase().includes(q),
      )
      .slice(0, 12);
  }, [allItems, query]);

  if (!searchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#0D2F20]/50 px-4 pt-20 backdrop-blur-xs"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#E2DDD0] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#E2DDD0] px-4 py-3.5">
          <Search className="h-5 w-5 text-[#2E7D4F]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tr(language, 'searchPlaceholder')}
            className="flex-1 bg-transparent text-sm text-[#1B2620] placeholder-[#829088] focus:outline-none"
          />
          <button
            onClick={() => setSearchOpen(false)}
            className="rounded-lg p-1 text-[#56655D] hover:bg-[#FAF7F0]"
            aria-label={isKn ? 'ಹುಡುಕಾಟ ಮುಚ್ಚಿ' : 'Close search'}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#56655D]">
              {isKn
                ? `“${query}” ಗೆ ಯಾವುದೇ ಮಾಹಿತಿ ಸಿಗಲಿಲ್ಲ. “ಗಿರ್”, “KCC”, ಅಥವಾ “ಮೇವು” ಎಂದು ಹುಡುಕಿ.`
                : `No matching entries found for “${query}”. Try searching “Jersey”, “KCC”, or “Napier”.`}
            </div>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setPage(item.page);
                  setSearchOpen(false);
                }}
                className="flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-left transition-colors hover:bg-[#E9F2EC] cursor-pointer"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FAF7F0] border border-[#E2DDD0]">
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold text-[#14452F]">{item.title}</span>
                      <span className="shrink-0 rounded-full bg-[#FDF4E3] px-2 py-0.5 text-[10px] font-semibold text-[#B87E14]">
                        {item.type}
                      </span>
                    </div>
                    <p className="truncate text-xs text-[#56655D]">{item.subtitle}</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#56655D]" />
              </button>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#E2DDD0] bg-[#FAF7F0] px-4 py-2 text-[11px] text-[#56655D]">
          <span>{isKn ? 'ಮುಚ್ಚಲು Esc • ಯಾವಾಗಲೂ Ctrl+K / ⌘K' : 'Press Esc to close • Ctrl+K / ⌘K anytime'}</span>
          <span>{isKn ? 'ಲೈವ್ CMS ಸೂಚ್ಯಂಕ' : 'Live CMS Index'}</span>
        </div>
      </div>
    </div>
  );
};
