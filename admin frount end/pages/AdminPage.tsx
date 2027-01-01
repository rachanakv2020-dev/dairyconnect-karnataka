import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Landmark,
  Lock,
  LogOut,
  MessageSquareWarning,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Unlock,
  Video,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../src/context/AppContext';
import {
  BreedOrigin,
  BreedPurpose,
  SchemeLevel,
  SchemeStatus,
  SchemeType,
  UserRole,
} from '../../src/types/dairy';
import {
  tr,
  trApproval,
  trDistrict,
  trOrigin,
  trPurpose,
  trRole,
  trSchemeLevel,
  trSchemeStatus,
  trSchemeType,
  trVideoCat,
} from '../../src/data/translations';

const ROLES: UserRole[] = [
  'Super Admin',
  'Content Admin',
  'Surveyor',
  'Veterinary Expert',
  'Editor',
];

type AdminTab = 'overview' | 'videos' | 'breeds' | 'schemes' | 'moderation' | 'audit';

export const AdminPage: React.FC = () => {
  const {
    language,
    authSession,
    logout,
    adminRole,
    setAdminRole,
    breeds,
    addBreed,
    updateBreed,
    deleteBreed,
    schemes,
    addScheme,
    updateScheme,
    deleteScheme,
    videos,
    updateVideoStatus,
    deleteVideo,
    questions,
    clearReport,
    deleteQuestion,
    auditLogs,
    setPage,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [controlsUnlocked, setControlsUnlocked] = useState(false);
  const [feedback, setFeedback] = useState('');

  // Quick Add Breed form
  const [newBreedName, setNewBreedName] = useState('');
  const [newBreedKn, setNewBreedKn] = useState('');
  const [newBreedOrigin, setNewBreedOrigin] = useState<BreedOrigin>('Indigenous');
  const [newBreedPurpose, setNewBreedPurpose] = useState<BreedPurpose>('Dairy-oriented');
  const [newBreedYield, setNewBreedYield] = useState('6 – 10 L/day (indicative)');

  // Inline breed yield editing
  const [editingBreedId, setEditingBreedId] = useState<string | null>(null);
  const [editingBreedYield, setEditingBreedYield] = useState('');

  // Quick Add Scheme form
  const [newSchemeName, setNewSchemeName] = useState('');
  const [newSchemeDept, setNewSchemeDept] = useState('');
  const [newSchemeLevel, setNewSchemeLevel] = useState<SchemeLevel>('Karnataka State');
  const [newSchemeType, setNewSchemeType] = useState<SchemeType>('Subsidy');

  const pendingVideos = videos.filter((v) => v.status === 'Pending');
  const reportedQuestions = questions.filter((q) => q.reported);

  const roleCanApprove = adminRole === 'Super Admin' || adminRole === 'Content Admin' || adminRole === 'Editor';
  const roleCanEditCatalog = adminRole === 'Super Admin' || adminRole === 'Content Admin' || adminRole === 'Veterinary Expert';

  const canApprove = controlsUnlocked && roleCanApprove;
  const canEditCatalog = controlsUnlocked && roleCanEditCatalog;
  const canModerate = controlsUnlocked && (adminRole === 'Super Admin' || adminRole === 'Content Admin');

  const notify = (msg?: string) => {
    setFeedback(msg ?? tr(language, 'adminSavedFeedback'));
  };

  const isKn = language === 'kn';
  if (!authSession || authSession.role === 'Farmer') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="card-surface rounded-3xl p-8 text-center space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FDF4E3] text-[#B87E14]">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#14452F]">
            {isKn ? 'ಆಡಳಿತ ಪೋರ್ಟಲ್‌ಗೆ ಲಾಗಿನ್ ಅಗತ್ಯವಿದೆ' : 'Admin Sign-In Required'}
          </h1>
          <p className="text-sm leading-relaxed text-[#56655D]">
            {isKn
              ? 'ವೀಡಿಯೊ ಅನುಮೋದನೆ, ತಳಿ/ಯೋಜನೆ ಸಂಪಾದನೆ ಮತ್ತು ಸಮುದಾಯ ನಿಯಂತ್ರಣ ಪ್ರವೇಶಿಸಲು ದಯವಿಟ್ಟು ಆಡಳಿತ ಖಾತೆಯಿಂದ ಲಾಗಿನ್ ಆಗಿ.'
              : 'Please sign in with an Admin account to access the CMS approval queue, breed & scheme editors, moderation panel, and audit log.'}
          </p>
          <button
            onClick={() => setPage('login')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#14452F] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0D2F20] cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4 text-[#D99B26]" />
            {isKn ? 'ಲಾಗಿನ್ ಪುಟಕ್ಕೆ ಹೋಗಿ' : 'Go to Login Page'}
          </button>
        </div>
      </div>
    );
  }

  const handleAddBreed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditCatalog || !newBreedName.trim()) return;
    addBreed({
      id: `breed-${Date.now()}`,
      name: newBreedName.trim(),
      nameKn: newBreedKn.trim() || newBreedName.trim(),
      origin: newBreedOrigin,
      purpose: newBreedPurpose,
      karnatakaRegion: 'Karnataka (added via Admin CMS)',
      originPlace: 'India',
      image: newBreedOrigin === 'Indigenous' ? '/images/breeds/gir.jpg' : '/images/breeds/jersey-cross.jpg',
      yieldRangeLitresPerDay: newBreedYield,
      yieldContext: 'Added via Admin Portal — update detailed context and official citations before publishing broadly.',
      climateSuitability: 'Verify regional suitability with veterinary extension.',
      heatTolerance: newBreedOrigin === 'Indigenous' ? 'High' : 'Moderate',
      feedAndMaintenance: 'Balanced green fodder, dry fodder, concentrates, and clean water.',
      characteristics: ['Entered via Admin CMS'],
      advantages: ['Review and verify locally'],
      limitations: ['Verify lactation records before buying'],
      beginnerSuitability: 'Moderate',
      beginnerNote: 'Consult local veterinarian prior to purchase.',
      sourceName: 'Admin Entry — Needs Source Verification',
      sourceUrl: 'https://ahd.karnataka.gov.in/',
      lastReviewed: new Date().toISOString().slice(0, 10),
    });
    setNewBreedName('');
    setNewBreedKn('');
    notify();
  };

  const handleSaveBreedYield = (breedId: string) => {
    if (!canEditCatalog) return;
    const target = breeds.find((b) => b.id === breedId);
    if (!target || !editingBreedYield.trim()) return;
    updateBreed({
      ...target,
      yieldRangeLitresPerDay: editingBreedYield.trim(),
      lastReviewed: new Date().toISOString().slice(0, 10),
    });
    setEditingBreedId(null);
    notify();
  };

  const handleAddScheme = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditCatalog || !newSchemeName.trim()) return;
    addScheme({
      id: `scheme-${Date.now()}`,
      name: newSchemeName.trim(),
      nameKn: newSchemeName.trim(),
      department: newSchemeDept.trim() || 'Dept. of Animal Husbandry',
      level: newSchemeLevel,
      type: newSchemeType,
      purpose: 'Added via Admin CMS — add full eligibility, docs, and verified guidelines.',
      eligibility: ['Verify official eligibility notification on portal.'],
      supportDetails: 'Confirm current active caps/terms directly on the official portal.',
      benefitVerified: false,
      documentsRequired: ['Aadhaar', 'Bank passbook', 'Land/shed proof'],
      applicationProcess: ['Verify online portal window and submit required documentation.'],
      deadlineNote: 'Verify current window on official website.',
      districtApplicability: 'Karnataka',
      contactInfo: 'District Animal Husbandry Office',
      officialUrl: 'https://ahd.karnataka.gov.in/',
      lastVerified: new Date().toISOString().slice(0, 10),
      status: 'Verify Status',
    });
    setNewSchemeName('');
    setNewSchemeDept('');
    notify();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-3xl border border-[#C6DCCD] bg-[#0D2F20] p-6 text-white md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#D99B26]">
            <ShieldCheck className="h-4 w-4" /> {tr(language, 'adminBadge')}
          </div>
          <h1 className="mt-1 font-display text-2xl font-semibold sm:text-3xl">
            {tr(language, 'adminTitle')}
          </h1>
          <p className="mt-1 text-xs text-[#C6DCCD]">
            {tr(language, 'adminSubtitle')}
          </p>
        </div>

        <div className="flex flex-col gap-2 min-w-[235px]">
          <label htmlFor="admin-role-select" className="text-[10px] font-semibold uppercase tracking-wide text-[#D99B26]">
            {tr(language, 'adminRoleLabel')}
          </label>
          <select
            id="admin-role-select"
            value={adminRole}
            onChange={(e) => setAdminRole(e.target.value as UserRole)}
            className="rounded-xl border border-[#2E7D4F] bg-[#14452F] px-3 py-2 text-xs font-semibold text-white focus:outline-none cursor-pointer"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {trRole(language, r)}
              </option>
            ))}
          </select>
          <div className="text-[10px] text-[#C6DCCD]">
            {roleCanApprove
              ? tr(language, 'adminRolePermissionsNote')
              : roleCanEditCatalog
                ? tr(language, 'adminCatalogPermissionsNote')
                : tr(language, 'adminReadOnlyNote')}
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/15 pt-2 text-[11px]">
            <span className="truncate text-[#E9F2EC]" title={authSession.email}>
              {authSession.name}
            </span>
            <button
              onClick={logout}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/25 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-white/10 cursor-pointer"
            >
              <LogOut className="h-3 w-3" /> {tr(language, 'navSignOut')}
            </button>
          </div>
        </div>
      </div>

      {/* Prototype Security Gate Banner */}
      <div
        className={`flex flex-col gap-3 rounded-2xl border-2 p-4 sm:flex-row sm:items-center sm:justify-between ${
          controlsUnlocked
            ? 'border-[#D99B26] bg-[#FDF4E3]'
            : 'border-[#B43C2F]/40 bg-[#FDEDEB]/60'
        }`}
      >
        <div className="flex items-start gap-2.5 text-xs text-[#1B2620]">
          <AlertTriangle
            className={`mt-0.5 h-5 w-5 shrink-0 ${
              controlsUnlocked ? 'text-[#B87E14]' : 'text-[#B43C2F]'
            }`}
          />
          <div>
            <div className="font-bold">
              {tr(language, 'adminPrototypeWarningTitle')} —{' '}
              <span className={controlsUnlocked ? 'text-[#2E7D4F]' : 'text-[#B43C2F]'}>
                {controlsUnlocked ? tr(language, 'adminUnlocked') : tr(language, 'adminLocked')}
              </span>
            </div>
            <p className="mt-0.5 text-[#56655D]">
              {tr(language, 'adminPrototypeWarningBody')}
            </p>
          </div>
        </div>

        <button
          onClick={() => setControlsUnlocked((v) => !v)}
          className={`shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
            controlsUnlocked
              ? 'border border-[#14452F] bg-white text-[#14452F] hover:bg-[#FAF7F0]'
              : 'bg-[#14452F] text-white hover:bg-[#0D2F20]'
          }`}
        >
          {controlsUnlocked ? (
            <>
              <Lock className="h-3.5 w-3.5" /> {tr(language, 'adminLockBtn')}
            </>
          ) : (
            <>
              <Unlock className="h-3.5 w-3.5 text-[#D99B26]" /> {tr(language, 'adminUnlockBtn')}
            </>
          )}
        </button>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#2E7D4F] bg-[#E9F2EC] px-4 py-2.5 text-xs font-semibold text-[#14452F]">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#2E7D4F]" />
            <span>{feedback}</span>
          </div>
          <button onClick={() => setFeedback('')} className="hover:underline cursor-pointer">
            OK
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'overview', label: tr(language, 'adminTabOverview') },
            { id: 'videos', label: `${tr(language, 'adminTabVideos')} (${pendingVideos.length} ${tr(language, 'adminPendingSuffix')})` },
            { id: 'breeds', label: `${tr(language, 'adminTabBreeds')} (${breeds.length})` },
            { id: 'schemes', label: `${tr(language, 'adminTabSchemes')} (${schemes.length})` },
            { id: 'moderation', label: `${tr(language, 'adminTabModeration')} (${reportedQuestions.length} ${tr(language, 'adminFlaggedSuffix')})` },
            { id: 'audit', label: `${tr(language, 'adminTabAudit')} (${auditLogs.length})` },
          ] as { id: AdminTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
              tab === t.id
                ? 'bg-[#14452F] text-white'
                : 'border border-[#E2DDD0] bg-white text-[#1B2620] hover:bg-[#E9F2EC]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="card-surface rounded-2xl p-4">
              <div className="text-[11px] text-[#56655D]">{tr(language, 'adminKpiBreeds')}</div>
              <div className="mt-1 font-display text-3xl font-semibold text-[#14452F]">{breeds.length}</div>
            </div>
            <div className="card-surface rounded-2xl p-4">
              <div className="text-[11px] text-[#56655D]">{tr(language, 'adminKpiSchemes')}</div>
              <div className="mt-1 font-display text-3xl font-semibold text-[#14452F]">{schemes.length}</div>
            </div>
            <div className="card-surface rounded-2xl p-4">
              <div className="text-[11px] text-[#56655D]">{tr(language, 'adminKpiApprovedVideos')}</div>
              <div className="mt-1 font-display text-3xl font-semibold text-[#2E7D4F]">
                {videos.filter((v) => v.status === 'Approved').length}
              </div>
            </div>
            <div className="rounded-2xl border border-[#D99B26]/50 bg-[#FDF4E3] p-4">
              <div className="text-[11px] text-[#B87E14] font-semibold">{tr(language, 'adminKpiPending')}</div>
              <div className="mt-1 font-display text-3xl font-semibold text-[#14452F]">
                {pendingVideos.length}
              </div>
            </div>
            <div className="card-surface rounded-2xl p-4">
              <div className="text-[11px] text-[#56655D]">{tr(language, 'adminKpiFlagged')}</div>
              <div className="mt-1 font-display text-3xl font-semibold text-[#B43C2F]">
                {reportedQuestions.length}
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="card-surface rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 font-semibold text-[#14452F]">
                <Video className="h-4 w-4 text-[#2E7D4F]" /> {tr(language, 'adminQuickQueue')}
              </div>
              {pendingVideos.length === 0 ? (
                <p className="text-xs text-[#56655D]">{tr(language, 'adminAllReviewed')}</p>
              ) : (
                pendingVideos.map((v) => (
                  <div key={v.id} className="flex items-center justify-between gap-3 rounded-xl bg-[#FAF7F0] p-3 text-xs">
                    <div>
                      <div className="font-semibold text-[#14452F]">
                        {language === 'kn' && v.titleKn ? v.titleKn : v.title}
                      </div>
                      <div className="text-[#56655D]">
                        {trDistrict(language, v.district)} • {v.farmerName}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        if (!canApprove) return;
                        updateVideoStatus(v.id, 'Approved');
                        notify();
                      }}
                      disabled={!canApprove}
                      className="rounded-lg bg-[#2E7D4F] px-3 py-1.5 font-semibold text-white disabled:opacity-40 cursor-pointer"
                    >
                      {tr(language, 'adminApproveBtn')}
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="card-surface rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 font-semibold text-[#14452F]">
                <ClipboardList className="h-4 w-4 text-[#B87E14]" /> {tr(language, 'adminLiveSyncTitle')}
              </div>
              <p className="text-xs text-[#56655D]">{tr(language, 'adminLiveSyncBody')}</p>
              <div className="flex flex-wrap gap-2">
                <a
                  href="/userfrount%20end/index.html?page=breeds"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-[#14452F] px-3 py-1.5 text-xs font-semibold text-[#14452F] hover:bg-[#E9F2EC] cursor-pointer"
                >
                  {tr(language, 'adminViewPublicBreeds')}
                </a>
                <a
                  href="/userfrount%20end/index.html?page=schemes"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-[#14452F] px-3 py-1.5 text-xs font-semibold text-[#14452F] hover:bg-[#E9F2EC] cursor-pointer"
                >
                  {tr(language, 'adminViewPublicSchemes')}
                </a>
                <a
                  href="/userfrount%20end/index.html?page=videos"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-[#14452F] px-3 py-1.5 text-xs font-semibold text-[#14452F] hover:bg-[#E9F2EC] cursor-pointer"
                >
                  {tr(language, 'adminViewPublicVideos')}
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIDEOS & SURVEYS WORKFLOW */}
      {tab === 'videos' && (
        <div className="card-surface overflow-hidden rounded-3xl">
          <div className="border-b border-[#E2DDD0] px-6 py-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-semibold text-[#14452F]">
              {tr(language, 'adminWorkflowHeading')}
            </h2>
            {!canApprove && (
              <span className="text-xs text-[#B43C2F] font-semibold">
                {tr(language, 'adminApproveRoleHint')}
              </span>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-xs">
              <thead className="bg-[#FAF7F0] text-[#56655D] uppercase">
                <tr>
                  <th className="px-5 py-3">{tr(language, 'adminColTitleFarmer')}</th>
                  <th className="px-5 py-3">{tr(language, 'adminColDistrictCat')}</th>
                  <th className="px-5 py-3">{tr(language, 'adminColConsent')}</th>
                  <th className="px-5 py-3">{tr(language, 'adminColStatus')}</th>
                  <th className="px-5 py-3">{tr(language, 'adminColActions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2DDD0]">
                {videos.map((v) => (
                  <tr key={v.id}>
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-[#14452F]">
                        {language === 'kn' && v.titleKn ? v.titleKn : v.title}
                      </div>
                      <div className="text-[#56655D]">
                        {v.farmerName} • {v.uploadDate}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      {trDistrict(language, v.district)} • {trVideoCat(language, v.category)}
                    </td>
                    <td className="px-5 py-3.5">
                      {v.consentObtained ? (
                        <span className="inline-flex items-center gap-1 text-[#2E7D4F] font-semibold">
                          <CheckCircle2 className="h-3.5 w-3.5" /> {tr(language, 'adminConsentConfirmed')}
                        </span>
                      ) : (
                        <span className="text-[#B43C2F] font-semibold">{tr(language, 'adminConsentMissing')}</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-semibold ${
                          v.status === 'Approved'
                            ? 'bg-[#E9F2EC] text-[#2E7D4F]'
                            : v.status === 'Pending'
                              ? 'bg-[#FDF4E3] text-[#B87E14]'
                              : 'bg-[#FDEDEB] text-[#B43C2F]'
                        }`}
                      >
                        {trApproval(language, v.status)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5">
                        {v.status !== 'Approved' && (
                          <button
                            disabled={!canApprove}
                            onClick={() => {
                              updateVideoStatus(v.id, 'Approved');
                              notify();
                            }}
                            className="rounded-lg bg-[#2E7D4F] px-2.5 py-1 text-white font-semibold disabled:opacity-40 cursor-pointer"
                          >
                            {tr(language, 'adminApproveBtn')}
                          </button>
                        )}
                        {v.status !== 'Rejected' && (
                          <button
                            disabled={!canApprove}
                            onClick={() => {
                              updateVideoStatus(v.id, 'Rejected');
                              notify();
                            }}
                            className="rounded-lg border border-[#E2DDD0] px-2.5 py-1 text-[#B43C2F] font-semibold disabled:opacity-40 cursor-pointer"
                          >
                            {tr(language, 'adminRejectBtn')}
                          </button>
                        )}
                        <button
                          disabled={!canApprove}
                          onClick={() => {
                            deleteVideo(v.id);
                            notify();
                          }}
                          className="rounded-lg p-1.5 text-[#829088] hover:text-[#B43C2F] disabled:opacity-40 cursor-pointer"
                          title={tr(language, 'adminDeleteBtn')}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* BREEDS CRUD */}
      {tab === 'breeds' && (
        <div className="space-y-5">
          <form onSubmit={handleAddBreed} className="card-surface rounded-3xl p-5 grid gap-3 md:grid-cols-6 items-end text-xs">
            <label className="md:col-span-2 space-y-1">
              <span className="font-semibold">{tr(language, 'adminBreedNameLabel')}</span>
              <input
                required
                disabled={!canEditCatalog}
                value={newBreedName}
                onChange={(e) => setNewBreedName(e.target.value)}
                className="w-full rounded-xl border border-[#E2DDD0] px-3 py-2 disabled:opacity-50"
                placeholder="e.g., Krishna Valley"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{tr(language, 'adminBreedKnLabel')}</span>
              <input
                disabled={!canEditCatalog}
                value={newBreedKn}
                onChange={(e) => setNewBreedKn(e.target.value)}
                className="w-full rounded-xl border border-[#E2DDD0] px-3 py-2 disabled:opacity-50"
                placeholder="ಕೃಷ್ಣಾ ಕಣಿವೆ"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{tr(language, 'originLabel')}</span>
              <select
                disabled={!canEditCatalog}
                value={newBreedOrigin}
                onChange={(e) => setNewBreedOrigin(e.target.value as BreedOrigin)}
                className="w-full rounded-xl border border-[#E2DDD0] px-2 py-2 disabled:opacity-50"
              >
                <option value="Indigenous">{trOrigin(language, 'Indigenous')}</option>
                <option value="Crossbred">{trOrigin(language, 'Crossbred')}</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{tr(language, 'purposeLabel')}</span>
              <select
                disabled={!canEditCatalog}
                value={newBreedPurpose}
                onChange={(e) => setNewBreedPurpose(e.target.value as BreedPurpose)}
                className="w-full rounded-xl border border-[#E2DDD0] px-2 py-2 disabled:opacity-50"
              >
                <option value="Dairy-oriented">{trPurpose(language, 'Dairy-oriented')}</option>
                <option value="Dual-purpose">{trPurpose(language, 'Dual-purpose')}</option>
                <option value="Draught">{trPurpose(language, 'Draught')}</option>
              </select>
            </label>
            <button
              type="submit"
              disabled={!canEditCatalog}
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#14452F] px-3 py-2.5 font-semibold text-white disabled:opacity-40 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> {tr(language, 'adminAddBreedBtn')}
            </button>
          </form>

          <div className="card-surface overflow-hidden rounded-3xl">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead className="bg-[#FAF7F0] text-[#56655D] uppercase">
                  <tr>
                    <th className="px-5 py-3">{tr(language, 'adminColBreed')}</th>
                    <th className="px-5 py-3">{tr(language, 'adminColOriginPurpose')}</th>
                    <th className="px-5 py-3">{tr(language, 'adminColYield')}</th>
                    <th className="px-5 py-3">{tr(language, 'adminColLastReviewed')}</th>
                    <th className="px-5 py-3">{tr(language, 'adminColAction')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DDD0]">
                  {breeds.map((b) => (
                    <tr key={b.id}>
                      <td className="px-5 py-3 font-semibold text-[#14452F]">
                        {language === 'kn' ? b.nameKn : b.name}{' '}
                        <span className="font-normal text-[#56655D]">
                          ({language === 'kn' ? b.name : b.nameKn})
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        {trOrigin(language, b.origin)} • {trPurpose(language, b.purpose)}
                      </td>
                      <td className="px-5 py-3">
                        {editingBreedId === b.id ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              value={editingBreedYield}
                              onChange={(e) => setEditingBreedYield(e.target.value)}
                              className="w-44 rounded-lg border border-[#14452F] px-2 py-1 text-xs"
                            />
                            <button
                              onClick={() => handleSaveBreedYield(b.id)}
                              className="rounded-lg bg-[#2E7D4F] px-2 py-1 text-white font-semibold cursor-pointer"
                            >
                              {tr(language, 'adminSaveBtn')}
                            </button>
                            <button
                              onClick={() => setEditingBreedId(null)}
                              className="rounded-lg border border-[#E2DDD0] px-2 py-1 cursor-pointer"
                            >
                              {tr(language, 'adminCancelBtn')}
                            </button>
                          </div>
                        ) : (
                          b.yieldRangeLitresPerDay
                        )}
                      </td>
                      <td className="px-5 py-3">{b.lastReviewed}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            disabled={!canEditCatalog}
                            onClick={() => {
                              setEditingBreedId(b.id);
                              setEditingBreedYield(b.yieldRangeLitresPerDay);
                            }}
                            className="rounded-lg p-1.5 text-[#2E7D4F] hover:bg-[#E9F2EC] disabled:opacity-40 cursor-pointer"
                            title={tr(language, 'adminEditYieldBtn')}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            disabled={!canEditCatalog}
                            onClick={() => {
                              deleteBreed(b.id);
                              notify();
                            }}
                            className="rounded-lg p-1.5 text-[#829088] hover:text-[#B43C2F] disabled:opacity-40 cursor-pointer"
                            title={tr(language, 'adminDeleteBtn')}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SCHEMES CRUD */}
      {tab === 'schemes' && (
        <div className="space-y-5">
          <form onSubmit={handleAddScheme} className="card-surface rounded-3xl p-5 grid gap-3 md:grid-cols-6 items-end text-xs">
            <label className="md:col-span-2 space-y-1">
              <span className="font-semibold">{tr(language, 'adminSchemeNameLabel')}</span>
              <input
                required
                disabled={!canEditCatalog}
                value={newSchemeName}
                onChange={(e) => setNewSchemeName(e.target.value)}
                className="w-full rounded-xl border border-[#E2DDD0] px-3 py-2 disabled:opacity-50"
                placeholder="Official scheme name"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{tr(language, 'adminDeptLabel')}</span>
              <input
                disabled={!canEditCatalog}
                value={newSchemeDept}
                onChange={(e) => setNewSchemeDept(e.target.value)}
                className="w-full rounded-xl border border-[#E2DDD0] px-3 py-2 disabled:opacity-50"
                placeholder="Dept name"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{tr(language, 'adminLevelLabel')}</span>
              <select
                disabled={!canEditCatalog}
                value={newSchemeLevel}
                onChange={(e) => setNewSchemeLevel(e.target.value as SchemeLevel)}
                className="w-full rounded-xl border border-[#E2DDD0] px-2 py-2 disabled:opacity-50"
              >
                <option value="Karnataka State">{trSchemeLevel(language, 'Karnataka State')}</option>
                <option value="Central">{trSchemeLevel(language, 'Central')}</option>
                <option value="Cooperative">{trSchemeLevel(language, 'Cooperative')}</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{tr(language, 'adminTypeLabel')}</span>
              <select
                disabled={!canEditCatalog}
                value={newSchemeType}
                onChange={(e) => setNewSchemeType(e.target.value as SchemeType)}
                className="w-full rounded-xl border border-[#E2DDD0] px-2 py-2 disabled:opacity-50"
              >
                <option value="Subsidy">{trSchemeType(language, 'Subsidy')}</option>
                <option value="Loan">{trSchemeType(language, 'Loan')}</option>
                <option value="Interest Support">{trSchemeType(language, 'Interest Support')}</option>
                <option value="Insurance">{trSchemeType(language, 'Insurance')}</option>
                <option value="Service">{trSchemeType(language, 'Service')}</option>
              </select>
            </label>
            <button
              type="submit"
              disabled={!canEditCatalog}
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#14452F] px-3 py-2.5 font-semibold text-white disabled:opacity-40 cursor-pointer"
            >
              <Landmark className="h-3.5 w-3.5" /> {tr(language, 'adminAddSchemeBtn')}
            </button>
          </form>

          <div className="card-surface overflow-hidden rounded-3xl">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-xs">
                <thead className="bg-[#FAF7F0] text-[#56655D] uppercase">
                  <tr>
                    <th className="px-5 py-3">{tr(language, 'adminColScheme')}</th>
                    <th className="px-5 py-3">{tr(language, 'adminColLevelType')}</th>
                    <th className="px-5 py-3">{tr(language, 'adminColVerifyStatus')}</th>
                    <th className="px-5 py-3">{tr(language, 'adminColReviewed')}</th>
                    <th className="px-5 py-3">{tr(language, 'adminColActions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DDD0]">
                  {schemes.map((s) => (
                    <tr key={s.id}>
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-[#14452F]">
                          {language === 'kn' ? s.nameKn : s.name}
                        </div>
                        <a
                          href={s.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] text-[#2E7D4F] hover:underline"
                        >
                          {tr(language, 'adminOfficialLink')} <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      </td>
                      <td className="px-5 py-3.5">
                        {trSchemeLevel(language, s.level)} • {trSchemeType(language, s.type)}
                      </td>
                      <td className="px-5 py-3.5">
                        <select
                          disabled={!canEditCatalog}
                          value={s.status}
                          onChange={(e) => {
                            updateScheme({
                              ...s,
                              status: e.target.value as SchemeStatus,
                              lastVerified: new Date().toISOString().slice(0, 10),
                            });
                            notify();
                          }}
                          className="rounded-lg border border-[#E2DDD0] bg-[#FAF7F0] px-2 py-1 font-semibold disabled:opacity-50"
                        >
                          <option value="Active">{trSchemeStatus(language, 'Active')}</option>
                          <option value="Verify Status">{trSchemeStatus(language, 'Verify Status')}</option>
                          <option value="Upcoming">{trSchemeStatus(language, 'Upcoming')}</option>
                        </select>
                      </td>
                      <td className="px-5 py-3.5">{s.lastVerified}</td>
                      <td className="px-5 py-3.5">
                        <button
                          disabled={!canEditCatalog}
                          onClick={() => {
                            deleteScheme(s.id);
                            notify();
                          }}
                          className="rounded-lg p-1.5 text-[#829088] hover:text-[#B43C2F] disabled:opacity-40 cursor-pointer"
                          title={tr(language, 'adminDeleteBtn')}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* COMMUNITY MODERATION */}
      {tab === 'moderation' && (
        <div className="card-surface rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <MessageSquareWarning className="h-5 w-5 text-[#B43C2F]" />
            <h2 className="font-display text-xl font-semibold text-[#14452F]">
              {tr(language, 'adminReportedTitle')}
            </h2>
          </div>

          {reportedQuestions.length === 0 ? (
            <p className="text-xs text-[#56655D]">{tr(language, 'adminNoFlagged')}</p>
          ) : (
            reportedQuestions.map((q) => (
              <div key={q.id} className="rounded-2xl border border-[#B43C2F]/30 bg-[#FDEDEB]/50 p-4 text-xs space-y-2">
                <div className="font-semibold text-[#14452F]">{q.title}</div>
                <p className="text-[#56655D]">{q.body}</p>
                <div className="text-[#B43C2F] font-medium">
                  {tr(language, 'adminReasonPrefix')} {q.reportReason}
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    disabled={!canModerate}
                    onClick={() => {
                      clearReport(q.id);
                      notify();
                    }}
                    className="rounded-lg bg-[#2E7D4F] px-3 py-1.5 font-semibold text-white disabled:opacity-40 cursor-pointer"
                  >
                    {tr(language, 'adminKeepClear')}
                  </button>
                  <button
                    disabled={!canModerate}
                    onClick={() => {
                      deleteQuestion(q.id);
                      notify();
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#B43C2F] px-3 py-1.5 font-semibold text-white disabled:opacity-40 cursor-pointer"
                  >
                    <XCircle className="h-3.5 w-3.5" /> {tr(language, 'adminRemovePost')}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* AUDIT LOG */}
      {tab === 'audit' && (
        <div className="card-surface overflow-hidden rounded-3xl">
          <div className="border-b border-[#E2DDD0] px-6 py-4">
            <h2 className="font-display text-xl font-semibold text-[#14452F]">
              {tr(language, 'adminAuditTitle')}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="bg-[#FAF7F0] text-[#56655D] uppercase">
                <tr>
                  <th className="px-5 py-3">{tr(language, 'adminColTimestamp')}</th>
                  <th className="px-5 py-3">{tr(language, 'adminColRole')}</th>
                  <th className="px-5 py-3">{tr(language, 'adminColAction')}</th>
                  <th className="px-5 py-3">{tr(language, 'adminColTarget')}</th>
                  <th className="px-5 py-3">{tr(language, 'adminColDetails')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2DDD0]">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-5 py-3 font-mono text-[11px] text-[#56655D]">{log.timestamp}</td>
                    <td className="px-5 py-3 font-semibold text-[#14452F]">{trRole(language, log.role)}</td>
                    <td className="px-5 py-3">
                      <span className="rounded-md bg-[#E9F2EC] px-2 py-0.5 font-semibold text-[#2E7D4F]">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-medium">{log.target}</td>
                    <td className="px-5 py-3 text-[#56655D]">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
