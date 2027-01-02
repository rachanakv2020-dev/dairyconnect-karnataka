import React, { useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AsciiRain } from '../components/AsciiRain';
import { UserRole } from '../types/dairy';
import { KARNATAKA_DISTRICTS } from '../data/seedData';
import { trDistrict, trRole } from '../data/translations';
import { loginUserAccount, registerUserAccount, UserAuthError } from '../services/userAuthService';

interface DemoAccount {
  name: string;
  nameKn: string;
  email: string;
  role: UserRole;
  summary: string;
  summaryKn: string;
}

const DEMO_ADMIN_ACCOUNTS: DemoAccount[] = [
  {
    name: 'Demo Super Admin',
    nameKn: 'ಮಾದರಿ ಸೂಪರ್ ಅಡ್ಮಿನ್',
    email: 'admin@hasumitra.demo',
    role: 'Super Admin',
    summary: 'Full CMS access: videos, breeds, schemes, moderation & audit',
    summaryKn: 'ಪೂರ್ಣ CMS ಪ್ರವೇಶ: ವೀಡಿಯೊ, ತಳಿ, ಯೋಜನೆ, ನಿಯಂತ್ರಣ & ಆಡಿಟ್',
  },
  {
    name: 'Demo Content Admin',
    nameKn: 'ಮಾದರಿ ಕಂಟೆಂಟ್ ಅಡ್ಮಿನ್',
    email: 'content@hasumitra.demo',
    role: 'Content Admin',
    summary: 'Approve videos, edit breeds/schemes, moderate posts',
    summaryKn: 'ವೀಡಿಯೊ ಅನುಮೋದನೆ, ತಳಿ/ಯೋಜನೆ ಸಂಪಾದನೆ & ಪೋಸ್ಟ್ ನಿಯಂತ್ರಣ',
  },
  {
    name: 'Demo Veterinary Reviewer',
    nameKn: 'ಮಾದರಿ ಪಶುವೈದ್ಯ ಪರಿಶೀಲಕ',
    email: 'vet@hasumitra.demo',
    role: 'Veterinary Expert',
    summary: 'Review & update breed and scheme catalog entries',
    summaryKn: 'ತಳಿ ಮತ್ತು ಯೋಜನೆ ಮಾಹಿತಿ ಪರಿಶೀಲನೆ & ನವೀಕರಣ',
  },
  {
    name: 'Demo Editor',
    nameKn: 'ಮಾದರಿ ಸಂಪಾದಕ',
    email: 'editor@hasumitra.demo',
    role: 'Editor',
    summary: 'Approve or reject submitted farmer videos & surveys',
    summaryKn: 'ರೈತರ ವೀಡಿಯೊ ಮತ್ತು ಸಮೀಕ್ಷೆಗಳ ಅನುಮೋದನೆ / ತಿರಸ್ಕಾರ',
  },
  {
    name: 'Demo Surveyor',
    nameKn: 'ಮಾದರಿ ಸಮೀಕ್ಷಕ',
    email: 'surveyor@hasumitra.demo',
    role: 'Surveyor',
    summary: 'Read-only preview of approval queue & audit history',
    summaryKn: 'ಅನುಮೋದನೆ ಸರತಿ ಮತ್ತು ಆಡಿಟ್ ಇತಿಹಾಸದ ಓದುವಿಕೆ ಮಾತ್ರ',
  },
];

const FARMING_GOALS = [
  { value: 'Beginner / Planning', labelEn: 'Beginner / Planning First Farm', labelKn: 'ಆರಂಭಿಕ / ಮೊದಲ ಫಾರ್ಮ್ ಯೋಜನೆ' },
  { value: 'Starter Family Income', labelEn: 'Starter Family Income (2–4 cows)', labelKn: 'ಕುಟುಂಬ ಆದಾಯ (2–4 ಹಸುಗಳು)' },
  { value: 'Expanding Dairy Farm', labelEn: 'Expanding Existing Farm', labelKn: 'ಇರುವ ಫಾರ್ಮ್ ವಿಸ್ತರಣೆ' },
  { value: 'Indigenous Breed Care', labelEn: 'Indigenous Breed Care', labelKn: 'ದೇಸಿ ತಳಿ ಪಾಲನೆ' },
];

