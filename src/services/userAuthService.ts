export interface RegisteredUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  district?: string;
  village?: string;
  herdSize?: number | null;
  farmingGoal?: string;
  preferredLanguage?: 'en' | 'kn';
  registeredAt: string;
  registeredTime?: string;
  lastLoginAt?: string;
  status: 'Active' | 'Inactive';
  source: 'User Portal';
  isRegistered: true;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
  district?: string;
  village?: string;
  herdSize?: number | string | null;
  farmingGoal?: string;
  preferredLanguage?: 'en' | 'kn';
}

export class UserAuthError extends Error {
  code?: string;
  constructor(message: string, code?: string) {
    super(message);
    this.name = 'UserAuthError';
    this.code = code;
  }
}

const LOCAL_FALLBACK_KEY = 'hm_registered_users';

interface LocalUserRecord extends RegisteredUser {
  localPassword?: string;
}

function readLocalFallback(): LocalUserRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_FALLBACK_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalFallback(users: LocalUserRecord[]) {
  try {
    localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage quota errors
  }
}

async function callSharedAuth(path: string, body: unknown): Promise<{ ok: true; user: RegisteredUser } | { ok: false; unavailable: true }> {
  let res: Response;
  try {
    res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    return { ok: false, unavailable: true };
  }

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return { ok: false, unavailable: true };
  }

  const data = await res.json();
  if (!res.ok) {
    throw new UserAuthError(data?.error || 'Request failed.', data?.code);
  }
  return { ok: true, user: data.user as RegisteredUser };
}

export async function registerUserAccount(payload: RegisterPayload): Promise<RegisteredUser> {
  const result = await callSharedAuth('/__hasumitra/auth/register', payload);
  if (result.ok) {
    return result.user;
  }

  // Fallback for static builds without the Vite dev middleware
  const email = payload.email.trim().toLowerCase();
  const users = readLocalFallback();
  if (users.some((u) => u.email.toLowerCase() === email)) {
    throw new UserAuthError('An account with this email already exists. Please sign in.', 'EMAIL_EXISTS');
  }
  const nowIso = new Date().toISOString();
  const parsedHerd =
    payload.herdSize === '' || payload.herdSize === null || payload.herdSize === undefined
      ? null
      : Number(payload.herdSize);
  const newUser: LocalUserRecord = {
    id: `u-${Date.now()}`,
    name: payload.name.trim(),
    email,
    phone: (payload.phone || '').trim(),
    district: payload.district || 'Mandya',
    village: (payload.village || '').trim(),
    herdSize: Number.isFinite(parsedHerd) && parsedHerd !== null && parsedHerd >= 0 ? Math.round(parsedHerd) : null,
    farmingGoal: (payload.farmingGoal || '').trim(),
    preferredLanguage: payload.preferredLanguage === 'kn' ? 'kn' : 'en',
    registeredAt: nowIso.slice(0, 10),
    registeredTime: nowIso,
    lastLoginAt: nowIso,
    status: 'Active',
    source: 'User Portal',
    isRegistered: true,
    localPassword: payload.password,
  };
  users.unshift(newUser);
  writeLocalFallback(users);
  const { localPassword: _ignored, ...safe } = newUser;
  return safe;
}

export async function loginUserAccount(emailInput: string, password: string): Promise<RegisteredUser> {
  const result = await callSharedAuth('/__hasumitra/auth/login', { email: emailInput, password });
  if (result.ok) {
    return result.user;
  }

  // Fallback for static builds without the Vite dev middleware
  const email = emailInput.trim().toLowerCase();
  const users = readLocalFallback();
  const idx = users.findIndex((u) => u.email.toLowerCase() === email);
  if (idx === -1) {
    throw new UserAuthError('No account found with this email. Please register first.', 'ACCOUNT_NOT_FOUND');
  }
  const user = users[idx];
  if (user.localPassword !== password) {
    throw new UserAuthError('Incorrect password. Please try again.', 'INVALID_PASSWORD');
  }
  if (user.status === 'Inactive') {
    throw new UserAuthError('Your account has been deactivated by the administrator.', 'ACCOUNT_INACTIVE');
  }
  users[idx] = { ...user, lastLoginAt: new Date().toISOString() };
  writeLocalFallback(users);
  const { localPassword: _ignored, ...safe } = users[idx];
  return safe;
}
