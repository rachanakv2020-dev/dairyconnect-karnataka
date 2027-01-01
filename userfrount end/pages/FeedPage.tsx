import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Clock,
  Droplets,
  Leaf,
  Scale,
  Sparkles,
  Sun,
  Wheat,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../src/context/AppContext';

type LactStage = 'Early Lactation' | 'Mid Lactation' | 'Late Lactation' | 'Dry / Pregnant' | 'Growing Heifer';
type FodderAvail = 'Abundant Green' | 'Balanced' | 'Mostly Dry';

export const FeedPage: React.FC = () => {
  const { language } = useApp();
  const isKn = language === 'kn';

  const [bodyWeightKg, setBodyWeightKg] = useState(400);
  const [milkYieldL, setMilkYieldL] = useState(12);
  const [stage, setStage] = useState<LactStage>('Mid Lactation');
  const [fodderAvailability, setFodderAvailability] = useState<FodderAvail>('Balanced');

  const estimate = useMemo(() => {
    const dmPct = stage === 'Dry / Pregnant' ? 0.022 : stage === 'Growing Heifer' ? 0.025 : 0.03;
    const estDryMatterKg = Number((bodyWeightKg * dmPct + (stage.includes('Lactation') ? milkYieldL * 0.14 : 0)).toFixed(1));
    const effectiveYield = stage.includes('Lactation') ? milkYieldL : 0;
    const greenFactor = fodderAvailability === 'Abundant Green' ? 1.2 : fodderAvailability === 'Mostly Dry' ? 0.55 : 1.0;

    const greenFodderKg = Math.round(Math.max(8, Math.min(34, (bodyWeightKg / 400) * 18 * greenFactor + (effectiveYield * 0.3))));
    const dryFodderKg = Number((Math.max(2.5, (fodderAvailability === 'Mostly Dry' ? 7.5 : 4.5) * (bodyWeightKg / 400))).toFixed(1));

    let concentrateKg = 1.5;
    if (stage.includes('Lactation')) {
      concentrateKg = Number((1.5 + effectiveYield * 0.4).toFixed(1));
    } else if (stage === 'Dry / Pregnant') {
      concentrateKg = 2.0;
    } else {
      concentrateKg = 1.2;
    }

    const mineralG = stage.includes('Lactation') ? Math.round(50 + effectiveYield * 2.5) : 40;
    const saltG = 35;
    const waterL = Math.round(Math.max(30, bodyWeightKg * 0.08 + effectiveYield * 3.5));

    return { estDryMatterKg, greenFodderKg, dryFodderKg, concentrateKg, mineralG, saltG, waterL };
  }, [bodyWeightKg, milkYieldL, stage, fodderAvailability]);

  const chartData = [
    { name: isKn ? 'ಹಸಿರು ಮೇವು (kg)' : 'Green Fodder (kg)', kg: estimate.greenFodderKg, fill: '#2E7D4F' },
    { name: isKn ? 'ಒಣ ಮೇವು (kg)' : 'Dry Fodder (kg)', kg: estimate.dryFodderKg, fill: '#D99B26' },
    { name: isKn ? 'ದಾಣಿ (kg)' : 'Concentrate (kg)', kg: estimate.concentrateKg, fill: '#7A5438' },
  ];

  const feedCategories = [
    {
      title: isKn ? 'ಹಸಿರು ಮೇವು' : 'Green Fodder',
      icon: <Leaf className="h-5 w-5 text-[#2E7D4F]" />,
      examples: isKn
        ? 'ಹೈಬ್ರಿಡ್ ನೇಪಿಯರ್ (CO-4/CO-5/ಸೂಪರ್ ನೇಪಿಯರ್), ಮೇವಿನ ಮೆಕ್ಕೆಜೋಳ, ಜೋಳ, ಲೂಸರ್ನ್, ಅಲಸಂದೆ, ಅಜೋಲ್ಲಾ.'
        : 'Hybrid Napier (CO-4/CO-5/Super Napier), Fodder Maize, Sorghum (Jowar), Lucerne, Cowpea, Azolla (supplement).',
      notes: isKn
        ? 'ನೈಸರ್ಗಿಕ ಜೀವಸತ್ವಗಳು, ರುಚಿ ಮತ್ತು ತೇವಾಂಶದ ಮುಖ್ಯ ಮೂಲ. ಕತ್ತರಿಸಿ ನೀಡುವುದರಿಂದ ವ್ಯರ್ಥ ಕಡಿಮೆಯಾಗುತ್ತದೆ.'
        : 'Primary source of natural vitamins, palatability, and hydration. Chopping before feeding cuts sorting waste.',
    },
    {
      title: isKn ? 'ಒಣ ಮೇವು' : 'Dry Fodder',
      icon: <Wheat className="h-5 w-5 text-[#B87E14]" />,
      examples: isKn
        ? 'ರಾಗಿ ಹುಲ್ಲು, ಭತ್ತದ ಹುಲ್ಲು, ಜೋಳದ ದಂಟು, ಶೇಂಗಾ ಬಳ್ಳಿ, ಒಣ ಹುಲ್ಲು.'
        : 'Ragi straw, paddy straw, sorghum stover, groundnut haulms, dry grasses.',
      notes: isKn
        ? 'ಸರಿಯಾದ ಮೆಲುಕು ಹಾಕುವಿಕೆ ಮತ್ತು ಬೆಣ್ಣೆ/ಕೊಬ್ಬಿನ ಸ್ಥಿರತೆಗೆ ಅಗತ್ಯವಾದ ನಾರಿನಂಶ ನೀಡುತ್ತದೆ. ಬೂಜು ಹಿಡಿಯದಂತೆ ಒಣವಾಗಿ ಸಂಗ್ರಹಿಸಿ.'
        : 'Provides essential structural fibre for proper rumination (cud chewing) and butterfat stability. Store strictly dry to avoid mould.',
    },
    {
      title: isKn ? 'ದಾಣಿ (Concentrates)' : 'Concentrates',
      icon: <Scale className="h-5 w-5 text-[#7A5438]" />,
      examples: isKn
        ? 'ಸಮತೋಲಿತ ಪಶು ಆಹಾರ ಪೆಲ್ಲೆಟ್ (ಉದಾ: ನಂದಿನಿ ಫೀಡ್), ಗೋಧಿ/ಅಕ್ಕಿ ತೌಡು, ಹಿಂಡಿ, ಮೆಕ್ಕೆಜೋಳ.'
        : 'Balanced BIS-standard cattle feed pellets (e.g., cooperative Nandini feed), wheat/rice bran, oil cakes, maize grain.',
      notes: isKn
        ? 'ಹಾಲಿನ ಉತ್ಪಾದನೆ ಮತ್ತು ಗರ್ಭಾವಸ್ಥೆಗೆ ಅಗತ್ಯ ಶಕ್ತಿ ಮತ್ತು ಪ್ರೋಟೀನ್ ಒದಗಿಸುತ್ತದೆ. ಬೆಳಿಗ್ಗೆ ಮತ್ತು ಸಂಜೆ ವಿಂಗಡಿಸಿ ನೀಡಿ.'
        : 'Supplies concentrated energy and protein for milk production and pregnancy. Divide across morning & evening feeds.',
    },
    {
      title: isKn ? 'ಖನಿಜ, ಉಪ್ಪು & ನೀರು' : 'Minerals, Salt & Water',
      icon: <Droplets className="h-5 w-5 text-[#3B7A8C]" />,
      examples: isKn
        ? 'ಪ್ರದೇಶ-ಆಧಾರಿತ ಖನಿಜ ಮಿಶ್ರಣ, ಶುದ್ಧ ಅಯೋಡಿನ್ ಉಪ್ಪು, ನಿರಂತರ ತಂಪಾದ ಕುಡಿಯುವ ನೀರು.'
        : 'Area-specific mineral mixture, clean iodized salt, continuous cool fresh drinking water.',
      notes: isKn
        ? 'ಹಾಲು ~87% ನೀರು! ನೀರಿನ ಕೊರತೆಯಿಂದ ಹಾಲು ಗಂಟೆಗಳಲ್ಲಿ ಇಳಿಯುತ್ತದೆ. ಖನಿಜ ಕೊರತೆಯಿಂದ ಬೆದೆ ಚಕ್ರಕ್ಕೆ ತೊಂದರೆ.'
        : 'Milk is ~87% water! Clean water shortages drop yield within hours. Mineral gaps impair heat cycles and immunity.',
    },
  ];

  const schedule = [
    {
      time: isKn ? 'ಬೆಳಿಗ್ಗೆ 5:00 – 5:30' : '5:00 – 5:30 AM',
      task: isKn ? 'ಮುಂಜಾನೆ ಪರಿಶೀಲನೆ & ನೀರು' : 'Early Morning Check & Water',
      desc: isKn ? 'ಹಸುಗಳನ್ನು ಗಮನಿಸಿ, ಶುದ್ಧ ನೀರು ನೀಡಿ, ತೊಟ್ಟಿ ಸ್ವಚ್ಛಗೊಳಿಸಿ, ಕೆಚ್ಚಲು ಪರೀಕ್ಷಿಸಿ.' : 'Inspect cows, offer fresh water, clean troughs, strip-cup udder check.',
    },
    {
      time: isKn ? 'ಬೆಳಿಗ್ಗೆ 5:30 – 6:30' : '5:30 – 6:30 AM',
      task: isKn ? 'ಬೆಳಿಗ್ಗೆ ಹಾಲು ಕರೆಯುವುದು & ಅರ್ಧ ದಾಣಿ' : 'Morning Milking & Half Concentrate',
      desc: isKn ? 'ಶಾಂತವಾಗಿ ಹಾಲು ಕರೆಯಿರಿ; ಖನಿಜ ಮಿಶ್ರಣದೊಂದಿಗೆ ಬೆಳಗಿನ ದಾಣಿ ನೀಡಿ.' : 'Consistent calm milking; offer morning concentrate portion with mineral mix.',
    },
    {
      time: isKn ? 'ಬೆಳಿಗ್ಗೆ 7:30 – 8:30' : '7:30 – 8:30 AM',
      task: isKn ? 'ಬೆಳಗಿನ ಮೇವು ಮಿಶ್ರಣ' : 'Morning Fodder Blend',
      desc: isKn ? 'ಕೊಟ್ಟಿಗೆ ಸ್ವಚ್ಛಗೊಳಿಸಿದ ನಂತರ ಕತ್ತರಿಸಿದ ಹಸಿರು + ಒಣ ಮೇವು ಮಿಶ್ರಣ ನೀಡಿ.' : 'Serve chopped green + dry fodder blend after shed floor scraping.',
    },
    {
      time: isKn ? 'ಮಧ್ಯಾಹ್ನ 12:30 – 2:00' : '12:30 – 2:00 PM',
      task: isKn ? 'ಮಧ್ಯಾಹ್ನ ನೀರು & ನೆರಳು ಪರಿಶೀಲನೆ' : 'Midday Water & Shade Check',
      desc: isKn ? 'ತಂಪಾದ ನೀರಿನ ತೊಟ್ಟಿ ತುಂಬಿಸಿ; ಬಿಸಿ ಬೇಸಿಗೆಯಲ್ಲಿ ಫ್ಯಾನ್/ಕೂಲರ್ ಚಾಲನೆ ಮಾಡಿ.' : 'Top up cool water troughs; turn on fans/coolers during hot Karnataka afternoons.',
    },
    {
      time: isKn ? 'ಸಂಜೆ 4:30 – 5:30' : '4:30 – 5:30 PM',
      task: isKn ? 'ಸಂಜೆ ಹಾಲು ಕರೆಯುವುದು & ದಾಣಿ' : 'Evening Milking & Concentrate',
      desc: isKn ? 'ನೈರ್ಮಲ್ಯಯುತ ಹಾಲು ಕರೆಯುವುದನ್ನು ಪುನರಾವರ್ತಿಸಿ, ಉಳಿದ ದಾಣಿ ನೀಡಿ.' : 'Repeat hygienic milking routine and feed remaining concentrate portion.',
    },
    {
      time: isKn ? 'ಸಂಜೆ 6:30 – 7:30' : '6:30 – 7:30 PM',
      task: isKn ? 'ಸಂಜೆಯ ಮೇವು' : 'Evening Fodder',
      desc: isKn ? 'ರಾತ್ರಿ ಮೆಲುಕು ಹಾಕಲು ತಾಜಾ ಕತ್ತರಿಸಿದ ಹಸಿರು ಮತ್ತು ಒಣ ಮೇವು ನೀಡಿ.' : 'Serve fresh chopped green fodder and dry roughage for overnight rumination.',
    },
    {
      time: isKn ? 'ರಾತ್ರಿ 9:00' : '9:00 PM',
      task: isKn ? 'ರಾತ್ರಿ ತ್ವರಿತ ಪರಿಶೀಲನೆ' : 'Quick Night Inspection',
      desc: isKn ? 'ನೀರಿನ ಮಟ್ಟ, ಒಣ ಹಾಸಿಗೆ ಮತ್ತು ಕರು ಹಾಕುವ ಲಕ್ಷಣಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.' : 'Verify water level, dry bedding, calving alerts, and quiet resting environment.',
    },
  ];

  const stageLabel: Record<LactStage, string> = {
    'Early Lactation': isKn ? 'ಆರಂಭಿಕ ಹಾಲು ಅವಧಿ (0–90 ದಿನ)' : 'Early Lactation (0–90 days)',
    'Mid Lactation': isKn ? 'ಮಧ್ಯಮ ಹಾಲು ಅವಧಿ (90–200 ದಿನ)' : 'Mid Lactation (90–200 days)',
    'Late Lactation': isKn ? 'ಕೊನೆಯ ಹಾಲು ಅವಧಿ (200+ ದಿನ)' : 'Late Lactation (200+ days)',
    'Dry / Pregnant': isKn ? 'ಬತ್ತಿದ / ಗರ್ಭಿಣಿ ಅವಧಿ' : 'Dry / Late Pregnant',
    'Growing Heifer': isKn ? 'ಬೆಳೆಯುತ್ತಿರುವ ಕರು/ಹೆಣ್ಣು ಕರು' : 'Growing Heifer',
  };

  const fodderLabel: Record<FodderAvail, string> = {
    'Abundant Green': isKn ? 'ಹೆಚ್ಚು ಹಸಿರು' : 'Abundant Green',
    Balanced: isKn ? 'ಸಮತೋಲಿತ' : 'Balanced',
    'Mostly Dry': isKn ? 'ಹೆಚ್ಚಾಗಿ ಒಣ' : 'Mostly Dry',
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-10">
      <div className="space-y-3">
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2E7D4F]">
          {isKn ? 'ಪೋಷಣೆ ಮತ್ತು ಮೇವಿನ ಯೋಜನೆ' : 'Nutrition & Fodder Planning'}
        </span>
        <h1 className="font-display text-3xl font-semibold text-[#14452F] sm:text-4xl">
          {isKn ? 'ಜಾನುವಾರು ಆಹಾರ ಮತ್ತು ಪೋಷಣೆ ಮಾರ್ಗದರ್ಶಿ' : 'Cattle Feeding & Nutrition Guide'}
        </h1>
        <p className="max-w-3xl text-sm text-[#56655D]">
          {isKn
            ? 'ಡೈರಿ ಫಾರ್ಮ್‌ನ ದೈನಂದಿನ ನಿರ್ವಹಣಾ ವೆಚ್ಚದಲ್ಲಿ ಸುಮಾರು 60–70% ಮೇವು/ಆಹಾರವೇ ಆಗಿರುತ್ತದೆ. ಪ್ರತಿ ಹಸುವಿನ ತೂಕ, ಹಾಲಿನ ಇಳುವರಿ ಮತ್ತು ಹಂತಕ್ಕೆ ತಕ್ಕಂತೆ ಹಸಿರು ಮೇವು, ಒಣ ಮೇವು, ದಾಣಿ, ಖನಿಜ ಮತ್ತು ನೀರನ್ನು ಸಮತೋಲನಗೊಳಿಸಿ.'
            : 'Feed represents roughly 60–70% of ongoing dairy farm operating costs. Balance green fodder, dry roughage, concentrates, minerals, and clean water according to each cow’s weight, yield, and lactation stage.'}
        </p>
      </div>

      {/* Warning banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#D99B26]/40 bg-[#FDF4E3] p-4 text-xs leading-relaxed text-[#1B2620]">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#B87E14]" />
        <div>
          {isKn ? (
            <>
              <strong>ಒಂದೇ ರೀತಿಯ ಆಹಾರ ಎಲ್ಲಾ ಹಸುಗಳಿಗೆ ಅನ್ವಯಿಸುವುದಿಲ್ಲ:</strong> ಕೆಳಗಿನ ಅಂಕಿಅಂಶಗಳು ಸಾಮಾನ್ಯ ಪಶು ಪೋಷಣಾ ನಿಯಮಗಳ ಆಧಾರದ <em>ಅಂದಾಜು ಶೈಕ್ಷಣಿಕ ಮಾರ್ಗಸೂಚಿ</em>. ನಿಖರ ಪ್ರಮಾಣಕ್ಕಾಗಿ ಪಶುವೈದ್ಯರು ಅಥವಾ KMF ವಿಸ್ತರಣಾ ಅಧಿಕಾರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ.
            </>
          ) : (
            <>
              <strong>No Single Fixed Ration Applies to Every Cow:</strong> Figures generated below are <em>indicative educational planning estimates</em> based on general livestock nutrition rules of thumb. Always consult a qualified veterinarian, KMF dairy extension officer, or livestock nutritionist (e.g., NDDB Ration Balancing Programme) to finalize exact feed quantities using local fodder nutrient values.
            </>
          )}
        </div>
      </div>

      {/* 4 pillars */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {feedCategories.map((c) => (
          <div key={c.title} className="card-surface rounded-2xl p-5 space-y-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FAF7F0] border border-[#E2DDD0]">
              {c.icon}
            </div>
            <h2 className="font-display text-lg font-semibold text-[#14452F]">{c.title}</h2>
            <p className="text-xs font-medium text-[#2E7D4F]">{c.examples}</p>
            <p className="text-xs leading-relaxed text-[#56655D]">{c.notes}</p>
          </div>
        ))}
      </div>

      {/* Interactive Personalized Ration Estimator */}
      <div className="card-surface overflow-hidden rounded-3xl">
        <div className="border-b border-[#E2DDD0] bg-[#14452F] px-6 py-5 text-white">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#D99B26]">
            <Sparkles className="h-4 w-4" /> {isKn ? 'ಸಂವಾದಾತ್ಮಕ ಸಾಧನ' : 'Interactive Tool'}
          </div>
          <h2 className="mt-1 font-display text-2xl font-semibold">
            {isKn ? 'ದೈನಂದಿನ ಅಂದಾಜು ರೇಷನ್ ಲೆಕ್ಕಾಚಾರ (ಪ್ರತಿ ಹಸುವಿಗೆ)' : 'Daily Indicative Ration Estimator (Per Cow)'}
          </h2>
          <p className="text-xs text-[#E9F2EC]/85">
            {isKn
              ? 'ಪ್ರಾಣಿಯ ತೂಕ, ದೈನಂದಿನ ಹಾಲಿನ ಇಳುವರಿ, ಹಂತ ಮತ್ತು ಮೇವಿನ ಲಭ್ಯತೆಯನ್ನು ಬದಲಿಸಿ ಅಂದಾಜು ಪ್ರಮಾಣ ನೋಡಿ.'
              : 'Adjust animal weight, daily milk yield, physiological stage, and fodder supply to see rough daily planning quantities.'}
          </p>
        </div>

        <div className="grid gap-8 p-6 lg:grid-cols-12">
          {/* Controls */}
          <div className="space-y-5 lg:col-span-5">
            <div>
              <div className="flex justify-between text-xs font-semibold text-[#1B2620]">
                <span>{isKn ? 'ಪ್ರಾಣಿಯ ದೇಹದ ತೂಕ' : 'Animal Body Weight'}</span>
                <span className="text-[#14452F]">{bodyWeightKg} kg</span>
              </div>
              <input
                type="range"
                min={200}
                max={650}
                step={10}
                value={bodyWeightKg}
                onChange={(e) => setBodyWeightKg(Number(e.target.value))}
                className="mt-1.5 w-full"
              />
              <div className="flex justify-between text-[10px] text-[#56655D]">
                <span>{isKn ? '200 kg (ಚಿಕ್ಕ/ಗಿಡ್ಡ)' : '200 kg (Small/Gidda)'}</span>
                <span>{isKn ? '400 kg (ಜರ್ಸಿ ಮಿಶ್ರ)' : '400 kg (Jersey Cross)'}</span>
                <span>{isKn ? '650 kg (ದೊಡ್ಡ HF)' : '650 kg (Large HF)'}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1B2620]">
                {isKn ? 'ಗರ್ಭಾವಸ್ಥೆ / ಹಾಲು ನೀಡುವ ಹಂತ' : 'Pregnancy / Lactation Stage'}
              </label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as LactStage)}
                className="mt-1.5 w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-3 py-2.5 text-sm focus:border-[#14452F] focus:outline-none"
              >
                {(Object.keys(stageLabel) as LactStage[]).map((k) => (
                  <option key={k} value={k}>{stageLabel[k]}</option>
                ))}
              </select>
            </div>

            {stage.includes('Lactation') && (
              <div>
                <div className="flex justify-between text-xs font-semibold text-[#1B2620]">
                  <span>{isKn ? 'ದೈನಂದಿನ ಹಾಲಿನ ಇಳುವರಿ' : 'Daily Milk Yield'}</span>
                  <span className="text-[#14452F]">{milkYieldL} {isKn ? 'ಲೀ/ದಿನ' : 'L/day'}</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={30}
                  step={1}
                  value={milkYieldL}
                  onChange={(e) => setMilkYieldL(Number(e.target.value))}
                  className="mt-1.5 w-full"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#1B2620]">
                {isKn ? 'ಸ್ಥಳೀಯ ಮೇವಿನ ಲಭ್ಯತೆ' : 'Local Fodder Availability'}
              </label>
              <div className="mt-1.5 grid grid-cols-3 gap-2">
                {(['Abundant Green', 'Balanced', 'Mostly Dry'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFodderAvailability(f)}
                    className={`rounded-xl border px-2.5 py-2 text-[11px] font-semibold cursor-pointer ${
                      fodderAvailability === f
                        ? 'border-[#14452F] bg-[#14452F] text-white'
                        : 'border-[#E2DDD0] bg-[#FAF7F0] text-[#1B2620] hover:bg-[#E9F2EC]'
                    }`}
                  >
                    {fodderLabel[f]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Outputs */}
          <div className="space-y-4 lg:col-span-7">
            <div
              role="note"
              className="flex items-start gap-2.5 rounded-2xl border-2 border-[#B87E14]/50 bg-[#FDF4E3] px-4 py-3 text-xs leading-relaxed text-[#1B2620]"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B87E14]" />
              <div>
                <strong className="text-[#8A5D0A]">
                  {isKn
                    ? 'ಕೇವಲ ಯೋಜನಾ ಅಂದಾಜು — ವೈದ್ಯಕೀಯ ಚೀಟಿ ಅಲ್ಲ:'
                    : 'Planning Estimate Only — Not a Clinical Prescription:'}
                </strong>{' '}
                {isKn
                  ? 'ಸ್ಥಳೀಯ ಮೇವಿನ ಗುಣಮಟ್ಟ, ಗರ್ಭಾವಸ್ಥೆ ಮತ್ತು ದೇಹದ ಸ್ಥಿತಿಯ ಆಧಾರದಲ್ಲಿ ಅರ್ಹ ಪಶುವೈದ್ಯರು ಅಥವಾ ಪೋಷಣಾತಜ್ಞರಿಂದ ನಿಖರ ದೈನಂದಿನ ಆಹಾರವನ್ನು ದೃಢಪಡಿಸಿ.'
                  : 'Confirm exact daily rations with a qualified veterinarian or livestock nutritionist (e.g., NDDB Ration Balancing Programme) based on lab-tested local fodder quality, pregnancy status, and body condition.'}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-[#E9F2EC] p-4">
                <div className="text-[11px] font-semibold text-[#2E7D4F]">{isKn ? 'ಹಸಿರು ಮೇವು' : 'Green Fodder'}</div>
                <div className="font-display text-2xl font-semibold text-[#14452F]">~{estimate.greenFodderKg} kg</div>
                <div className="text-[10px] text-[#56655D]">{isKn ? 'ತಾಜಾ ತೂಕ / ದಿನ' : 'fresh weight / day'}</div>
              </div>
              <div className="rounded-2xl bg-[#FDF4E3] p-4">
                <div className="text-[11px] font-semibold text-[#B87E14]">{isKn ? 'ಒಣ ಮೇವು' : 'Dry Fodder'}</div>
                <div className="font-display text-2xl font-semibold text-[#14452F]">~{estimate.dryFodderKg} kg</div>
                <div className="text-[10px] text-[#56655D]">{isKn ? 'ಕತ್ತರಿಸಿದ ಹುಲ್ಲು / ದಿನ' : 'chopped straw/hay / day'}</div>
              </div>
              <div className="rounded-2xl bg-[#FAF7F0] border border-[#E2DDD0] p-4">
                <div className="text-[11px] font-semibold text-[#7A5438]">{isKn ? 'ದಾಣಿ' : 'Concentrate'}</div>
                <div className="font-display text-2xl font-semibold text-[#14452F]">~{estimate.concentrateKg} kg</div>
                <div className="text-[10px] text-[#56655D]">{isKn ? 'ಬೆಳಿಗ್ಗೆ + ಸಂಜೆ ವಿಂಗಡಿಸಿ' : 'split AM + PM'}</div>
              </div>
              <div className="rounded-2xl bg-[#FAF7F0] border border-[#E2DDD0] p-4">
                <div className="text-[11px] font-semibold text-[#3B7A8C]">{isKn ? 'ಶುದ್ಧ ನೀರು' : 'Clean Water'}</div>
                <div className="font-display text-2xl font-semibold text-[#14452F]">~{estimate.waterL} L</div>
                <div className="text-[10px] text-[#56655D]">{isKn ? 'ನಿರಂತರ ಲಭ್ಯತೆ' : 'ad-libitum access'}</div>
              </div>
              <div className="rounded-2xl bg-[#FAF7F0] border border-[#E2DDD0] p-4">
                <div className="text-[11px] font-semibold text-[#56655D]">{isKn ? 'ಖನಿಜ ಮಿಶ್ರಣ' : 'Mineral Mix'}</div>
                <div className="font-display text-2xl font-semibold text-[#14452F]">~{estimate.mineralG} g</div>
                <div className="text-[10px] text-[#56655D]">{isKn ? `+ ~${estimate.saltG} g ಉಪ್ಪು` : `plus ~${estimate.saltG} g salt`}</div>
              </div>
              <div className="rounded-2xl bg-[#E9F2EC]/60 p-4">
                <div className="text-[11px] font-semibold text-[#56655D]">{isKn ? 'ಅಂದಾಜು ಒಣ ಪದಾರ್ಥ' : 'Est. Dry Matter'}</div>
                <div className="font-display text-2xl font-semibold text-[#14452F]">~{estimate.estDryMatterKg} kg</div>
                <div className="text-[10px] text-[#56655D]">{isKn ? 'ಒಟ್ಟು DMI ಅಂದಾಜು' : 'total DMI context'}</div>
              </div>
            </div>

            <div className="h-52 w-full rounded-2xl border border-[#E2DDD0] bg-[#FAF7F0] p-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2DDD0" />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#56655D' }} unit=" kg" />
                  <YAxis dataKey="name" type="category" width={125} tick={{ fontSize: 11, fill: '#1B2620' }} />
                  <Tooltip formatter={(val: number) => [`${val} kg/${isKn ? 'ದಿನ' : 'day'}`, isKn ? 'ಅಂದಾಜು ಪ್ರಮಾಣ' : 'Quantity']} />
                  <Bar dataKey="kg" radius={[0, 8, 8, 0]}>
                    {chartData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <p className="text-[11px] text-[#56655D]">
              {isKn
                ? '*ಅಂದಾಜು ಮಾತ್ರ. ಹಠಾತ್ ಆಹಾರ ಬದಲಾವಣೆಯಿಂದ ಜೀರ್ಣಕ್ರಿಯೆ ತೊಂದರೆ ಉಂಟಾಗುತ್ತದೆ — ಯಾವುದೇ ಹೊಸ ಮೇವು/ದಾಣಿಯನ್ನು 7–10 ದಿನಗಳಲ್ಲಿ ಹಂತಹಂತವಾಗಿ ಪರಿಚಯಿಸಿ.'
                : '*Indicative approximation only. Sudden feed switches cause digestive upset (acidosis/bloat)—introduce any new fodder or concentrate gradually over 7–10 days.'}
            </p>
          </div>
        </div>
      </div>

      {/* Daily Schedule */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-[#2E7D4F]" />
          <h2 className="font-display text-2xl font-semibold text-[#14452F]">
            {isKn ? 'ಮಾದರಿ ದೈನಂದಿನ ಆಹಾರ ಮತ್ತು ದಿನಚರಿ ವೇಳಾಪಟ್ಟಿ' : 'Sample Daily Feeding & Routine Schedule'}
          </h2>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {schedule.map((item) => (
            <div key={item.time} className="card-surface rounded-2xl p-4">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F2EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#14452F]">
                <Sun className="h-3 w-3 text-[#D99B26]" />
                {item.time}
              </div>
              <h3 className="mt-2.5 text-sm font-semibold text-[#14452F]">{item.task}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#56655D]">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