const DEMO_PASSWORD = 'demo-password';

export interface LoginPageProps {
  variant?: 'both' | 'user-only' | 'admin-only';
}

export const LoginPage: React.FC<LoginPageProps> = ({ variant = 'both' }) => {
  const {
    language,
    authSession,
    login,
    logout,
    setPage,
    lowBandwidth,
    selectedDistrict,
    setSelectedDistrict,
  } = useApp();
  const isKn = language === 'kn';

  const defaultMode = variant === 'user-only' ? 'farmer' : 'admin';
  const [mode, setMode] = useState<'admin' | 'farmer'>(defaultMode);
  const [farmerTab, setFarmerTab] = useState<'login' | 'register'>('login');

  const [email, setEmail] = useState(variant === 'user-only' ? '' : defaultMode === 'admin' ? 'admin@hasumitra.demo' : '');
  const [password, setPassword] = useState(variant === 'user-only' ? '' : DEMO_PASSWORD);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [farmerName, setFarmerName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState(selectedDistrict || 'Mandya');
  const [village, setVillage] = useState('');
  const [herdSize, setHerdSize] = useState('');
  const [farmingGoal, setFarmingGoal] = useState(FARMING_GOALS[0].value);
  const [showPw, setShowPw] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>('Super Admin');
  const [error, setError] = useState('');
  const [errorCode, setErrorCode] = useState<string | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);

  const localizeError = (err: unknown): { message: string; code?: string } => {
    const code = err instanceof UserAuthError ? err.code : undefined;
    if (code === 'ACCOUNT_NOT_FOUND') {
      return {
        code,
        message: isKn
          ? 'ಈ ಇಮೇಲ್‌ನಲ್ಲಿ ಯಾವುದೇ ಖಾತೆ ಕಂಡುಬಂದಿಲ್ಲ. ದಯವಿಟ್ಟು ಮೊದಲು ನೋಂದಣಿ (Register) ಮಾಡಿ.'
          : 'No account found with this email. Please register first to create your account.',
      };
    }
    if (code === 'EMAIL_EXISTS') {
      return {
        code,
        message: isKn
          ? 'ಈ ಇಮೇಲ್ ಈಗಾಗಲೇ ನೋಂದಣಿಯಾಗಿದೆ. ದಯವಿಟ್ಟು ಲಾಗಿನ್ ಮಾಡಿ.'
          : 'An account with this email already exists. Please sign in instead.',
      };
    }
    if (code === 'INVALID_PASSWORD') {
      return {
        code,
        message: isKn
          ? 'ತಪ್ಪು ಪಾಸ್‌ವರ್ಡ್. ದಯವಿಟ್ಟು ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ.'
          : 'Incorrect password. Please try again.',
      };
    }
    if (code === 'ACCOUNT_INACTIVE') {
      return {
        code,
        message: isKn
          ? 'ನಿಮ್ಮ ಖಾತೆಯನ್ನು ನಿರ್ವಾಹಕರು ನಿಷ್ಕ್ರಿಯಗೊಳಿಸಿದ್ದಾರೆ.'
          : 'Your account has been deactivated by the administrator.',
      };
    }
    return {
      code,
      message: err instanceof Error ? err.message : isKn ? 'ದೋಷ ಉಂಟಾಗಿದೆ.' : 'Something went wrong.',
    };
  };

  const switchFarmerTab = (next: 'login' | 'register') => {
    setFarmerTab(next);
    setError('');
    setErrorCode(undefined);
    setConfirmPassword('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setErrorCode(undefined);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError(isKn ? 'ದಯವಿಟ್ಟು ಮಾನ್ಯ ಇಮೇಲ್ ವಿಳಾಸ ನಮೂದಿಸಿ.' : 'Please enter a valid email address.');
      return;
    }

    const nowStr = new Date().toLocaleString(isKn ? 'kn-IN' : 'en-IN');

    // Admin login flow (used only when variant !== 'user-only')
    if (mode === 'admin') {
      if (password.trim().length < 4) {
        setError(isKn ? 'ಪಾಸ್‌ವರ್ಡ್ ಕನಿಷ್ಠ 4 ಅಕ್ಷರಗಳಿರಬೇಕು.' : 'Password must be at least 4 characters.');
        return;
      }
      const matchedDemo = DEMO_ADMIN_ACCOUNTS.find((a) => a.email.toLowerCase() === trimmedEmail);
      const role = matchedDemo?.role ?? selectedRole;
      const displayName = matchedDemo ? (isKn ? matchedDemo.nameKn : matchedDemo.name) : trimmedEmail.split('@')[0];
      login({
        email: trimmedEmail,
        name: displayName,
        role,
        signedInAt: nowStr,
      });
      if (variant !== 'admin-only') {
        window.location.href = 'http://localhost:5174';
      }
      return;
    }

    // Farmer Register flow
    if (farmerTab === 'register') {
      if (!farmerName.trim()) {
        setError(isKn ? 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.' : 'Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setError(isKn ? 'ಪಾಸ್‌ವರ್ಡ್ ಕನಿಷ್ಠ 6 ಅಕ್ಷರಗಳಿರಬೇಕು.' : 'Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError(isKn ? 'ಪಾಸ್‌ವರ್ಡ್‌ಗಳು ಹೊಂದಾಣಿಕೆಯಾಗುತ್ತಿಲ್ಲ.' : 'Passwords do not match.');
        return;
      }

      setSubmitting(true);
      try {
        const user = await registerUserAccount({
          name: farmerName.trim(),
          email: trimmedEmail,
          password,
          phone: phone.trim(),
          district,
          village: village.trim(),
          herdSize: herdSize.trim() === '' ? null : Number(herdSize),
          farmingGoal,
          preferredLanguage: language,
        });
        if (user.district) {
          setSelectedDistrict(user.district);
        }
        login({
          email: user.email,
          name: user.name,
          role: 'Farmer',
          signedInAt: nowStr,
        });
        setPage('home');
      } catch (err) {
        const info = localizeError(err);
        setError(info.message);
        setErrorCode(info.code);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Farmer Sign In flow
    if (!password) {
      setError(isKn ? 'ದಯವಿಟ್ಟು ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ.' : 'Please enter your password.');
      return;
    }
    setSubmitting(true);
    try {
      const user = await loginUserAccount(trimmedEmail, password);
      if (user.district) {
        setSelectedDistrict(user.district);
      }
      login({
        email: user.email,
        name: user.name,
        role: 'Farmer',
        signedInAt: nowStr,
      });
      setPage('home');
    } catch (err) {
      const info = localizeError(err);
      setError(info.message);
      setErrorCode(info.code);
    } finally {
      setSubmitting(false);
    }
  };

  const quickFill = (acct: DemoAccount) => {
    setMode('admin');
    setEmail(acct.email);
    setPassword(DEMO_PASSWORD);
    setSelectedRole(acct.role);
    setError('');
    setErrorCode(undefined);
  };

  const isFarmerRegister = mode === 'farmer' && farmerTab === 'register';

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="grid overflow-hidden rounded-3xl border border-[#C6DCCD] bg-white shadow-xl lg:grid-cols-12">
        {/* Left Brand Panel */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-[#0D2F20] p-8 text-white sm:p-10 lg:col-span-5">
          {!lowBandwidth && (
            <div className="absolute inset-0">
              <AsciiRain
                speed={0.55}
                angle={4}
                density={0.45}
                charset="01ಅಆಇಈಕಖಗಘL₹%•+="
                streamMode="burnout"
                fontSize={13}
                headColor="#FFE8A8"
                glowColor="#D99B26"
                tailRgb="79, 161, 113"
                opacity={0.34}
              />
            </div>
          )}
          <div className="relative z-10 space-y-5">
            <div className="inline-flex items-center gap-2.5">
              <img
                src="/images/hasumitra-logo-dark.jpg"
                alt="HasuMitra logo"
                className="h-14 w-14 shrink-0 rounded-2xl border border-white/15 bg-[#062919] object-cover shadow-md"
              />
              <div>
                <div className="font-display text-lg font-semibold leading-tight">
                  {isKn ? 'ಹಸುಮಿತ್ರ' : 'HasuMitra'}
                </div>
                <div className="text-[11px] uppercase tracking-[0.14em] text-[#D99B26]">
                  {variant === 'user-only'
                    ? (isKn ? 'ನಿಮ್ಮ ವಿಶ್ವಾಸಾರ್ಹ ಹೈನುಗಾರಿಕೆ ಸಂಗಾತಿ' : 'Your Trusted Dairy Farming Companion')
                    : (isKn ? 'ಪ್ರವೇಶ ಮತ್ತು ಆಡಳಿತ ಪೋರ್ಟಲ್' : 'Sign In & Admin Access')}
                </div>
              </div>
            </div>

            <h1 className="font-display text-3xl font-semibold leading-tight">
              {variant === 'user-only'
                ? isFarmerRegister
                  ? (isKn
                      ? 'ಹಸುಮಿತ್ರದಲ್ಲಿ ನಿಮ್ಮ ಹೊಸ ಖಾತೆ ತೆರೆಯಿರಿ.'
                      : 'Create your HasuMitra account.')
                  : (isKn
                      ? 'ಹಸುಮಿತ್ರಕ್ಕೆ ಸ್ವಾಗತ — ಲಾಗಿನ್ ಆಗಿ ಮುಂದುವರೆಯಿರಿ.'
                      : 'Welcome to HasuMitra — sign in to continue.')
                : (isKn
                    ? 'ನಿಮ್ಮ ಹೈನುಗಾರಿಕೆ ವೇದಿಕೆಗೆ ಸುರಕ್ಷಿತವಾಗಿ ಲಾಗಿನ್ ಆಗಿ.'
                    : 'Sign in to HasuMitra.')}
            </h1>
            <p className="text-sm leading-relaxed text-[#E9F2EC]/85">
              {variant === 'user-only'
                ? (isKn
                    ? 'ಆರಂಭಿಕ ಮಾರ್ಗದರ್ಶಿ, ಕರ್ನಾಟಕದ ಹಸು ತಳಿಗಳು, 3D ಕೊಟ್ಟಿಗೆ ವಿನ್ಯಾಸ, ಲಾಭ ಲೆಕ್ಕಾಚಾರ, ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು ಮತ್ತು ರೈತರ ಸಮುದಾಯವನ್ನು ಪ್ರವೇಶಿಸಿ.'
                    : 'Explore the 6-step beginner guide, Karnataka cow breeds, interactive 3D shed designer, profit calculator, verified government schemes, and farmer community.')
                : (isKn
                    ? 'ರೈತರ ವೀಡಿಯೊ ಅನುಮೋದನೆ, ತಳಿ ಮಾಹಿತಿ, ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು, ಸಮುದಾಯ ನಿಯಂತ್ರಣ ಮತ್ತು ಆಡಿಟ್ ಇತಿಹಾಸವನ್ನು ನಿರ್ವಹಿಸಲು ಆಡಳಿತ ಪೋರ್ಟಲ್‌ಗೆ ಪ್ರವೇಶಿಸಿ.'
                    : 'Access the Admin CMS to approve farmer field surveys, edit Karnataka breed and scheme directories, moderate community questions, and inspect audit logs.')}
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-7 sm:p-10 lg:col-span-7 space-y-5">
          {authSession ? (
            <div className="space-y-5 py-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#E9F2EC] px-3 py-1 text-xs font-semibold text-[#2E7D4F]">
                <UserCheck className="h-4 w-4" />
                {isKn ? 'ಪ್ರಸ್ತುತ ಲಾಗಿನ್ ಆಗಿದೆ' : 'Currently Signed In'}
              </div>
              <div className="rounded-2xl border border-[#E2DDD0] bg-[#FAF7F0] p-5 space-y-1.5">
                <div className="font-display text-xl font-semibold text-[#14452F]">
                  {authSession.name}
                </div>
                <div className="text-xs text-[#56655D]">{authSession.email}</div>
                <div className="pt-1 text-xs font-semibold text-[#2E7D4F]">
                  {isKn ? 'ಪಾತ್ರ:' : 'Role:'}{' '}
                  {authSession.role === 'Farmer'
                    ? (isKn ? 'ಹೈನು ರೈತ' : 'Dairy Farmer')
                    : trRole(language, authSession.role)}
                </div>
                <div className="text-[11px] text-[#829088]">
                  {isKn ? 'ಸಮಯ:' : 'Signed in:'} {authSession.signedInAt}
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                {authSession.role !== 'Farmer' && variant !== 'admin-only' && (
                  <a
                    href="http://localhost:5174"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#14452F] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0D2F20] cursor-pointer"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#D99B26]" />
                    {isKn ? 'ಆಡಳಿತ ಪೋರ್ಟಲ್ ತೆರೆಯಿರಿ' : 'Open Admin Frontend'}
                    <ArrowRight className="h-4 w-4" />
                  </a>
                )}
                <a
                  href="/userfrount%20end/index.html"
                  onClick={(e) => {
                    if (variant !== 'admin-only') {
                      e.preventDefault();
                      setPage('home');
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#14452F] px-5 py-3 text-sm font-semibold text-[#14452F] hover:bg-[#E9F2EC] cursor-pointer"
                >
                  {isKn ? 'ಮುಖಪುಟಕ್ಕೆ ಹೋಗಿ' : 'Go to Home'}
                </a>
                <button
                  onClick={logout}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#B43C2F]/40 bg-[#FDEDEB] px-5 py-3 text-sm font-semibold text-[#B43C2F] hover:bg-[#fbdcd8] cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  {isKn ? 'ಲಾಗ್ ಔಟ್' : 'Sign Out'}
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Mode Toggle (only when both modes allowed) */}
              {variant === 'both' && (
                <div className="flex items-center gap-2 rounded-2xl border border-[#E2DDD0] bg-[#FAF7F0] p-1.5">
                  <button
                    type="button"
                    onClick={() => setMode('admin')}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold cursor-pointer ${
                      mode === 'admin' ? 'bg-[#14452F] text-white shadow-xs' : 'text-[#56655D] hover:bg-white'
                    }`}
                  >
                    <ShieldCheck className="h-4 w-4 text-[#D99B26]" />
                    {isKn ? 'ಆಡಳಿತ ಲಾಗಿನ್ (CMS)' : 'Admin Login (CMS)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('farmer');
                      setEmail('');
                      setPassword('');
                    }}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold cursor-pointer ${
                      mode === 'farmer' ? 'bg-[#14452F] text-white shadow-xs' : 'text-[#56655D] hover:bg-white'
                    }`}
                  >
                    <UserCheck className="h-4 w-4" />
                    {isKn ? 'ರೈತರ ಪ್ರವೇಶ' : 'Farmer Sign In'}
                  </button>
                </div>
              )}

              {/* Farmer Sign In / Register Switcher */}
              {mode === 'farmer' && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 rounded-2xl border border-[#E2DDD0] bg-[#FAF7F0] p-1.5">
                    <button
                      type="button"
                      onClick={() => switchFarmerTab('login')}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                        farmerTab === 'login' ? 'bg-[#14452F] text-white shadow-xs' : 'text-[#56655D] hover:bg-white'
                      }`}
                    >
                      <UserCheck className="h-4 w-4" />
                      {isKn ? 'ಲಾಗಿನ್' : 'Sign In'}
                    </button>
                    <button
                      type="button"
                      onClick={() => switchFarmerTab('register')}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                        farmerTab === 'register' ? 'bg-[#14452F] text-white shadow-xs' : 'text-[#56655D] hover:bg-white'
                      }`}
                    >
                      <UserPlus className="h-4 w-4 text-[#D99B26]" />
                      {isKn ? 'ಹೊಸ ಖಾತೆ ನೋಂದಣಿ' : 'Create Account'}
                    </button>
                  </div>
                  <p className="text-xs text-[#56655D]">
                    {farmerTab === 'register'
                      ? (isKn
                          ? 'ಖಾತೆ ಇಲ್ಲವೇ? ನಿಮ್ಮ ಇಮೇಲ್ ಮತ್ತು ಫಾರ್ಮ್ ವಿವರಗಳೊಂದಿಗೆ ನೋಂದಾಯಿಸಿ.'
                          : 'Register with your email ID and farm details to access HasuMitra.')
                      : (isKn
                          ? 'ನಿಮ್ಮ ನೋಂದಾಯಿತ ಇಮೇಲ್ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್‌ನೊಂದಿಗೆ ಲಾಗಿನ್ ಆಗಿ.'
                          : 'Sign in with your registered email ID and password.')}
                  </p>
                </div>
              )}

              {variant === 'admin-only' && (
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF4E3] px-3 py-1 text-[11px] font-semibold text-[#8A5D0A]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#B87E14]" />
                    {isKn ? 'ಆಡಳಿತ CMS ಪ್ರವೇಶ' : 'Admin CMS Authentication'}
                  </div>
                  <p className="text-xs text-[#56655D]">
                    {isKn
                      ? 'ಸಾರ್ವಜನಿಕ ರೈತರ ಪುಟವು ಪ್ರತ್ಯೇಕ / ಫ್ರಂಟ್‌ಎಂಡ್‌ನಲ್ಲಿ ಲಭ್ಯವಿದೆ.'
                      : 'The public farmer platform runs separately at /userfrount end/.'}
                  </p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {isFarmerRegister && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block space-y-1 text-xs">
                      <span className="font-semibold text-[#1B2620]">
                        {isKn ? 'ಪೂರ್ಣ ಹೆಸರು *' : 'Full Name *'}
                      </span>
                      <div className="relative">
                        <User className="absolute left-3 top-3 h-4 w-4 text-[#829088]" />
                        <input
                          required
                          value={farmerName}
                          onChange={(e) => setFarmerName(e.target.value)}
                          placeholder={isKn ? 'ಉದಾ: ರಮೇಶ್ ಗೌಡ' : 'e.g., Ramesh Gowda'}
                          className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] py-2.5 pl-10 pr-3 text-sm focus:border-[#14452F] focus:outline-none"
                        />
                      </div>
                    </label>

                    <label className="block space-y-1 text-xs">
                      <span className="font-semibold text-[#1B2620]">
                        {isKn ? 'ಫೋನ್ ಸಂಖ್ಯೆ' : 'Phone Number'}
                      </span>
                      <div className="relative">
                        <Phone className="absolute left-3 top-3 h-4 w-4 text-[#829088]" />
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="e.g., 9876543210"
                          className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] py-2.5 pl-10 pr-3 text-sm focus:border-[#14452F] focus:outline-none"
                        />
                      </div>
                    </label>
                  </div>
                )}

                <label className="block space-y-1 text-xs">
                  <span className="font-semibold text-[#1B2620]">
                    {isKn ? 'ಇಮೇಲ್ ವಿಳಾಸ *' : 'Email Address *'}
                  </span>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-[#829088]" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={mode === 'farmer' ? 'you@example.com' : 'admin@hasumitra.demo'}
                      className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] py-2.5 pl-10 pr-3 text-sm focus:border-[#14452F] focus:outline-none"
                    />
                  </div>
                </label>

                {isFarmerRegister && (
                  <>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block space-y-1 text-xs">
                        <span className="font-semibold text-[#1B2620]">
                          {isKn ? 'ಜಿಲ್ಲೆ *' : 'Karnataka District *'}
                        </span>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-3 h-4 w-4 text-[#829088]" />
                          <select
                            value={district}
                            onChange={(e) => setDistrict(e.target.value)}
                            className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] py-2.5 pl-10 pr-3 text-sm focus:border-[#14452F] focus:outline-none"
                          >
                            {KARNATAKA_DISTRICTS.map((d) => (
                              <option key={d.name} value={d.name}>
                                {trDistrict(language, d.name)}
                              </option>
                            ))}
                          </select>
                        </div>
                      </label>

                      <label className="block space-y-1 text-xs">
                        <span className="font-semibold text-[#1B2620]">
                          {isKn ? 'ತಾಲೂಕು / ಗ್ರಾಮ' : 'Taluk / Village'}
                        </span>
                        <input
                          value={village}
                          onChange={(e) => setVillage(e.target.value)}
                          placeholder={isKn ? 'ಉದಾ: ಮದ್ದೂರು' : 'e.g., Maddur'}
                          className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-3.5 py-2.5 text-sm focus:border-[#14452F] focus:outline-none"
                        />
                      </label>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block space-y-1 text-xs">
                        <span className="font-semibold text-[#1B2620]">
                          {isKn ? 'ಹಸುಗಳ ಸಂಖ್ಯೆ (ಐಚ್ಛಿಕ)' : 'Herd Size (optional)'}
                        </span>
                        <input
                          type="number"
                          min={0}
                          max={500}
                          value={herdSize}
                          onChange={(e) => setHerdSize(e.target.value)}
                          placeholder={isKn ? 'ಉದಾ: 4' : 'e.g., 4'}
                          className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-3.5 py-2.5 text-sm focus:border-[#14452F] focus:outline-none"
                        />
                      </label>

                      <label className="block space-y-1 text-xs">
                        <span className="font-semibold text-[#1B2620]">
                          {isKn ? 'ಮುಖ್ಯ ಗುರಿ' : 'Farming Goal'}
                        </span>
                        <select
                          value={farmingGoal}
                          onChange={(e) => setFarmingGoal(e.target.value)}
                          className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-3 py-2.5 text-sm focus:border-[#14452F] focus:outline-none"
                        >
                          {FARMING_GOALS.map((g) => (
                            <option key={g.value} value={g.value}>
                              {isKn ? g.labelKn : g.labelEn}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </>
                )}

                <div className={`grid gap-3 ${isFarmerRegister ? 'sm:grid-cols-2' : ''}`}>
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold text-[#1B2620]">
                      {isKn ? 'ಪಾಸ್‌ವರ್ಡ್ *' : 'Password *'}
                    </span>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-[#829088]" />
                      <input
                        type={showPw ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={isFarmerRegister ? (isKn ? 'ಕನಿಷ್ಠ 6 ಅಕ್ಷರಗಳು' : 'Min 6 characters') : (isKn ? 'ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್' : 'Enter password')}
                        className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] py-2.5 pl-10 pr-10 text-sm focus:border-[#14452F] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPw((v) => !v)}
                        className="absolute right-3 top-2.5 text-[#56655D] hover:text-[#14452F] cursor-pointer"
                        aria-label={showPw ? 'Hide password' : 'Show password'}
                      >
                        {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </label>

                  {isFarmerRegister && (
                    <label className="block space-y-1 text-xs">
                      <span className="font-semibold text-[#1B2620]">
                        {isKn ? 'ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ *' : 'Confirm Password *'}
                      </span>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3 h-4 w-4 text-[#829088]" />
                        <input
                          type={showPw ? 'text' : 'password'}
                          required
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder={isKn ? 'ಮತ್ತೊಮ್ಮೆ ನಮೂದಿಸಿ' : 'Re-enter password'}
                          className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] py-2.5 pl-10 pr-3 text-sm focus:border-[#14452F] focus:outline-none"
                        />
                      </div>
                    </label>
                  )}
                </div>

                {mode === 'admin' && (
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold text-[#1B2620]">
                      {isKn ? 'ಪಾತ್ರ ಆಯ್ಕೆ (ಪ್ರೊಟೊಟೈಪ್ RBAC)' : 'Admin Role (Prototype RBAC)'}
                    </span>
                    <select
                      value={selectedRole}
                      onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                      className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-3 py-2.5 text-sm font-medium focus:border-[#14452F] focus:outline-none"
                    >
                      {DEMO_ADMIN_ACCOUNTS.map((a) => (
                        <option key={a.role} value={a.role}>
                          {trRole(language, a.role)}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                {error && (
                  <div className="rounded-xl border border-[#B43C2F]/35 bg-[#FDEDEB] px-3.5 py-2.5 text-xs font-semibold text-[#B43C2F]">
                    <div>{error}</div>
                    {errorCode === 'ACCOUNT_NOT_FOUND' && mode === 'farmer' && (
                      <button
                        type="button"
                        onClick={() => switchFarmerTab('register')}
                        className="mt-1.5 inline-flex items-center gap-1 underline hover:text-[#8f2e24] cursor-pointer"
                      >
                        {isKn ? 'ಈ ಇಮೇಲ್‌ನೊಂದಿಗೆ ಈಗಲೇ ನೋಂದಾಯಿಸಿ →' : 'Register with this email now →'}
                      </button>
                    )}
                    {errorCode === 'EMAIL_EXISTS' && mode === 'farmer' && (
                      <button
                        type="button"
                        onClick={() => switchFarmerTab('login')}
                        className="mt-1.5 inline-flex items-center gap-1 underline hover:text-[#8f2e24] cursor-pointer"
                      >
                        {isKn ? 'ಲಾಗಿನ್ ಪುಟಕ್ಕೆ ಹೋಗಿ →' : 'Go to Sign In →'}
                      </button>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#14452F] px-5 py-3 text-sm font-semibold text-white shadow-md hover:bg-[#0D2F20] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {mode === 'admin'
                    ? (isKn ? 'ಆಡಳಿತ ಪೋರ್ಟಲ್‌ಗೆ ಲಾಗಿನ್ ಆಗಿ' : 'Sign In to Admin Portal')
                    : isFarmerRegister
                      ? (isKn ? 'ನೋಂದಾಯಿಸಿ ಮತ್ತು ಮುಂದುವರೆಯಿರಿ' : 'Register & Continue')
                      : (isKn ? 'ಲಾಗಿನ್ ಆಗಿ ಮುಂದುವರೆಯಿರಿ' : 'Sign In')}
                  {!submitting && <ArrowRight className="h-4 w-4 text-[#D99B26]" />}
                </button>
              </form>

              {mode === 'farmer' && (
                <div className="border-t border-[#E2DDD0] pt-4 text-center text-xs text-[#56655D]">
                  {farmerTab === 'login' ? (
                    <>
                      {isKn ? 'ಖಾತೆ ಇಲ್ಲವೇ?' : "Don't have an account?"}{' '}
                      <button
                        type="button"
                        onClick={() => switchFarmerTab('register')}
                        className="font-semibold text-[#14452F] underline hover:text-[#2E7D4F] cursor-pointer"
                      >
                        {isKn ? 'ನಿಮ್ಮ ಇಮೇಲ್ ನೋಂದಾಯಿಸಿ' : 'Register your email ID'}
                      </button>
                    </>
                  ) : (
                    <>
                      {isKn ? 'ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ?' : 'Already have an account?'}{' '}
                      <button
                        type="button"
                        onClick={() => switchFarmerTab('login')}
                        className="font-semibold text-[#14452F] underline hover:text-[#2E7D4F] cursor-pointer"
                      >
                        {isKn ? 'ಲಾಗಿನ್ ಮಾಡಿ' : 'Sign in here'}
                      </button>
                    </>
                  )}
                </div>
              )}

              {/* One-Click Demo Accounts */}
              {mode === 'admin' && (
                <div className="space-y-2.5 border-t border-[#E2DDD0] pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#14452F]">
                      {isKn ? 'ತ್ವರಿತ ಮಾದರಿ ಖಾತೆಗಳು (ಕ್ಲಿಕ್ ಮಾಡಿ ಭರ್ತಿ ಮಾಡಿ)' : 'Quick Demo Accounts (click to fill)'}
                    </span>
                    <span className="rounded-md bg-[#FDF4E3] px-2 py-0.5 text-[10px] font-semibold text-[#8A5D0A]">
                      {isKn ? 'ಪಾಸ್‌ವರ್ಡ್:' : 'Password:'} <code>{DEMO_PASSWORD}</code>
                    </span>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {DEMO_ADMIN_ACCOUNTS.map((acct) => (
                      <button
                        key={acct.email}
                        type="button"
                        onClick={() => quickFill(acct)}
                        className="rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] p-3 text-left transition hover:border-[#2E7D4F] hover:bg-[#E9F2EC]/60 cursor-pointer"
                      >
                        <div className="text-xs font-semibold text-[#14452F]">
                          {trRole(language, acct.role)}
                        </div>
                        <div className="text-[10px] font-mono text-[#2E7D4F]">{acct.email}</div>
                        <div className="mt-0.5 text-[10px] leading-snug text-[#56655D]">
                          {isKn ? acct.summaryKn : acct.summary}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
