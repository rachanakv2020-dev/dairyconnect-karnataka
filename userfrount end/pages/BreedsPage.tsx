import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Filter,
  GitCompare,
  Info,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useApp } from '../../src/context/AppContext';
import { BreedOrigin, BreedPurpose, CowBreed } from '../../src/types/dairy';
import { BREED_KN } from '../../src/data/kannadaData';
import {
  tr,
  trHeat,
  trOrigin,
  trPurpose,
  trSuitability,
} from '../../src/data/translations';

export const BreedsPage: React.FC = () => {
  const { breeds, language } = useApp();
  const [search, setSearch] = useState('');
  const [originFilter, setOriginFilter] = useState<'All' | BreedOrigin>('All');
  const [purposeFilter, setPurposeFilter] = useState<'All' | BreedPurpose>('All');
  const [selectedBreed, setSelectedBreed] = useState<CowBreed | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const isKn = language === 'kn';

  const getBreedView = (b: CowBreed) => {
    const kn = BREED_KN[b.id];
    return {
      displayName: isKn ? b.nameKn : b.name,
      altName: isKn ? b.name : b.nameKn,
      yieldRange: isKn ? (kn?.yieldRangeLitresPerDay ?? b.yieldRangeKn ?? b.yieldRangeLitresPerDay) : b.yieldRangeLitresPerDay,
      yieldContext: isKn ? (kn?.yieldContext ?? b.yieldContextKn ?? b.yieldContext) : b.yieldContext,
      region: isKn ? (kn?.karnatakaRegion ?? b.karnatakaRegion) : b.karnatakaRegion,
      originPlace: isKn ? (kn?.originPlace ?? b.originPlace) : b.originPlace,
      climate: isKn ? (kn?.climateSuitability ?? b.climateSuitability) : b.climateSuitability,
      feed: isKn ? (kn?.feedAndMaintenance ?? b.feedAndMaintenance) : b.feedAndMaintenance,
      characteristics: isKn ? (kn?.characteristics ?? b.characteristics) : b.characteristics,
      advantages: isKn ? (kn?.advantages ?? b.advantages) : b.advantages,
      limitations: isKn ? (kn?.limitations ?? b.limitations) : b.limitations,
      beginnerNote: isKn ? (kn?.beginnerNote ?? b.beginnerNote) : b.beginnerNote,
      sourceName: isKn ? (kn?.sourceName ?? b.sourceName) : b.sourceName,
      conservationNote: isKn ? (kn?.conservationNote ?? b.conservationNote) : b.conservationNote,
    };
  };

  const filtered = useMemo(() => {
    return breeds.filter((b) => {
      if (originFilter !== 'All' && b.origin !== originFilter) return false;
      if (purposeFilter !== 'All' && b.purpose !== purposeFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const knRegion = BREED_KN[b.id]?.karnatakaRegion ?? '';
        return (
          b.name.toLowerCase().includes(q) ||
          b.nameKn.includes(search.trim()) ||
          b.karnatakaRegion.toLowerCase().includes(q) ||
          knRegion.includes(search.trim()) ||
          b.purpose.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [breeds, originFilter, purposeFilter, search]);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length < 3
          ? [...prev, id]
          : prev,
    );
  };

  const comparedBreeds = breeds.filter((b) => compareIds.includes(b.id));
  const selectedView = selectedBreed ? getBreedView(selectedBreed) : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      {/* Header */}
      <div className="space-y-3">
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2E7D4F]">
          {tr(language, 'breedsEyebrow')}
        </span>
        <h1 className="font-display text-3xl font-semibold text-[#14452F] sm:text-4xl">
          {tr(language, 'breedsTitle')}
        </h1>
        <p className="max-w-3xl text-sm text-[#56655D]">
          {isKn ? (
            <>
              <strong>ಹಾಲಿನ ತಳಿಗಳು</strong>, <strong>ದ್ವಿ-ಉದ್ದೇಶದ ತಳಿಗಳು</strong> ಮತ್ತು ಸಾಂಪ್ರದಾಯಿಕ <strong>ಉಳುಮೆ ತಳಿಗಳ</strong> ನಡುವಿನ ಸ್ಪಷ್ಟ ವ್ಯತ್ಯಾಸವನ್ನು ತೋರಿಸುವ ಪ್ರಾಮಾಣಿಕ ಶೈಕ್ಷಣಿಕ ಮಾಹಿತಿ. ಹಾಲಿನ ಅಂಕಿಅಂಶಗಳನ್ನು ಅಂದಾಜು ಶ್ರೇಣಿಗಳಾಗಿ ಮಾತ್ರ ನೀಡಲಾಗಿದೆ — ಖಚಿತ ಇಳುವರಿಯಾಗಿ ಅಲ್ಲ.
            </>
          ) : (
            <>
              Honest, educational profiles distinguishing <strong>dairy-oriented</strong>, <strong>dual-purpose</strong>, and traditional <strong>draught</strong> breeds. Milk figures are shown strictly as indicative ranges under context—never as guaranteed yields.
            </>
          )}
        </p>
      </div>

      {/* Important distinction notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#D99B26]/40 bg-[#FDF4E3] p-4 text-xs leading-relaxed text-[#1B2620]">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#B87E14]" />
        <div>
          {isKn ? (
            <>
              <strong>ಪ್ರಮುಖ ತಳಿ ಮಾರ್ಗದರ್ಶನ:</strong> <strong>ಹಳ್ಳಿಕಾರ್</strong> ಮತ್ತು <strong>ಅಮೃತ್ ಮಹಲ್</strong> ನಂತಹ ಸಾಂಪ್ರದಾಯಿಕ ಕರ್ನಾಟಕ ದೇಸಿ ತಳಿಗಳು ಹೆಮ್ಮೆಯ <em>ಉಳುಮೆ ಮತ್ತು ಪರಂಪರೆ</em> ತಳಿಗಳು — ವಾಣಿಜ್ಯ ಹಾಲಿನ ಇಳುವರಿಯ ನಿರೀಕ್ಷೆಯಲ್ಲಿ ಅವುಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಬೇಡಿ. ಯಾವುದೇ ಹಾಲು ನೀಡುವ ಹಸುವನ್ನು ಖರೀದಿಸುವ ಮೊದಲು ಸತತ ಎರಡು ಬಾರಿ ಹಾಲು ಕರೆಯುವುದನ್ನು ನೋಡಿ ಮತ್ತು ಪಶುವೈದ್ಯರಿಂದ ಪರೀಕ್ಷಿಸಿ.
            </>
          ) : (
            <>
              <strong>Important Breed Guidance:</strong> Traditional Karnataka indigenous breeds like <strong>Hallikar</strong> and <strong>Amrit Mahal</strong> are prized <em>draught and heritage</em> breeds—do not select them expecting commercial dairy-level milk yields. Always inspect two consecutive milkings and obtain a veterinary check before purchasing any lactating cow.
            </>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="card-surface flex flex-col gap-4 rounded-2xl p-4 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#829088]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tr(language, 'breedsSearchPlaceholder')}
            className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] py-2 pl-9 pr-3 text-sm focus:border-[#14452F] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#56655D]">
            <Filter className="h-3.5 w-3.5" /> {tr(language, 'originLabel')}:
          </span>
          {(['All', 'Indigenous', 'Crossbred'] as const).map((o) => (
            <button
              key={o}
              onClick={() => setOriginFilter(o)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                originFilter === o
                  ? 'bg-[#14452F] text-white'
                  : 'bg-[#FAF7F0] text-[#1B2620] hover:bg-[#E9F2EC]'
              }`}
            >
              {o === 'All' ? tr(language, 'allFilter') : trOrigin(language, o)}
            </button>
          ))}

          <span className="ml-2 text-xs font-semibold text-[#56655D]">{tr(language, 'purposeLabel')}:</span>
          {(['All', 'Dairy-oriented', 'Dual-purpose', 'Draught'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPurposeFilter(p)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                purposeFilter === p
                  ? 'bg-[#2E7D4F] text-white'
                  : 'bg-[#FAF7F0] text-[#1B2620] hover:bg-[#E9F2EC]'
              }`}
            >
              {p === 'All' ? tr(language, 'allFilter') : trPurpose(language, p)}
            </button>
          ))}
        </div>
      </div>

      {/* Compare Tray Banner */}
      {compareIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#14452F] px-5 py-3 text-white shadow-lg">
          <div className="flex items-center gap-2 text-sm">
            <GitCompare className="h-4 w-4 text-[#D99B26]" />
            <span>
              <strong>{compareIds.length}/3</strong>{' '}
              {isKn ? 'ತಳಿಗಳನ್ನು ಹೋಲಿಕೆಗೆ ಆಯ್ಕೆ ಮಾಡಲಾಗಿದೆ' : 'breeds selected for side-by-side comparison'}
            </span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setCompareIds([])}
              className="rounded-lg border border-white/25 px-3 py-1.5 text-xs font-medium hover:bg-white/10 cursor-pointer"
            >
              {isKn ? 'ತೆರವುಗೊಳಿಸಿ' : 'Clear'}
            </button>
            <button
              onClick={() => setCompareOpen(true)}
              className="rounded-lg bg-[#D99B26] px-4 py-1.5 text-xs font-semibold text-[#1B2620] hover:bg-[#c58a1c] cursor-pointer"
            >
              {isKn ? 'ಆಯ್ದ ತಳಿಗಳನ್ನು ಹೋಲಿಸಿ' : 'Compare Selected'}
            </button>
          </div>
        </div>
      )}

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="card-surface rounded-2xl py-16 text-center text-sm text-[#56655D]">
          {isKn
            ? 'ನಿಮ್ಮ ಫಿಲ್ಟರ್‌ಗಳಿಗೆ ಹೊಂದಿಕೆಯಾಗುವ ತಳಿಗಳಿಲ್ಲ. ಎಲ್ಲಾ ತಳಿಗಳನ್ನು ನೋಡಲು ಫಿಲ್ಟರ್ ಮರುಹೊಂದಿಸಿ.'
            : 'No breeds match your current filters. Try resetting filters to view all Karnataka breeds.'}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((breed) => {
            const isCompared = compareIds.includes(breed.id);
            const v = getBreedView(breed);
            return (
              <div
                key={breed.id}
                className="card-surface card-surface-hover flex flex-col overflow-hidden rounded-3xl"
              >
                <div className="relative h-52 bg-[#E9F2EC]">
                  <img
                    src={breed.image}
                    alt={breed.name}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-white/92 px-2.5 py-0.5 text-[11px] font-semibold text-[#14452F]">
                      {trOrigin(language, breed.origin)}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        breed.purpose === 'Dairy-oriented'
                          ? 'bg-[#14452F] text-white'
                          : breed.purpose === 'Draught'
                            ? 'bg-[#7A5438] text-white'
                            : 'bg-[#D99B26] text-[#1B2620]'
                      }`}
                    >
                      {trPurpose(language, breed.purpose)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-display text-xl font-semibold text-[#14452F]">
                        {v.displayName}
                      </h2>
                      <div className="text-xs text-[#56655D]">{v.altName}</div>
                    </div>
                    <span className="rounded-lg bg-[#FAF7F0] border border-[#E2DDD0] px-2 py-1 text-[10px] font-semibold text-[#56655D]">
                      {tr(language, 'heatToleranceLabel')}: {trHeat(language, breed.heatTolerance)}
                    </span>
                  </div>

                  <div className="mt-3 rounded-xl bg-[#E9F2EC]/70 px-3 py-2">
                    <div className="text-[10px] font-semibold uppercase tracking-wide text-[#2E7D4F]">
                      {tr(language, 'indicativeYieldRange')}
                    </div>
                    <div className="text-sm font-semibold text-[#14452F]">
                      {v.yieldRange}
                    </div>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-[#56655D]">
                    {v.yieldContext}
                  </p>

                  <div className="mt-3 text-xs text-[#1B2620]">
                    <span className="font-semibold text-[#56655D]">{tr(language, 'regionLabel')}:</span>{' '}
                    {v.region}
                  </div>
                  <div className="mt-1 text-xs text-[#1B2620]">
                    <span className="font-semibold text-[#56655D]">{tr(language, 'beginnerSuitabilityLabel')}:</span>{' '}
                    <span
                      className={
                        breed.beginnerSuitability === 'High'
                          ? 'font-semibold text-[#2E7D4F]'
                          : breed.beginnerSuitability === 'Moderate'
                            ? 'font-semibold text-[#B87E14]'
                            : 'font-semibold text-[#7A5438]'
                      }
                    >
                      {trSuitability(language, breed.beginnerSuitability)}
                    </span>
                  </div>

                  <div className="mt-auto flex items-center gap-2 pt-5">
                    <button
                      onClick={() => setSelectedBreed(breed)}
                      className="flex-1 rounded-xl bg-[#14452F] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#0D2F20] cursor-pointer"
                    >
                      {tr(language, 'viewFullProfile')}
                    </button>
                    <button
                      onClick={() => toggleCompare(breed.id)}
                      className={`rounded-xl border px-3 py-2.5 text-xs font-semibold cursor-pointer ${
                        isCompared
                          ? 'border-[#D99B26] bg-[#FDF4E3] text-[#1B2620]'
                          : 'border-[#E2DDD0] bg-white text-[#14452F] hover:bg-[#FAF7F0]'
                      }`}
                      title={isKn ? 'ಗರಿಷ್ಠ 3 ತಳಿಗಳನ್ನು ಹೋಲಿಸಿ' : 'Compare up to 3 breeds'}
                    >
                      {isCompared ? tr(language, 'selectedBtn') : tr(language, 'compareBtn')}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Breed Detail Modal */}
      {selectedBreed && selectedView && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D2F20]/55 p-4 backdrop-blur-xs"
          onClick={() => setSelectedBreed(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#E2DDD0] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-56 sm:h-64 bg-[#0D2F20]">
              <img
                src={selectedBreed.image}
                alt={selectedBreed.name}
                className="h-full w-full object-cover"
              />
              <button
                onClick={() => setSelectedBreed(null)}
                className="absolute right-4 top-4 rounded-full bg-white/90 p-2 text-[#14452F] shadow-md hover:bg-white cursor-pointer"
                aria-label={isKn ? 'ತಳಿ ವಿವರ ಮುಚ್ಚಿ' : 'Close breed profile'}
              >
                <X className="h-5 w-5" />
              </button>
              <div className="absolute bottom-4 left-5 right-5 rounded-2xl bg-[#0D2F20]/80 p-4 text-white backdrop-blur-xs">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                  <span className="rounded-full bg-[#D99B26] px-2.5 py-0.5 text-[#1B2620]">
                    {trPurpose(language, selectedBreed.purpose)}
                  </span>
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5">
                    {trOrigin(language, selectedBreed.origin)}
                  </span>
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5">
                    {tr(language, 'heatToleranceLabel')}: {trHeat(language, selectedBreed.heatTolerance)}
                  </span>
                </div>
                <h2 className="mt-1 font-display text-2xl font-semibold">
                  {selectedView.displayName} • {selectedView.altName}
                </h2>
              </div>
            </div>

            <div className="space-y-5 p-6">
              {selectedView.conservationNote && (
                <div className="flex items-start gap-2 rounded-xl bg-[#FDF4E3] border border-[#D99B26]/30 p-3 text-xs text-[#1B2620]">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#B87E14]" />
                  <span>{selectedView.conservationNote}</span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-[#E9F2EC] p-4">
                  <div className="text-[11px] font-semibold uppercase text-[#2E7D4F]">
                    {tr(language, 'indicativeYieldRange')}
                  </div>
                  <div className="mt-1 font-display text-lg font-semibold text-[#14452F]">
                    {selectedView.yieldRange}
                  </div>
                  <p className="mt-1 text-xs text-[#56655D]">{selectedView.yieldContext}</p>
                </div>
                <div className="rounded-2xl bg-[#FAF7F0] border border-[#E2DDD0] p-4">
                  <div className="text-[11px] font-semibold uppercase text-[#56655D]">
                    {isKn ? 'ಮೂಲ ಮತ್ತು ಕರ್ನಾಟಕ ಪ್ರದೇಶ' : 'Origin & Karnataka Region'}
                  </div>
                  <div className="mt-1 text-sm font-semibold text-[#14452F]">
                    {selectedView.originPlace}
                  </div>
                  <p className="mt-1 text-xs text-[#56655D]">{selectedView.region}</p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 text-sm">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[#2E7D4F]">
                    {isKn ? 'ಹವಾಮಾನ ಹೊಂದಾಣಿಕೆ' : 'Climate Suitability'}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#1B2620]">
                    {selectedView.climate}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[#2E7D4F]">
                    {isKn ? 'ಆಹಾರ ಮತ್ತು ನಿರ್ವಹಣೆ' : 'Feed & Maintenance'}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#1B2620]">
                    {selectedView.feed}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-[#2E7D4F]">
                  {isKn ? 'ಪ್ರಮುಖ ಲಕ್ಷಣಗಳು' : 'Key Characteristics'}
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-[#1B2620]">
                  {selectedView.characteristics.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#C6DCCD] bg-[#E9F2EC]/40 p-4">
                  <h3 className="text-xs font-semibold uppercase text-[#2E7D4F]">
                    {isKn ? 'ಅನುಕೂಲಗಳು' : 'Advantages'}
                  </h3>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#1B2620]">
                    {selectedView.advantages.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-[#E2DDD0] bg-[#FAF7F0] p-4">
                  <h3 className="text-xs font-semibold uppercase text-[#B43C2F]">
                    {isKn ? 'ಮಿತಿಗಳು' : 'Limitations'}
                  </h3>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#1B2620]">
                    {selectedView.limitations.map((l, i) => (
                      <li key={i}>{l}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] p-3.5 text-xs text-[#1B2620]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#14452F]" />
                <span>
                  <strong>
                    {tr(language, 'beginnerSuitabilityLabel')} ({trSuitability(language, selectedBreed.beginnerSuitability)}):
                  </strong>{' '}
                  {selectedView.beginnerNote}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2DDD0] pt-4 text-xs text-[#56655D]">
                <span>
                  {isKn ? 'ಮೂಲ' : 'Source'}: {selectedView.sourceName} • {tr(language, 'reviewedLabel')}: {selectedBreed.lastReviewed}
                </span>
                <a
                  href={selectedBreed.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#14452F] hover:underline"
                >
                  {isKn ? 'ಅಧಿಕೃತ ಉಲ್ಲೇಖ' : 'Official Reference'} <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Comparison Modal */}
      {compareOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D2F20]/55 p-4 backdrop-blur-xs"
          onClick={() => setCompareOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#E2DDD0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-[#14452F]">
                {isKn ? 'ತಳಿಗಳ ಪಕ್ಕ-ಪಕ್ಕದ ಹೋಲಿಕೆ' : 'Side-by-Side Breed Comparison'}
              </h2>
              <button
                onClick={() => setCompareOpen(false)}
                className="rounded-lg p-1.5 text-[#56655D] hover:bg-[#FAF7F0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2DDD0]">
                    <th className="py-3 pr-4 font-semibold text-[#56655D]">
                      {isKn ? 'ಗುಣಲಕ್ಷಣ' : 'Attribute'}
                    </th>
                    {comparedBreeds.map((b) => (
                      <th key={b.id} className="py-3 px-3 font-display text-base text-[#14452F]">
                        {isKn ? b.nameKn : b.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DDD0]">
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#56655D]">{tr(language, 'originLabel')}</td>
                    {comparedBreeds.map((b) => (
                      <td key={b.id} className="py-3 px-3">{trOrigin(language, b.origin)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#56655D]">
                      {isKn ? 'ಪ್ರಮುಖ ಉದ್ದೇಶ' : 'Primary Purpose'}
                    </td>
                    {comparedBreeds.map((b) => (
                      <td key={b.id} className="py-3 px-3 font-semibold">{trPurpose(language, b.purpose)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#56655D]">{tr(language, 'indicativeYieldRange')}</td>
                    {comparedBreeds.map((b) => (
                      <td key={b.id} className="py-3 px-3 text-[#2E7D4F] font-semibold">
                        {getBreedView(b).yieldRange}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#56655D]">{tr(language, 'heatToleranceLabel')}</td>
                    {comparedBreeds.map((b) => (
                      <td key={b.id} className="py-3 px-3">{trHeat(language, b.heatTolerance)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#56655D]">{tr(language, 'beginnerSuitabilityLabel')}</td>
                    {comparedBreeds.map((b) => (
                      <td key={b.id} className="py-3 px-3">{trSuitability(language, b.beginnerSuitability)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#56655D]">
                      {isKn ? 'ಆಹಾರ ಮತ್ತು ನಿರ್ವಹಣೆ' : 'Feed & Upkeep'}
                    </td>
                    {comparedBreeds.map((b) => (
                      <td key={b.id} className="py-3 px-3 leading-relaxed">{getBreedView(b).feed}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-[11px] text-[#56655D]">
              {isKn
                ? '*ಅಂದಾಜು ಹೋಲಿಕೆ ಮಾತ್ರ. ಗರಿಷ್ಠ ಇಳುವರಿ ಎಲ್ಲಾ ಹವಾಮಾನ ಅಥವಾ ನಿರ್ವಹಣೆಯಲ್ಲಿ ಒಂದೇ ರೀತಿ ಇರುತ್ತದೆ ಎಂದು ಭಾವಿಸಬೇಡಿ.'
                : '*Indicative comparison only. Do not assume maximum yield ranges apply equally in every climate or management system.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
