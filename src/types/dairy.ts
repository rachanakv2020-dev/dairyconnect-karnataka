export type Language = 'en' | 'kn';

export type PageId =
  | 'home'
  | 'guide'
  | 'breeds'
  | 'feed'
  | 'health'
  | 'shed'
  | 'calculator'
  | 'schemes'
  | 'videos'
  | 'community'
  | 'login'
  | 'admin';

export interface AuthSession {
  email: string;
  name: string;
  role: UserRole | 'Farmer';
  signedInAt: string;
}

export type UserRole =
  | 'Super Admin'
  | 'Content Admin'
  | 'Surveyor'
  | 'Veterinary Expert'
  | 'Editor';

export type BreedOrigin = 'Indigenous' | 'Crossbred';
export type BreedPurpose = 'Dairy-oriented' | 'Dual-purpose' | 'Draught';

export interface CowBreed {
  id: string;
  name: string;
  nameKn: string;
  origin: BreedOrigin;
  purpose: BreedPurpose;
  karnatakaRegion: string;
  originPlace: string;
  image: string;
  yieldRangeLitresPerDay: string;
  yieldRangeKn?: string;
  yieldContext: string;
  yieldContextKn?: string;
  climateSuitability: string;
  heatTolerance: 'High' | 'Moderate' | 'Low–Moderate';
  feedAndMaintenance: string;
  characteristics: string[];
  advantages: string[];
  limitations: string[];
  beginnerSuitability: 'High' | 'Moderate' | 'Low (specialized / draught)';
  beginnerNote: string;
  sourceName: string;
  sourceUrl: string;
  lastReviewed: string;
  conservationNote?: string;
}

export interface GuideStep {
  id: number;
  title: string;
  titleKn: string;
  summary: string;
  summaryKn: string;
  duration: string;
  icon: string;
  keyPoints: string[];
  checklist: { id: string; label: string; labelKn: string }[];
  tip: string;
}

export type SchemeType = 'Subsidy' | 'Loan' | 'Interest Support' | 'Insurance' | 'Service';
export type SchemeStatus = 'Active' | 'Verify Status' | 'Upcoming';
export type SchemeLevel = 'Central' | 'Karnataka State' | 'Cooperative';

export interface GovernmentScheme {
  id: string;
  name: string;
  nameKn: string;
  department: string;
  level: SchemeLevel;
  type: SchemeType;
  purpose: string;
  purposeKn?: string;
  eligibility: string[];
  supportDetails: string;
  benefitVerified: boolean;
  documentsRequired: string[];
  applicationProcess: string[];
  deadlineNote: string;
  districtApplicability: string;
  contactInfo: string;
  officialUrl: string;
  lastVerified: string;
  status: SchemeStatus;
  verifyChecklist?: string[];
}

export type ApprovalStatus = 'Draft' | 'Pending' | 'Approved' | 'Rejected' | 'Archived';

export type VideoCategory =
  | 'Farm Success Story'
  | 'Shed Construction'
  | 'Feeding'
  | 'Breeds'
  | 'Milking'
  | 'Healthcare'
  | 'Scheme Awareness'
  | 'Interview';

export interface FarmerSurveyVideo {
  id: string;
  title: string;
  titleKn?: string;
  farmerName: string;
  consentObtained: boolean;
  consentSummary: string;
  district: string;
  taluk: string;
  farmSizeAcres: number;
  herdSize: number;
  breedsKept: string[];
  experienceYears: number;
  avgMilkOutputLitresPerDay: number;
  feedingSummary: string;
  shedType: string;
  approxInvestmentLakhs: string;
  approxOperatingCostMonthly: string;
  challenges: string;
  story: string;
  description: string;
  descriptionKn?: string;
  thumbnail: string;
  category: VideoCategory;
  duration: string;
  captionsAvailable: boolean;
  lowBandwidthReady: boolean;
  transcriptSnippet: string;
  uploadDate: string;
  status: ApprovalStatus;
  isIllustrativeTemplate?: boolean;
}

export interface CommunityAnswer {
  id: string;
  author: string;
  role: string;
  isExpert: boolean;
  isPlaceholder?: boolean;
  content: string;
  createdAt: string;
  upvotes: number;
}

export interface CommunityQuestion {
  id: string;
  title: string;
  body: string;
  author: string;
  district: string;
  category: 'Breeds' | 'Feeding' | 'Shed Design' | 'Healthcare' | 'Finance & Schemes' | 'Milking & Sales';
  createdAt: string;
  upvotes: number;
  reported: boolean;
  reportReason?: string;
  answers: CommunityAnswer[];
  tags: string[];
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: UserRole;
  action: string;
  target: string;
  details: string;
}

export interface KarnatakaDistrict {
  name: string;
  zone: 'Coastal' | 'Malnad' | 'Southern Maidan' | 'Northern Maidan';
  climateNote: string;
  recommendedFocus: string;
  avgRainfallNote: string;
  kmfUnionHint: string;
}

export interface ShedComponentInfo {
  id: string;
  name: string;
  nameKn: string;
  purpose: string;
  purposeKn?: string;
  designConsiderations: string[];
  designConsiderationsKn?: string[];
  dimensionsByPreset: {
    small: string; // 2-5
    medium: string; // 5-15
    large: string; // 15-30
  };
  dimensionsByPresetKn?: {
    small: string;
    medium: string;
    large: string;
  };
  materials: string[];
  materialsKn?: string[];
  maintenance: string;
  maintenanceKn?: string;
  indicativeCostRange: string;
  indicativeCostRangeKn?: string;
  verifiedStatus: string;
  verifiedStatusKn?: string;
  color: string;
}

export interface FarmPlanProfile {
  district: string;
  budgetLakhs: number;
  landSqFt: number;
  targetHerd: number;
  primaryGoal: 'Starter Family Income' | 'Commercial Expansion' | 'Indigenous Conservation';
}
