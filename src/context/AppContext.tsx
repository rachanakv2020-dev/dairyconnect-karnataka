import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AuditLogEntry,
  AuthSession,
  CommunityQuestion,
  CowBreed,
  FarmerSurveyVideo,
  FarmPlanProfile,
  GovernmentScheme,
  Language,
  PageId,
  UserRole,
} from '../types/dairy';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_BREEDS,
  INITIAL_QUESTIONS,
  INITIAL_SCHEMES,
  INITIAL_VIDEOS,
} from '../data/seedData';

export interface PlannerTransferPayload {
  herdSize: number;
  district: string;
  primaryGoal: FarmPlanProfile['primaryGoal'];
  timestamp: number;
}

interface AppContextValue {
  page: PageId;
  setPage: (p: PageId) => void;
  language: Language;
  setLanguage: (l: Language) => void;
  toggleLanguage: () => void;
  selectedDistrict: string;
  setSelectedDistrict: (d: string) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  plannerOpen: boolean;
  setPlannerOpen: (open: boolean) => void;
  farmPlan: FarmPlanProfile;
  setFarmPlan: (p: FarmPlanProfile) => void;
  shedPresetHerd: number;
  setShedPresetHerd: (n: number) => void;
  shedTransfer: PlannerTransferPayload | null;
  applyPlanToShed: (plan: FarmPlanProfile) => void;
  calcPresetHerd: number;
  setCalcPresetHerd: (n: number) => void;
  calcTransfer: PlannerTransferPayload | null;
  applyPlanToCalculator: (plan: FarmPlanProfile) => void;
  guideProgress: Record<string, boolean>;
  toggleGuideCheck: (id: string) => void;
  resetGuideProgress: () => void;

  // Live CMS-backed data shared between public site & Admin Portal
  breeds: CowBreed[];
  addBreed: (breed: CowBreed) => void;
  updateBreed: (breed: CowBreed) => void;
  deleteBreed: (id: string) => void;

  schemes: GovernmentScheme[];
  addScheme: (scheme: GovernmentScheme) => void;
  updateScheme: (scheme: GovernmentScheme) => void;
  deleteScheme: (id: string) => void;

  videos: FarmerSurveyVideo[];
  addVideo: (video: FarmerSurveyVideo) => void;
  updateVideoStatus: (id: string, status: FarmerSurveyVideo['status']) => void;
  deleteVideo: (id: string) => void;

  questions: CommunityQuestion[];
  addQuestion: (q: CommunityQuestion) => void;
  addAnswer: (questionId: string, answer: CommunityQuestion['answers'][0]) => void;
  upvoteQuestion: (questionId: string) => void;
  reportQuestion: (questionId: string, reason: string) => void;
  clearReport: (questionId: string) => void;
  deleteQuestion: (questionId: string) => void;

  auditLogs: AuditLogEntry[];
  adminRole: UserRole;
  setAdminRole: (r: UserRole) => void;
  lowBandwidth: boolean;
  setLowBandwidth: (v: boolean) => void;

