import { apiRequest } from '../../lib/apiClient';

export const DEFAULT_OWNER_EMAIL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_CRM_OWNER_EMAIL) ||
  'smithdhande@gmail.com';

export const authService = {
  isInitialized() {
    // Owner account is seeded in MongoDB via `Server/src/seed.js`
    return true;
  },

  getRegisteredEmail() {
    return DEFAULT_OWNER_EMAIL;
  },

  getLockoutRemainingMs() {
    return 0;
  },

  async checkSession() {
    try {
      const data = await apiRequest('/auth/me');
      return data.user || null;
    } catch {
      return null;
    }
  },

  async login({ email, password, remember = false }) {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password, remember },
    });
    return data.user;
  },

  async updateCredentials({ currentPassword, newEmail, newPassword }) {
    const data = await apiRequest('/auth/credentials', {
      method: 'PUT',
      body: { currentPassword, newEmail, newPassword },
    });
    return data.user;
  },

  async logout() {
    await apiRequest('/auth/logout', { method: 'POST' }).catch(() => {});
  },
};
