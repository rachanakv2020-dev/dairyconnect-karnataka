import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  FilePlus2,
  Play,
  Search,
  Subtitles,
  WifiOff,
  X,
} from 'lucide-react';
import { useApp } from '../../src/context/AppContext';
import { KARNATAKA_DISTRICTS, REAL_VS_RECOMMENDED } from '../../src/data/seedData';
import { REAL_VS_REC_KN } from '../../src/data/kannadaData';
import { tr, trDistrict, trVideoCat } from '../../src/data/translations';
import { FarmerSurveyVideo, VideoCategory } from '../../src/types/dairy';

const CATEGORIES: ('All' | VideoCategory)[] = [
  'All',
  'Farm Success Story',
  'Shed Construction',
  'Feeding',
  'Breeds',
  'Milking',
  'Healthcare',
  'Scheme Awareness',
  'Interview',
];

export const VideosPage: React.FC = () => {
  const { language, videos, addVideo, lowBandwidth, setLowBandwidth, setPage } = useApp();
  const isKn = language === 'kn';
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | VideoCategory>('All');
  const [districtFilter, setDistrictFilter] = useState('All');
  const [activeVideo, setActiveVideo] = useState<FarmerSurveyVideo | null>(null);
  const [showCaptions, setShowCaptions] = useState(true);
  const [submitOpen, setSubmitOpen] = useState(false);

  // Submission form state (workflow: Draft/Pending → Admin Approval)
  const [title, setTitle] = useState('');
  const [farmerName, setFarmerName] = useState('');
  const [district, setDistrict] = useState('Mandya');
  const [taluk, setTaluk] = useState('');
  const [herdSize, setHerdSize] = useState(5);
  const [videoCat, setVideoCat] = useState<VideoCategory>('Farm Success Story');
  const [story, setStory] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitNotice, setSubmitNotice] = useState('');

  const approvedVideos = useMemo(() => {
    return videos.filter((v) => {
      if (v.status !== 'Approved') return false;
      if (category !== 'All' && v.category !== category) return false;
      if (districtFilter !== 'All' && v.district !== districtFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          v.title.toLowerCase().includes(q) ||
          v.district.toLowerCase().includes(q) ||
          v.breedsKept.some((b) => b.toLowerCase().includes(q)) ||
          v.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [videos, category, districtFilter, search]);

  const handleSubmitSurvey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent || !title.trim() || !farmerName.trim()) return;
    const newEntry: FarmerSurveyVideo = {
      id: `vid-${Date.now()}`,
      title: title.trim(),
      farmerName: farmerName.trim(),
      consentObtained: true,
      consentSummary: 'Submitter confirmed explicit farmer consent for publishing.',
      district,
      taluk: taluk.trim() || 'Taluk',
      farmSizeAcres: 1.5,
      herdSize,
      breedsKept: ['Jersey Crossbred'],
      experienceYears: 3,
      avgMilkOutputLitresPerDay: herdSize * 9,
      feedingSummary: 'Green fodder + dry fodder + concentrates.',
      shedType: 'Open-sided ventilated shed',
      approxInvestmentLakhs: 'Verify during editorial review',
      approxOperatingCostMonthly: 'Verify during editorial review',
      challenges: 'Entered during field submission review.',
      story: story.trim() || 'Submitted via DairyConnect field survey form.',
      description: story.trim() || 'Farmer field experience awaiting Admin moderation.',
      thumbnail: '/images/farmer-story.jpg',
      category: videoCat,
      duration: '05:00',
      captionsAvailable: false,
      lowBandwidthReady: true,
      transcriptSnippet: 'Captioning queued after Admin approval.',
      uploadDate: new Date().toISOString().slice(0, 10),
      status: 'Pending',
      isIllustrativeTemplate: false,
    };
    addVideo(newEntry);
    setSubmitNotice('Submitted! Status set to Pending Approval. Review and approve it inside the Admin Portal to publish it here.');
    setTitle('');
    setFarmerName('');
    setTaluk('');
    setStory('');
    setConsent(false);
    setSubmitOpen(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2E7D4F]">
            {isKn ? 'ಒಪ್ಪಿಗೆ ಆಧಾರಿತ ಕ್ಷೇತ್ರ ದಾಖಲೆಗಳು' : 'Consent-Based Field Records'}
          </span>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#14452F] sm:text-4xl">
            {isKn ? 'ರೈತರ ಸಮೀಕ್ಷೆ ಮತ್ತು ವೀಡಿಯೊ ಗ್ರಂಥಾಲಯ' : 'Farmer Survey & Video Library'}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#56655D]">
            {isKn
              ? 'ಸಾರ್ವಜನಿಕವಾಗಿ ಪ್ರಕಟಿಸುವ ಮೊದಲು ರೈತರ ಸ್ಪಷ್ಟ ಒಪ್ಪಿಗೆ ಮತ್ತು ಆಡಳಿತ ಅನುಮೋದನೆಯೊಂದಿಗೆ ಸಂಗ್ರಹಿಸಿದ ಕ್ಷೇತ್ರ ಸಂದರ್ಶನಗಳು ಮತ್ತು ಸಮೀಕ್ಷೆಗಳು.'
              : 'Field interviews, shed walkthroughs, and anonymized surveys with explicit farmer consent and moderator approval workflow before anything goes live publicly.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setLowBandwidth(!lowBandwidth)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
              lowBandwidth
                ? 'border-[#14452F] bg-[#E9F2EC] text-[#14452F]'
                : 'border-[#E2DDD0] bg-white text-[#56655D]'
            }`}
          >
            <WifiOff className="h-3.5 w-3.5" />
            {lowBandwidth
              ? (isKn ? 'ಕಡಿಮೆ ಡೇಟಾ ಮೋಡ್: ಚಾಲ್ತಿ' : 'Low-Bandwidth Mode: ON')
              : (isKn ? 'ಕಡಿಮೆ ಡೇಟಾ ಮೋಡ್' : 'Low-Bandwidth Mode')}
          </button>
          <button
            onClick={() => setSubmitOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#D99B26] px-4 py-2 text-xs font-semibold text-[#1B2620] hover:bg-[#c58a1c] cursor-pointer"
          >
            <FilePlus2 className="h-4 w-4" /> {isKn ? 'ಕ್ಷೇತ್ರ ಸಮೀಕ್ಷೆ ಸಲ್ಲಿಸಿ' : 'Submit Field Survey'}
          </button>
        </div>
      </div>

      {lowBandwidth && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#14452F]/30 bg-[#E9F2EC] px-4 py-3 text-xs text-[#14452F]">
          <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-[#2E7D4F]" />
          <span>
            <strong>Low-Bandwidth Mode Active:</strong> Thumbnail images and heavy media previews are skipped across Home & Video Library (and 3D Shed defaults to the lightweight 2D blueprint) to save mobile data. Transcripts and field summaries stay fully readable.
          </span>
        </div>
      )}

      {submitNotice && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#2E7D4F] bg-[#E9F2EC] px-4 py-3 text-xs font-medium text-[#14452F]">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#2E7D4F]" />
            <span>{submitNotice}</span>
          </div>
          <a
            href="/admin%20frount%20end/index.html"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-[#14452F] px-3 py-1 text-[11px] font-semibold text-white cursor-pointer"
          >
            {isKn ? 'ಆಡಳಿತ ಸರತಿ ತೆರೆಯಿರಿ ↗' : 'Open Admin Queue ↗'}
          </a>
        </div>
      )}

      {/* Filters */}
      <div className="card-surface flex flex-col gap-3 rounded-2xl p-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#829088]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by district, breed, or keyword..."
            className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] py-2 pl-9 pr-3 text-sm focus:border-[#14452F] focus:outline-none"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as any)}
          className="rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-3 py-2 text-xs font-semibold"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? tr(language, 'allFilter') : trVideoCat(language, c)}
            </option>
          ))}
        </select>
        <select
          value={districtFilter}
          onChange={(e) => setDistrictFilter(e.target.value)}
          className="rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-3 py-2 text-xs font-semibold"
        >
          <option value="All">{isKn ? 'ಎಲ್ಲಾ ಜಿಲ್ಲೆಗಳು' : 'All Districts'}</option>
          {KARNATAKA_DISTRICTS.map((d) => (
            <option key={d.name} value={d.name}>{trDistrict(language, d.name)}</option>
          ))}
        </select>
      </div>

      {/* Video Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {approvedVideos.map((v) => (
          <div
            key={v.id}
            className="card-surface card-surface-hover flex flex-col overflow-hidden rounded-3xl"
          >
            <button
              onClick={() => setActiveVideo(v)}
              className="relative h-48 w-full bg-[#0D2F20] text-left cursor-pointer"
            >
              {!lowBandwidth ? (
                <img src={v.thumbnail} alt={v.title} className="h-full w-full object-cover opacity-90" loading="lazy" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#14452F] text-xs font-medium text-[#C6DCCD]">
                  Low-bandwidth placeholder (image paused)
                </div>
              )}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#D99B26]/95 text-[#1B2620] shadow-lg">
                  <Play className="ml-0.5 h-5 w-5" />
                </div>
              </div>
              <span className="absolute bottom-2.5 right-2.5 rounded-md bg-[#0D2F20]/85 px-2 py-0.5 text-[11px] font-medium text-white">
                {v.duration}
              </span>
              <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold text-[#14452F]">
                {trDistrict(language, v.district)} • {v.herdSize} {isKn ? 'ಹಸು' : 'cows'}
              </span>
            </button>

            <div className="flex flex-1 flex-col p-5 space-y-2">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-semibold text-[#2E7D4F]">{trVideoCat(language, v.category)}</span>
                {v.captionsAvailable && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E9F2EC] px-2 py-0.5 text-[10px] font-medium text-[#14452F]">
                    <Subtitles className="h-3 w-3" /> CC
                  </span>
                )}
              </div>
              <h2 className="font-display text-lg font-semibold leading-snug text-[#14452F]">
                {isKn && v.titleKn ? v.titleKn : v.title}
              </h2>
              <p className="text-xs leading-relaxed text-[#56655D] line-clamp-2">
                {isKn && v.descriptionKn ? v.descriptionKn : v.description}
              </p>
              <div className="flex flex-wrap gap-1 pt-1">
                {v.breedsKept.map((b) => (
                  <span key={b} className="rounded-md bg-[#FAF7F0] border border-[#E2DDD0] px-2 py-0.5 text-[10px] text-[#56655D]">
                    {b}
                  </span>
                ))}
              </div>
              <div className="mt-auto flex items-center justify-between border-t border-[#E2DDD0] pt-3 text-[11px]">
                <span
                  className={
                    v.isIllustrativeTemplate
                      ? 'rounded-full bg-[#FDF4E3] px-2 py-0.5 font-semibold text-[#B87E14]'
                      : 'text-[#2E7D4F] font-semibold'
                  }
                >
                  {v.isIllustrativeTemplate
                    ? (isKn ? 'ಮಾದರಿ ದಾಖಲೆ (ನೇರ ರೆಕಾರ್ಡಿಂಗ್ ಅಲ್ಲ)' : 'Sample Template (Not a live recording)')
                    : (isKn ? 'ಒಪ್ಪಿಗೆ ದೃಢೀಕೃತ ಸಲ್ಲಿಕೆ' : 'Consent Verified Submission')}
                </span>
                <button
                  onClick={() => setActiveVideo(v)}
                  className="font-semibold text-[#14452F] hover:underline cursor-pointer"
                >
                  {isKn ? 'ವಿವರ ನೋಡಿ →' : 'Open Case Study →'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Real Farmer vs Recommended Practice */}
      <div className="card-surface overflow-hidden rounded-3xl">
        <div className="border-b border-[#E2DDD0] bg-[#14452F] px-6 py-5 text-white">
          <h2 className="font-display text-2xl font-semibold">
            {isKn ? 'ನೈಜ ರೈತರು vs ಶಿಫಾರಸು ಮಾಡಿದ ಪದ್ಧತಿಗಳು' : 'Real Farmer vs. Recommended Practice'}
          </h2>
          <p className="mt-1 text-xs text-[#E9F2EC]/85">
            {isKn
              ? 'ಕ್ಷೇತ್ರ ಸಮೀಕ್ಷೆಯ ವೀಕ್ಷಣೆಗಳು ಮತ್ತು ಕೃಷಿ ವಿಸ್ತರಣಾ ಮಾರ್ಗದರ್ಶನದ ಪಕ್ಕ-ಪಕ್ಕದ ಹೋಲಿಕೆ (n = 3 ಮಾದರಿಗಳು).'
              : 'Side-by-side comparison of field survey observations with agricultural extension guidance. Sample size note: currently showing illustrative demo templates (n = 3).'}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="bg-[#FAF7F0] text-[#56655D] uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3">{isKn ? 'ಪದ್ಧತಿ ಕ್ಷೇತ್ರ' : 'Practice Area'}</th>
                <th className="px-5 py-3">{isKn ? 'ಶಿಫಾರಸು ಮಾಡಿದ ಪದ್ಧತಿ' : 'Recommended Practice'}</th>
                <th className="px-5 py-3">{isKn ? 'ಸಮೀಕ್ಷೆಯಲ್ಲಿ ಕಂಡದ್ದು' : 'Observed Field Survey'}</th>
                <th className="px-5 py-3">{isKn ? 'ಮಿತಿ / ಸಂದರ್ಭ' : 'Limitation / Context'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2DDD0]">
              {(isKn ? REAL_VS_REC_KN : REAL_VS_RECOMMENDED).map((row) => (
                <tr key={row.practice}>
                  <td className="px-5 py-4 font-semibold text-[#14452F]">{row.practice}</td>
                  <td className="px-5 py-4 text-[#2E7D4F]">{row.recommended}</td>
                  <td className="px-5 py-4 text-[#1B2620]">{row.observedSurvey}</td>
                  <td className="px-5 py-4 text-[#56655D]">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Video Case Study Modal */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D2F20]/60 p-4 backdrop-blur-xs"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#E2DDD0] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-64 bg-[#0D2F20]">
              {!lowBandwidth ? (
                <img src={activeVideo.thumbnail} alt={activeVideo.title} className="h-full w-full object-cover opacity-70" />
              ) : (
                <div className="h-full w-full bg-[#14452F]" />
              )}
              <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center text-white">
                <div className="mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-[#D99B26] text-[#1B2620] shadow-lg">
                  <Play className="ml-0.5 h-6 w-6" />
                </div>
                <span className="rounded-full bg-[#0D2F20]/85 px-3 py-1 text-[11px]">
                  {lowBandwidth
                    ? (isKn ? 'ಕಡಿಮೆ ಡೇಟಾ ಮೋಡ್: ಚಿತ್ರ ಮರೆಮಾಡಲಾಗಿದೆ — ಕೆಳಗಿನ ವಿವರ ಓದಿ' : 'Low-Bandwidth Mode: preview image skipped — read transcript & metrics below')
                    : activeVideo.isIllustrativeTemplate
                      ? (isKn ? 'ಮಾದರಿ ದಾಖಲೆ • ಪ್ರಕಟಣೆಗೆ ಮುನ್ನ ದೃಢೀಕೃತ ವೀಡಿಯೊ ಲಿಂಕ್ ಸೇರಿಸಿ' : 'Sample case-study template • Connect verified field video stream before launch')
                      : (isKn ? 'ವೀಡಿಯೊ ಪೂರ್ವವೀಕ್ಷಣೆ ಸಿದ್ಧವಾಗಿದೆ' : 'Video preview ready • Connect stream URL in production')}
                </span>
              </div>
              <button
                onClick={() => setActiveVideo(null)}
                className="absolute right-4 top-4 rounded-full bg-white/90 p-2 text-[#14452F] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-6 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-[#E9F2EC] px-3 py-1 font-semibold text-[#14452F]">
                  {trDistrict(language, activeVideo.district)}, {activeVideo.taluk} • {trVideoCat(language, activeVideo.category)}
                </span>
                <button
                  onClick={() => setShowCaptions((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E2DDD0] px-2.5 py-1 font-semibold text-[#14452F] cursor-pointer"
                >
                  <Subtitles className="h-3.5 w-3.5" />{' '}
                  {showCaptions ? (isKn ? 'ಪಠ್ಯ ಮರೆಮಾಡಿ' : 'Hide Transcript') : (isKn ? 'ಪಠ್ಯ ತೋರಿಸಿ' : 'Show Transcript')}
                </button>
              </div>

              <h2 className="font-display text-2xl font-semibold text-[#14452F]">
                {isKn && activeVideo.titleKn ? activeVideo.titleKn : activeVideo.title}
              </h2>

              {showCaptions && (
                <div className="rounded-xl bg-[#0D2F20] p-3.5 text-xs italic text-[#FDF4E3]">
                  CC: {activeVideo.transcriptSnippet}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl bg-[#FAF7F0] p-3">
                  <div className="text-[10px] text-[#56655D]">{isKn ? 'ಹಿಂಡಿನ ಗಾತ್ರ' : 'Herd Size'}</div>
                  <div className="font-semibold text-[#14452F]">{activeVideo.herdSize} {isKn ? 'ಹಸು' : 'cows'}</div>
                </div>
                <div className="rounded-xl bg-[#FAF7F0] p-3">
                  <div className="text-[10px] text-[#56655D]">{isKn ? 'ಜಮೀನು' : 'Land'}</div>
                  <div className="font-semibold text-[#14452F]">{activeVideo.farmSizeAcres} {isKn ? 'ಎಕರೆ' : 'acres'}</div>
                </div>
                <div className="rounded-xl bg-[#FAF7F0] p-3">
                  <div className="text-[10px] text-[#56655D]">{isKn ? 'ಅನುಭವ' : 'Experience'}</div>
                  <div className="font-semibold text-[#14452F]">{activeVideo.experienceYears} {isKn ? 'ವರ್ಷ' : 'years'}</div>
                </div>
                <div className="rounded-xl bg-[#FAF7F0] p-3">
                  <div className="text-[10px] text-[#56655D]">{isKn ? 'ಸರಾಸರಿ ಹಾಲು' : 'Avg Daily Milk'}</div>
                  <div className="font-semibold text-[#2E7D4F]">{activeVideo.avgMilkOutputLitresPerDay} {isKn ? 'ಲೀ/ದಿನ' : 'L/day'}</div>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-[#1B2620]">{activeVideo.story}</p>
              <div className="space-y-1.5 rounded-2xl bg-[#FAF7F0] p-4 text-[#56655D]">
                <div><strong className="text-[#1B2620]">{isKn ? 'ಆಹಾರ:' : 'Feeding:'}</strong> {activeVideo.feedingSummary}</div>
                <div><strong className="text-[#1B2620]">{isKn ? 'ಕೊಟ್ಟಿಗೆ:' : 'Shed:'}</strong> {activeVideo.shedType}</div>
                <div><strong className="text-[#1B2620]">{isKn ? 'ಸವಾಲುಗಳು:' : 'Challenges:'}</strong> {activeVideo.challenges}</div>
                <div><strong className="text-[#1B2620]">{isKn ? 'ಅಂದಾಜು ಹೂಡಿಕೆ:' : 'Approx Investment:'}</strong> {activeVideo.approxInvestmentLakhs}</div>
                <div><strong className="text-[#1B2620]">{isKn ? 'ಅಂದಾಜು ಮಾಸಿಕ ವೆಚ್ಚ:' : 'Approx Monthly Ops:'}</strong> {activeVideo.approxOperatingCostMonthly}</div>
              </div>

              <div className="rounded-xl bg-[#FDF4E3] p-3 text-[11px] text-[#1B2620]">
                <strong>{isKn ? 'ಒಪ್ಪಿಗೆ ದಾಖಲೆ:' : 'Consent Record:'}</strong> {activeVideo.consentSummary}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Submit Field Survey Modal */}
      {submitOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D2F20]/55 p-4 backdrop-blur-xs"
          onClick={() => setSubmitOpen(false)}
        >
          <form
            onSubmit={handleSubmitSurvey}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#E2DDD0] bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-[#14452F]">
                {isKn ? 'ಕ್ಷೇತ್ರ ಸಮೀಕ್ಷೆ / ಅನುಭವ ಸಲ್ಲಿಸಿ' : 'Submit Field Survey / Story'}
              </h2>
              <button type="button" onClick={() => setSubmitOpen(false)} className="p-1 text-[#56655D] cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-[#56655D]">
              {isKn
                ? 'ಎಲ್ಲಾ ಸಲ್ಲಿಕೆಗಳು ಸಾರ್ವಜನಿಕ ಪ್ರದರ್ಶನಕ್ಕೂ ಮುನ್ನ ಆಡಳಿತ ಪೋರ್ಟಲ್‌ನ ಅನುಮೋದನೆ ಸರತಿಗೆ ಹೋಗುತ್ತವೆ.'
                : 'All submissions enter a Pending Approval queue in the Admin Portal before public display.'}
            </p>
            <div className="grid gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-semibold">Video / Story Title *</span>
                <input required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-xl border border-[#E2DDD0] px-3 py-2" placeholder="e.g., How we manage summer cooling in Kolar" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Farmer Name / Alias *</span>
                <input required value={farmerName} onChange={(e) => setFarmerName(e.target.value)} className="w-full rounded-xl border border-[#E2DDD0] px-3 py-2" placeholder="e.g., Basavaraj (or Anonymized)" />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="font-semibold">District</span>
                  <select value={district} onChange={(e) => setDistrict(e.target.value)} className="w-full rounded-xl border border-[#E2DDD0] px-3 py-2">
                    {KARNATAKA_DISTRICTS.map((d) => <option key={d.name}>{d.name}</option>)}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">Taluk</span>
                  <input value={taluk} onChange={(e) => setTaluk(e.target.value)} className="w-full rounded-xl border border-[#E2DDD0] px-3 py-2" placeholder="Taluk name" />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="font-semibold">Herd Size</span>
                  <input type="number" min={1} value={herdSize} onChange={(e) => setHerdSize(Number(e.target.value) || 1)} className="w-full rounded-xl border border-[#E2DDD0] px-3 py-2" />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">Category</span>
                  <select value={videoCat} onChange={(e) => setVideoCat(e.target.value as VideoCategory)} className="w-full rounded-xl border border-[#E2DDD0] px-3 py-2">
                    {CATEGORIES.filter((c) => c !== 'All').map((c) => <option key={c}>{c}</option>)}
                  </select>
                </label>
              </div>
              <label className="space-y-1">
                <span className="font-semibold">Farmer Experience & Key Lessons</span>
                <textarea rows={3} value={story} onChange={(e) => setStory(e.target.value)} className="w-full rounded-xl border border-[#E2DDD0] px-3 py-2" placeholder="Describe fodder practices, shed lessons, and challenges..." />
              </label>
              <label className="flex items-start gap-2 rounded-xl bg-[#FDF4E3] p-3">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" required />
                <span className="text-[11px] text-[#1B2620]">
                  I confirm explicit farmer consent was obtained before sharing identifiable names, voices, faces, or farm location.
                </span>
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setSubmitOpen(false)} className="rounded-xl border border-[#E2DDD0] px-4 py-2 text-xs font-semibold">
                Cancel
              </button>
              <button type="submit" disabled={!consent} className="rounded-xl bg-[#14452F] px-5 py-2 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer">
                Submit for Admin Approval
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
