import React, { useState } from 'react';
import {
  AlertOctagon,
  Baby,
  ChevronDown,
  HeartPulse,
  PhoneCall,
  ShieldCheck,
  Syringe,
  ThermometerSun,
} from 'lucide-react';
import { useApp } from '../../src/context/AppContext';

export const HealthPage: React.FC = () => {
  const { language } = useApp();
  const isKn = language === 'kn';
  const [openIdx, setOpenIdx] = useState<number>(0);

  const vaccinationGuide = [
    {
      name: isKn ? 'FMD (ಕಾಲು ಮತ್ತು ಬಾಯಿ ರೋಗ)' : 'FMD (Foot and Mouth Disease)',
      typicalTiming: isKn
        ? 'ರಾಷ್ಟ್ರೀಯ/ರಾಜ್ಯ ಅಭಿಯಾನಗಳಲ್ಲಿ ವರ್ಷಕ್ಕೆ ಎರಡು ಬಾರಿ (ಪ್ರತಿ 6 ತಿಂಗಳಿಗೆ)'
        : 'Bi-annual (every 6 months) under national/state campaigns',
      notes: isKn
        ? 'ಜ್ವರ, ಹುಣ್ಣುಗಳು ಮತ್ತು ತೀವ್ರ ಹಾಲಿನ ಇಳಿಕೆಗೆ ಕಾರಣವಾಗುವ ಸಾಂಕ್ರಾಮಿಕ ವೈರಲ್ ರೋಗ. ಸರ್ಕಾರದ ಉಚಿತ ಲಸಿಕಾ ಅಭಿಯಾನದಲ್ಲಿ ಭಾಗವಹಿಸಿ.'
        : 'Highly contagious viral disease causing fever, blisters, and severe milk drop. Participate in official NADCP / Karnataka free vaccination drives.',
    },
    {
      name: isKn ? 'ಬ್ರುಸೆಲ್ಲೋಸಿಸ್ (ಕರುಗಳಿಗೆ)' : 'Brucellosis (Calfhood)',
      typicalTiming: isKn
        ? 'ಹೆಣ್ಣು ಕರುಗಳಿಗೆ 4–8 ತಿಂಗಳ ವಯಸ್ಸಿನಲ್ಲಿ (ಜೀವನದಲ್ಲಿ ಒಮ್ಮೆ)'
        : 'Female calves typically 4–8 months of age (once in lifetime)',
      notes: isKn
        ? 'ಗರ್ಭಪಾತ ನಷ್ಟ ಮತ್ತು ಮನುಷ್ಯರಿಗೆ ಹರಡುವಿಕೆಯನ್ನು ತಡೆಯುತ್ತದೆ. ಸರ್ಕಾರಿ ಪಶುವೈದ್ಯರಲ್ಲಿ ನಿಖರ ಸಮಯ ದೃಢಪಡಿಸಿ.'
        : 'Prevents abortion losses and zoonotic transmission. Confirm exact eligibility and timing with your government veterinary officer.',
    },
    {
      name: isKn ? 'HS & BQ (ಗಂಟಲು ಬೇನೆ / ಚಪ್ಪೆ ರೋಗ)' : 'HS & BQ (Haemorrhagic Septicaemia / Black Quarter)',
      typicalTiming: isKn
        ? 'ಸಾಮಾನ್ಯವಾಗಿ ಮಳೆಗಾಲಕ್ಕೆ ಮುನ್ನ (ವಾರ್ಷಿಕ)'
        : 'Typically pre-monsoon (annual) in risk-prone belts',
      notes: isKn
        ? 'ಮಳೆಗಾಲದ ತೇವಾಂಶಕ್ಕೆ ಸಂಬಂಧಿಸಿದ ಬ್ಯಾಕ್ಟೀರಿಯಾ ರೋಗಗಳು. ನಿಮ್ಮ ತಾಲೂಕು ಪಶುವೈದ್ಯರಲ್ಲಿ ಜಿಲ್ಲೆಯ ಅಪಾಯ ಸ್ಥಿತಿ ಕೇಳಿ.'
        : 'Bacterial diseases linked to monsoon moisture. Ask your taluk vet about district risk status.',
    },
    {
      name: isKn ? 'ಲಂಪಿ ಸ್ಕಿನ್ ಡಿಸೀಸ್ (LSD) / ಆಂಥ್ರಾಕ್ಸ್' : 'Lumpy Skin Disease (LSD) / Anthrax (as advised)',
      typicalTiming: isKn
        ? 'ಕರ್ನಾಟಕ ಪಶುಸಂಗೋಪನಾ ಇಲಾಖೆ ಸೂಚಿಸಿದಂತೆ'
        : 'As notified by Karnataka Animal Husbandry Dept. during regional alerts',
      notes: isKn
        ? 'ಸ್ವತಃ ಲಸಿಕೆ ಹಾಕಬೇಡಿ — ಅಧಿಕೃತ ರಾಜ್ಯ ಪಶುವೈದ್ಯಕೀಯ ಸಲಹೆಗಳನ್ನು ಪಾಲಿಸಿ.'
        : 'Do not self-vaccinate—follow official state veterinary advisories.',
    },
    {
      name: isKn ? 'ಆಂತರಿಕ ಜಂತುಹುಳು ನಿವಾರಣೆ' : 'Internal Deworming',
      typicalTiming: isKn
        ? 'ನಿಯಮಿತ ವೇಳಾಪಟ್ಟಿ (ಕರುಗಳಿಗೆ ಹೆಚ್ಚು ಬಾರಿ; ದೊಡ್ಡ ಹಸುಗಳಿಗೆ ವೈದ್ಯರ ಸಲಹೆಯಂತೆ)'
        : 'Periodic schedule (calves more frequently; adults per vet fecal test/season)',
      notes: isKn
        ? 'ಪಶುವೈದ್ಯರ ಸಲಹೆಯಂತೆಯೇ ಔಷಧಿ ಬದಲಿಸಿ; ಗರ್ಭಿಣಿ ಪ್ರಾಣಿಗಳಿಗೆ ಹೆಚ್ಚಿನ ಡೋಸ್ ನೀಡಬೇಡಿ.'
        : 'Always rotate dewormers under veterinary prescription; avoid overdosing pregnant animals.',
    },
  ];

  const diseaseAwareness = [
    {
      name: isKn ? 'ಕೆಚ್ಚಲು ಬಾವು (Mastitis)' : 'Mastitis (Udder Inflammation)',
      urgency: 'SAME-DAY VET' as const,
      symptoms: isKn
        ? 'ಕೆಚ್ಚಲು ಊತ/ಬಿಸಿ/ನೋವು, ನೀರಿನಂತಹ ಅಥವಾ ಗಡ್ಡೆಯಾದ ಹಾಲು, ಹಠಾತ್ ಹಾಲಿನ ಇಳಿಕೆ.'
        : 'Swollen/warm/painful quarter, watery or flaky/clotted milk, sudden yield drop, reluctance during milking.',
      prevention: isKn
        ? 'ಕೈ & ಕೆಚ್ಚಲಿನ ಕಟ್ಟುನಿಟ್ಟಾದ ನೈರ್ಮಲ್ಯ, ಒಣ ನೆಲ, ಹಾಲು ಕರೆದ ನಂತರ ಟೀಟ್-ಡಿಪ್ಪಿಂಗ್, ಸ್ಟ್ರಿಪ್-ಕಪ್ ಪರೀಕ್ಷೆ.'
        : 'Strict hand & udder hygiene, clean dry floor, post-milking teat dipping, strip-cup check before milking, avoid floor pooling.',
      action: isKn
        ? 'ಬಾಧಿತ ಭಾಗದ ಹಾಲನ್ನು ಪ್ರತ್ಯೇಕಿಸಿ; ಆಂಟಿಬಯೋಟಿಕ್ ನೀಡುವ ಮುನ್ನ ಪಶುವೈದ್ಯರನ್ನು ಕರೆಸಿ.'
        : 'Isolate milk from affected quarter; call a veterinarian promptly for proper diagnosis before giving antibiotics.',
    },
    {
      name: isKn ? 'ಮಿಲ್ಕ್ ಫೀವರ್ (ಕರು ಹಾಕಿದ ನಂತರದ ದೌರ್ಬಲ್ಯ)' : 'Milk Fever / Metabolic Stress (Post-Calving)',
      urgency: 'EMERGENCY' as const,
      symptoms: isKn
        ? 'ಕರು ಹಾಕಿದ 24–72 ಗಂಟೆಗಳಲ್ಲಿ ದೌರ್ಬಲ್ಯ, ತಣ್ಣನೆಯ ಕಿವಿಗಳು, ತೂರಾಟ, ಏಳಲು ಆಗದಿರುವಿಕೆ.'
        : 'Weakness, cold ears, wobbling gait, lying down unable to rise within 24–72 hours of calving.',
      prevention: isKn
        ? 'ಕರು ಹಾಕುವ ಮುನ್ನ ಸಮತೋಲಿತ ಬತ್ತಿದ-ಹಸು ಆಹಾರ ಮತ್ತು ವೈದ್ಯ-ಮಾರ್ಗದರ್ಶಿತ ಖನಿಜ ನಿರ್ವಹಣೆ.'
        : 'Balanced dry-cow nutrition and veterinary-guided mineral management prior to calving.',
      action: isKn
        ? 'ತುರ್ತು — ಸುರಕ್ಷಿತ ಕ್ಯಾಲ್ಸಿಯಂ/IV ಚಿಕಿತ್ಸೆಗಾಗಿ ತಕ್ಷಣ ಪಶುವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.'
        : 'EMERGENCY — contact your veterinarian immediately for evaluation and safe calcium/IV care.',
    },
    {
      name: isKn ? 'ಹೊಟ್ಟೆ ಉಬ್ಬರ / ಅಸಿಡೋಸಿಸ್ (ಜೀರ್ಣಕ್ರಿಯೆ)' : 'Bloat / Acidosis (Digestive)',
      urgency: 'EMERGENCY' as const,
      symptoms: isKn
        ? 'ಎಡ ಪಾರ್ಶ್ವ ಉಬ್ಬರ, ಉಸಿರಾಟದ ತೊಂದರೆ, ಮೆಲುಕು ನಿಲ್ಲಿಸುವಿಕೆ, ಆಹಾರ ಬಿಡುವುದು, ತೆಳು ಹುಳಿ ಸಗಣಿ.'
        : 'Distended left flank, discomfort, rapid breathing, stopping rumination, off-feed, loose sour dung.',
      prevention: isKn
        ? 'ಹೆಚ್ಚು ಕಾಳು ಅಥವಾ ಹಸಿರು ದ್ವಿದಳ ಧಾನ್ಯಗಳಿಗೆ ಹಠಾತ್ ಬದಲಾವಣೆ ತಪ್ಪಿಸಿ; ಸಾಕಷ್ಟು ಒಣ ಮೇವು ನೀಡಿ.'
        : 'Avoid sudden shifts to lush legumes or excess grain; maintain adequate dry fibre.',
      action: isKn
        ? 'ತಕ್ಷಣ ದಾಣಿ ನಿಲ್ಲಿಸಿ, ತೀವ್ರ ಉಬ್ಬರವಿದ್ದರೆ ತುರ್ತಾಗಿ ಪಶುವೈದ್ಯರನ್ನು ಕರೆಸಿ.'
        : 'Stop grain immediately, keep cow standing/walking gently if advised, call vet urgently for severe distension.',
    },
    {
      name: isKn ? 'ಉಣ್ಣೆ (ಟಿಕ್) ರೋಗಗಳು ಮತ್ತು ಪರಾವಲಂಬಿಗಳು' : 'Tick-Borne Diseases & Parasites',
      urgency: 'SAME-DAY VET' as const,
      symptoms: isKn
        ? 'ಅಧಿಕ ಜ್ವರ, ಬಿಳಿಚಿದ ಒಸಡು, ದೌರ್ಬಲ್ಯ, ಕಿವಿ/ಕುತ್ತಿಗೆ ಬಳಿ ಉಣ್ಣೆಗಳು, ಹಾಲು ಕುಸಿತ.'
        : 'High fever, pale gums, weakness, ticks on ears/neck/groin, sharp milk drop.',
      prevention: isKn
        ? 'ನಿಯಮಿತ ಉಣ್ಣೆ ನಿಯಂತ್ರಣ, ಬಿರುಕುಗಳ ಸ್ವಚ್ಛತೆ, ಒಣ ಹಾಸಿಗೆ, ಹೊಸ ಪ್ರಾಣಿಗಳ ಪ್ರತ್ಯೇಕತೆ.'
        : 'Regular tick control, clean crevices, dry bedding, quarantine new animals.',
      action: isKn
        ? 'ಪಶುವೈದ್ಯರ ರಕ್ತ ಪರೀಕ್ಷೆ ಪಡೆಯಿರಿ — ಊಹಿಸಿ ಜ್ವರದ ಔಷಧಿ ನೀಡಬೇಡಿ.'
        : 'Seek veterinary blood smear/diagnosis—do not guess fever medications.',
    },
  ];

  const urgentSigns = isKn
    ? [
        '12 ಗಂಟೆಗಳಿಗಿಂತ ಹೆಚ್ಚು ಆಹಾರ ಬಿಡುವುದು ಅಥವಾ ಮೆಲುಕು ನಿಲ್ಲಿಸುವಿಕೆ',
        'ಅಧಿಕ ಜ್ವರ, ಏದುಸಿರು ಅಥವಾ ತೀವ್ರ ನಡುಕ / ತಣ್ಣನೆಯ ಕಿವಿಗಳು',
        'ಹಾಲಿನಲ್ಲಿ ರಕ್ತ/ಕೀವು ಅಥವಾ ಹಠಾತ್ ಬಿಸಿ ಊದಿದ ಕೆಚ್ಚಲು',
        'ಎಡಭಾಗದಲ್ಲಿ ತೀವ್ರ ಹೊಟ್ಟೆ ಉಬ್ಬರ ಅಥವಾ ಉಸಿರಾಟದ ತೊಂದರೆ',
        '2–3 ಗಂಟೆಗಳಿಗಿಂತ ಹೆಚ್ಚು ಕರು ಹಾಕಲು ತೊಂದರೆ',
        'ಕರು ಹಾಕಿದ ತಕ್ಷಣ ಏಳಲು ಆಗದಿರುವಿಕೆ ಅಥವಾ ತೂರಾಟ',
        'ನಿರಂತರ ನೀರಿನ/ರಕ್ತದ ಬೇಧಿ ಅಥವಾ ತೀವ್ರ ನಿರ್ಜಲೀಕರಣ',
        'ಆಳವಾದ ಗಾಯಗಳು, ಹಠಾತ್ ಕುಂಟುವುದು ಅಥವಾ ಹಾವು ಕಡಿತ',
      ]
    : [
        'Refuses feed or stops chewing cud for >12 hours',
        'High fever, panting, or extreme shivering/cold ears',
        'Blood/pus in milk or sudden hot swollen udder',
        'Severe bloating on the left side or breathing distress',
        'Difficulty calving lasting >2–3 hours without progress',
        'Unable to stand or wobbling soon after calving',
        'Persistent watery/bloody diarrhoea or severe dehydration',
        'Deep wounds, sudden severe lameness, or snakebite',
      ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-10">
      <div className="space-y-3">
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2E7D4F]">
          {isKn ? 'ಮುನ್ನೆಚ್ಚರಿಕೆ ಆರೈಕೆ ಮತ್ತು ಜೈವಿಕ ಸುರಕ್ಷತೆ' : 'Preventive Care & Biosecurity'}
        </span>
        <h1 className="font-display text-3xl font-semibold text-[#14452F] sm:text-4xl">
          {isKn ? 'ಹಸುಗಳ ಆರೋಗ್ಯ ಮತ್ತು ಪಶುವೈದ್ಯಕೀಯ ಮಾರ್ಗದರ್ಶಿ' : 'Cow Healthcare & Veterinary Guide'}
        </h1>
        <p className="max-w-3xl text-sm text-[#56655D]">
          {isKn
            ? 'ತುರ್ತು ಚಿಕಿತ್ಸೆಗಿಂತ ತಡೆಗಟ್ಟುವಿಕೆ ಅತ್ಯಂತ ಸುರಕ್ಷಿತ ಮತ್ತು ಕಡಿಮೆ ವೆಚ್ಚದ್ದಾಗಿದೆ. ನಿಯಮಿತ ಆರೋಗ್ಯ ವೀಕ್ಷಣೆ, ಲಸಿಕಾ ಜಾಗೃತಿ, ಕೆಚ್ಚಲು ಬಾವು/ಗೊರಸು ಆರೈಕೆ, ಕರು ಪಾಲನೆ ಮತ್ತು ಬಿಸಿಲು-ಒತ್ತಡ ನಿಯಂತ್ರಣ ತಿಳಿಯಿರಿ.'
            : 'Prevention is far safer and less costly than emergency treatment. Learn routine health observation, vaccination awareness, mastitis and hoof care, calf nurturing, and heat-stress management.'}
        </p>
      </div>

      {/* Prominent Veterinary Disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#B43C2F]/35 bg-[#FDEDEB] p-5 text-sm text-[#1B2620]">
        <AlertOctagon className="mt-0.5 h-6 w-6 shrink-0 text-[#B43C2F]" />
        <div>
          {isKn ? (
            <>
              <strong className="text-[#B43C2F]">ಪ್ರಮುಖ ಪಶುವೈದ್ಯಕೀಯ ಸೂಚನೆ:</strong> ಡೈರಿಕನೆಕ್ಟ್ ಕರ್ನಾಟಕದ ಎಲ್ಲಾ ಆರೋಗ್ಯ ಮಾಹಿತಿಯು ಕೇವಲ <strong>ಶೈಕ್ಷಣಿಕ ಜಾಗೃತಿಗಾಗಿ</strong> ಮಾತ್ರ. ಇದು ನೋಂದಾಯಿತ ಪಶುವೈದ್ಯರ ತಪಾಸಣೆ, ಔಷಧಿ ಚೀಟಿ, ಲಸಿಕೆ ಅಥವಾ ತುರ್ತು ಚಿಕಿತ್ಸೆಗೆ <strong>ಪರ್ಯಾಯವಲ್ಲ</strong>.
            </>
          ) : (
            <>
              <strong className="text-[#B43C2F]">Important Veterinary Disclaimer:</strong> All healthcare content on DairyConnect Karnataka is strictly <strong>educational awareness</strong>. It does <strong>not</strong> replace clinical diagnosis, prescriptions, vaccination administration, or emergency care from a qualified registered veterinarian.
            </>
          )}
        </div>
      </div>

      {/* Mobile-First Emergency Escalation Triage */}
      <div className="grid gap-3 md:grid-cols-3">
        <a
          href="#urgent-signs"
          className="flex flex-col gap-1 rounded-2xl border-2 border-[#B43C2F] bg-[#B43C2F] p-4 text-white shadow-md"
        >
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider">
            <span>{isKn ? 'ಹಂತ 1 • ತುರ್ತು' : 'Step 1 • Emergency'}</span>
            <PhoneCall className="h-4 w-4" />
          </div>
          <div className="font-display text-lg font-semibold leading-tight">
            {isKn ? 'ತಕ್ಷಣ ಪಶುವೈದ್ಯರನ್ನು ಕರೆಸಿ' : 'Call a Vet Immediately'}
          </div>
          <p className="text-xs text-white/90">
            {isKn
              ? 'ಹೊಟ್ಟೆ ಉಬ್ಬರ, ಕರು ಹಾಕಿದ ನಂತರ ಬೀಳುವುದು, ಉಸಿರಾಟ ತೊಂದರೆ, ಅಧಿಕ ಜ್ವರ, ಹಾವು ಕಡಿತ ಅಥವಾ ಕಷ್ಟದ ಹೆರಿಗೆ.'
              : 'Bloating, collapse after calving, breathing distress, high fever, snakebite, or difficult calving (>2–3 hrs).'}
          </p>
        </a>

        <a
          href="#disease-guides"
          className="flex flex-col gap-1 rounded-2xl border-2 border-[#D99B26] bg-[#FDF4E3] p-4 text-[#1B2620]"
        >
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#B87E14]">
            {isKn ? 'ಹಂತ 2 • ಅದೇ ದಿನ ಭೇಟಿ' : 'Step 2 • Same-Day Visit'}
          </div>
          <div className="font-display text-lg font-semibold leading-tight text-[#14452F]">
            {isKn ? 'ತ್ವರಿತ ವೈದ್ಯಕೀಯ ಸಲಹೆ' : 'Prompt Vet Consultation'}
          </div>
          <p className="text-xs text-[#56655D]">
            {isKn
              ? 'ಶಂಕಿತ ಕೆಚ್ಚಲು ಬಾವು, ಉಣ್ಣೆ & ದೌರ್ಬಲ್ಯ, ಬೇಧಿ, 12+ ಗಂಟೆ ಆಹಾರ ಬಿಡುವುದು ಅಥವಾ ಹಠಾತ್ ಹಾಲು ಇಳಿಕೆ.'
              : 'Suspected mastitis, ticks with weakness, mild diarrhoea, off-feed >12 hrs, or sudden milk drop.'}
          </p>
        </a>

        <a
          href="#vaccination-schedule"
          className="flex flex-col gap-1 rounded-2xl border-2 border-[#2E7D4F]/50 bg-[#E9F2EC] p-4 text-[#1B2620]"
        >
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#2E7D4F]">
            {isKn ? 'ಹಂತ 3 • ದಿನನಿತ್ಯದ ಆರೈಕೆ' : 'Step 3 • Routine Care'}
          </div>
          <div className="font-display text-lg font-semibold leading-tight text-[#14452F]">
            {isKn ? 'ಮುನ್ನೆಚ್ಚರಿಕೆ ನಿರ್ವಹಣೆ' : 'Preventive Management'}
          </div>
          <p className="text-xs text-[#56655D]">
            {isKn
              ? 'ನಿಗದಿತ FMD/HS/BQ ಲಸಿಕೆ, ಜಂತುಹುಳು ನಿವಾರಣೆ, ಒಣ ನೆಲ, ಟೀಟ್-ಡಿಪ್ಪಿಂಗ್ ಮತ್ತು ಬೇಸಿಗೆ ನೆರಳು.'
              : 'Scheduled FMD/HS/BQ vaccines, deworming, clean dry flooring, teat dipping, and summer shade/cooling.'}
          </p>
        </a>
      </div>

      {/* Urgent Warning Signs */}
      <div id="urgent-signs" className="scroll-mt-24 rounded-3xl border-2 border-[#B43C2F]/45 bg-white p-5 sm:p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FDEDEB] text-[#B43C2F]">
            <PhoneCall className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#B43C2F]">
              {isKn ? 'ತುರ್ತು ಎಚ್ಚರಿಕೆ ಲಕ್ಷಣಗಳು — ತಕ್ಷಣ ಪಶುವೈದ್ಯರನ್ನು ಕರೆಸಿ' : 'Urgent Warning Signs — Call a Vet Immediately'}
            </h2>
            <p className="text-xs text-[#56655D]">
              {isKn
                ? 'ಹಸು ತರುವ ಮುನ್ನ ನಿಮ್ಮ ತಾಲೂಕು ಸರ್ಕಾರಿ ಪಶು ಆಸ್ಪತ್ರೆ ಮತ್ತು ಮೊಬೈಲ್ ವೈದ್ಯರ ಸಂಖ್ಯೆಯನ್ನು ಉಳಿಸಿ.'
                : 'Save your Taluk Government Veterinary Hospital & mobile vet contact before bringing cows home.'}
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {urgentSigns.map((sign, i) => (
            <div
              key={i}
              className="rounded-xl border border-[#B43C2F]/20 bg-[#FDEDEB]/55 px-3.5 py-2.5 text-xs font-medium text-[#1B2620]"
            >
              • {sign}
            </div>
          ))}
        </div>
      </div>

      {/* Vaccination & Deworming Table */}
      <div id="vaccination-schedule" className="scroll-mt-24 card-surface overflow-hidden rounded-3xl">
        <div className="flex items-center gap-2.5 border-b border-[#E2DDD0] bg-[#14452F] px-6 py-4 text-white">
          <Syringe className="h-5 w-5 shrink-0 text-[#D99B26]" />
          <div>
            <h2 className="font-display text-xl font-semibold">
              {isKn ? 'ಲಸಿಕೆ ಮತ್ತು ಜಂತುಹುಳು ನಿವಾರಣಾ ಜಾಗೃತಿ ವೇಳಾಪಟ್ಟಿ' : 'Vaccination & Deworming Awareness Schedule'}
            </h2>
            <p className="text-xs text-[#E9F2EC]/80">
              {isKn
                ? 'ಸಾಮಾನ್ಯ ಅಧಿಕೃತ ಮಾರ್ಗದರ್ಶನದ ಆಧಾರದ ಉಲ್ಲೇಖ — ನಿಖರ ದಿನಾಂಕಗಳನ್ನು ಸ್ಥಳೀಯ ಪಶುವೈದ್ಯರಲ್ಲಿ ದೃಢಪಡಿಸಿ.'
                : 'Educational reference based on general official guidance—confirm exact dates with your local veterinary officer.'}
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-[#FAF7F0] text-xs uppercase tracking-wider text-[#56655D]">
              <tr>
                <th className="px-6 py-3">{isKn ? 'ರೋಗ / ಮುನ್ನೆಚ್ಚರಿಕೆ' : 'Disease / Preventive'}</th>
                <th className="px-6 py-3">{isKn ? 'ಸಾಮಾನ್ಯ ಸಮಯ (ಸ್ಥಳೀಯವಾಗಿ ಪರಿಶೀಲಿಸಿ)' : 'Typical Timing (Verify Locally)'}</th>
                <th className="px-6 py-3">{isKn ? 'ಏಕೆ ಮುಖ್ಯ' : 'Why It Matters'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2DDD0] text-xs">
              {vaccinationGuide.map((row) => (
                <tr key={row.name} className="hover:bg-[#FAF7F0]/60">
                  <td className="px-6 py-4 font-semibold text-[#14452F]">{row.name}</td>
                  <td className="px-6 py-4 text-[#2E7D4F] font-medium">{row.typicalTiming}</td>
                  <td className="px-6 py-4 text-[#56655D] leading-relaxed">{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Disease Accordion + Care Pillars */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div id="disease-guides" className="scroll-mt-24 space-y-3 lg:col-span-7">
          <div className="flex items-center gap-2">
            <HeartPulse className="h-5 w-5 text-[#2E7D4F]" />
            <h2 className="font-display text-2xl font-semibold text-[#14452F]">
              {isKn ? 'ಸಾಮಾನ್ಯ ರೋಗಗಳ ಜಾಗೃತಿ' : 'Common Disease Awareness'}
            </h2>
          </div>

          {diseaseAwareness.map((d, idx) => {
            const open = openIdx === idx;
            return (
              <div key={d.name} className="card-surface overflow-hidden rounded-2xl">
                <button
                  onClick={() => setOpenIdx(open ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-2 px-5 py-4 text-left font-semibold text-[#14452F] cursor-pointer"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm">{d.name}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                        d.urgency === 'EMERGENCY'
                          ? 'bg-[#B43C2F] text-white'
                          : 'bg-[#FDF4E3] text-[#B87E14] border border-[#D99B26]/40'
                      }`}
                    >
                      {d.urgency === 'EMERGENCY'
                        ? (isKn ? 'ತುರ್ತು ಕ್ರಮ' : 'Emergency Escalation')
                        : (isKn ? 'ಅದೇ ದಿನ ವೈದ್ಯ' : 'Same-Day Vet')}
                    </span>
                  </div>
                  <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>
                {open && (
                  <div className="space-y-2 border-t border-[#E2DDD0] bg-[#FAF7F0] px-5 py-4 text-xs leading-relaxed">
                    <p><strong>{isKn ? 'ಗಮನಿಸಬೇಕಾದ ಲಕ್ಷಣಗಳು:' : 'Signs to Watch:'}</strong> {d.symptoms}</p>
                    <p><strong>{isKn ? 'ತಡೆಗಟ್ಟುವಿಕೆ:' : 'Prevention:'}</strong> {d.prevention}</p>
                    <p className="text-[#B43C2F]"><strong>{isKn ? 'ಶಿಫಾರಸು ಮಾಡಿದ ಕ್ರಮ:' : 'Recommended Action:'}</strong> {d.action}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Calf, Pregnancy & Heat Stress Cards */}
        <div className="space-y-4 lg:col-span-5">
          <div className="card-surface rounded-2xl p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-[#14452F]">
              <Baby className="h-5 w-5 text-[#2E7D4F]" />
              <h3 className="font-display text-lg font-semibold">
                {isKn ? 'ಗರ್ಭಾವಸ್ಥೆ, ಕರು ಹಾಕುವಿಕೆ & ಕರು ಆರೈಕೆ' : 'Pregnancy, Calving & Calf Care'}
              </h3>
            </div>
            <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[#56655D]">
              {isKn ? (
                <>
                  <li>ಮುಖ್ಯ ಹಿಂಡಿನಿಂದ ಪ್ರತ್ಯೇಕವಾಗಿ ಸ್ವಚ್ಛ, ಒಣ ಮತ್ತು ಶಾಂತ ಕರು ಹಾಕುವ ಜಾಗ ನೀಡಿ.</li>
                  <li>ನವಜಾತ ಕರುಗಳಿಗೆ ಮೊದಲ 1–2 ಗಂಟೆಗಳಲ್ಲಿ ಬೆಚ್ಚಗಿನ ಶುದ್ಧ <strong>ಕೊಲೊಸ್ಟ್ರಮ್ (ಗಿಣ್ಣು ಹಾಲು)</strong> ನೀಡಿ.</li>
                  <li>ಪಶುವೈದ್ಯರ ಸಲಹೆಯಂತೆ ಹೊಕ್ಕುಳ ಬಳ್ಳಿಯನ್ನು ಸೋಂಕುನಿವಾರಿಸಿ; ತಂಪು ಗಾಳಿಯಿಂದ ಕರುವನ್ನು ರಕ್ಷಿಸಿ.</li>
                  <li>~60 ದಿನಗಳ ಬತ್ತಿದ ಅವಧಿ ಸರಿಯಾಗಿ ಯೋಜಿಸಲು AI ದಿನಾಂಕಗಳನ್ನು ದಾಖಲಿಸಿ.</li>
                </>
              ) : (
                <>
                  <li>Provide a clean, dry, calm calving pen separate from the main herd.</li>
                  <li>Ensure newborn calves receive warm clean <strong>colostrum</strong> within the first 1–2 hours (critical immunity).</li>
                  <li>Disinfect the navel cord promptly under vet guidance; protect calves from cold wet drafts.</li>
                  <li>Keep breeding/AI dates clearly recorded to prepare the ~60-day dry period properly.</li>
                </>
              )}
            </ul>
          </div>

          <div className="card-surface rounded-2xl p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-[#14452F]">
              <ThermometerSun className="h-5 w-5 text-[#D99B26]" />
              <h3 className="font-display text-lg font-semibold">
                {isKn ? 'ಬಿಸಿಲು-ಒತ್ತಡ ತಡೆಗಟ್ಟುವಿಕೆ (ಕರ್ನಾಟಕ ಬೇಸಿಗೆ)' : 'Heat-Stress Prevention (Karnataka Summers)'}
              </h3>
            </div>
            <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[#56655D]">
              {isKn ? (
                <>
                  <li>~28–30°C ತಾಪಮಾನ ಮತ್ತು ತೇವಾಂಶದಲ್ಲಿ ಹೆಚ್ಚು ಹಾಲಿನ ಮಿಶ್ರತಳಿಗಳ ಆಹಾರ ಸೇವನೆ ಕಡಿಮೆಯಾಗುತ್ತದೆ.</li>
                  <li>ಪೂರ್ವ–ಪಶ್ಚಿಮ ಪ್ರತಿಫಲಿಸುವ ಮೇಲ್ಛಾವಣಿ, ಫ್ಯಾನ್, ತಂಪಾದ ನೀರು ಮತ್ತು ನೆರಳಿನ ಅಂಗಳ ಬಳಸಿ.</li>
                  <li>ತಂಪಾದ ಮುಂಜಾನೆ ಮತ್ತು ಸಂಜೆ ವೇಳೆಗಳಲ್ಲಿ ಹೆಚ್ಚಿನ ಮೇವು ನೀಡಿ.</li>
                </>
              ) : (
                <>
                  <li>High-yielding crossbred cows experience drop in intake above ~28–30°C with humidity.</li>
                  <li>Use high East–West reflective roofs, cross-ventilation fans, cool drinking water, and shaded yards.</li>
                  <li>Shift heavier fodder servings toward cooler early morning and evening hours.</li>
                </>
              )}
            </ul>
          </div>

          <div className="card-surface rounded-2xl p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-[#14452F]">
              <ShieldCheck className="h-5 w-5 text-[#2E7D4F]" />
              <h3 className="font-display text-lg font-semibold">
                {isKn ? 'ನಿಯಮಿತ ವೀಕ್ಷಣೆ & ಗೊರಸು ಆರೈಕೆ' : 'Routine Observation & Hoof Care'}
              </h3>
            </div>
            <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[#56655D]">
              {isKn ? (
                <>
                  <li>ನೆಲವನ್ನು ಒಣ ಮತ್ತು ಜಾರದಂತೆ ಇರಿಸಿ; ಒದ್ದೆ ಸ್ಲರಿಯಲ್ಲಿ ನಿಲ್ಲುವುದರಿಂದ ಗೊರಸು ಮೃದುವಾಗಿ ಸೋಂಕಾಗುತ್ತದೆ.</li>
                  <li>ವಾರಕ್ಕೊಮ್ಮೆ ನಡಿಗೆಯನ್ನು ಪರಿಶೀಲಿಸಿ; ಬೆಳೆದರೆ ತಜ್ಞರಿಂದ ಗೊರಸು ಕತ್ತರಿಸಿ.</li>
                  <li>ಹೊಸದಾಗಿ ಖರೀದಿಸಿದ ಹಸುವನ್ನು ಹಿಂಡಿಗೆ ಸೇರಿಸುವ ಮುನ್ನ 14–21 ದಿನ ಪ್ರತ್ಯೇಕಿಸಿ.</li>
                </>
              ) : (
                <>
                  <li>Keep floors dry and non-slip; standing in wet slurry softens hooves and invites infection.</li>
                  <li>Check walking gait weekly and schedule professional hoof trimming only if overgrown.</li>
                  <li>Quarantine any newly purchased cow for 14–21 days before introducing into your herd.</li>
                </>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
