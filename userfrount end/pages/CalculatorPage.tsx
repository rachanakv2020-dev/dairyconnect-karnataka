import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  Download,
  HelpCircle,
  MapPin,
  Printer,
  RotateCcw,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../src/context/AppContext';
import { tr, trDistrict } from '../../src/data/translations';

interface CalcInputs {
  cattleType: string;
  herdSize: number;
  purchasePricePerCow: number;
  shedCostTotal: number;
  equipmentCostTotal: number;
  otherSetupCost: number;
  expectedYieldLitresPerCow: number;
  sellingPricePerLitre: number;
  dryPeriodPct: number;
  wastagePct: number;
  mortalityReservePct: number;
  feedCostPerCowPerDay: number;
  calfRearingMonthly: number;
  labourMonthly: number;
  electricityWaterMonthly: number;
  vetInsuranceMonthly: number;
  maintenanceMonthly: number;
  manureOtherIncomeMonthly: number;
}

const DEFAULT_INPUTS: CalcInputs = {
  cattleType: 'Jersey Crossbred',
  herdSize: 4,
  purchasePricePerCow: 65000,
  shedCostTotal: 220000,
  equipmentCostTotal: 55000,
  otherSetupCost: 25000,
  expectedYieldLitresPerCow: 12,
  sellingPricePerLitre: 38,
  dryPeriodPct: 18,
  wastagePct: 3,
  mortalityReservePct: 4,
  feedCostPerCowPerDay: 195,
  calfRearingMonthly: 2000,
  labourMonthly: 8000,
  electricityWaterMonthly: 1800,
  vetInsuranceMonthly: 1600,
  maintenanceMonthly: 1200,
  manureOtherIncomeMonthly: 2400,
};

const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

