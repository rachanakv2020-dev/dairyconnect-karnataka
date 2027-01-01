import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Mail,
  Milk,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AsciiRain } from '../components/AsciiRain';
import { UserRole } from '../types/dairy';
import { trRole } from '../data/translations';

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
    email: 'admin@dairyconnect.demo',
    role: 'Super Admin',
    summary: 'Full CMS access: videos, breeds, schemes, moderation & audit',
    summaryKn: 'ಪೂರ್ಣ CMS ಪ್ರವೇಶ: ವೀಡಿಯೊ, ತಳಿ, ಯೋಜನೆ, ನಿಯಂತ್ರಣ & ಆಡಿಟ್',
  },
  {
    name: 'Demo Content Admin',
    nameKn: 'ಮಾದರಿ ಕಂಟೆಂಟ್ ಅಡ್ಮಿನ್',
    email: 'content@dairyconnect.demo',
    role: 'Content Admin',
    summary: 'Approve videos, edit breeds/schemes, moderate posts',
    summaryKn: 'ವೀಡಿಯೊ ಅನುಮೋದನೆ, ತಳಿ/ಯೋಜನೆ ಸಂಪಾದನೆ & ಪೋಸ್ಟ್ ನಿಯಂತ್ರಣ',
  },
  {
    name: 'Demo Veterinary Reviewer',
    nameKn: 'ಮಾದರಿ ಪಶುವೈದ್ಯ ಪರಿಶೀಲಕ',
    email: 'vet@dairyconnect.demo',
    role: 'Veterinary Expert',
    summary: 'Review & update breed and scheme catalog entries',
    summaryKn: 'ತಳಿ ಮತ್ತು ಯೋಜನೆ ಮಾಹಿತಿ ಪರಿಶೀಲನೆ & ನವೀಕರಣ',
  },
  {
    name: 'Demo Editor',
    nameKn: 'ಮಾದರಿ ಸಂಪಾದಕ',
    email: 'editor@dairyconnect.demo',
    role: 'Editor',
    summary: 'Approve or reject submitted farmer videos & surveys',
    summaryKn: 'ರೈತರ ವೀಡಿಯೊ ಮತ್ತು ಸಮೀಕ್ಷೆಗಳ ಅನುಮೋದನೆ / ತಿರಸ್ಕಾರ',
  },
  {
    name: 'Demo Surveyor',
    nameKn: 'ಮಾದರಿ ಸಮೀಕ್ಷಕ',
    email: 'surveyor@dairyconnect.demo',
    role: 'Surveyor',
    summary: 'Read-only preview of approval queue & audit history',
    summaryKn: 'ಅನುಮೋದನೆ ಸರತಿ ಮತ್ತು ಆಡಿಟ್ ಇತಿಹಾಸದ ಓದುವಿಕೆ ಮಾತ್ರ',
  },
];

const DEMO_PASSWORD = 'demo-password';

export interface LoginPageProps {
  variant?: 'both' | 'user-only' | 'admin-only';
}

