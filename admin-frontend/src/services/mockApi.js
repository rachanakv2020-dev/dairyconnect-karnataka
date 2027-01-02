import { INITIAL_MOCK_DB } from './mockData';

/**
 * Isolated in-memory development mock API.
 * Simulates async latency so loading/error states behave just like the real Express/PostgreSQL API.
 * Flip VITE_USE_MOCK_API=false to bypass this module completely.
 *
 * Registered portal users are loaded from the shared dev middleware (/__hasumitra/users)
 * backed by shared/data/users.json so registrations on port 5173 appear immediately here on port 5174.
 */
const state = structuredClone(INITIAL_MOCK_DB);
const delay = (ms = 220) => new Promise((res) => setTimeout(res, ms));

async function fetchSharedUsers() {
  try {
    const res = await fetch('/__hasumitra/users', { cache: 'no-store' });
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) return null;
    const data = await res.json();
    return Array.isArray(data?.users) ? data.users : [];
  } catch {
    return null;
  }
}

async function patchSharedUser(id, payload) {
  try {
    const res = await fetch(`/__hasumitra/users/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) return null;
    const data = await res.json();
    return data?.user || null;
  } catch {
    return null;
  }
}

async function deleteSharedUser(id) {
  try {
    const res = await fetch(`/__hasumitra/users/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function getMergedUsers() {
  const shared = await fetchSharedUsers();
  const sampleUsers = state.users.map((u) => ({
    ...u,
    source: u.source || 'Sample Data',
    isRegistered: false,
  }));
  if (!shared) return structuredClone(sampleUsers);

  const registeredEmails = new Set(shared.map((u) => String(u.email || '').toLowerCase()));
  const registeredUsers = shared.map((u) => ({
    ...u,
    source: u.source || 'User Portal',
    isRegistered: true,
  }));
  const nonDupSamples = sampleUsers.filter((u) => !registeredEmails.has(String(u.email || '').toLowerCase()));
  return [...registeredUsers, ...nonDupSamples];
}

export const mockApi = {
  async login({ email, password }) {
    await delay(450);
    if (!email || !password || password.length < 4) {
      throw new Error('Invalid email or password.');
    }
    const admin = state.admins.find((a) => a.email.toLowerCase() === email.trim().toLowerCase());
    const user = admin || {
      id: 'a-dev',
      name: email.split('@')[0],
      email: email.trim(),
      role: 'Super Admin',
      status: 'Active',
    };
    return {
      token: `mock-jwt-${Date.now()}`,
      user,
      mode: 'mock-preview',
    };
  },

  async forgotPassword(email) {
    await delay(350);
    if (!email || !email.includes('@')) throw new Error('Enter a valid email address.');
    return { message: `Development preview: reset instructions would be sent to ${email}.` };
  },

  async getDashboard() {
    await delay(200);
    const mergedUsers = await getMergedUsers();
    const pendingStories = state.stories.filter((s) => s.status === 'Pending').length;
    const pendingCommunity = state.community.filter((q) => q.status === 'Pending').length;
    return {
      stats: {
        totalUsers: mergedUsers.length,
        publishedArticles: state.guides.filter((g) => g.status === 'Published').length,
        totalBreeds: state.breeds.length,
        totalFeedingGuides: state.feeding.length,
        totalHealthcareArticles: state.healthcare.length,
        totalVideos: state.stories.length,
        pendingApprovals: pendingStories + pendingCommunity,
        totalSurveySubmissions: state.surveys.length,
      },
      userRegistrations: state.analytics.userRegistrations,
      publishingActivity: state.analytics.publishingActivity,
      recentActivities: state.activities.slice(0, 6),
      recentArticles: state.guides.slice(0, 5),
      pendingItems: [
        ...state.stories
          .filter((s) => s.status === 'Pending')
          .map((s) => ({ id: s.id, type: 'Farmer Video', title: s.title, meta: `${s.district} • ${s.submittedAt}`, route: '/farmer-stories' })),
        ...state.community
          .filter((q) => q.status === 'Pending')
          .map((q) => ({ id: q.id, type: q.reported ? 'Reported Q&A' : 'Community Q&A', title: q.question, meta: `${q.district} • ${q.createdAt}`, route: '/community' })),
      ],
    };
  },

  async list(resource) {
    await delay(180);
    if (resource === 'users') {
      return getMergedUsers();
    }
    return structuredClone(state[resource] ?? []);
  },

  async create(resource, payload) {
    await delay(220);
    const item = {
      ...payload,
      id: `${resource.slice(0, 2)}-${Date.now()}`,
    };
    if (Array.isArray(state[resource])) {
      state[resource].unshift(item);
      state.activities.unshift({
        id: `act-${Date.now()}`,
        actor: 'Current Admin',
        role: 'Admin',
        action: `Created in ${resource}`,
        target: item.titleEn || item.nameEn || item.name || item.title || item.diseaseName || item.templateName || item.id,
        time: 'Just now',
      });
    }
    return structuredClone(item);
  },

  async update(resource, id, payload) {
    await delay(200);
    if (resource === 'users') {
      const updatedShared = await patchSharedUser(id, payload);
      if (updatedShared) {
        state.activities.unshift({
          id: `act-${Date.now()}`,
          actor: 'Current Admin',
          role: 'Admin',
          action: `Updated registered user`,
          target: updatedShared.email,
          time: 'Just now',
        });
        return { ...updatedShared, source: updatedShared.source || 'User Portal', isRegistered: true };
      }
    }
    if (!Array.isArray(state[resource])) {
      state[resource] = { ...state[resource], ...payload };
      return structuredClone(state[resource]);
    }
    const idx = state[resource].findIndex((x) => x.id === id);
    if (idx === -1) throw new Error('Record not found.');
    state[resource][idx] = { ...state[resource][idx], ...payload };
    return structuredClone(state[resource][idx]);
  },

  async remove(resource, id) {
    await delay(180);
    if (resource === 'users') {
      const deletedShared = await deleteSharedUser(id);
      if (deletedShared) return { deleted: true };
    }
    if (!Array.isArray(state[resource])) return { deleted: true };
    state[resource] = state[resource].filter((x) => x.id !== id);
    return { deleted: true };
  },

  async getSingleton(key) {
    await delay(160);
    return structuredClone(state[key]);
  },

  async updateSingleton(key, payload) {
    await delay(220);
    state[key] = { ...state[key], ...payload };
    return structuredClone(state[key]);
  },

  async getReports() {
    await delay(220);
    return {
      userRegistrations: state.analytics.userRegistrations,
      publishingActivity: state.analytics.publishingActivity,
      calculatorUsage: state.analytics.calculatorUsage,
      topArticles: [...state.guides].sort((a, b) => (b.views || 0) - (a.views || 0)),
      popularBreeds: [...state.breeds].sort((a, b) => (b.popularity || 0) - (a.popularity || 0)).slice(0, 6),
      topVideos: [...state.stories].sort((a, b) => (b.views || 0) - (a.views || 0)),
      surveyCount: state.surveys.length,
    };
  },
};