  // Prototype client-side auth session (replace with real JWT/API auth in production)
  authSession: AuthSession | null;
  login: (session: AuthSession) => void;
  logout: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const SEED_VERSION = '2026-12-29-v2';

function loadLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveLS<T>(key: string, val: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

function migrateBreeds(stored: CowBreed[]): CowBreed[] {
  const seedMap = new Map(INITIAL_BREEDS.map((b) => [b.id, b]));
  return stored.map((b) => {
    const seed = seedMap.get(b.id);
    if (!seed) return b;
    const usesOldGeneric =
      !b.image ||
      b.image === '/images/cattle-indigenous.jpg' ||
      b.image === '/images/shed-interior.jpg';
    return {
      ...b,
      image: usesOldGeneric ? seed.image : b.image,
      yieldRangeKn: b.yieldRangeKn ?? seed.yieldRangeKn,
      yieldContextKn: b.yieldContextKn ?? seed.yieldContextKn,
      lastReviewed: b.lastReviewed === '2026-10-15' ? seed.lastReviewed : b.lastReviewed,
    };
  });
}

function migrateSchemes(stored: GovernmentScheme[]): GovernmentScheme[] {
  const seedMap = new Map(INITIAL_SCHEMES.map((s) => [s.id, s]));
  return stored.map((s) => {
    const seed = seedMap.get(s.id);
    if (!seed) return s;
    return {
      ...s,
      purposeKn: s.purposeKn ?? seed.purposeKn,
      verifyChecklist: s.verifyChecklist ?? seed.verifyChecklist,
      lastVerified: s.lastVerified === '2026-10-15' ? seed.lastVerified : s.lastVerified,
    };
  });
}

function migrateVideos(stored: FarmerSurveyVideo[]): FarmerSurveyVideo[] {
  const seedMap = new Map(INITIAL_VIDEOS.map((v) => [v.id, v]));
  return stored.map((v) => {
    const seed = seedMap.get(v.id);
    if (!seed) return v;
    return {
      ...v,
      titleKn: v.titleKn ?? seed.titleKn,
      descriptionKn: v.descriptionKn ?? seed.descriptionKn,
      thumbnail: v.id === 'vid-3' && v.thumbnail === '/images/cattle-indigenous.jpg' ? seed.thumbnail : v.thumbnail,
    };
  });
}

function migrateQuestions(stored: CommunityQuestion[]): CommunityQuestion[] {
  return stored.map((q) => ({
    ...q,
    answers: q.answers.map((a) => {
      if (a.id === 'a-1' && a.author.includes('Dr. Kavitha Rao')) {
        return {
          ...a,
          author: 'Sample Extension Response (Placeholder)',
          role: 'Sample Guidance — Verify with Local Vet',
          isExpert: false,
          isPlaceholder: true,
        };
      }
      if (a.id === 'a-2' && a.author === 'DairyConnect Extension Team') {
        return {
          ...a,
          author: 'Sample Extension Response (Placeholder)',
          role: 'Sample Guidance — Verify with Local Vet',
          isExpert: false,
          isPlaceholder: true,
        };
      }
      return a;
    }),
  }));
}

const VALID_PAGES: PageId[] = [
  'home',
  'guide',
  'breeds',
  'feed',
  'health',
  'shed',
  'calculator',
  'schemes',
  'videos',
  'community',
  'login',
  'admin',
];

function getInitialPage(): PageId {
  if (typeof window === 'undefined') return 'home';
  const param = new URLSearchParams(window.location.search).get('page') as PageId | null;
  if (param && VALID_PAGES.includes(param)) return param;
  return 'home';
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [page, setPageState] = useState<PageId>(getInitialPage);
  const [language, setLanguage] = useState<Language>(() => loadLS('dc_lang', 'en'));
  const [selectedDistrict, setSelectedDistrictState] = useState<string>(() => loadLS('dc_district', 'Mandya'));
  const [searchOpen, setSearchOpen] = useState(false);
  const [plannerOpen, setPlannerOpen] = useState(false);
  const [lowBandwidth, setLowBandwidth] = useState<boolean>(() => loadLS('dc_low_bw', false));
  const [authSession, setAuthSession] = useState<AuthSession | null>(() => loadLS('dc_auth_session', null));
  const [adminRole, setAdminRole] = useState<UserRole>(() => {
    const sess = loadLS<AuthSession | null>('dc_auth_session', null);
    if (sess && sess.role !== 'Farmer') return sess.role;
    return 'Super Admin';
  });
  const [shedPresetHerd, setShedPresetHerd] = useState<number>(6);
  const [calcPresetHerd, setCalcPresetHerd] = useState<number>(4);
  const [shedTransfer, setShedTransfer] = useState<PlannerTransferPayload | null>(null);
  const [calcTransfer, setCalcTransfer] = useState<PlannerTransferPayload | null>(null);

  const [farmPlan, setFarmPlanState] = useState<FarmPlanProfile>(() => {
    const district = loadLS('dc_district', 'Mandya');
    const saved = loadLS<FarmPlanProfile>('dc_farm_plan', {
      district,
      budgetLakhs: 6,
      landSqFt: 4500,
      targetHerd: 4,
      primaryGoal: 'Starter Family Income',
    });
    return { ...saved, district };
  });

  const [guideProgress, setGuideProgress] = useState<Record<string, boolean>>(() =>
    loadLS('dc_guide_progress', {}),
  );

  const [breeds, setBreeds] = useState<CowBreed[]>(() => {
    const stored = loadLS('dc_breeds', INITIAL_BREEDS);
    return migrateBreeds(stored);
  });
  const [schemes, setSchemes] = useState<GovernmentScheme[]>(() => {
    const stored = loadLS('dc_schemes', INITIAL_SCHEMES);
    return migrateSchemes(stored);
  });
  const [videos, setVideos] = useState<FarmerSurveyVideo[]>(() => {
    const stored = loadLS('dc_videos', INITIAL_VIDEOS);
    return migrateVideos(stored);
  });
  const [questions, setQuestions] = useState<CommunityQuestion[]>(() => {
    const stored = loadLS('dc_questions', INITIAL_QUESTIONS);
    return migrateQuestions(stored);
  });
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => loadLS('dc_audit_logs', INITIAL_AUDIT_LOGS));

  useEffect(() => {
    saveLS('dc_seed_version', SEED_VERSION);
  }, []);

  // Real-time cross-tab synchronization between User frontend (/) and Admin frontend (/admin.html)
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (!e.newValue) return;
      try {
        const parsed = JSON.parse(e.newValue);
        switch (e.key) {
          case 'dc_breeds':
            setBreeds(migrateBreeds(parsed));
            break;
          case 'dc_schemes':
            setSchemes(migrateSchemes(parsed));
            break;
          case 'dc_videos':
            setVideos(migrateVideos(parsed));
            break;
          case 'dc_questions':
            setQuestions(migrateQuestions(parsed));
            break;
          case 'dc_audit_logs':
            setAuditLogs(parsed);
            break;
          case 'dc_lang':
            setLanguage(parsed);
            break;
          case 'dc_auth_session':
            setAuthSession(parsed);
            break;
          case 'dc_guide_progress':
            setGuideProgress(parsed);
            break;
          case 'dc_district':
            setSelectedDistrictState(parsed);
            break;
        }
      } catch {
        // Ignore malformed storage events
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => { saveLS('dc_lang', language); document.documentElement.lang = language; }, [language]);
  useEffect(() => { saveLS('dc_district', selectedDistrict); }, [selectedDistrict]);
  useEffect(() => { saveLS('dc_low_bw', lowBandwidth); }, [lowBandwidth]);
  useEffect(() => { saveLS('dc_auth_session', authSession); }, [authSession]);
  useEffect(() => { saveLS('dc_farm_plan', farmPlan); }, [farmPlan]);
  useEffect(() => { saveLS('dc_guide_progress', guideProgress); }, [guideProgress]);
  useEffect(() => { saveLS('dc_breeds', breeds); }, [breeds]);
  useEffect(() => { saveLS('dc_schemes', schemes); }, [schemes]);
  useEffect(() => { saveLS('dc_videos', videos); }, [videos]);
  useEffect(() => { saveLS('dc_questions', questions); }, [questions]);
  useEffect(() => { saveLS('dc_audit_logs', auditLogs); }, [auditLogs]);

  // Keep selectedDistrict and farmPlan.district always synchronized
  const setSelectedDistrict = (d: string) => {
    setSelectedDistrictState(d);
    saveLS('dc_district', d);
    setFarmPlanState((prev) => {
      const next = { ...prev, district: d };
      saveLS('dc_farm_plan', next);
      return next;
    });
  };

  const setFarmPlan = (p: FarmPlanProfile) => {
    setFarmPlanState(p);
    saveLS('dc_farm_plan', p);
    if (p.district !== selectedDistrict) {
      setSelectedDistrictState(p.district);
      saveLS('dc_district', p.district);
    }
  };

  const applyPlanToShed = (plan: FarmPlanProfile) => {
    setFarmPlan(plan);
    setShedPresetHerd(plan.targetHerd);
    setShedTransfer({
      herdSize: plan.targetHerd,
      district: plan.district,
      primaryGoal: plan.primaryGoal,
      timestamp: Date.now(),
    });
    setPage('shed');
    setPlannerOpen(false);
  };

  const applyPlanToCalculator = (plan: FarmPlanProfile) => {
    setFarmPlan(plan);
    setCalcPresetHerd(plan.targetHerd);
    setCalcTransfer({
      herdSize: plan.targetHerd,
      district: plan.district,
      primaryGoal: plan.primaryGoal,
      timestamp: Date.now(),
    });
    setPage('calculator');
    setPlannerOpen(false);
  };

  const login = (session: AuthSession) => {
    setAuthSession(session);
    saveLS('dc_auth_session', session);
    if (session.role !== 'Farmer') {
      setAdminRole(session.role);
    }
    const now = new Date();
    const ts = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    if (session.role !== 'Farmer') {
      setAuditLogs((prev) => [
        {
          id: `log-${Date.now()}`,
          timestamp: ts,
          actor: session.name,
          role: session.role as UserRole,
          action: 'SIGN_IN',
          target: 'Admin Portal',
          details: `Prototype session started for ${session.email}.`,
        },
        ...prev.slice(0, 49),
      ]);
    }
  };

  const logout = () => {
    const prev = authSession;
    setAuthSession(null);
    saveLS('dc_auth_session', null);
    if (prev && prev.role !== 'Farmer') {
      const now = new Date();
      const ts = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      setAuditLogs((logs) => [
        {
          id: `log-${Date.now()}`,
          timestamp: ts,
          actor: prev.name,
          role: prev.role as UserRole,
          action: 'SIGN_OUT',
          target: 'Admin Portal',
          details: `Signed out from prototype session (${prev.email}).`,
        },
        ...logs.slice(0, 49),
      ]);
    }
    if (page === 'admin') {
      setPage('login');
    }
  };

  const setPage = (p: PageId) => {
    setPageState(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleLanguage = () => setLanguage((prev) => (prev === 'en' ? 'kn' : 'en'));

  const pushAudit = (action: string, target: string, details: string) => {
    const now = new Date();
    const ts = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setAuditLogs((prev) => [
      { id: `log-${Date.now()}`, timestamp: ts, actor: 'Demo User', role: adminRole, action, target, details },
      ...prev.slice(0, 49),
    ]);
  };

  // Synchronous save ensures fast reloads immediately reflect checked milestones
  const toggleGuideCheck = (id: string) => {
    setGuideProgress((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      saveLS('dc_guide_progress', next);
      return next;
    });
  };

  const resetGuideProgress = () => {
    setGuideProgress({});
    saveLS('dc_guide_progress', {});
  };

  const addBreed = (b: CowBreed) => {
    setBreeds((prev) => [b, ...prev]);
    pushAudit('CREATED', `Breed: ${b.name}`, `Added ${b.origin} ${b.purpose} breed profile.`);
  };
  const updateBreed = (b: CowBreed) => {
    setBreeds((prev) => prev.map((x) => (x.id === b.id ? b : x)));
    pushAudit('UPDATED', `Breed: ${b.name}`, 'Updated breed profile details via Admin Portal.');
  };
  const deleteBreed = (id: string) => {
    const found = breeds.find((x) => x.id === id);
    setBreeds((prev) => prev.filter((x) => x.id !== id));
    if (found) pushAudit('DELETED', `Breed: ${found.name}`, 'Removed breed profile.');
  };

  const addScheme = (s: GovernmentScheme) => {
    setSchemes((prev) => [s, ...prev]);
    pushAudit('CREATED', `Scheme: ${s.name}`, `Added ${s.level} ${s.type} scheme.`);
  };
  const updateScheme = (s: GovernmentScheme) => {
    setSchemes((prev) => prev.map((x) => (x.id === s.id ? s : x)));
    pushAudit('UPDATED', `Scheme: ${s.name}`, `Updated status to ${s.status} (reviewed ${s.lastVerified}).`);
  };
  const deleteScheme = (id: string) => {
    const found = schemes.find((x) => x.id === id);
    setSchemes((prev) => prev.filter((x) => x.id !== id));
    if (found) pushAudit('DELETED', `Scheme: ${found.name}`, 'Removed scheme listing.');
  };

  const addVideo = (v: FarmerSurveyVideo) => {
    setVideos((prev) => [v, ...prev]);
    pushAudit('SUBMITTED', `Video: ${v.title}`, `Status: ${v.status}, Consent: ${v.consentObtained ? 'Yes' : 'No'}.`);
  };
  const updateVideoStatus = (id: string, status: FarmerSurveyVideo['status']) => {
    const found = videos.find((x) => x.id === id);
    setVideos((prev) => prev.map((x) => (x.id === id ? { ...x, status } : x)));
    if (found) pushAudit('MODERATION', `Video: ${found.title}`, `Changed status from ${found.status} → ${status}.`);
  };
  const deleteVideo = (id: string) => {
    const found = videos.find((x) => x.id === id);
    setVideos((prev) => prev.filter((x) => x.id !== id));
    if (found) pushAudit('DELETED', `Video: ${found.title}`, 'Removed video/survey entry.');
  };

  const addQuestion = (q: CommunityQuestion) => {
    setQuestions((prev) => [q, ...prev]);
  };
  const addAnswer = (questionId: string, answer: CommunityQuestion['answers'][0]) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === questionId ? { ...q, answers: [...q.answers, answer] } : q)),
    );
  };
  const upvoteQuestion = (questionId: string) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === questionId ? { ...q, upvotes: q.upvotes + 1 } : q)),
    );
  };
  const reportQuestion = (questionId: string, reason: string) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === questionId ? { ...q, reported: true, reportReason: reason } : q)),
    );
    pushAudit('REPORTED', `Question ID: ${questionId}`, `Flagged for review: ${reason}`);
  };
  const clearReport = (questionId: string) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === questionId ? { ...q, reported: false, reportReason: undefined } : q)),
    );
    pushAudit('MODERATED', `Question ID: ${questionId}`, 'Cleared report flag; kept visible.');
  };
  const deleteQuestion = (questionId: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== questionId));
    pushAudit('DELETED', `Question ID: ${questionId}`, 'Removed community post via moderation.');
  };

  return (
    <AppContext.Provider
      value={{
        page,
        setPage,
        language,
        setLanguage,
        toggleLanguage,
        selectedDistrict,
        setSelectedDistrict,
        searchOpen,
        setSearchOpen,
        plannerOpen,
        setPlannerOpen,
        farmPlan,
        setFarmPlan,
        shedPresetHerd,
        setShedPresetHerd,
        shedTransfer,
        applyPlanToShed,
        calcPresetHerd,
        setCalcPresetHerd,
        calcTransfer,
        applyPlanToCalculator,
        guideProgress,
        toggleGuideCheck,
        resetGuideProgress,
        breeds,
        addBreed,
        updateBreed,
        deleteBreed,
        schemes,
        addScheme,
        updateScheme,
        deleteScheme,
        videos,
        addVideo,
        updateVideoStatus,
        deleteVideo,
        questions,
        addQuestion,
        addAnswer,
        upvoteQuestion,
        reportQuestion,
        clearReport,
        deleteQuestion,
        auditLogs,
        adminRole,
        setAdminRole,
        lowBandwidth,
        setLowBandwidth,
        authSession,
        login,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