export const LoginPage: React.FC<LoginPageProps> = ({ variant = 'both' }) => {
  const { language, authSession, login, logout, setPage, lowBandwidth } = useApp();
  const isKn = language === 'kn';

  const defaultMode = variant === 'user-only' ? 'farmer' : 'admin';
  const [mode, setMode] = useState<'admin' | 'farmer'>(defaultMode);
  const [email, setEmail] = useState(
    defaultMode === 'admin' ? 'admin@dairyconnect.demo' : 'farmer@dairyconnect.demo',
  );
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [farmerName, setFarmerName] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>('Super Admin');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !email.includes('@')) {
      setError(isKn ? 'ದಯವಿಟ್ಟು ಮಾನ್ಯ ಇಮೇಲ್ ವಿಳಾಸ ನಮೂದಿಸಿ.' : 'Please enter a valid email address.');
      return;
    }
    if (password.trim().length < 4) {
      setError(isKn ? 'ಪಾಸ್‌ವರ್ಡ್ ಕನಿಷ್ಠ 4 ಅಕ್ಷರಗಳಿರಬೇಕು.' : 'Password must be at least 4 characters.');
      return;
    }

    const matchedDemo = DEMO_ADMIN_ACCOUNTS.find((a) => a.email.toLowerCase() === email.trim().toLowerCase());
    const nowStr = new Date().toLocaleString(isKn ? 'kn-IN' : 'en-IN');

    if (mode === 'admin') {
      const role = matchedDemo?.role ?? selectedRole;
      const displayName = matchedDemo ? (isKn ? matchedDemo.nameKn : matchedDemo.name) : email.split('@')[0];
      login({
        email: email.trim(),
        name: displayName,
        role,
        signedInAt: nowStr,
      });
      if (variant !== 'admin-only') {
        window.location.href = '/admin%20frount%20end/index.html';
      }
    } else {
      login({
        email: email.trim(),
        name: farmerName.trim() || (isKn ? 'ಕರ್ನಾಟಕ ಹೈನು ರೈತ' : 'Karnataka Dairy Farmer'),
        role: 'Farmer',
        signedInAt: nowStr,
      });
      setPage('home');
    }
  };

  const quickFill = (acct: DemoAccount) => {
    setMode('admin');
    setEmail(acct.email);
    setPassword(DEMO_PASSWORD);
    setSelectedRole(acct.role);
    setError('');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="grid overflow-hidden rounded-3xl border border-[#C6DCCD] bg-white shadow-xl lg:grid-cols-12">
        {/* Left Brand & Security Panel */}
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
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D99B26] text-[#0D2F20]">
                <Milk className="h-5 w-5" />
              </div>
              <div>
                <div className="font-display text-lg font-semibold leading-tight">
                  {isKn ? 'ಡೈರಿಕನೆಕ್ಟ್ ಕರ್ನಾಟಕ' : 'DairyConnect Karnataka'}
                </div>
                <div className="text-[11px] uppercase tracking-[0.14em] text-[#D99B26]">
                  {isKn ? 'ಪ್ರವೇಶ ಮತ್ತು ಆಡಳಿತ ಪೋರ್ಟಲ್' : 'Sign In & Admin Access'}
                </div>
              </div>
            </div>

            <h1 className="font-display text-3xl font-semibold leading-tight">
              {isKn
                ? 'ನಿಮ್ಮ ಹೈನುಗಾರಿಕೆ ವೇದಿಕೆಗೆ ಸುರಕ್ಷಿತವಾಗಿ ಲಾಗಿನ್ ಆಗಿ.'
                : 'Sign in to manage DairyConnect Karnataka.'}
            </h1>
            <p className="text-sm leading-relaxed text-[#E9F2EC]/85">
              {isKn
                ? 'ರೈತರ ವೀಡಿಯೊ ಅನುಮೋದನೆ, ತಳಿ ಮಾಹಿತಿ, ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು, ಸಮುದಾಯ ನಿಯಂತ್ರಣ ಮತ್ತು ಆಡಿಟ್ ಇತಿಹಾಸವನ್ನು ನಿರ್ವಹಿಸಲು ಆಡಳಿತ ಪೋರ್ಟಲ್‌ಗೆ ಪ್ರವೇಶಿಸಿ.'
                : 'Access the Admin CMS to approve farmer field surveys, edit Karnataka breed and scheme directories, moderate community questions, and inspect audit logs.'}
            </p>
          </div>

          <div className="relative z-10 mt-8 rounded-2xl border border-[#D99B26]/40 bg-[#14452F]/85 p-4 text-xs leading-relaxed backdrop-blur-xs">
            <div className="flex items-center gap-1.5 font-semibold text-[#FDF4E3]">
              <AlertTriangle className="h-4 w-4 text-[#D99B26]" />
              {isKn ? 'ಪ್ರೊಟೊಟೈಪ್ ದೃಢೀಕರಣ ಸೂಚನೆ' : 'Prototype Auth Notice'}
            </div>
            <p className="mt-1 text-[#C6DCCD]">
              {isKn
                ? 'ಈ ಲಾಗಿನ್ ಪರದೆ ಬ್ರೌಸರ್-ಆಧಾರಿತ ಪ್ರದರ್ಶನ (localStorage) ಆಗಿದೆ. ನೈಜ ಉತ್ಪಾದನೆಯಲ್ಲಿ ಸರ್ವರ್-ಸೈಡ್ JWT/OAuth ಮತ್ತು PostgreSQL RBAC ಬಳಸಿ.'
                : 'This login flow is a client-side demo session stored in localStorage. In production, connect it to server-side password hashing, JWT/OAuth sessions, and PostgreSQL RBAC.'}
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-7 sm:p-10 lg:col-span-7 space-y-6">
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
                    href="/admin%20frount%20end/index.html"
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
                      setEmail('farmer@dairyconnect.demo');
                      setPassword(DEMO_PASSWORD);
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

              {variant === 'user-only' && (
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F2EC] px-3 py-1 text-[11px] font-semibold text-[#2E7D4F]">
                    <UserCheck className="h-3.5 w-3.5" />
                    {isKn ? 'ರೈತರ ಖಾತೆ ಪ್ರವೇಶ' : 'Farmer Account Sign In'}
                  </div>
                  <p className="text-xs text-[#56655D]">
                    {isKn
                      ? 'ಆಡಳಿತ (Admin) ಲಾಗಿನ್ ಪ್ರತ್ಯೇಕ /admin frount end/ ಫ್ರಂಟ್‌ಎಂಡ್‌ನಲ್ಲಿದೆ.'
                      : 'Admin CMS access is hosted on the separate /admin frount end/ frontend.'}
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
                {mode === 'farmer' && (
                  <label className="block space-y-1 text-xs">
                    <span className="font-semibold text-[#1B2620]">
                      {isKn ? 'ನಿಮ್ಮ ಹೆಸರು (ಐಚ್ಛಿಕ)' : 'Your Name (optional)'}
                    </span>
                    <input
                      value={farmerName}
                      onChange={(e) => setFarmerName(e.target.value)}
                      placeholder={isKn ? 'ಉದಾ: ರಮೇಶ್ ಜಿ.' : 'e.g., Ramesh G.'}
                      className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] px-3.5 py-2.5 text-sm focus:border-[#14452F] focus:outline-none"
                    />
                  </label>
                )}

                <label className="block space-y-1 text-xs">
                  <span className="font-semibold text-[#1B2620]">
                    {isKn ? 'ಇಮೇಲ್ ವಿಳಾಸ' : 'Email Address'}
                  </span>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-[#829088]" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@dairyconnect.demo"
                      className="w-full rounded-xl border border-[#E2DDD0] bg-[#FAF7F0] py-2.5 pl-10 pr-3 text-sm focus:border-[#14452F] focus:outline-none"
                    />
                  </div>
                </label>

                <label className="block space-y-1 text-xs">
                  <span className="font-semibold text-[#1B2620]">
                    {isKn ? 'ಪಾಸ್‌ವರ್ಡ್' : 'Password'}
                  </span>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-[#829088]" />
                    <input
                      type={showPw ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="demo-password"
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
                  <div className="rounded-xl border border-[#B43C2F]/35 bg-[#FDEDEB] px-3.5 py-2 text-xs font-semibold text-[#B43C2F]">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#14452F] px-5 py-3 text-sm font-semibold text-white shadow-md hover:bg-[#0D2F20] transition-colors cursor-pointer"
                >
                  {mode === 'admin'
                    ? (isKn ? 'ಆಡಳಿತ ಪೋರ್ಟಲ್‌ಗೆ ಲಾಗಿನ್ ಆಗಿ' : 'Sign In to Admin Portal')
                    : (isKn ? 'ಲಾಗಿನ್ ಆಗಿ ಮುಂದುವರೆಯಿರಿ' : 'Sign In as Farmer')}
                  <ArrowRight className="h-4 w-4 text-[#D99B26]" />
                </button>
              </form>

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
