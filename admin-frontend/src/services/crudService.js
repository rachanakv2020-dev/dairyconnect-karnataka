import api, { USE_MOCK_API } from './api';
import { mockApi } from './mockApi';

/**
 * Factory creating standard CRUD methods for any shared PostgreSQL resource.
 * Maps cleanly to REST endpoints: GET/POST /api/<endpoint>, PUT/DELETE /api/<endpoint>/:id
 */
export function createResourceService(endpoint, mockKey = endpoint) {
  return {
    async list(params = {}) {
      if (USE_MOCK_API) return mockApi.list(mockKey);
      return (await api.get(`/${endpoint}`, { params })).data;
    },
    async create(payload) {
      if (USE_MOCK_API) return mockApi.create(mockKey, payload);
      return (await api.post(`/${endpoint}`, payload)).data;
    },
    async update(id, payload) {
      if (USE_MOCK_API) return mockApi.update(mockKey, id, payload);
      return (await api.put(`/${endpoint}/${id}`, payload)).data;
    },
    async remove(id) {
      if (USE_MOCK_API) return mockApi.remove(mockKey, id);
      return (await api.delete(`/${endpoint}/${id}`)).data;
    },
  };
}

export const guidesService = createResourceService('guides', 'guides');
export const breedsService = createResourceService('breeds', 'breeds');
export const feedingService = createResourceService('feeding', 'feeding');
export const healthcareService = createResourceService('healthcare', 'healthcare');
export const shedsService = createResourceService('sheds', 'sheds');
export const schemesService = createResourceService('schemes', 'schemes');
export const storiesService = createResourceService('farmer-stories', 'stories');
export const surveysService = createResourceService('surveys', 'surveys');
export const communityService = createResourceService('community', 'community');
export const usersService = createResourceService('users', 'users');
export const adminsService = createResourceService('admins', 'admins');

export const dashboardService = {
  async getSummary() {
    if (USE_MOCK_API) return mockApi.getDashboard();
    return (await api.get('/admin/dashboard')).data;
  },
};

export const calculatorService = {
  async getDefaults() {
    if (USE_MOCK_API) return mockApi.getSingleton('calculatorDefaults');
    return (await api.get('/calculator-defaults')).data;
  },
  async updateDefaults(payload) {
    if (USE_MOCK_API) return mockApi.updateSingleton('calculatorDefaults', payload);
    return (await api.put('/calculator-defaults', payload)).data;
  },
};

export const settingsService = {
  async get() {
    if (USE_MOCK_API) return mockApi.getSingleton('settings');
    return (await api.get('/settings')).data;
  },
  async update(payload) {
    if (USE_MOCK_API) return mockApi.updateSingleton('settings', payload);
    return (await api.put('/settings', payload)).data;
  },
};

export const reportsService = {
  async get(params = {}) {
    if (USE_MOCK_API) return mockApi.getReports();
    return (await api.get('/admin/reports', { params })).data;
  },
};
