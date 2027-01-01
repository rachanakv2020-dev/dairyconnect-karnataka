import React, { useMemo } from 'react';
import { ArrowRight, Calculator, CheckCircle2, Compass, Sparkles, X } from 'lucide-react';
import { useApp } from '../../src/context/AppContext';
import { KARNATAKA_DISTRICTS } from '../../src/data/seedData';
import { DISTRICT_INFO_KN } from '../../src/data/kannadaData';
import { trDistrict, trZone } from '../../src/data/translations';

export const FarmPlannerModal: React.FC = () => {
  const {
    language,
    plannerOpen,
    setPlannerOpen,
    farmPlan,
    setFarmPlan,
    selectedDistrict,
    setSelectedDistrict,
    applyPlanToShed,
    applyPlanToCalculator,
  } = useApp();

  // Always align displayed district with global selectedDistrict
  const activeDistrictName = selectedDistrict || farmPlan.district;

  const isKn = language === 'kn';

  const districtInfo = useMemo(
    () => KARNATAKA_DISTRICTS.find((d) => d.name === activeDistrictName) ?? KARNATAKA_DISTRICTS[0],
    [activeDistrictName],
  );
  const districtKn = DISTRICT_INFO_KN[districtInfo.name];

  const estCapexLow = useMemo(() => {
    const cowCost = farmPlan.targetHerd * (farmPlan.primaryGoal === 'Indigenous Conservation' ? 0.45 : 0.65);
    const shedCost = farmPlan.targetHerd * 0.42;
    const equipCost = farmPlan.targetHerd <= 5 ? 0.5 : farmPlan.targetHerd <= 15 ? 1.4 : 2.5;
    return Number((cowCost + shedCost + equipCost).toFixed(1));
  }, [farmPlan]);

  const recommendedBreedHint = useMemo(() => {
    if (farmPlan.primaryGoal === 'Indigenous Conservation') {
      if (districtInfo.zone === 'Malnad' || districtInfo.zone === 'Coastal') {
        return isKn ? 'ಮಲೆನಾಡು ಗಿಡ್ಡ (ಸಂರಕ್ಷಣೆ) ಅಥವಾ ಗಿರ್' : 'Malnad Gidda (conservation) or Gir';
      }
      if (districtInfo.zone === 'Northern Maidan') {
        return isKn ? 'ದೇವಣಿ (ದ್ವಿ-ಉದ್ದೇಶ) ಅಥವಾ ಗಿರ್/ಸಾಹಿವಾಲ್' : 'Deoni (dual-purpose) or Gir/Sahiwal';
      }
      return isKn ? 'ಹಳ್ಳಿಕಾರ್ / ಅಮೃತ್ ಮಹಲ್ (ಸಂರಕ್ಷಣೆ) ಅಥವಾ ಗಿರ್ (ಹಾಲು)' : 'Hallikar / Amrit Mahal (conservation) or Gir (dairy)';
    }
    if (districtInfo.zone === 'Northern Maidan') {
      return isKn ? 'ಜರ್ಸಿ ಮಿಶ್ರತಳಿ ಅಥವಾ ಗಿರ್ (ಬಿಸಿಲು ಸಹಿಷ್ಣು ಹಾಲಿನ ತಳಿ)' : 'Jersey Crossbred or Gir (heat-resilient dairy)';
    }
    if (districtInfo.zone === 'Coastal') {
      return isKn ? 'ಉತ್ತಮ ಗಾಳಿ-ಬೆಳಕುಳ್ಳ ಕೊಟ್ಟಿಗೆಯೊಂದಿಗೆ ಜರ್ಸಿ ಮಿಶ್ರತಳಿ' : 'Jersey Crossbred with strong roof airflow';
    }
    return isKn
      ? 'ಜರ್ಸಿ ಮಿಶ್ರತಳಿ (ಆರಂಭಿಕರಿಗೆ ಸಮತೋಲಿತ) ಅಥವಾ HF ಮಿಶ್ರತಳಿ (ಹೆಚ್ಚು ಹಾಲು)'
      : 'Jersey Crossbred (beginner balanced) or HF Crossbred (high volume)';
  }, [districtInfo.zone, farmPlan.primaryGoal, isKn]);

  const recommendedShedSqFt = farmPlan.targetHerd * 110 + 180;
  const budgetGap = Number((farmPlan.budgetLakhs - estCapexLow).toFixed(1));

  if (!plannerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D2F20]/55 p-4 backdrop-blur-xs"
      onClick={() => setPlannerOpen(false)}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#E2DDD0] bg-[#FAF7F0] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between border-b border-[#E2DDD0] bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FDF4E3] text-[#B87E14]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold text-[#14452F]">
                {language === 'kn' ? 'ನನ್ನ ಮೊದಲ ಹೈನು ಫಾರ್ಮ್ ಯೋಜಕ' : 'My First Dairy Farm Planner'}
              </h2>
              <p className="text-xs text-[#56655D]">
                {language === 'kn'
                  ? 'ನಿಮ್ಮ ಜಿಲ್ಲೆ, ಜಮೀನು ಮತ್ತು ಬಜೆಟ್‌ಗೆ ತಕ್ಕ ಆರಂಭಿಕ ಮಾರ್ಗಸೂಚಿ.'
                  : 'Editable starter roadmap tailored to your district, land, and budget.'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setPlannerOpen(false)}
            className="rounded-lg p-1.5 text-[#56655D] hover:bg-[#FAF7F0]"
            aria-label="Close planner"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-2">
          {/* Inputs */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2E7D4F]">
              {language === 'kn' ? '1. ನಿಮ್ಮ ಆರಂಭಿಕ ಮಾಹಿತಿ' : '1. Your Starting Inputs'}
            </h3>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#1B2620]">
                {isKn ? 'ಕರ್ನಾಟಕ ಜಿಲ್ಲೆ' : 'Karnataka District'}
              </span>
              <select
                value={activeDistrictName}
                onChange={(e) => {
                  const nextDist = e.target.value;
                  setSelectedDistrict(nextDist);
                  setFarmPlan({ ...farmPlan, district: nextDist });
                }}
                className="w-full rounded-xl border border-[#E2DDD0] bg-white px-3 py-2.5 text-sm focus:border-[#14452F] focus:outline-none"
              >
                {KARNATAKA_DISTRICTS.map((d) => (
                  <option key={d.name} value={d.name}>
                    {trDistrict(language, d.name)} ({trZone(language, d.zone)})
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#1B2620]">
                {isKn ? 'ಪ್ರಮುಖ ಗುರಿ' : 'Primary Goal'}
              </span>
              <select
                value={farmPlan.primaryGoal}
                onChange={(e) =>
                  setFarmPlan({
                    ...farmPlan,
                    primaryGoal: e.target.value as typeof farmPlan.primaryGoal,
                  })
                }
                className="w-full rounded-xl border border-[#E2DDD0] bg-white px-3 py-2.5 text-sm focus:border-[#14452F] focus:outline-none"
              >
                <option value="Starter Family Income">
                  {isKn ? 'ಆರಂಭಿಕ ಕುಟುಂಬ ಆದಾಯ' : 'Starter Family Income'}
                </option>
                <option value="Commercial Expansion">
                  {isKn ? 'ವಾಣಿಜ್ಯ ವಿಸ್ತರಣೆ' : 'Commercial Expansion'}
                </option>
                <option value="Indigenous Conservation">
                  {isKn ? 'ದೇಸಿ ತಳಿ ಸಂರಕ್ಷಣೆ' : 'Indigenous Conservation'}
                </option>
              </select>
            </label>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold text-[#1B2620]">
                <span>{isKn ? 'ಗುರಿ ಹಿಂಡಿನ ಗಾತ್ರ' : 'Target Herd Size'}</span>
                <span className="text-[#14452F]">
                  {farmPlan.targetHerd} {isKn ? 'ಹಸುಗಳು' : 'cows'}
                </span>
              </div>
              <input
                type="range"
                min={2}
                max={30}
                value={farmPlan.targetHerd}
                onChange={(e) => setFarmPlan({ ...farmPlan, targetHerd: Number(e.target.value) })}
                className="w-full"
              />
              <div className="flex justify-between text-[10px] text-[#56655D]">
                <span>{isKn ? '2 (ಆರಂಭಿಕ)' : '2 (Starter)'}</span>
                <span>{isKn ? '15 (ಬೆಳೆಯುತ್ತಿರುವ)' : '15 (Growing)'}</span>
                <span>{isKn ? '30 (ವಾಣಿಜ್ಯ)' : '30 (Commercial)'}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#1B2620]">
                  {isKn ? 'ಬಜೆಟ್ (₹ ಲಕ್ಷ)' : 'Budget (₹ Lakhs)'}
                </span>
                <input
                  type="number"
                  min={1}
                  max={200}
                  step={0.5}
                  value={farmPlan.budgetLakhs}
                  onChange={(e) =>
                    setFarmPlan({ ...farmPlan, budgetLakhs: Math.max(1, Number(e.target.value) || 1) })
                  }
                  className="w-full rounded-xl border border-[#E2DDD0] bg-white px-3 py-2 text-sm focus:border-[#14452F] focus:outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#1B2620]">
                  {isKn ? 'ಕೊಟ್ಟಿಗೆ ಜಾಗ (ಚ.ಅಡಿ)' : 'Shed Space (sq.ft)'}
                </span>
                <input
                  type="number"
                  min={400}
                  max={50000}
                  step={100}
                  value={farmPlan.landSqFt}
                  onChange={(e) =>
                    setFarmPlan({ ...farmPlan, landSqFt: Math.max(400, Number(e.target.value) || 400) })
                  }
                  className="w-full rounded-xl border border-[#E2DDD0] bg-white px-3 py-2 text-sm focus:border-[#14452F] focus:outline-none"
                />
              </label>
            </div>
          </div>

          {/* Generated Plan Summary */}
          <div className="space-y-4 rounded-2xl border border-[#C6DCCD] bg-white p-5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2E7D4F]">
              {language === 'kn' ? '2. ಸಿದ್ಧಪಡಿಸಿದ ಆರಂಭಿಕ ಯೋಜನೆ' : '2. Generated Starter Plan'}
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#E9F2EC] p-3">
                <div className="text-[11px] text-[#56655D]">
                  {isKn ? 'ಅಂದಾಜು ಆರಂಭಿಕ ಬಜೆಟ್' : 'Est. Setup Budget'}
                </div>
                <div className="font-display text-xl font-semibold text-[#14452F]">
                  ₹{estCapexLow} {isKn ? 'ಲಕ್ಷ' : 'L'}
                </div>
                <div className="text-[10px] text-[#56655D]">
                  {isKn ? 'ಅಂದಾಜು ಆರಂಭಿಕ ಶ್ರೇಣಿ' : 'indicative starting range'}
                </div>
              </div>
              <div className="rounded-xl bg-[#FDF4E3] p-3">
                <div className="text-[11px] text-[#56655D]">
                  {isKn ? 'ಅಂದಾಜು ಕೊಟ್ಟಿಗೆ ವಿಸ್ತೀರ್ಣ' : 'Est. Shed Footprint'}
                </div>
                <div className="font-display text-xl font-semibold text-[#B87E14]">
                  {recommendedShedSqFt.toLocaleString()} {isKn ? 'ಚ.ಅಡಿ' : 'sq.ft'}
                </div>
                <div className="text-[10px] text-[#56655D]">
                  {farmPlan.landSqFt >= recommendedShedSqFt
                    ? isKn ? 'ನಿಮ್ಮ ಜಾಗಕ್ಕೆ ಹೊಂದುತ್ತದೆ' : 'Fits your space'
                    : isKn ? 'ಕಡಿಮೆ ಜಾಗ — ಕಡಿಮೆ ಹಸುಗಳಿಂದ ಆರಂಭಿಸಿ' : 'Tight — consider fewer cows'}
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs text-[#1B2620]">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2E7D4F]" />
                <span>
                  <strong>
                    {isKn ? `ವಲಯ ಸಲಹೆ (${trZone(language, districtInfo.zone)})` : `Zone Insight (${districtInfo.zone})`}:
                  </strong>{' '}
                  {isKn ? (districtKn?.recommendedFocus ?? districtInfo.recommendedFocus) : districtInfo.recommendedFocus}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2E7D4F]" />
                <span>
                  <strong>{isKn ? 'ತಳಿ ಪರಿಶೀಲನೆ' : 'Breed Exploration'}:</strong> {recommendedBreedHint}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2E7D4F]" />
                <span>
                  <strong>{isKn ? 'ಸ್ಥಳೀಯ ಹಾಲು ಒಕ್ಕೂಟ' : 'Local Milk Union'}:</strong>{' '}
                  {isKn ? (districtKn?.kmfUnionHint ?? districtInfo.kmfUnionHint) : districtInfo.kmfUnionHint}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B87E14]" />
                <span>
                  <strong>{isKn ? 'ಬಜೆಟ್ ಪರಿಶೀಲನೆ' : 'Budget Check'}:</strong>{' '}
                  {budgetGap >= 0
                    ? isKn
                      ? `ದುಡಿಯುವ ಬಂಡವಾಳ ಮತ್ತು ಒಣ ಮೇವಿಗೆ ಸುಮಾರು ₹${budgetGap} ಲಕ್ಷ ಉಳಿಯುತ್ತದೆ.`
                      : `Approx. ₹${budgetGap} L buffer remains for working capital & dry fodder.`
                    : isKn
                      ? `ಸುಮಾರು ₹${Math.abs(budgetGap)} ಲಕ್ಷ ಕೊರತೆ — ಕಡಿಮೆ ಹಸುಗಳಿಂದ ಆರಂಭಿಸಿ ಅಥವಾ KCC/ಬ್ಯಾಂಕ್ ಸಾಲ ಪರಿಶೀಲಿಸಿ.`
                      : `Indicative gap of ₹${Math.abs(budgetGap)} L — consider starting with fewer animals or checking KCC/bank finance.`}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={() => applyPlanToShed({ ...farmPlan, district: activeDistrictName })}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#14452F] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0D2F20] cursor-pointer"
              >
                <Compass className="h-4 w-4 text-[#D99B26]" />
                {language === 'kn'
                  ? `${farmPlan.targetHerd} ಹಸುಗಳ ವಿನ್ಯಾಸವನ್ನು 3D ಕೊಟ್ಟಿಗೆಯಲ್ಲಿ ತೆರೆಯಿರಿ`
                  : `Open ${farmPlan.targetHerd}-Cow Layout in 3D Shed`}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => applyPlanToCalculator({ ...farmPlan, district: activeDistrictName })}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#14452F] px-4 py-2.5 text-sm font-semibold text-[#14452F] hover:bg-[#E9F2EC] cursor-pointer"
              >
                <Calculator className="h-4 w-4" />
                {language === 'kn'
                  ? `${farmPlan.targetHerd} ಹಸುಗಳಿಗೆ ಲಾಭ ಲೆಕ್ಕಾಚಾರ ನಡೆಸಿ`
                  : `Run Profit Calculator for ${farmPlan.targetHerd} Cows`}
              </button>
            </div>
            <p className="text-[10px] leading-snug text-[#56655D]">
              {isKn
                ? '*ಕೇವಲ ಅಂದಾಜು ಶೈಕ್ಷಣಿಕ ಯೋಜನೆ. ಸ್ಥಳೀಯವಾಗಿ ಭೂಮಿ ನಿಯಮ, ನಿರ್ಮಾಣ ದರ ಮತ್ತು ಪಶುವೈದ್ಯ ಸಲಹೆ ಪರಿಶೀಲಿಸಿ.'
                : '*Indicative educational planning estimate only. Verify land norms, construction quotes, and veterinary advice locally.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
