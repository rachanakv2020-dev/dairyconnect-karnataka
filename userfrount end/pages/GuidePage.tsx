import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BadgeIndianRupee,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Hammer,
  Lightbulb,
  MapPin,
  RotateCcw,
  SearchCheck,
} from 'lucide-react';
import { useApp } from '../../src/context/AppContext';
import { BEGINNER_GUIDE_STEPS } from '../../src/data/seedData';
import { GUIDE_STEP_KN } from '../../src/data/kannadaData';
import { tr } from '../../src/data/translations';

const iconMap: Record<string, React.ReactNode> = {
  BookOpen: <BookOpen className="h-5 w-5" />,
  MapPin: <MapPin className="h-5 w-5" />,
  Hammer: <Hammer className="h-5 w-5" />,
  SearchCheck: <SearchCheck className="h-5 w-5" />,
  Clock: <Clock className="h-5 w-5" />,
  BadgeIndianRupee: <BadgeIndianRupee className="h-5 w-5" />,
};

export const GuidePage: React.FC = () => {
  const { language, guideProgress, toggleGuideCheck, resetGuideProgress, setPage, setPlannerOpen } = useApp();
  const [activeStep, setActiveStep] = useState<number>(1);

  const validChecklistIds = useMemo(
    () => BEGINNER_GUIDE_STEPS.flatMap((s) => s.checklist.map((c) => c.id)),
    [],
  );
  const totalItems = validChecklistIds.length;
  const completedItems = validChecklistIds.filter((id) => guideProgress[id]).length;
  const pct = Math.round((completedItems / Math.max(1, totalItems)) * 100);

  const currentStep = BEGINNER_GUIDE_STEPS.find((s) => s.id === activeStep) ?? BEGINNER_GUIDE_STEPS[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-5 rounded-3xl border border-[#C6DCCD] bg-[#14452F] p-7 text-white sm:p-10 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl space-y-2">
          <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D99B26]">
            {tr(language, 'guideEyebrow')}
          </div>
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">
            {tr(language, 'guideTitle')}
          </h1>
          <p className="text-sm text-[#E9F2EC]/90">
            {tr(language, 'guideSubtitle')}
          </p>
        </div>

        <div className="shrink-0 rounded-2xl bg-white/10 p-5 backdrop-blur-xs min-w-[235px]">
          <div className="flex items-center justify-between text-xs text-[#C6DCCD]">
            <span>{tr(language, 'readinessProgress')}</span>
            <span className="font-semibold text-[#D99B26]">{pct}%</span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-[#D99B26] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-white">
            <span data-testid="guide-progress-count">
              {completedItems} / {totalItems} {tr(language, 'milestonesCompleted')}
            </span>
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-2 text-[10px] text-[#C6DCCD]">
            <span>{tr(language, 'savedInBrowser')}</span>
            {completedItems > 0 && (
              <button
                onClick={resetGuideProgress}
                className="inline-flex items-center gap-1 rounded-md border border-white/20 px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-white/10 cursor-pointer"
              >
                <RotateCcw className="h-2.5 w-2.5" /> {tr(language, 'resetProgress')}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Step Selector + Detail */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-4">
          {BEGINNER_GUIDE_STEPS.map((step) => {
            const done = step.checklist.filter((c) => guideProgress[c.id]).length;
            const active = step.id === activeStep;
            return (
              <button
                key={step.id}
                onClick={() => setActiveStep(step.id)}
                className={`flex w-full items-center gap-3.5 rounded-2xl border p-4 text-left transition cursor-pointer ${
                  active
                    ? 'border-[#14452F] bg-[#14452F] text-white shadow-md'
                    : 'border-[#E2DDD0] bg-white text-[#1B2620] hover:border-[#2E7D4F] hover:bg-[#E9F2EC]/50'
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    active ? 'bg-[#D99B26] text-[#1B2620]' : 'bg-[#E9F2EC] text-[#14452F]'
                  }`}
                >
                  {iconMap[step.icon]}
                </div>
                <div className="min-w-0 flex-1">
                  <div className={`text-[11px] font-semibold uppercase tracking-wide ${active ? 'text-[#D99B26]' : 'text-[#2E7D4F]'}`}>
                    {language === 'kn' ? `ಹಂತ ${step.id}` : `Step ${step.id}`} • {done}/{step.checklist.length} {tr(language, 'doneLabel')}
                  </div>
                  <div className="truncate text-sm font-semibold">
                    {language === 'kn' ? step.titleKn : step.title}
                  </div>
                </div>
              </button>
            );
          })}

          <button
            onClick={() => setPlannerOpen(true)}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#D99B26] px-4 py-3 text-sm font-semibold text-[#1B2620] hover:bg-[#c58a1c] cursor-pointer"
          >
            {tr(language, 'launchPlannerCTA')} <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Active Step Detail */}
        <div className="card-surface rounded-3xl p-6 sm:p-8 lg:col-span-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2DDD0] pb-4">
            <div>
              <span className="rounded-full bg-[#E9F2EC] px-3 py-1 text-xs font-semibold text-[#14452F]">
                {language === 'kn' ? `ಹಂತ ${currentStep.id}` : `Step ${currentStep.id}`} •{' '}
                {language === 'kn'
                  ? (GUIDE_STEP_KN[currentStep.id]?.duration ?? currentStep.duration)
                  : currentStep.duration}
              </span>
              <h2 className="mt-2 font-display text-2xl font-semibold text-[#14452F] sm:text-3xl">
                {language === 'kn' ? currentStep.titleKn : currentStep.title}
              </h2>
              <p className="mt-1.5 text-sm text-[#56655D]">
                {language === 'kn' ? currentStep.summaryKn : currentStep.summary}
              </p>
            </div>
          </div>

          {/* Key Learnings */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2E7D4F]">
              {tr(language, 'keyPracticalPoints')}
            </h3>
            <ul className="mt-3 space-y-2.5">
              {(language === 'kn'
                ? (GUIDE_STEP_KN[currentStep.id]?.keyPoints ?? currentStep.keyPoints)
                : currentStep.keyPoints
              ).map((pt, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-xl bg-[#FAF7F0] px-4 py-3 text-sm text-[#1B2620]"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#14452F] text-[10px] font-bold text-white">
                    {idx + 1}
                  </span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Checklist */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2E7D4F]">
              {tr(language, 'actionableChecklist')}
            </h3>
            <div className="mt-3 space-y-2">
              {currentStep.checklist.map((item) => {
                const checked = !!guideProgress[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => toggleGuideCheck(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition cursor-pointer ${
                      checked
                        ? 'border-[#2E7D4F] bg-[#E9F2EC] text-[#14452F]'
                        : 'border-[#E2DDD0] bg-white text-[#1B2620] hover:bg-[#FAF7F0]'
                    }`}
                  >
                    {checked ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-[#2E7D4F]" />
                    ) : (
                      <Circle className="h-5 w-5 shrink-0 text-[#829088]" />
                    )}
                    <span className={checked ? 'line-through opacity-80' : ''}>
                      {language === 'kn' ? item.labelKn : item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tip */}
          <div className="flex items-start gap-3 rounded-2xl border border-[#D99B26]/40 bg-[#FDF4E3] p-4">
            <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-[#B87E14]" />
            <div className="text-sm text-[#1B2620]">
              <strong className="text-[#B87E14]">{tr(language, 'beginnerTip')}</strong>{' '}
              {language === 'kn'
                ? (GUIDE_STEP_KN[currentStep.id]?.tip ?? currentStep.tip)
                : currentStep.tip}
            </div>
          </div>

          {/* Next / Cross links */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2DDD0] pt-4">
            <div className="flex flex-wrap gap-2">
              {currentStep.id === 2 && (
                <button
                  onClick={() => setPage('shed')}
                  className="rounded-xl border border-[#14452F] px-3.5 py-2 text-xs font-semibold text-[#14452F] hover:bg-[#E9F2EC] cursor-pointer"
                >
                  {language === 'kn' ? '3D ಕೊಟ್ಟಿಗೆ ವಿನ್ಯಾಸಕ ತೆರೆಯಿರಿ →' : 'Open 3D Cow Shed Designer →'}
                </button>
              )}
              {currentStep.id === 4 && (
                <button
                  onClick={() => setPage('breeds')}
                  className="rounded-xl border border-[#14452F] px-3.5 py-2 text-xs font-semibold text-[#14452F] hover:bg-[#E9F2EC] cursor-pointer"
                >
                  {language === 'kn' ? 'ಕರ್ನಾಟಕದ ತಳಿಗಳನ್ನು ಹೋಲಿಸಿ →' : 'Compare Karnataka Breeds →'}
                </button>
              )}
              {currentStep.id === 5 && (
                <button
                  onClick={() => setPage('feed')}
                  className="rounded-xl border border-[#14452F] px-3.5 py-2 text-xs font-semibold text-[#14452F] hover:bg-[#E9F2EC] cursor-pointer"
                >
                  {language === 'kn' ? 'ಆಹಾರ ಮತ್ತು ರೇಷನ್ ಸಾಧನ ನೋಡಿ →' : 'Check Feeding & Ration Tool →'}
                </button>
              )}
              {currentStep.id === 6 && (
                <button
                  onClick={() => setPage('calculator')}
                  className="rounded-xl border border-[#14452F] px-3.5 py-2 text-xs font-semibold text-[#14452F] hover:bg-[#E9F2EC] cursor-pointer"
                >
                  {language === 'kn' ? 'ಲಾಭ ಲೆಕ್ಕಾಚಾರ ತೆರೆಯಿರಿ →' : 'Open Profit Calculator →'}
                </button>
              )}
            </div>

            <div className="flex gap-2">
              {activeStep > 1 && (
                <button
                  onClick={() => setActiveStep((v) => v - 1)}
                  className="rounded-xl border border-[#E2DDD0] px-4 py-2 text-sm font-medium text-[#1B2620] hover:bg-[#FAF7F0] cursor-pointer"
                >
                  {tr(language, 'previousStep')}
                </button>
              )}
              {activeStep < 6 && (
                <button
                  onClick={() => setActiveStep((v) => v + 1)}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#14452F] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0D2F20] cursor-pointer"
                >
                  {tr(language, 'nextStep')} <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
