import React, { Component, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Box,
  Eye,
  EyeOff,
  Info,
  Layers,
  Map as MapIcon,
  MapPin,
  RotateCcw,
  Zap,
} from 'lucide-react';
import { useApp } from '../../src/context/AppContext';
import { KARNATAKA_DISTRICTS, SHED_COMPONENTS } from '../../src/data/seedData';
import { DISTRICT_INFO_KN, SHED_COMP_KN } from '../../src/data/kannadaData';
import { CameraView, ShedScene3D } from '../components/ShedScene3D';
import { ShedBlueprint2D } from '../components/ShedBlueprint2D';
import { tr, trDistrict, trZone } from '../../src/data/translations';

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function detectLowPowerDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const isSmallScreen = window.innerWidth < 768;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const lowCores = typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4;
  const lowMem = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  return isSmallScreen || lowCores || lowMem || reducedMotion;
}

export const ShedDesignerPage: React.FC = () => {
  const {
    shedPresetHerd,
    setShedPresetHerd,
    shedTransfer,
    selectedDistrict,
    lowBandwidth,
    language,
  } = useApp();

  const shouldDefault2D = useMemo(() => lowBandwidth || detectLowPowerDevice(), [lowBandwidth]);

  const [herdSize, setHerdSize] = useState<number>(shedPresetHerd || 6);
  const [viewMode, setViewMode] = useState<'3d' | '2d'>(shouldDefault2D ? '2d' : '3d');
  const [selectedId, setSelectedId] = useState<string>('resting');
  const [showRoof, setShowRoof] = useState<boolean>(true);
  const [cameraView, setCameraView] = useState<CameraView>('iso');

  useEffect(() => {
    if (shedTransfer) {
      setHerdSize(shedTransfer.herdSize);
    } else if (shedPresetHerd >= 2 && shedPresetHerd <= 30) {
      setHerdSize(shedPresetHerd);
    }
  }, [shedTransfer, shedPresetHerd]);

  const districtInfo = useMemo(
    () => KARNATAKA_DISTRICTS.find((d) => d.name === selectedDistrict) ?? KARNATAKA_DISTRICTS[0],
    [selectedDistrict],
  );

  const presetKey: 'small' | 'medium' | 'large' =
    herdSize <= 5 ? 'small' : herdSize <= 15 ? 'medium' : 'large';

  const selected = SHED_COMPONENTS.find((c) => c.id === selectedId) ?? SHED_COMPONENTS[0];

  const handlePreset = (n: number) => {
    setHerdSize(n);
    setShedPresetHerd(n);
  };

  const knComp = SHED_COMP_KN[selected.id];
  const knDist = DISTRICT_INFO_KN[districtInfo.name];

  const dimsText =
    language === 'kn'
      ? (knComp?.dimensionsByPreset[presetKey] ?? selected.dimensionsByPresetKn?.[presetKey] ?? selected.dimensionsByPreset[presetKey])
      : selected.dimensionsByPreset[presetKey];

  const considerations =
    language === 'kn'
      ? (knComp?.designConsiderations ?? selected.designConsiderationsKn ?? selected.designConsiderations)
      : selected.designConsiderations;

  const materials =
    language === 'kn'
      ? (knComp?.materials ?? selected.materialsKn ?? selected.materials)
      : selected.materials;

  const costText =
    language === 'kn'
      ? (knComp?.indicativeCostRange ?? selected.indicativeCostRangeKn ?? selected.indicativeCostRange)
      : selected.indicativeCostRange;

  const maintText =
    language === 'kn'
      ? (knComp?.maintenance ?? selected.maintenanceKn ?? selected.maintenance)
      : selected.maintenance;

  const verifiedText =
    language === 'kn'
      ? (knComp?.verifiedStatus ?? selected.verifiedStatusKn ?? selected.verifiedStatus)
      : selected.verifiedStatus;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#2E7D4F]">
            <Box className="h-4 w-4" /> {tr(language, 'shedDesignerEyebrow')}
          </span>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#14452F] sm:text-4xl">
            {tr(language, 'shedDesignerTitle')}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#56655D]">
            {tr(language, 'shedDesignerSubtitle')}
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-2xl border border-[#E2DDD0] bg-white p-1.5 self-start md:self-auto">
          <button
            onClick={() => setViewMode('2d')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
              viewMode === '2d'
                ? 'bg-[#14452F] text-white'
                : 'text-[#56655D] hover:bg-[#FAF7F0]'
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" /> {tr(language, 'mode2D')}
          </button>
          <button
            onClick={() => setViewMode('3d')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
              viewMode === '3d'
                ? 'bg-[#14452F] text-white'
                : 'text-[#56655D] hover:bg-[#FAF7F0]'
            }`}
          >
            <Box className="h-3.5 w-3.5" /> {tr(language, 'mode3D')}
          </button>
        </div>
      </div>

      {/* Low-power / Mobile lightweight banner */}
      {shouldDefault2D && viewMode === '2d' && (
        <div className="flex flex-col gap-3 rounded-2xl border border-[#C6DCCD] bg-[#E9F2EC] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 text-xs text-[#14452F]">
            <Zap className="mt-0.5 h-4 w-4 shrink-0 text-[#2E7D4F]" />
            <div>
              <div className="font-semibold">{tr(language, 'lowPowerBannerTitle')}</div>
              <div className="text-[#56655D]">{tr(language, 'lowPowerBannerDesc')}</div>
            </div>
          </div>
          <button
            onClick={() => setViewMode('3d')}
            className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#14452F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0D2F20] cursor-pointer"
          >
            <Box className="h-3.5 w-3.5 text-[#D99B26]" /> {tr(language, 'load3DBtn')}
          </button>
        </div>
      )}

      {/* District Context Strip (synced with Home / Planner) */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E2DDD0] bg-white px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2 text-[#14452F]">
          <MapPin className="h-4 w-4 text-[#2E7D4F]" />
          <span>
            <strong>
              {trDistrict(language, districtInfo.name)} ({trZone(language, districtInfo.zone)}):
            </strong>{' '}
            {language === 'kn' ? (knDist?.climateNote ?? districtInfo.climateNote) : districtInfo.climateNote} —{' '}
            {language === 'kn' ? (knDist?.avgRainfallNote ?? districtInfo.avgRainfallNote) : districtInfo.avgRainfallNote}
          </span>
        </div>
        {shedTransfer && (
          <span className="rounded-full bg-[#FDF4E3] border border-[#D99B26]/40 px-2.5 py-0.5 text-[11px] font-semibold text-[#B87E14]">
            {language === 'kn' ? 'ಯೋಜಕದಿಂದ ಸಿಂಕ್' : 'Planner synced'}: {shedTransfer.herdSize} {tr(language, 'cowsUnit')} • {trDistrict(language, shedTransfer.district)}
          </span>
        )}
      </div>

      {/* Controls Bar */}
      <div className="card-surface flex flex-col gap-4 rounded-2xl p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#56655D] mr-1">
            {tr(language, 'herdLayoutLabel')}
          </span>
          {[
            { label: tr(language, 'presetSmall'), val: 4 },
            { label: tr(language, 'presetMedium'), val: 10 },
            { label: tr(language, 'presetLarge'), val: 20 },
          ].map((p) => {
            const active =
              (p.val === 4 && herdSize <= 5) ||
              (p.val === 10 && herdSize > 5 && herdSize <= 15) ||
              (p.val === 20 && herdSize > 15);
            return (
              <button
                key={p.val}
                onClick={() => handlePreset(p.val)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  active
                    ? 'bg-[#14452F] text-white'
                    : 'bg-[#FAF7F0] text-[#1B2620] hover:bg-[#E9F2EC]'
                }`}
              >
                {p.label}
              </button>
            );
          })}
          <div className="flex items-center gap-2 rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-3 py-1.5 text-xs">
            <span className="font-semibold text-[#56655D]">{tr(language, 'customLabel')}</span>
            <input
              type="range"
              min={2}
              max={30}
              value={herdSize}
              onChange={(e) => handlePreset(Number(e.target.value))}
              className="w-24"
            />
            <span className="min-w-[60px] font-bold text-[#14452F]">
              {herdSize} {tr(language, 'cowsUnit')}
            </span>
          </div>
        </div>

        {viewMode === '3d' && (
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'iso', label: tr(language, 'camIso') },
                { id: 'top', label: tr(language, 'camTop') },
                { id: 'front', label: tr(language, 'camFront') },
                { id: 'side', label: tr(language, 'camSide') },
                { id: 'interior', label: tr(language, 'camInterior') },
              ] as { id: CameraView; label: string }[]
            ).map((cam) => (
              <button
                key={cam.id}
                onClick={() => setCameraView(cam.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                  cameraView === cam.id
                    ? 'bg-[#2E7D4F] text-white'
                    : 'border border-[#E2DDD0] bg-white text-[#1B2620] hover:bg-[#FAF7F0]'
                }`}
              >
                {cam.label}
              </button>
            ))}

            <button
              onClick={() => setShowRoof((v) => !v)}
              className="ml-1 inline-flex items-center gap-1.5 rounded-lg border border-[#D99B26] bg-[#FDF4E3] px-3 py-1.5 text-xs font-semibold text-[#1B2620] cursor-pointer"
            >
              {showRoof ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showRoof ? tr(language, 'hideRoof') : tr(language, 'showRoof')}
            </button>
          </div>
        )}
      </div>

      {/* Main Viewer + Inspector */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* 3D / 2D Stage */}
        <div className="lg:col-span-8 space-y-3">
          <div className="relative h-[420px] sm:h-[520px] w-full overflow-hidden rounded-3xl border border-[#C6DCCD] bg-[#e8efe7] shadow-md">
            {viewMode === '3d' ? (
              <WebGLErrorBoundary
                fallback={
                  <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                    <p className="mb-3 text-sm font-semibold text-[#14452F]">
                      3D WebGL view is unavailable on this browser—showing the interactive 2D Blueprint instead.
                    </p>
                    <ShedBlueprint2D
                      herdSize={herdSize}
                      selectedComponent={selectedId}
                      onSelectComponent={setSelectedId}
                    />
                  </div>
                }
              >
                <ShedScene3D
                  herdSize={herdSize}
                  selectedComponent={selectedId}
                  onSelectComponent={setSelectedId}
                  showRoof={showRoof}
                  cameraView={cameraView}
                />
              </WebGLErrorBoundary>
            ) : (
              <ShedBlueprint2D
                herdSize={herdSize}
                selectedComponent={selectedId}
                onSelectComponent={setSelectedId}
              />
            )}

            {viewMode === '3d' && (
              <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#0D2F20]/80 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
                  {tr(language, 'dragRotateHint')}
                </span>
                <span className="rounded-full bg-[#D99B26] px-3 py-1 text-[11px] font-semibold text-[#1B2620]">
                  {tr(language, 'selectedPrefix')} {language === 'kn' ? selected.nameKn : selected.name.split('&')[0]}
                </span>
              </div>
            )}

            {viewMode === '3d' && (
              <button
                onClick={() => setCameraView('iso')}
                className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg bg-white/90 px-2.5 py-1.5 text-xs font-semibold text-[#14452F] shadow-sm hover:bg-white cursor-pointer"
                title={tr(language, 'resetView')}
              >
                <RotateCcw className="h-3.5 w-3.5" /> {tr(language, 'resetView')}
              </button>
            )}
          </div>

          {/* Quick Component Selector Strip */}
          <div className="flex flex-wrap gap-2">
            {SHED_COMPONENTS.map((comp) => {
              const active = comp.id === selectedId;
              const shortLabel =
                language === 'kn'
                  ? comp.nameKn.split(' ')[0] + ' ' + (comp.nameKn.split(' ')[1] || '')
                  : comp.name.split(' ')[0] + ' ' + (comp.name.split(' ')[1] || '');
              return (
                <button
                  key={comp.id}
                  onClick={() => setSelectedId(comp.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'border-[#14452F] bg-[#14452F] text-white'
                      : 'border-[#E2DDD0] bg-white text-[#1B2620] hover:bg-[#E9F2EC]'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: comp.color }}
                  />
                  {shortLabel.trim()}
                </button>
              );
            })}
          </div>
        </div>

        {/* Component Inspector Panel */}
        <div className="card-surface flex flex-col rounded-3xl p-6 lg:col-span-4 space-y-5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#2E7D4F]">
              <Layers className="h-3.5 w-3.5" /> {tr(language, 'inspectorTitle')}
            </div>
            <h2 className="mt-1 font-display text-2xl font-semibold text-[#14452F]">
              {language === 'kn' ? selected.nameKn : selected.name}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#56655D]">
              {language === 'kn' ? (knComp?.purpose ?? selected.purposeKn ?? selected.purpose) : selected.purpose}
            </p>
          </div>

          <div className="rounded-2xl bg-[#E9F2EC] p-4 space-y-1">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-[#2E7D4F]">
              {tr(language, 'indicativeDimensions')} ({herdSize} {tr(language, 'cowsUnit')})
            </div>
            <div className="text-sm font-semibold text-[#14452F]">{dimsText}</div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#2E7D4F]">
              {tr(language, 'designConsiderations')}
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[#1B2620]">
              {considerations.map((pt, i) => (
                <li key={i}>{pt}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#2E7D4F]">
              {tr(language, 'materialOptions')}
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {materials.map((m) => (
                <span
                  key={m}
                  className="rounded-lg border border-[#E2DDD0] bg-[#FAF7F0] px-2.5 py-1 text-[11px] font-medium text-[#1B2620]"
                >
                  {m}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#FDF4E3] border border-[#D99B26]/35 p-3.5 space-y-1">
            <div className="text-[10px] font-semibold uppercase text-[#B87E14]">
              {tr(language, 'indicativeCostRange')}
            </div>
            <div className="text-xs font-semibold text-[#1B2620]">{costText}</div>
          </div>

          <div className="text-xs text-[#56655D]">
            <strong className="text-[#1B2620]">{tr(language, 'maintenanceLabel')}:</strong> {maintText}
          </div>

          <div className="mt-auto flex items-start gap-2 rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] p-3 text-[11px] text-[#56655D]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#14452F]" />
            <span>{verifiedText}</span>
          </div>
        </div>
      </div>

      {/* Educational disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#D99B26]/40 bg-[#FDF4E3] p-4 text-xs text-[#1B2620]">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#B87E14]" />
        <span>
          <strong>{tr(language, 'shedDisclaimerLabel')}</strong> {tr(language, 'shedDisclaimerBody')}
        </span>
      </div>
    </div>
  );
};
