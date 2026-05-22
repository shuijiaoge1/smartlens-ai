import { defineStore } from 'pinia';
import { authApi } from '@/api/endpoints';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: null,
    isLoggedIn: false,
  }),

  getters: {
    userId: (state) => state.user?.id,
    nickname: (state) => state.user?.nickname || '游客',
    credits: (state) => state.user?.credits || 0,
    isGuest: (state) => state.user?.role === 'guest',
  },

  actions: {
    async guestLogin() {
      try {
        const res = await authApi.login({ method: 'guest' });
        this.token = res.accessToken;
        this.user = res.user;
        this.isLoggedIn = true;
        uni.setStorageSync('accessToken', res.accessToken);
        return res;
      } catch (err) {
        console.error('Guest login failed:', err);
        throw err;
      }
    },

    async phoneLogin(phone, code) {
      const res = await authApi.login({ method: 'phone', phone, code });
      this.token = res.accessToken;
      this.user = res.user;
      this.isLoggedIn = true;
      uni.setStorageSync('accessToken', res.accessToken);
      return res;
    },

    async wechatLogin(wechatCode) {
      const res = await authApi.login({ method: 'wechat', wechatCode });
      this.token = res.accessToken;
      this.user = res.user;
      this.isLoggedIn = true;
      uni.setStorageSync('accessToken', res.accessToken);
      return res;
    },

    async fetchProfile() {
      const res = await authApi.getProfile();
      this.user = res;
      this.isLoggedIn = true;
    },

    logout() {
      this.token = null;
      this.user = null;
      this.isLoggedIn = false;
      uni.removeStorageSync('accessToken');
    },
  },
});
