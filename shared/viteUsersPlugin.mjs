import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const MAX_BODY_BYTES = 1024 * 1024;

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, '[]', 'utf8');
  }
}

function readUsers() {
  ensureStore();
  try {
    const raw = fs.readFileSync(USERS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeUsers(users) {
  ensureStore();
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, key] = String(stored || '').split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  return derived.length === keyBuf.length && crypto.timingSafeEqual(derived, keyBuf);
}

function sanitizeUser(user) {
  const { passwordHash: _ignored, ...safe } = user;
  return safe;
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error('Request body too large.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON payload.'));
      }
    });
    req.on('error', reject);
  });
}

function handleApiRequest(req, res, next) {
  const url = (req.url || '').split('?')[0];
  if (!url.startsWith('/__hasumitra/')) {
    return next();
  }

  (async () => {
    // GET /__hasumitra/users
    if (req.method === 'GET' && url === '/__hasumitra/users') {
      const users = readUsers().map(sanitizeUser);
      return sendJson(res, 200, { users });
    }

    // POST /__hasumitra/auth/register
    if (req.method === 'POST' && url === '/__hasumitra/auth/register') {
      const body = await readBody(req);
      const name = String(body.name || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const phone = String(body.phone || '').trim();
      const district = String(body.district || 'Mandya').trim();
      const village = String(body.village || '').trim();
      const farmingGoal = String(body.farmingGoal || '').trim();
      const preferredLanguage = body.preferredLanguage === 'kn' ? 'kn' : 'en';
      const parsedHerd =
        body.herdSize === '' || body.herdSize === null || body.herdSize === undefined
          ? null
          : Number(body.herdSize);
      const herdSize = Number.isFinite(parsedHerd) && parsedHerd >= 0 ? Math.round(parsedHerd) : null;

      if (!name) {
        return sendJson(res, 400, { error: 'Full name is required.', code: 'NAME_REQUIRED' });
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return sendJson(res, 400, { error: 'Please enter a valid email address.', code: 'EMAIL_INVALID' });
      }
      if (password.length < 6) {
        return sendJson(res, 400, { error: 'Password must be at least 6 characters.', code: 'PASSWORD_SHORT' });
      }

      const users = readUsers();
      if (users.some((u) => u.email.toLowerCase() === email)) {
        return sendJson(res, 409, { error: 'An account with this email already exists. Please sign in.', code: 'EMAIL_EXISTS' });
      }

      const nowIso = new Date().toISOString();
      const newUser = {
        id: `u-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
        name,
        email,
        phone,
        district,
        village,
        herdSize,
        farmingGoal,
        preferredLanguage,
        registeredAt: nowIso.slice(0, 10),
        registeredTime: nowIso,
        lastLoginAt: nowIso,
        status: 'Active',
        source: 'User Portal',
        isRegistered: true,
        passwordHash: hashPassword(password),
      };

      users.unshift(newUser);
      writeUsers(users);
      return sendJson(res, 201, { user: sanitizeUser(newUser) });
    }

    // POST /__hasumitra/auth/login
    if (req.method === 'POST' && url === '/__hasumitra/auth/login') {
      const body = await readBody(req);
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return sendJson(res, 400, { error: 'Please enter a valid email address.', code: 'EMAIL_INVALID' });
      }
      if (!password) {
        return sendJson(res, 400, { error: 'Please enter your password.', code: 'PASSWORD_REQUIRED' });
      }

      const users = readUsers();
      const idx = users.findIndex((u) => u.email.toLowerCase() === email);
      if (idx === -1) {
        return sendJson(res, 404, {
          error: 'No account found with this email. Please register first.',
          code: 'ACCOUNT_NOT_FOUND',
        });
      }

      const user = users[idx];
      if (!verifyPassword(password, user.passwordHash)) {
        return sendJson(res, 401, { error: 'Incorrect password. Please try again.', code: 'INVALID_PASSWORD' });
      }
      if (user.status === 'Inactive') {
        return sendJson(res, 403, {
          error: 'Your account has been deactivated by the administrator.',
          code: 'ACCOUNT_INACTIVE',
        });
      }

      users[idx] = { ...user, lastLoginAt: new Date().toISOString() };
      writeUsers(users);
      return sendJson(res, 200, { user: sanitizeUser(users[idx]) });
    }

    // PATCH /__hasumitra/users/:id
    if (req.method === 'PATCH' && url.startsWith('/__hasumitra/users/')) {
      const id = decodeURIComponent(url.slice('/__hasumitra/users/'.length));
      const body = await readBody(req);
      const users = readUsers();
      const idx = users.findIndex((u) => u.id === id);
      if (idx === -1) {
        return sendJson(res, 404, { error: 'User not found.' });
      }
      const next = { ...users[idx] };
      if (body.status === 'Active' || body.status === 'Inactive') {
        next.status = body.status;
      }
      if (typeof body.name === 'string' && body.name.trim()) next.name = body.name.trim();
      if (typeof body.phone === 'string') next.phone = body.phone.trim();
      if (typeof body.district === 'string') next.district = body.district.trim();
      if (typeof body.village === 'string') next.village = body.village.trim();
      users[idx] = next;
      writeUsers(users);
      return sendJson(res, 200, { user: sanitizeUser(next) });
    }

    // DELETE /__hasumitra/users/:id
    if (req.method === 'DELETE' && url.startsWith('/__hasumitra/users/')) {
      const id = decodeURIComponent(url.slice('/__hasumitra/users/'.length));
      const users = readUsers();
      const nextUsers = users.filter((u) => u.id !== id);
      if (nextUsers.length === users.length) {
        return sendJson(res, 404, { error: 'User not found.' });
      }
      writeUsers(nextUsers);
      return sendJson(res, 200, { deleted: true });
    }

    return sendJson(res, 404, { error: 'Unknown HasuMitra API route.' });
  })().catch((err) => {
    sendJson(res, 400, { error: err?.message || 'Request failed.' });
  });
}

/**
 * Vite dev middleware plugin that persists registered HasuMitra users to shared/data/users.json
 * so both user frontend (5173) and admin frontend (5174) read/write the exact same registered user list.
 */
export function hasumitraUsersPlugin() {
  return {
    name: 'hasumitra-shared-users',
    configureServer(server) {
      server.middlewares.use(handleApiRequest);
    },
  };
}
