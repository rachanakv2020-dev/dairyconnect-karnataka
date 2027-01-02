import api, { setAuthToken, USE_MOCK_API } from './api';
import { mockApi } from './mockApi';

export const authService = {
  async login(credentials, remember = true) {
    const data = USE_MOCK_API
      ? await mockApi.login(credentials)
      : (await api.post('/auth/login', credentials)).data;
    setAuthToken(data.token, remember);
    return data;
  },

  async forgotPassword(email) {
    if (USE_MOCK_API) return mockApi.forgotPassword(email);
    return (await api.post('/auth/forgot-password', { email })).data;
  },

  async me() {
    if (USE_MOCK_API) return null;
    return (await api.get('/auth/me')).data;
  },

  async logout() {
    if (!USE_MOCK_API) {
      try {
        await api.post('/auth/logout');
      } catch {
        // Proceed with local token cleanup
      }
    }
    setAuthToken('');
  },
};
