import { defineStore } from 'pinia';
import { favoritesApi } from '@/api/endpoints';

export const useFavoritesStore = defineStore('favorites', {
  state: () => ({
    items: [],
    loading: false,
  }),

  actions: {
    async fetchFavorites() {
      this.loading = true;
      try {
        this.items = await favoritesApi.getList();
      } catch {
        this.items = [];
      } finally {
        this.loading = false;
      }
    },

    async addFavorite(productId) {
      await favoritesApi.add(productId);
      if (!this.items.includes(productId)) {
        this.items.push(productId);
      }
    },

    async removeFavorite(productId) {
      await favoritesApi.remove(productId);
      this.items = this.items.filter(id => id !== productId);
    },

    isFavorite(productId) {
      return this.items.includes(productId);
    },
  },
});