export const CalculatorPage: React.FC = () => {
  const { language, calcPresetHerd, calcTransfer, selectedDistrict } = useApp();
  const isKn = language === 'kn';
  const [inputs, setInputs] = useState<CalcInputs>(DEFAULT_INPUTS);
  const [docsOpen, setDocsOpen] = useState(true);

  useEffect(() => {
    if (calcTransfer) {
      const h = calcTransfer.herdSize;
      const isConservation = calcTransfer.primaryGoal === 'Indigenous Conservation';
      setInputs((prev) => ({
        ...prev,
        herdSize: h,
        cattleType: isConservation ? 'Gir / Sahiwal' : prev.cattleType,
        purchasePricePerCow: isConservation ? 45000 : 65000,
        expectedYieldLitresPerCow: isConservation ? 7 : 12,
        shedCostTotal: h * 48000,
        equipmentCostTotal: h <= 5 ? 55000 : h <= 15 ? 120000 : 210000,
        labourMonthly: h <= 4 ? 0 : h <= 10 ? 15000 : 30000,
      }));
    } else if (calcPresetHerd >= 2 && calcPresetHerd <= 30 && calcPresetHerd !== inputs.herdSize) {
      setInputs((prev) => ({
        ...prev,
        herdSize: calcPresetHerd,
        shedCostTotal: calcPresetHerd * 48000,
        equipmentCostTotal: calcPresetHerd <= 5 ? 55000 : calcPresetHerd <= 15 ? 120000 : 210000,
        labourMonthly: calcPresetHerd <= 4 ? 0 : calcPresetHerd <= 10 ? 15000 : 30000,
      }));
    }
  }, [calcTransfer]);

  const set = <K extends keyof CalcInputs>(key: K, val: CalcInputs[K]) =>
    setInputs((prev) => ({ ...prev, [key]: val }));

  const results = useMemo(() => {
    const cattlePurchaseTotal = inputs.herdSize * inputs.purchasePricePerCow;
    const totalInitialInvestment =
      cattlePurchaseTotal +
      inputs.shedCostTotal +
      inputs.equipmentCostTotal +
      inputs.otherSetupCost;

    const avgMilkingFraction = Math.max(0, 1 - inputs.dryPeriodPct / 100);
    const effectiveMilkingCows = inputs.herdSize * avgMilkingFraction;
    const grossDailyMilk = effectiveMilkingCows * inputs.expectedYieldLitresPerCow;
    const saleableDailyMilk = grossDailyMilk * Math.max(0, 1 - inputs.wastagePct / 100);
    const monthlyMilkVolume = saleableDailyMilk * 30;

    const monthlyMilkRevenue = monthlyMilkVolume * inputs.sellingPricePerLitre;
    const totalMonthlyIncome = monthlyMilkRevenue + inputs.manureOtherIncomeMonthly;

    const monthlyFeedCost = inputs.herdSize * inputs.feedCostPerCowPerDay * 30;
    const monthlyMortalityReserve = (cattlePurchaseTotal * (inputs.mortalityReservePct / 100)) / 12;
    const totalMonthlyOperatingCost =
      monthlyFeedCost +
      monthlyMortalityReserve +
      inputs.calfRearingMonthly +
      inputs.labourMonthly +
      inputs.electricityWaterMonthly +
      inputs.vetInsuranceMonthly +
      inputs.maintenanceMonthly;

    const monthlyNetSurplus = totalMonthlyIncome - totalMonthlyOperatingCost;
    const annualNetSurplus = monthlyNetSurplus * 12;
    const breakEvenMonths =
      monthlyNetSurplus > 0 ? totalInitialInvestment / monthlyNetSurplus : Infinity;
    const annualRoiPct =
      totalInitialInvestment > 0 ? (annualNetSurplus / totalInitialInvestment) * 100 : 0;

    const projection = Array.from({ length: 13 }, (_, idx) => {
      const month = idx * 3;
      const cumulative = -totalInitialInvestment + monthlyNetSurplus * month;
      return {
        label: `M${month}`,
        cumulative: Math.round(cumulative),
      };
    });

    return {
      cattlePurchaseTotal,
      totalInitialInvestment,
      effectiveMilkingCows,
      saleableDailyMilk,
      monthlyMilkVolume,
      monthlyMilkRevenue,
      totalMonthlyIncome,
      monthlyFeedCost,
      monthlyMortalityReserve,
      totalMonthlyOperatingCost,
      monthlyNetSurplus,
      annualNetSurplus,
      breakEvenMonths,
      annualRoiPct,
      projection,
    };
  }, [inputs]);

  const monthlyBarData = [
    { name: isKn ? 'ಹಾಲು ಆದಾಯ' : 'Milk Rev.', amount: Math.round(results.monthlyMilkRevenue), fill: '#14452F' },
    { name: isKn ? 'ಗೊಬ್ಬರ/ಇತರ' : 'Manure/Other', amount: Math.round(inputs.manureOtherIncomeMonthly), fill: '#D99B26' },
    { name: isKn ? 'ಮೇವಿನ ವೆಚ್ಚ' : 'Feed Cost', amount: Math.round(results.monthlyFeedCost), fill: '#B43C2F' },
    { name: isKn ? 'ನಿರ್ವಹಣೆ+ಮೀಸಲು' : 'Ops + Reserve', amount: Math.round(results.totalMonthlyOperatingCost - results.monthlyFeedCost), fill: '#7A5438' },
  ];

  const handleExportCsv = () => {
    const rows = [
      ['DairyConnect Karnataka — Indicative Farm Financial Report'],
      ['District Context', selectedDistrict],
      ['Note', 'All figures are editable estimates, NOT guaranteed earnings. Loan EMI/interest excluded.'],
      ['Cattle Type', inputs.cattleType],
      ['Herd Size', String(inputs.herdSize)],
      ['Milk Selling Price (INR/L)', String(inputs.sellingPricePerLitre)],
      ['Feed Cost / Cow / Day (INR)', String(inputs.feedCostPerCowPerDay)],
      ['Dry / Non-Milking (%)', String(inputs.dryPeriodPct)],
      ['Wastage / Calf / Home Use (%)', String(inputs.wastagePct)],
      ['Annual Mortality / Replacement Reserve (%)', String(inputs.mortalityReservePct)],
      ['Total Initial Investment (INR)', String(Math.round(results.totalInitialInvestment))],
      ['Daily Saleable Milk (L)', results.saleableDailyMilk.toFixed(1)],
      ['Monthly Milk Revenue (INR)', String(Math.round(results.monthlyMilkRevenue))],
      ['Monthly Manure/Other Income (INR)', String(Math.round(inputs.manureOtherIncomeMonthly))],
      ['Monthly Feed Cost (INR)', String(Math.round(results.monthlyFeedCost))],
      ['Monthly Mortality Reserve (INR)', String(Math.round(results.monthlyMortalityReserve))],
      ['Total Monthly Operating Cost (INR)', String(Math.round(results.totalMonthlyOperatingCost))],
      ['Monthly Net Operating Surplus (INR)', String(Math.round(results.monthlyNetSurplus))],
      ['Annual Estimated Surplus (INR)', String(Math.round(results.annualNetSurplus))],
      ['Indicative Break-Even (Months)', Number.isFinite(results.breakEvenMonths) ? results.breakEvenMonths.toFixed(1) : 'Not reached'],
      ['Indicative Annual ROI (%)', results.annualRoiPct.toFixed(1)],
    ];
    const csv = rows.map((r) => r.map((x) => `"${x}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dairyconnect-estimate-${inputs.herdSize}cows.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2E7D4F]">
            {tr(language, 'calcEyebrow')}
          </span>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#14452F] sm:text-4xl">
            {tr(language, 'calcTitle')}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#56655D]">
            {tr(language, 'calcSubtitle')}
          </p>
        </div>

        <div className="no-print flex flex-wrap gap-2">
          <button
            onClick={() => setInputs(DEFAULT_INPUTS)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2DDD0] bg-white px-3.5 py-2 text-xs font-semibold text-[#1B2620] hover:bg-[#FAF7F0] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> {tr(language, 'resetDefaults')}
          </button>
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#14452F] bg-white px-3.5 py-2 text-xs font-semibold text-[#14452F] hover:bg-[#E9F2EC] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> {tr(language, 'exportCsv')}
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#14452F] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0D2F20] cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5 text-[#D99B26]" /> {tr(language, 'printReport')}
          </button>
        </div>
      </div>

      {/* Warning Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#D99B26]/40 bg-[#FDF4E3] p-4 text-xs leading-relaxed text-[#1B2620]">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#B87E14]" />
        <div className="space-y-1">
          <div>
            {isKn ? (
              <>
                <strong>ಅಂದಾಜು ಮಾತ್ರ — ಖಚಿತ ಲಾಭವಲ್ಲ:</strong> ಮೂಲ ಮೌಲ್ಯಗಳು ಕೇವಲ ಉದಾಹರಣೆಗೆ ನೀಡಲಾದ ಪ್ಲೇಸ್‌ಹೋಲ್ಡರ್‌ಗಳು. ನಿಜವಾದ ಲಾಭವು ಸ್ಥಳೀಯ KMF FAT/SNF ದರ, ಹಸಿರು vs ಖರೀದಿಸಿದ ಮೇವಿನ ವೆಚ್ಚ, ಸಾಲದ ಬಡ್ಡಿ/EMI (ಇಲ್ಲಿ ಕಡಿತ ಮಾಡಿಲ್ಲ), ಮರಣ ಅಪಾಯ ಮತ್ತು ದೈನಂದಿನ ನಿರ್ವಹಣೆಯ ಮೇಲೆ ಅವಲಂಬಿತ.
              </>
            ) : (
              <>
                <strong>Estimates Only — Not Guaranteed Earnings:</strong> Default values are indicative starting placeholders, <em>not</em> guaranteed profit benchmarks. Actual results vary with local KMF FAT/SNF milk pricing, green vs purchased fodder costs, loan EMI/interest (not deducted here), mortality, and daily herd care.
              </>
            )}
          </div>
          {calcTransfer && (
            <div className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#14452F]">
              <MapPin className="h-3 w-3 text-[#2E7D4F]" />
              {isKn ? 'ಫಾರ್ಮ್ ಯೋಜಕದಿಂದ ಲೋಡ್ ಆಗಿದೆ' : 'Loaded from Farm Planner'}: {calcTransfer.herdSize} {isKn ? 'ಹಸುಗಳು' : 'cows'} • {trDistrict(language, calcTransfer.district)}
            </div>
          )}
        </div>
      </div>

      {/* Assumptions Documentation Box */}
      <div className="card-surface overflow-hidden rounded-2xl">
        <button
          onClick={() => setDocsOpen((v) => !v)}
          className="flex w-full items-center justify-between px-5 py-3.5 text-left text-xs font-semibold text-[#14452F] hover:bg-[#FAF7F0] cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-[#2E7D4F]" />
            {isKn
              ? 'ಮೂಲ ಘಟಕ ಊಹೆಗಳು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತವೆ (ಸಾಲ ಯೋಜಿಸುವ ಮುನ್ನ ಓದಿ)'
              : 'How Default Unit Assumptions Work (Read Before Planning Loans)'}
          </span>
          <ChevronDown className={`h-4 w-4 transition-transform ${docsOpen ? 'rotate-180' : ''}`} />
        </button>
        {docsOpen && (
          <div className="grid gap-3 border-t border-[#E2DDD0] bg-[#FAF7F0]/70 px-5 py-4 text-[11px] leading-relaxed text-[#56655D] sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <strong className="text-[#14452F]">{isKn ? 'ಹಾಲಿನ ಬೆಲೆ (₹38/ಲೀ):' : 'Milk Price (₹38/L default):'}</strong>{' '}
              {isKn
                ? 'ಸರಾಸರಿ ಪ್ಲೇಸ್‌ಹೋಲ್ಡರ್ ದರ. ನಿಮ್ಮ ಸ್ಥಳೀಯ KMF ಒಕ್ಕೂಟದ FAT/SNF ದರ ಪಟ್ಟಿ ಪರಿಶೀಲಿಸಿ.'
                : 'Placeholder average. Verify your local KMF district union FAT/SNF payout chart and direct-sale rates.'}
            </div>
            <div>
              <strong className="text-[#14452F]">{isKn ? 'ಮೇವಿನ ವೆಚ್ಚ (₹195/ಹಸು/ದಿನ):' : 'Feed Cost (₹195/cow/day):'}</strong>{' '}
              {isKn
                ? 'ಹಸಿರು + ಒಣ ಮೇವು + ದಾಣಿಯ ಮಿಶ್ರ ಅಂದಾಜು. 100% ಹೊರಗಿನಿಂದ ಖರೀದಿಸಿದರೆ ಹೆಚ್ಚಾಗುತ್ತದೆ.'
                : 'Rough blended cost of green fodder + dry fodder + concentrate. Higher if buying 100% fodder from market.'}
            </div>
            <div>
              <strong className="text-[#14452F]">{isKn ? 'ಬತ್ತಿದ ಅವಧಿ (18%):' : 'Dry Period (18%):'}</strong>{' '}
              {isKn
                ? 'ವರ್ಷಕ್ಕೆ ~60 ಬತ್ತಿದ ದಿನಗಳು — ಹಾಲು ಆದಾಯವಿಲ್ಲದೆ ಮೇವಿನ ವೆಚ್ಚ ಮುಂದುವರಿಯುತ್ತದೆ.'
                : 'Accounts for ~60 dry days per 365-day calving cycle where feed cost continues with zero milk income.'}
            </div>
            <div>
              <strong className="text-[#14452F]">{isKn ? 'ವ್ಯರ್ಥ & ಮೀಸಲು (3% / 4%):' : 'Wastage & Reserve (3% / 4%):'}</strong>{' '}
              {isKn
                ? 'ಮನೆ ಬಳಕೆ, ಕರು ಹಾಲು, ವ್ಯರ್ಥ ಮತ್ತು ವಾರ್ಷಿಕ ಹಸು ಬದಲಾವಣೆ/ಮರಣ ಮೀಸಲು.'
                : 'Accounts for home milk use, calf feeding, spillage, plus an annual herd replacement/mortality reserve.'}
            </div>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Editable Inputs Panel */}
        <div className="card-surface rounded-3xl p-6 space-y-5 lg:col-span-5">
          <h2 className="font-display text-xl font-semibold text-[#14452F]">
            {tr(language, 'editableAssumptions')}
          </h2>

          {/* Quick Scenario Presets */}
          <div className="flex flex-wrap gap-2">
            {[
              { label: isKn ? 'ಆರಂಭಿಕ (2 ಹಸು)' : 'Starter (2 cows)', herd: 2, shed: 120000, equip: 30000, labour: 0 },
              { label: isKn ? 'ಕುಟುಂಬ (4 ಹಸು)' : 'Family (4 cows)', herd: 4, shed: 220000, equip: 55000, labour: 8000 },
              { label: isKn ? 'ಬೆಳೆಯುತ್ತಿರುವ (10 ಹಸು)' : 'Growing (10 cows)', herd: 10, shed: 520000, equip: 120000, labour: 18000 },
            ].map((p) => (
              <button
                key={p.herd}
                onClick={() =>
                  setInputs((prev) => ({
                    ...prev,
                    herdSize: p.herd,
                    shedCostTotal: p.shed,
                    equipmentCostTotal: p.equip,
                    labourMonthly: p.labour,
                  }))
                }
                className="rounded-lg border border-[#E2DDD0] bg-[#FAF7F0] px-2.5 py-1 text-[11px] font-semibold text-[#14452F] hover:bg-[#E9F2EC] cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="space-y-4 text-xs">
            <div className="font-semibold uppercase tracking-wide text-[#2E7D4F]">
              {tr(language, 'initialCapitalSetup')}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="font-medium text-[#56655D]">{isKn ? 'ಹಸುಗಳ ವಿಧ' : 'Cattle Type'}</span>
                <select
                  value={inputs.cattleType}
                  onChange={(e) => set('cattleType', e.target.value)}
                  className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-2.5 py-2 font-medium focus:border-[#14452F] focus:outline-none"
                >
                  <option value="Jersey Crossbred">{isKn ? 'ಜರ್ಸಿ ಮಿಶ್ರತಳಿ' : 'Jersey Crossbred'}</option>
                  <option value="HF Crossbred">{isKn ? 'HF ಮಿಶ್ರತಳಿ' : 'HF Crossbred'}</option>
                  <option value="Gir / Sahiwal">{isKn ? 'ಗಿರ್ / ಸಾಹಿವಾಲ್' : 'Gir / Sahiwal'}</option>
                  <option value="Mixed Herd">{isKn ? 'ಮಿಶ್ರ ಹಿಂಡು' : 'Mixed Herd'}</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#56655D]">{isKn ? 'ಒಟ್ಟು ಹಸುಗಳು' : 'Total Cows (Herd)'}</span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={inputs.herdSize}
                  onChange={(e) => set('herdSize', Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-2.5 py-2 font-semibold focus:border-[#14452F] focus:outline-none"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#56655D]">{isKn ? 'ಒಂದು ಹಸುವಿನ ಬೆಲೆ (₹)' : 'Price per Cow (₹)'}</span>
                <input
                  type="number"
                  step={1000}
                  value={inputs.purchasePricePerCow}
                  onChange={(e) => set('purchasePricePerCow', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-2.5 py-2 focus:border-[#14452F] focus:outline-none"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#56655D]">{isKn ? 'ಕೊಟ್ಟಿಗೆ ನಿರ್ಮಾಣ (₹)' : 'Shed Construction (₹)'}</span>
                <input
                  type="number"
                  step={10000}
                  value={inputs.shedCostTotal}
                  onChange={(e) => set('shedCostTotal', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-2.5 py-2 focus:border-[#14452F] focus:outline-none"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#56655D]">{isKn ? 'ಉಪಕರಣಗಳು (₹)' : 'Equipment (₹)'}</span>
                <input
                  type="number"
                  step={5000}
                  value={inputs.equipmentCostTotal}
                  onChange={(e) => set('equipmentCostTotal', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-2.5 py-2 focus:border-[#14452F] focus:outline-none"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#56655D]">{isKn ? 'ಇತರ ಆರಂಭಿಕ ವೆಚ್ಚ (₹)' : 'Other Setup (₹)'}</span>
                <input
                  type="number"
                  step={5000}
                  value={inputs.otherSetupCost}
                  onChange={(e) => set('otherSetupCost', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-2.5 py-2 focus:border-[#14452F] focus:outline-none"
                />
              </label>
            </div>

            <div className="pt-2 font-semibold uppercase tracking-wide text-[#2E7D4F]">
              {tr(language, 'milkRevAssumptions')}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="font-medium text-[#56655D]">{isKn ? 'ಸರಾಸರಿ ಹಾಲು / ಹಸು (ಲೀ/ದಿನ)' : 'Avg Yield / Milking Cow (L/day)'}</span>
                <input
                  type="number"
                  step={0.5}
                  value={inputs.expectedYieldLitresPerCow}
                  onChange={(e) => set('expectedYieldLitresPerCow', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-2.5 py-2 focus:border-[#14452F] focus:outline-none"
                />
                <span className="block text-[10px] text-[#829088]">{isKn ? 'ಹಾಲು ನೀಡುವ ದಿನಗಳಲ್ಲಿ' : 'Across active lactation days'}</span>
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#56655D]">{isKn ? 'ಮಾರಾಟ ಬೆಲೆ (₹ / ಲೀಟರ್)' : 'Selling Price (₹ / Litre)'}</span>
                <input
                  type="number"
                  step={1}
                  value={inputs.sellingPricePerLitre}
                  onChange={(e) => set('sellingPricePerLitre', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-2.5 py-2 focus:border-[#14452F] focus:outline-none"
                />
                <span className="block text-[10px] text-[#829088]">{isKn ? 'ಸ್ಥಳೀಯ KMF FAT/SNF ದರ' : 'Check local KMF FAT/SNF rate'}</span>
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#56655D]">{isKn ? 'ಬತ್ತಿದ ಅವಧಿ (%)' : 'Dry / Non-Milking (%)'}</span>
                <input
                  type="number"
                  min={0}
                  max={60}
                  value={inputs.dryPeriodPct}
                  onChange={(e) => set('dryPeriodPct', Math.min(60, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-2.5 py-2 focus:border-[#14452F] focus:outline-none"
                />
                <span className="block text-[10px] text-[#829088]">{isKn ? 'ಸಾಮಾನ್ಯ 16–20% (~60 ದಿನ/ವರ್ಷ)' : 'Typ. 16–20% (~60d dry/yr)'}</span>
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#56655D]">{isKn ? 'ಕರು / ಮನೆ ಬಳಕೆ / ವ್ಯರ್ಥ (%)' : 'Calf / Home / Wastage (%)'}</span>
                <input
                  type="number"
                  min={0}
                  max={25}
                  value={inputs.wastagePct}
                  onChange={(e) => set('wastagePct', Math.min(25, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-2.5 py-2 focus:border-[#14452F] focus:outline-none"
                />
                <span className="block text-[10px] text-[#829088]">{isKn ? 'ಮಾರಾಟಕ್ಕೆ ಲಭ್ಯವಿಲ್ಲದ ಹಾಲು' : 'Milk not sold for revenue'}</span>
              </label>
            </div>

            <div className="pt-2 font-semibold uppercase tracking-wide text-[#2E7D4F]">
              {tr(language, 'monthlyOpsCosts')}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="font-medium text-[#56655D]">{isKn ? 'ಮೇವಿನ ವೆಚ್ಚ / ಹಸು / ದಿನ (₹)' : 'Feed Cost / Cow / Day (₹)'}</span>
                <input
                  type="number"
                  step={5}
                  value={inputs.feedCostPerCowPerDay}
                  onChange={(e) => set('feedCostPerCowPerDay', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-2.5 py-2 focus:border-[#14452F] focus:outline-none"
                />
                <span className="block text-[10px] text-[#829088]">{isKn ? 'ಹಸಿರು + ಒಣ + ದಾಣಿ' : 'Green + dry + concentrate'}</span>
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#56655D]">{isKn ? 'ಮರಣ / ಬದಲಾವಣೆ ಮೀಸಲು (%/ವರ್ಷ)' : 'Mortality / Repl. Reserve (%/yr)'}</span>
                <input
                  type="number"
                  min={0}
                  max={20}
                  step={0.5}
                  value={inputs.mortalityReservePct}
                  onChange={(e) => set('mortalityReservePct', Math.min(20, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-2.5 py-2 focus:border-[#14452F] focus:outline-none"
                />
                <span className="block text-[10px] text-[#829088]">≈ {inr(results.monthlyMortalityReserve)}/{isKn ? 'ತಿಂಗಳು' : 'mo'}</span>
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#56655D]">{isKn ? 'ಕರು ಸಾಕಾಣಿಕೆ / ತಿಂಗಳು (₹)' : 'Calf Rearing / mo (₹)'}</span>
                <input
                  type="number"
                  step={500}
                  value={inputs.calfRearingMonthly}
                  onChange={(e) => set('calfRearingMonthly', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-2.5 py-2 focus:border-[#14452F] focus:outline-none"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#56655D]">{isKn ? 'ಕೂಲಿ / ತಿಂಗಳು (₹)' : 'Labour / mo (₹)'}</span>
                <input
                  type="number"
                  step={500}
                  value={inputs.labourMonthly}
                  onChange={(e) => set('labourMonthly', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-2.5 py-2 focus:border-[#14452F] focus:outline-none"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#56655D]">{isKn ? 'ವಿದ್ಯುತ್ & ನೀರು / ತಿಂಗಳು (₹)' : 'Power & Water / mo (₹)'}</span>
                <input
                  type="number"
                  step={200}
                  value={inputs.electricityWaterMonthly}
                  onChange={(e) => set('electricityWaterMonthly', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-2.5 py-2 focus:border-[#14452F] focus:outline-none"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#56655D]">{isKn ? 'ಪಶುವೈದ್ಯ & ವಿಮೆ / ತಿಂಗಳು (₹)' : 'Vet & Insurance / mo (₹)'}</span>
                <input
                  type="number"
                  step={200}
                  value={inputs.vetInsuranceMonthly}
                  onChange={(e) => set('vetInsuranceMonthly', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-2.5 py-2 focus:border-[#14452F] focus:outline-none"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#56655D]">{isKn ? 'ನಿರ್ವಹಣೆ / ತಿಂಗಳು (₹)' : 'Maintenance / mo (₹)'}</span>
                <input
                  type="number"
                  step={200}
                  value={inputs.maintenanceMonthly}
                  onChange={(e) => set('maintenanceMonthly', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-2.5 py-2 focus:border-[#14452F] focus:outline-none"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#2E7D4F]">{isKn ? 'ಗೊಬ್ಬರ / ಇತರ ಆದಾಯ (₹/ತಿಂಗಳು)' : 'Manure / Other Income / mo (₹)'}</span>
                <input
                  type="number"
                  step={500}
                  value={inputs.manureOtherIncomeMonthly}
                  onChange={(e) => set('manureOtherIncomeMonthly', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-xl border border-[#C6DCCD] bg-[#E9F2EC]/50 px-2.5 py-2 font-semibold focus:border-[#14452F] focus:outline-none"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Outputs & Charts */}
        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="card-surface rounded-2xl p-4">
              <div className="text-[11px] font-semibold text-[#56655D]">{tr(language, 'initialInvestment')}</div>
              <div className="mt-1 font-display text-2xl font-semibold text-[#14452F]">{inr(results.totalInitialInvestment)}</div>
              <div className="text-[10px] text-[#56655D]">{isKn ? 'ಹಸು + ಕೊಟ್ಟಿಗೆ + ಉಪಕರಣ' : 'animals + shed + equipment'}</div>
            </div>

            <div className="card-surface rounded-2xl p-4">
              <div className="text-[11px] font-semibold text-[#56655D]">{tr(language, 'saleableMilkVolume')}</div>
              <div className="mt-1 font-display text-2xl font-semibold text-[#14452F]">
                {results.saleableDailyMilk.toFixed(1)} {isKn ? 'ಲೀ/ದಿನ' : 'L/day'}
              </div>
              <div className="text-[10px] text-[#56655D]">
                {Math.round(results.monthlyMilkVolume)} {isKn ? 'ಲೀ/ತಿಂಗಳು' : 'L/mo'} (~{results.effectiveMilkingCows.toFixed(1)} {isKn ? 'ಹಾಲು ನೀಡುವ' : 'milking'})
              </div>
            </div>

            <div className="card-surface rounded-2xl p-4">
              <div className="text-[11px] font-semibold text-[#56655D]">{tr(language, 'monthlyMilkRevenue')}</div>
              <div className="mt-1 font-display text-2xl font-semibold text-[#2E7D4F]">{inr(results.monthlyMilkRevenue)}</div>
              <div className="text-[10px] text-[#56655D]">+ {inr(inputs.manureOtherIncomeMonthly)} {isKn ? 'ಗೊಬ್ಬರ/ಇತರ' : 'manure/other'}</div>
            </div>

            <div className="card-surface rounded-2xl p-4">
              <div className="text-[11px] font-semibold text-[#56655D]">{tr(language, 'monthlyOperatingCost')}</div>
              <div className="mt-1 font-display text-2xl font-semibold text-[#B43C2F]">{inr(results.totalMonthlyOperatingCost)}</div>
              <div className="text-[10px] text-[#56655D]">
                {isKn ? 'ಮೇವು' : 'Feed'} {Math.round((results.monthlyFeedCost / Math.max(1, results.totalMonthlyOperatingCost)) * 100)}% • {isKn ? 'ಮೀಸಲು' : 'Reserve'} {inr(results.monthlyMortalityReserve)}
              </div>
            </div>

            <div
              className={`rounded-2xl border p-4 ${
                results.monthlyNetSurplus >= 0 ? 'border-[#2E7D4F] bg-[#E9F2EC]' : 'border-[#B43C2F] bg-[#FDEDEB]'
              }`}
            >
              <div className="text-[11px] font-semibold text-[#1B2620]">{tr(language, 'estNetSurplus')}</div>
              <div className={`mt-1 font-display text-2xl font-semibold ${results.monthlyNetSurplus >= 0 ? 'text-[#14452F]' : 'text-[#B43C2F]'}`}>
                {inr(results.monthlyNetSurplus)}/{isKn ? 'ತಿಂ' : 'mo'}
              </div>
              <div className="text-[10px] text-[#56655D]">{isKn ? 'ವಾರ್ಷಿಕ ಅಂದಾಜು:' : 'Annual est.:'} {inr(results.annualNetSurplus)}</div>
            </div>

            <div className="rounded-2xl border border-[#D99B26]/40 bg-[#FDF4E3] p-4">
              <div className="text-[11px] font-semibold text-[#B87E14]">{tr(language, 'breakEvenRoi')}</div>
              <div className="mt-1 font-display text-2xl font-semibold text-[#14452F]">
                {Number.isFinite(results.breakEvenMonths) ? `${results.breakEvenMonths.toFixed(1)} ${isKn ? 'ತಿಂ' : 'mo'}` : 'N/A'}
              </div>
              <div className="text-[10px] text-[#56655D]">{isKn ? 'ವಾರ್ಷಿಕ ROI ಅಂದಾಜು:' : 'Annualized ROI est.:'} {results.annualRoiPct.toFixed(1)}%</div>
            </div>
          </div>

          <div className="card-surface rounded-3xl p-5">
            <h3 className="font-display text-lg font-semibold text-[#14452F]">{tr(language, 'cashFlowTitle')}</h3>
            <p className="mb-3 text-xs text-[#56655D]">
              {isKn
                ? 'ಮೂಲ ಹೈನುಗಾರಿಕೆಯ ಸಾಮರ್ಥ್ಯವನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ತಿಳಿಯಲು ಹಾಲಿನ ಆದಾಯವನ್ನು ಗೊಬ್ಬರ/ಇತರ ಆದಾಯದಿಂದ ಪ್ರತ್ಯೇಕಿಸಲಾಗಿದೆ.'
                : 'Milk revenue is separated cleanly from manure/other income so you can evaluate core dairy viability.'}
            </p>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyBarData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2DDD0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#1B2620' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#56655D' }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(val: number) => [inr(val), isKn ? 'ಮಾಸಿಕ ಅಂದಾಜು' : 'Monthly Estimate']} />
                  <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                    {monthlyBarData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card-surface rounded-3xl p-5">
            <h3 className="font-display text-lg font-semibold text-[#14452F]">{tr(language, 'cumPosTitle')}</h3>
            <p className="mb-3 text-xs text-[#56655D]">
              {isKn
                ? 'ರೇಖೆಯು ₹0 ಅನ್ನು ದಾಟುವ ಸ್ಥಳವು ನಿಮ್ಮ ಅಂದಾಜು ಬಂಡವಾಳ ಮರುಪಾವತಿ ತಿಂಗಳನ್ನು ತೋರಿಸುತ್ತದೆ.'
                : 'Where the line crosses ₹0 represents your approximate simple payback month under steady assumptions.'}
            </p>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={results.projection}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2DDD0" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#56655D' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#56655D' }} tickFormatter={(v) => `₹${(v / 100000).toFixed(1)}L`} />
                  <Tooltip formatter={(val: number) => [inr(val), isKn ? 'ಸಂಚಿತ ನಿವ್ವಳ ಸ್ಥಿತಿ' : 'Cumulative Net Position']} />
                  <Legend />
                  <ReferenceLine y={0} stroke="#14452F" strokeDasharray="4 4" />
                  <Line
                    type="monotone"
                    dataKey="cumulative"
                    name={isKn ? 'ಸಂಚಿತ ನಗದು ಸ್ಥಿತಿ' : 'Cumulative Cash Position'}
                    stroke="#2E7D4F"
                    strokeWidth={3}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
