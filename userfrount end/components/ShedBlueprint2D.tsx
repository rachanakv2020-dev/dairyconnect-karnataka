import React from 'react';
import { useApp } from '../../src/context/AppContext';

interface ShedBlueprint2DProps {
  herdSize: number;
  selectedComponent: string;
  onSelectComponent: (id: string) => void;
}

export const ShedBlueprint2D: React.FC<ShedBlueprint2DProps> = ({
  herdSize,
  selectedComponent,
  onSelectComponent,
}) => {
  const { language } = useApp();
  const isKn = language === 'kn';
  const doubleRow = herdSize > 5;
  const stallsPerRow = doubleRow ? Math.ceil(herdSize / 2) : herdSize;
  const shedLenFt = Math.max(24, stallsPerRow * 4.5 + 8);
  const shedWidFt = doubleRow ? 30 : 18;

  const isSel = (id: string) => selectedComponent === id;
  const strokeFor = (id: string) => (isSel(id) ? '#D99B26' : '#14452F');
  const swFor = (id: string) => (isSel(id) ? 3.5 : 1.5);

  return (
    <div className="blueprint-grid flex h-full w-full flex-col items-center justify-center overflow-auto rounded-2xl border border-[#C6DCCD] bg-[#FAF7F0] p-4">
      <div className="mb-2 flex w-full max-w-4xl items-center justify-between text-[11px] font-semibold text-[#14452F]">
        <span>{isKn ? '2D ಅಂದಾಜು ನೀಲನಕ್ಷೆ (ಮೇಲ್ನೋಟ • ಯಾವುದೇ ವಿಭಾಗದ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ)' : '2D INDICATIVE BLUEPRINT (TOP PLAN • CLICK ANY ZONE)'}</span>
        <span className="rounded-full bg-[#E9F2EC] px-2.5 py-0.5">
          {isKn ? 'ಪೂರ್ವ ← → ಪಶ್ಚಿಮ ದಿಕ್ಕು ಶಿಫಾರಸು' : 'East ← → West Orientation Recommended'}
        </span>
      </div>

      <svg
        viewBox="0 0 920 440"
        className="w-full max-w-4xl rounded-xl bg-white/80 shadow-inner border border-[#E2DDD0]"
        role="img"
        aria-label="Interactive 2D cow shed blueprint with dimensions"
      >
        {/* Top Dimension Line */}
        <line x1="210" y1="36" x2="620" y2="36" stroke="#14452F" strokeWidth="1.5" markerStart="url(#tick)" />
        <text x="415" y="28" textAnchor="middle" fill="#14452F" fontSize="13" fontWeight="700">
          {isKn ? `ಮುಖ್ಯ ಕೊಟ್ಟಿಗೆ ಉದ್ದ: ~${Math.round(shedLenFt)} ಅಡಿ (ಪೂರ್ವ–ಪಶ್ಚಿಮ)` : `Main Shed Length: ~${Math.round(shedLenFt)} ft (East–West Axis)`}
        </text>

        {/* Left Dimension Line */}
        <line x1="185" y1="65" x2="185" y2="325" stroke="#14452F" strokeWidth="1.5" />
        <text
          x="170"
          y="195"
          textAnchor="middle"
          fill="#14452F"
          fontSize="12"
          fontWeight="700"
          transform="rotate(-90 170 195)"
        >
          {isKn ? `ಅಗಲ: ~${shedWidFt} ಅಡಿ` : `Span Width: ~${shedWidFt} ft`}
        </text>

        {/* Compost Pit (Downwind left) */}
        <g onClick={() => onSelectComponent('manure')} style={{ cursor: 'pointer' }}>
          <rect
            x="28"
            y="105"
            width="120"
            height="175"
            rx="8"
            fill={isSel('manure') ? '#edd0b0' : '#efe7dd'}
            stroke={strokeFor('manure')}
            strokeWidth={swFor('manure')}
          />
          <text x="88" y="135" textAnchor="middle" fontSize="11" fontWeight="700" fill="#7A5438">
            {isKn ? 'ಸಗಣಿ & ಗೊಬ್ಬರ' : 'DUNG & COMPOST'}
          </text>
          <text x="88" y="152" textAnchor="middle" fontSize="10" fill="#56655D">
            {isKn ? '(30–50 ಅಡಿ ದೂರ)' : '(30–50 ft downwind)'}
          </text>
          <rect x="40" y="168" width="96" height="44" rx="4" fill="#a8835e" opacity="0.55" />
          <text x="88" y="194" textAnchor="middle" fontSize="9.5" fill="#1B2620">
            {isKn ? 'ಹೊಸ ಗುಂಡಿ' : 'Fresh Chamber'}
          </text>
          <rect x="40" y="220" width="96" height="44" rx="4" fill="#6b5039" opacity="0.55" />
          <text x="88" y="246" textAnchor="middle" fontSize="9.5" fill="white">
            {isKn ? 'ಕಾಂಪೋಸ್ಟ್ ಗುಂಡಿ' : 'Curing Chamber'}
          </text>
        </g>

        {/* Slurry Sump */}
        <g onClick={() => onSelectComponent('drainage')} style={{ cursor: 'pointer' }}>
          <circle
            cx="155"
            cy="345"
            r="28"
            fill={isSel('drainage') ? '#b6dbe8' : '#d8e2e6'}
            stroke={strokeFor('drainage')}
            strokeWidth={swFor('drainage')}
          />
          <text x="155" y="343" textAnchor="middle" fontSize="9" fontWeight="700" fill="#14452F">
            SLURRY
          </text>
          <text x="155" y="355" textAnchor="middle" fontSize="8.5" fill="#14452F">
            SUMP
          </text>
        </g>

        {/* Main Shed Outer Boundary (Roof Outline dashed) */}
        <rect
          x="202"
          y="56"
          width="426"
          height="278"
          rx="10"
          fill="none"
          stroke={isSel('roof') ? '#D99B26' : '#2E7D4F'}
          strokeWidth={isSel('roof') ? 3.5 : 1.5}
          strokeDasharray="8 5"
          onClick={() => onSelectComponent('roof')}
          style={{ cursor: 'pointer' }}
        />

        {/* Main Concrete Floor */}
        <rect
          x="210"
          y="65"
          width="410"
          height="260"
          rx="6"
          fill="#f4f1ea"
          stroke="#14452F"
          strokeWidth="2"
        />

        {/* Top Drainage Gutter */}
        <g onClick={() => onSelectComponent('drainage')} style={{ cursor: 'pointer' }}>
          <rect
            x="210"
            y="65"
            width="410"
            height="18"
            fill={isSel('drainage') ? '#87c5de' : '#b7cad1'}
            stroke={strokeFor('drainage')}
            strokeWidth={swFor('drainage') * 0.6}
          />
          <text x="415" y="78" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1B2620">
            REAR URINE & WASH-WATER GUTTER (1.5–2% floor slope toward drain)
          </text>
        </g>

        {/* Resting Bays Top Row */}
        <g onClick={() => onSelectComponent('resting')} style={{ cursor: 'pointer' }}>
          <rect
            x="220"
            y="88"
            width="390"
            height="70"
            rx="4"
            fill={isSel('resting') ? '#bfe4cd' : '#dceae1'}
            stroke={strokeFor('resting')}
            strokeWidth={swFor('resting')}
          />
          <text x="415" y="120" textAnchor="middle" fontSize="12" fontWeight="700" fill="#14452F">
            {isKn
              ? `ಹಸು ವಿಶ್ರಾಂತಿ ವಿಭಾಗ (${stallsPerRow} ಸ್ಥಳ • ಗ್ರೂವ್ ನೆಲ + ರಬ್ಬರ್ ಮ್ಯಾಟ್)`
              : `COW RESTING BAYS (${stallsPerRow} stalls • grooved floor + rubber mats)`}
          </text>
          <text x="415" y="138" textAnchor="middle" fontSize="10" fill="#56655D">
            {isKn ? 'ಪ್ರತಿ ಸ್ಥಳ ಸುಮಾರು 4–4.5 ಅಡಿ ಅಗಲ × 7–8 ಅಡಿ ಉದ್ದ' : 'Approx. 4–4.5 ft width × 7–8 ft length per stall'}
          </text>
        </g>

        {/* Feeding Manger & Central Passage */}
        <g onClick={() => onSelectComponent('feeding')} style={{ cursor: 'pointer' }}>
          <rect
            x="220"
            y="165"
            width="335"
            height="60"
            rx="4"
            fill={isSel('feeding') ? '#fce2a9' : '#fdf4e3'}
            stroke={strokeFor('feeding')}
            strokeWidth={swFor('feeding')}
          />
          <text x="387" y="191" textAnchor="middle" fontSize="12" fontWeight="700" fill="#B87E14">
            {doubleRow ? 'DUAL FEEDING MANGERS + CENTRAL PASSAGE' : 'FEEDING MANGER & CLEAN WALKWAY'}
          </text>
          <text x="387" y="208" textAnchor="middle" fontSize="10" fill="#56655D">
            Smooth rounded trough • chopped green + dry fodder
          </text>

          {/* Water Trough */}
          <rect
            x="562"
            y="165"
            width="48"
            height="60"
            rx="4"
            fill="#89cbe3"
            stroke="#14452F"
            strokeWidth="1.5"
          />
          <text x="586" y="199" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0D2F20">
            WATER
          </text>
        </g>

        {/* Bottom Row (Resting if doubleRow, else Open Passage) */}
        {doubleRow ? (
          <g onClick={() => onSelectComponent('resting')} style={{ cursor: 'pointer' }}>
            <rect
              x="220"
              y="232"
              width="390"
              height="68"
              rx="4"
              fill={isSel('resting') ? '#bfe4cd' : '#dceae1'}
              stroke={strokeFor('resting')}
              strokeWidth={swFor('resting')}
            />
            <text x="415" y="264" textAnchor="middle" fontSize="12" fontWeight="700" fill="#14452F">
              COW RESTING BAYS ROW 2 ({Math.max(1, herdSize - stallsPerRow)} stalls)
            </text>
            <text x="415" y="281" textAnchor="middle" fontSize="10" fill="#56655D">
              Rubber mats + GI tubular dividers
            </text>
          </g>
        ) : (
          <g onClick={() => onSelectComponent('resting')} style={{ cursor: 'pointer' }}>
            <rect
              x="220"
              y="232"
              width="390"
              height="68"
              rx="4"
              fill="#ece9e0"
              stroke={strokeFor('resting')}
              strokeWidth={swFor('resting') * 0.7}
            />
            <text x="415" y="270" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#56655D">
              OPEN SHADED WALKING PASSAGE & AIRFLOW CORRIDOR
            </text>
          </g>
        )}

        {/* Bottom Drainage Gutter */}
        <g onClick={() => onSelectComponent('drainage')} style={{ cursor: 'pointer' }}>
          <rect
            x="210"
            y="307"
            width="410"
            height="18"
            fill={isSel('drainage') ? '#87c5de' : '#b7cad1'}
            stroke={strokeFor('drainage')}
            strokeWidth={swFor('drainage') * 0.6}
          />
          <text x="415" y="319" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1B2620">
            FRONT DRAIN / RAINWATER APRON
          </text>
        </g>

        {/* Fodder & Equipment Store */}
        <g onClick={() => onSelectComponent('fodder')} style={{ cursor: 'pointer' }}>
          <rect
            x="655"
            y="65"
            width="230"
            height="122"
            rx="8"
            fill={isSel('fodder') ? '#ebd5ab' : '#f2e8d6'}
            stroke={strokeFor('fodder')}
            strokeWidth={swFor('fodder')}
          />
          <text x="770" y="108" textAnchor="middle" fontSize="12" fontWeight="700" fill="#14452F">
            {isKn ? 'ಮೇವು & ಉಪಕರಣ ಕೊಠಡಿ' : 'FODDER & EQUIPMENT STORE'}
          </text>
          <text x="770" y="128" textAnchor="middle" fontSize="10" fill="#56655D">
            {isKn ? 'ಎತ್ತರದ ಒಣ ನೆಲ • ಮರದ ಪ್ಯಾಲೆಟ್' : 'Raised dry floor • Wooden pallets'}
          </text>
          <text x="770" y="146" textAnchor="middle" fontSize="10" fill="#56655D">
            {isKn ? 'ಚಾಫ್-ಕಟ್ಟರ್ ಜಾಗ • ಬೀಗದ ಬಾಗಿಲು' : 'Chaff-cutter bay • Lockable door'}
          </text>
        </g>

        {/* Milking & Calf/Sick Care Zone */}
        <g onClick={() => onSelectComponent('milking')} style={{ cursor: 'pointer' }}>
          <rect
            x="655"
            y="203"
            width="230"
            height="122"
            rx="8"
            fill={isSel('milking') ? '#b6dbe8' : '#e1f0f4'}
            stroke={strokeFor('milking')}
            strokeWidth={swFor('milking')}
          />
          <text x="770" y="248" textAnchor="middle" fontSize="12" fontWeight="700" fill="#14452F">
            {isKn ? 'ಹಾಲು ಕರೆಯುವ & ಕರು ವಿಭಾಗ' : 'MILKING & CALF / SICK BAY'}
          </text>
          <text x="770" y="268" textAnchor="middle" fontSize="10" fill="#56655D">
            {isKn ? 'ತೊಳೆಯಬಹುದಾದ ಟೈಲ್ ಗೋಡೆ (4 ಅಡಿ)' : 'Washable tiled lower wall (4 ft)'}
          </text>
          <text x="770" y="286" textAnchor="middle" fontSize="10" fill="#56655D">
            {isKn ? 'ಒಣ ಹುಲ್ಲಿನ ಕರು ವಿಭಾಗ • ಪ್ರತ್ಯೇಕ ಗಾಳಿ' : 'Dry straw calf pen • Isolated airflow'}
          </text>
        </g>

        {/* Legend & Roof Callout */}
        <g onClick={() => onSelectComponent('roof')} style={{ cursor: 'pointer' }}>
          <rect
            x="220"
            y="362"
            width="665"
            height="50"
            rx="10"
            fill={isSel('roof') ? '#d1ebd9' : '#e9f2ec'}
            stroke={strokeFor('roof')}
            strokeWidth={isSel('roof') ? 2.5 : 1}
          />
          <text x="552" y="384" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#14452F">
            Dashed Outer Border = High Ventilated Gable Roof Overhang (3–4 ft monsoon protection) • Click to inspect roof specs
          </text>
          <text x="552" y="401" textAnchor="middle" fontSize="10" fill="#56655D">
            Educational starting layout only — adapt final footing, wind-load truss design, and drainage to local soil & engineer review.
          </text>
        </g>
      </svg>
    </div>
  );
};
