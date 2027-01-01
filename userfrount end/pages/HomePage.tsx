import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Box,
  Calculator,
  CheckCircle2,
  Droplets,
  HeartPulse,
  Landmark,
  MapPin,
  Pause,
  Play,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Sprout,
  WifiOff,
  X,
} from 'lucide-react';
import { useApp } from '../../src/context/AppContext';
import { AsciiRain, AsciiStreamMode } from '../../src/components/AsciiRain';
import { BEGINNER_GUIDE_STEPS, KARNATAKA_DISTRICTS } from '../../src/data/seedData';
import { BREED_KN, DISTRICT_INFO_KN, GUIDE_STEP_KN, SCHEME_KN } from '../../src/data/kannadaData';
import {
  tr,
  trDistrict,
  trHeat,
  trOrigin,
  trPurpose,
  trSchemeStatus,
  trSchemeType,
  trVideoCat,
  trZone,
} from '../../src/data/translations';

export const HomePage: React.FC = () => {
  const {
    language,
    setPage,
    selectedDistrict,
    setSelectedDistrict,
    setPlannerOpen,
    breeds,
    schemes,
    videos,
    guideProgress,
    lowBandwidth,
  } = useApp();

  const district = useMemo(
    () => KARNATAKA_DISTRICTS.find((d) => d.name === selectedDistrict) ?? KARNATAKA_DISTRICTS[0],
    [selectedDistrict],
  );

  const featuredBreeds = useMemo(() => {
    const picks = ['hallikar', 'gir', 'jersey-cross', 'hf-cross'];
    return picks.map((id) => breeds.find((b) => b.id === id)).filter(Boolean);
  }, [breeds]);

  const approvedVideos = useMemo(
    () => videos.filter((v) => v.status === 'Approved').slice(0, 3),
    [videos],
  );

  // Count strictly against valid checklist item IDs so total/done is always accurate
  const validChecklistIds = useMemo(
    () => BEGINNER_GUIDE_STEPS.flatMap((s) => s.checklist.map((c) => c.id)),
    [],
  );
  const totalChecklist = validChecklistIds.length;
  const doneChecklist = validChecklistIds.filter((id) => guideProgress[id]).length;

  // Interactive ASCII Rain controls (Hero + 3D Shed Banner backdrop)
  const CHARSET_PRESETS = {
    karnataka: '01ಅಆಇಈಕಖಗಘಚಜತದನಪಬಮಯರಲವಶಸಹL₹%•+=',
    dairy: '01L₹%•+*/=MILKFATSNF',
    matrix: '0123456789ABCDEF@#$%&*+=-',
    binary: '01',
  };
  const [rainOpen, setRainOpen] = useState(false);
  const [rainEnabled, setRainEnabled] = useState(true);
  const [rainSpeed, setRainSpeed] = useState(0.75);
  const [rainAngle, setRainAngle] = useState(6);
  const [rainDensity, setRainDensity] = useState(0.62);
  const [rainShuffle, setRainShuffle] = useState(true);
  const [rainMode, setRainMode] = useState<AsciiStreamMode>('burnout');
  const [rainCharset, setRainCharset] = useState(CHARSET_PRESETS.karnataka);

  return (
    <div className="space-y-16 sm:space-y-20">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#0D2F20]">
        <div className="absolute inset-0">
          {!lowBandwidth && (
            <img
              src="/images/hero.jpg"
              alt="Clean modern dairy farm in rural Karnataka at sunrise"
              className="h-full w-full object-cover object-center opacity-40"
            />
          )}
          {/* Subtle Matrix-style ASCII Rain layered harmoniously with forest-green & harvest-gold palette */}
          {rainEnabled && !lowBandwidth && (
            <div className="absolute inset-0">
              <AsciiRain
                speed={rainSpeed}
                angle={rainAngle}
                density={rainDensity}
                charset={rainCharset}
                shuffle={rainShuffle}
                streamMode={rainMode}
                fontSize={15}
                headColor="#FFE8A8"
                glowColor="#D99B26"
                tailRgb="79, 161, 113"
                opacity={0.5}
              />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0D2F20]/94 via-[#0D2F20]/75 to-[#0D2F20]/38" />
        </div>

        {/* Compact floating ASCII Rain Controls toggle */}
        {!lowBandwidth && (
          <div className="absolute right-4 top-4 z-20 sm:right-6">
            <button
              type="button"
              onClick={() => setRainOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#0D2F20]/75 px-3 py-1.5 text-[11px] font-semibold text-[#FDF4E3] backdrop-blur-md hover:border-[#D99B26] hover:bg-[#14452F]/90 transition-colors cursor-pointer"
              aria-expanded={rainOpen}
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#D99B26]" />
              <span>{language === 'kn' ? 'ASCII ಮಳೆ ನಿಯಂತ್ರಣ' : 'ASCII Rain'}</span>
            </button>

            {rainOpen && (
              <div className="mt-2 w-72 rounded-2xl border border-[#4fa171]/40 bg-[#0D2F20]/95 p-4 text-xs text-[#E9F2EC] shadow-2xl backdrop-blur-md space-y-3">
                <div className="flex items-center justify-between border-b border-white/15 pb-2">
                  <span className="font-semibold text-[#FDF4E3]">
                    {language === 'kn' ? 'ASCII ಮಳೆ ಸೆಟ್ಟಿಂಗ್‌ಗಳು' : 'ASCII Rain Controls'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setRainEnabled((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-md border border-white/20 px-2 py-0.5 text-[10px] font-semibold hover:bg-white/10 cursor-pointer"
                    >
                      {rainEnabled ? <Pause className="h-2.5 w-2.5" /> : <Play className="h-2.5 w-2.5" />}
                      {rainEnabled ? (language === 'kn' ? 'ನಿಲ್ಲಿಸಿ' : 'Pause') : language === 'kn' ? 'ಚಾಲನೆ' : 'Play'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRainOpen(false)}
                      className="rounded-md p-0.5 text-[#C6DCCD] hover:bg-white/10 cursor-pointer"
                      aria-label="Close ASCII Rain controls"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <label className="block space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span>{language === 'kn' ? 'ವೇಗ' : 'Fall Speed'}</span>
                    <span className="font-semibold text-[#D99B26]">{rainSpeed.toFixed(2)}×</span>
                  </div>
                  <input
                    type="range"
                    min={0.2}
                    max={2.6}
                    step={0.05}
                    value={rainSpeed}
                    onChange={(e) => setRainSpeed(Number(e.target.value))}
                    className="w-full accent-[#D99B26]"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span>{language === 'kn' ? 'ಕೋನ' : 'Fall Angle'}</span>
                    <span className="font-semibold text-[#D99B26]">{rainAngle}°</span>
                  </div>
                  <input
                    type="range"
                    min={-30}
                    max={30}
                    step={1}
                    value={rainAngle}
                    onChange={(e) => setRainAngle(Number(e.target.value))}
                    className="w-full accent-[#D99B26]"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span>{language === 'kn' ? 'ಸಾಂದ್ರತೆ' : 'Column Density'}</span>
                    <span className="font-semibold text-[#D99B26]">{Math.round(rainDensity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.2}
                    max={1}
                    step={0.05}
                    value={rainDensity}
                    onChange={(e) => setRainDensity(Number(e.target.value))}
                    className="w-full accent-[#D99B26]"
                  />
                </label>

                <div className="space-y-1">
                  <span className="text-[11px]">{language === 'kn' ? 'ಧಾರಾ ಕ್ರಮ' : 'Stream Behavior'}</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setRainMode('cross')}
                      className={`rounded-lg border px-2 py-1 text-[10px] font-semibold cursor-pointer ${
                        rainMode === 'cross'
                          ? 'border-[#D99B26] bg-[#D99B26] text-[#1B2620]'
                          : 'border-white/20 text-[#E9F2EC] hover:bg-white/10'
                      }`}
                    >
                      {language === 'kn' ? 'ಪೂರ್ಣ ಪರದೆ' : 'Cross Frame'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRainMode('burnout')}
                      className={`rounded-lg border px-2 py-1 text-[10px] font-semibold cursor-pointer ${
                        rainMode === 'burnout'
                          ? 'border-[#D99B26] bg-[#D99B26] text-[#1B2620]'
                          : 'border-white/20 text-[#E9F2EC] hover:bg-white/10'
                      }`}
                    >
                      {language === 'kn' ? 'ಮಾಸಿ ಮರುಹುಟ್ಟು' : 'Burn & Respawn'}
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px]">{language === 'kn' ? 'ಅಕ್ಷರ ಸಮೂಹ' : 'Character Set'}</span>
                  <div className="flex flex-wrap gap-1">
                    {(
                      [
                        { key: 'karnataka', label: 'EN+ಕನ್ನಡ' },
                        { key: 'dairy', label: 'Dairy' },
                        { key: 'matrix', label: 'Classic' },
                        { key: 'binary', label: '0/1' },
                      ] as const
                    ).map((p) => (
                      <button
                        key={p.key}
                        type="button"
                        onClick={() => setRainCharset(CHARSET_PRESETS[p.key])}
                        className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                          rainCharset === CHARSET_PRESETS[p.key]
                            ? 'border-[#4fa171] bg-[#2E7D4F] text-white'
                            : 'border-white/20 text-[#C6DCCD] hover:bg-white/10'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                  <input
                    value={rainCharset}
                    onChange={(e) => setRainCharset(e.target.value)}
                    placeholder="Custom characters..."
                    aria-label="Custom ASCII rain characters"
                    className="mt-1 w-full rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] text-white placeholder-[#C6DCCD]/60 focus:border-[#D99B26] focus:outline-none"
                  />
                </div>

                <label className="flex items-center justify-between pt-0.5 text-[11px] cursor-pointer">
                  <span>{language === 'kn' ? 'ನೇರ ಅಕ್ಷರ ಬದಲಾವಣೆ' : 'Live Glyph Shuffling'}</span>
                  <input
                    type="checkbox"
                    checked={rainShuffle}
                    onChange={(e) => setRainShuffle(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#D99B26]"
                  />
                </label>
              </div>
            )}
          </div>
        )}

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:py-28">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D99B26]/50 bg-[#14452F]/80 px-3.5 py-1.5 text-xs font-semibold text-[#FDF4E3] backdrop-blur-xs">
              <Sprout className="h-3.5 w-3.5 text-[#D99B26]" />
              <span>{tr(language, 'heroBadge')}</span>
            </div>

            <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
              {tr(language, 'heroTitle')}
            </h1>

            <p className="text-base leading-relaxed text-[#E9F2EC]/90 sm:text-lg">
              {tr(language, 'heroSubtitle')}
            </p>

            {/* Clear CTA hierarchy: 1 Primary, 1 Secondary, 1 Tertiary link */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => setPage('guide')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#D99B26] px-6 py-3.5 text-sm font-semibold text-[#1B2620] shadow-lg hover:bg-[#c58a1c] transition-colors cursor-pointer"
              >
                <BookOpen className="h-4 w-4" />
                {tr(language, 'ctaStartLearning')}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => setPage('breeds')}
                className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xs hover:bg-white/20 transition-colors cursor-pointer"
              >
                {tr(language, 'ctaExploreBreeds')}
              </button>
              <button
                onClick={() => setPage('shed')}
                className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-semibold text-[#FDF4E3] underline decoration-[#D99B26]/80 underline-offset-4 hover:text-[#D99B26] transition-colors cursor-pointer"
              >
                <Box className="h-4 w-4 text-[#D99B26]" />
                {tr(language, 'ctaView3DShed')}
              </button>
            </div>
          </div>

          {/* Quick Action Strip */}
          <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <button
              onClick={() => setPlannerOpen(true)}
              className="group flex items-center justify-between rounded-2xl border border-white/15 bg-white/10 p-4 text-left backdrop-blur-md transition hover:bg-white/18 cursor-pointer"
            >
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#D99B26]">
                  {tr(language, 'homeQuickInteractive')}
                </div>
                <div className="mt-0.5 text-sm font-semibold text-white">
                  {tr(language, 'ctaOpenPlanner')}
                </div>
              </div>
              <Sparkles className="h-5 w-5 shrink-0 text-[#D99B26] transition group-hover:scale-110" />
            </button>

            <button
              onClick={() => setPage('calculator')}
              className="group flex items-center justify-between rounded-2xl border border-white/15 bg-white/10 p-4 text-left backdrop-blur-md transition hover:bg-white/18 cursor-pointer"
            >
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#C6DCCD]">
                  {tr(language, 'homeQuickFinancial')}
                </div>
                <div className="mt-0.5 text-sm font-semibold text-white">
                  {tr(language, 'homeQuickCalcTitle')}
                </div>
              </div>
              <Calculator className="h-5 w-5 shrink-0 text-[#C6DCCD]" />
            </button>

            <button
              onClick={() => setPage('guide')}
              className="group flex items-center justify-between rounded-2xl border border-white/15 bg-white/10 p-4 text-left backdrop-blur-md transition hover:bg-white/18 cursor-pointer"
            >
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#C6DCCD]">
                  {tr(language, 'homeQuickProgress')}
                </div>
                <div className="mt-0.5 text-sm font-semibold text-white">
                  {doneChecklist} / {totalChecklist} {tr(language, 'homeQuickChecklist')}
                </div>
              </div>
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#4fa171]" />
            </button>

            {/* Selectable District Card */}
            <div className="flex flex-col justify-between gap-1.5 rounded-2xl border border-[#4fa171]/50 bg-[#14452F]/85 p-4 text-left backdrop-blur-md">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="home-district-select"
                  className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#D99B26]"
                >
                  <MapPin className="h-3 w-3 shrink-0" />
                  <span>{trDistrict(language, district.name)} ({trZone(language, district.zone)})</span>
                </label>
              </div>
              <select
                id="home-district-select"
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                aria-label={tr(language, 'homeSelectDistrictHint')}
                className="w-full rounded-lg border border-[#4fa171]/40 bg-[#0D2F20]/80 px-2.5 py-1.5 text-xs font-semibold text-white focus:border-[#D99B26] focus:outline-none cursor-pointer"
              >
                {KARNATAKA_DISTRICTS.map((d) => (
                  <option key={d.name} value={d.name} className="bg-[#0D2F20] text-white">
                    {trDistrict(language, d.name)} — {trZone(language, d.zone)}
                  </option>
                ))}
              </select>
              <div className="text-[11px] leading-snug text-[#E9F2EC]/90 line-clamp-2">
                {language === 'kn'
                  ? (DISTRICT_INFO_KN[district.name]?.recommendedFocus ?? district.recommendedFocus)
                  : district.recommendedFocus}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6-STEP ROADMAP */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2E7D4F]">
              {tr(language, 'roadmapEyebrow')}
            </span>
            <h2 className="mt-1 font-display text-3xl font-semibold text-[#14452F] sm:text-4xl">
              {tr(language, 'roadmapTitle')}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#56655D]">
              {tr(language, 'roadmapSubtitle')}
            </p>
          </div>
          <button
            onClick={() => setPage('guide')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14452F] hover:text-[#2E7D4F] cursor-pointer"
          >
            {tr(language, 'openFullChecklist')} <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BEGINNER_GUIDE_STEPS.map((step) => {
            const checkedCount = step.checklist.filter((c) => guideProgress[c.id]).length;
            return (
              <button
                key={step.id}
                onClick={() => setPage('guide')}
                className="card-surface card-surface-hover flex flex-col justify-between rounded-2xl p-5 text-left cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#E9F2EC] font-display text-base font-semibold text-[#14452F]">
                      0{step.id}
                    </span>
                    <span className="rounded-full bg-[#FAF7F0] border border-[#E2DDD0] px-2.5 py-1 text-[11px] font-medium text-[#56655D]">
                      {language === 'kn' ? (GUIDE_STEP_KN[step.id]?.duration ?? step.duration) : step.duration}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-[#14452F]">
                    {language === 'kn' ? step.titleKn : step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#56655D]">
                    {language === 'kn' ? step.summaryKn : step.summary}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#E2DDD0] pt-3 text-xs">
                  <span className="font-medium text-[#2E7D4F]">
                    {checkedCount}/{step.checklist.length} {tr(language, 'doneLabel')}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#14452F]">
                    {tr(language, 'learnLabel')} <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3D SHED PREVIEW FEATURE BANNER */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-[#C6DCCD] bg-[#14452F] text-white shadow-xl">
          {rainEnabled && !lowBandwidth && (
            <div className="absolute inset-y-0 left-0 w-full lg:w-1/2">
              <AsciiRain
                speed={rainSpeed * 0.8}
                angle={rainAngle}
                density={Math.min(0.7, rainDensity * 0.8)}
                charset={rainCharset}
                shuffle={rainShuffle}
                streamMode={rainMode}
                fontSize={13}
                headColor="#FFE8A8"
                glowColor="#D99B26"
                tailRgb="125, 198, 152"
                opacity={0.28}
              />
            </div>
          )}
          <div className="relative grid items-center lg:grid-cols-12">
            <div className="space-y-5 p-8 sm:p-10 lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#D99B26]/20 px-3 py-1 text-xs font-semibold text-[#FDF4E3]">
                <Box className="h-3.5 w-3.5 text-[#D99B26]" />
                {tr(language, 'shedPreviewBadge')}
              </div>
              <h2 className="font-display text-3xl font-semibold leading-tight sm:text-4xl">
                {tr(language, 'shedPreviewTitle')}
              </h2>
              <p className="text-sm leading-relaxed text-[#E9F2EC]/90 sm:text-base">
                {tr(language, 'shedPreviewSubtitle')}
              </p>
              <div className="grid grid-cols-3 gap-3 pt-1 text-center">
                <div className="rounded-xl bg-white/10 p-3">
                  <div className="font-display text-lg font-semibold text-[#D99B26]">2–5</div>
                  <div className="text-[11px] text-[#C6DCCD]">{tr(language, 'shedStarterLabel')}</div>
                </div>
                <div className="rounded-xl bg-white/10 p-3">
                  <div className="font-display text-lg font-semibold text-[#D99B26]">5–15</div>
                  <div className="text-[11px] text-[#C6DCCD]">{tr(language, 'shedGrowingLabel')}</div>
                </div>
                <div className="rounded-xl bg-white/10 p-3">
                  <div className="font-display text-lg font-semibold text-[#D99B26]">15–30</div>
                  <div className="text-[11px] text-[#C6DCCD]">{tr(language, 'shedCommercialLabel')}</div>
                </div>
              </div>
              <button
                onClick={() => setPage('shed')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#D99B26] px-5 py-3 text-sm font-semibold text-[#1B2620] hover:bg-[#c58a1c] transition-colors cursor-pointer"
              >
                <Box className="h-4 w-4" />
                {tr(language, 'launch3DShed')}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="relative h-72 lg:col-span-6 lg:h-full bg-[#0D2F20]">
              {!lowBandwidth ? (
                <img
                  src="/images/shed-interior.jpg"
                  alt="Clean cross-ventilated Indian dairy cow shed interior"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[260px] items-center justify-center p-6 text-center text-xs text-[#C6DCCD]">
                  <div className="space-y-2">
                    <WifiOff className="mx-auto h-6 w-6 text-[#D99B26]" />
                    <p>{tr(language, 'lowBandwidthHomeNotice')}</p>
                  </div>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D2F20]/70 via-transparent to-transparent lg:bg-gradient-to-l" />
              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap gap-2">
                {[
                  tr(language, 'shedTagEastWest'),
                  tr(language, 'shedTagRidge'),
                  tr(language, 'shedTagSlope'),
                  tr(language, 'shedTag2D'),
                ].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-[#0D2F20]/80 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED BREEDS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2E7D4F]">
              {tr(language, 'featuredBreedsEyebrow')}
            </span>
            <h2 className="mt-1 font-display text-3xl font-semibold text-[#14452F] sm:text-4xl">
              {tr(language, 'featuredBreedsTitle')}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#56655D]">
              {tr(language, 'featuredBreedsSubtitle')}
            </p>
          </div>
          <button
            onClick={() => setPage('breeds')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#14452F] px-4 py-2 text-sm font-semibold text-[#14452F] hover:bg-[#E9F2EC] cursor-pointer"
          >
            {tr(language, 'viewAllBreeds')} ({breeds.length})
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredBreeds.map((breed) =>
            breed ? (
              <div
                key={breed.id}
                onClick={() => setPage('breeds')}
                className="card-surface card-surface-hover overflow-hidden rounded-2xl cursor-pointer flex flex-col"
              >
                <div className="relative h-44 overflow-hidden bg-[#E9F2EC]">
                  {!lowBandwidth ? (
                    <img
                      src={breed.image}
                      alt={breed.name}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#E9F2EC] text-[11px] font-medium text-[#56655D]">
                      {tr(language, 'lowBandwidthHomeNotice')}
                    </div>
                  )}
                  <div className="absolute left-3 top-3 flex gap-1.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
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
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-[#14452F]">
                      {language === 'kn' ? breed.nameKn : breed.name}
                    </h3>
                    <span className="text-[11px] font-medium text-[#56655D]">
                      {trOrigin(language, breed.origin)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-[#2E7D4F]">
                    {language === 'kn'
                      ? (BREED_KN[breed.id]?.yieldRangeLitresPerDay ?? breed.yieldRangeKn ?? breed.yieldRangeLitresPerDay)
                      : breed.yieldRangeLitresPerDay}
                  </p>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#56655D]">
                    {language === 'kn'
                      ? (BREED_KN[breed.id]?.yieldContext ?? breed.yieldContextKn ?? breed.yieldContext)
                      : breed.yieldContext}
                  </p>
                  <div className="mt-auto pt-3 text-[11px] font-medium text-[#56655D]">
                    {tr(language, 'heatToleranceLabel')}:{' '}
                    <strong className="text-[#1B2620]">{trHeat(language, breed.heatTolerance)}</strong>
                  </div>
                </div>
              </div>
            ) : null,
          )}
        </div>
      </section>

      {/* FEEDING & HEALTHCARE HIGHLIGHTS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-8">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2E7D4F]">
            {tr(language, 'dailyCareEyebrow')}
          </span>
          <h2 className="mt-1 font-display text-3xl font-semibold text-[#14452F] sm:text-4xl">
            {tr(language, 'highlightsTitle')}
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#56655D]">
            {tr(language, 'highlightsSubtitle')}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="card-surface rounded-3xl p-7 flex flex-col justify-between">
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E9F2EC] text-[#2E7D4F]">
                <Droplets className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display text-2xl font-semibold text-[#14452F]">
                {tr(language, 'homeFeedCardTitle')}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#56655D]">
                {tr(language, 'homeFeedCardBody')}
              </p>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2DDD0] pt-4">
              <span className="text-xs text-[#56655D]">{tr(language, 'homeFeedDisclaimer')}</span>
              <button
                onClick={() => setPage('feed')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14452F] hover:text-[#2E7D4F] cursor-pointer"
              >
                {tr(language, 'openFeedGuide')} <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="card-surface rounded-3xl p-7 flex flex-col justify-between">
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDF4E3] text-[#B87E14]">
                <HeartPulse className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display text-2xl font-semibold text-[#14452F]">
                {tr(language, 'homeHealthCardTitle')}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#56655D]">
                {tr(language, 'homeHealthCardBody')}
              </p>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2DDD0] pt-4">
              <span className="inline-flex items-center gap-1 text-xs text-[#B43C2F] font-medium">
                <ShieldAlert className="h-3.5 w-3.5" /> {tr(language, 'homeHealthDisclaimer')}
              </span>
              <button
                onClick={() => setPage('health')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14452F] hover:text-[#2E7D4F] cursor-pointer"
              >
                {tr(language, 'openHealthGuide')} <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SCHEMES + FARMER STORIES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-16">
        {/* Schemes */}
        <div className="rounded-3xl border border-[#E2DDD0] bg-[#F2ECE0]/70 p-6 sm:p-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#B87E14]">
                <Landmark className="h-4 w-4" /> {tr(language, 'schemesEyebrow')}
              </div>
              <h2 className="mt-1 font-display text-3xl font-semibold text-[#14452F]">
                {tr(language, 'schemesHighlightTitle')}
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-[#56655D]">
                {tr(language, 'schemesHighlightSubtitle')}
              </p>
            </div>
            <button
              onClick={() => setPage('schemes')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#14452F] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0D2F20] cursor-pointer"
            >
              {tr(language, 'viewAllSchemes')} <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {schemes.slice(0, 3).map((s) => (
              <div key={s.id} className="card-surface rounded-2xl p-5 flex flex-col">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#E9F2EC] px-2.5 py-0.5 text-[10px] font-semibold text-[#14452F]">
                    {trSchemeType(language, s.type)}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                      s.status === 'Active'
                        ? 'bg-[#E9F2EC] text-[#2E7D4F]'
                        : 'bg-[#FDF4E3] text-[#B87E14]'
                    }`}
                  >
                    {trSchemeStatus(language, s.status)}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-lg font-semibold text-[#14452F]">
                  {language === 'kn' ? s.nameKn : s.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#56655D] line-clamp-3">
                  {language === 'kn'
                    ? (SCHEME_KN[s.id]?.purpose ?? s.purposeKn ?? s.purpose)
                    : s.purpose}
                </p>
                <div className="mt-auto pt-4 flex items-center justify-between text-[11px] text-[#56655D]">
                  <span>{tr(language, 'reviewedLabel')}: {s.lastVerified}</span>
                  <button
                    onClick={() => setPage('schemes')}
                    className="font-semibold text-[#14452F] hover:underline cursor-pointer"
                  >
                    {tr(language, 'detailsArrow')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Farmer Stories */}
        <div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2E7D4F]">
                {tr(language, 'storiesEyebrow')}
              </span>
              <h2 className="mt-1 font-display text-3xl font-semibold text-[#14452F]">
                {tr(language, 'storiesTitle')}
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-[#56655D]">
                {tr(language, 'storiesSubtitle')}
              </p>
            </div>
            <button
              onClick={() => setPage('videos')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14452F] hover:text-[#2E7D4F] cursor-pointer"
            >
              {tr(language, 'viewAllStories')} <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {approvedVideos.map((vid) => (
              <div
                key={vid.id}
                onClick={() => setPage('videos')}
                className="card-surface card-surface-hover overflow-hidden rounded-2xl cursor-pointer flex flex-col"
              >
                <div className="relative h-44 bg-[#0D2F20]">
                  {!lowBandwidth ? (
                    <img
                      src={vid.thumbnail}
                      alt={vid.title}
                      className="h-full w-full object-cover opacity-90"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-[#14452F] px-4 text-center text-[11px] font-medium text-[#C6DCCD]">
                      <WifiOff className="h-4 w-4 text-[#D99B26]" />
                      <span>{tr(language, 'lowBandwidthHomeNotice')}</span>
                    </div>
                  )}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#D99B26]/95 text-[#1B2620] shadow-lg">
                      <Play className="ml-0.5 h-5 w-5" />
                    </div>
                  </div>
                  <span className="absolute bottom-2.5 right-2.5 rounded-md bg-[#0D2F20]/80 px-2 py-0.5 text-[11px] font-medium text-white">
                    {vid.duration}
                  </span>
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold text-[#14452F]">
                    {trDistrict(language, vid.district)}
                  </span>
                </div>
                <div className="p-4 flex flex-1 flex-col">
                  <div className="text-[11px] font-semibold text-[#2E7D4F]">
                    {trVideoCat(language, vid.category)}
                  </div>
                  <h3 className="mt-1 font-display text-base font-semibold text-[#14452F] leading-snug">
                    {language === 'kn' && vid.titleKn ? vid.titleKn : vid.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#56655D] line-clamp-2">
                    {language === 'kn' && vid.descriptionKn ? vid.descriptionKn : vid.description}
                  </p>
                  {vid.isIllustrativeTemplate && (
                    <div className="mt-auto pt-3 text-[10px] font-medium text-[#B87E14]">
                      {tr(language, 'sampleTemplateLabel')}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
