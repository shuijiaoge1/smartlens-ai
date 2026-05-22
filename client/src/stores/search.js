import { defineStore } from 'pinia';

export const useSearchStore = defineStore('search', {
  state: () => ({
    searchId: null,
    status: 'idle',           // idle | uploading | recognizing | extracting | matching | fetching_prices | done | error
    progress: 0,
    recognizedProduct: null,
    platforms: [],
    activeFilters: [],        // [{ label, key, value }]
    filterText: '',
    error: null,
    searchHistory: [],
  }),

  getters: {
    isLoading: (state) => state.status !== 'idle' && state.status !== 'done' && state.status !== 'error',
    hasResults: (state) => state.platforms.some(p => p.items.length > 0),
    totalResults: (state) => state.platforms.reduce((sum, p) => sum + p.items.length, 0),
    allItems: (state) => {
      const items = [];
      state.platforms.forEach(p => items.push(...p.items));
      return items;
    },
    lowestPrice: (state) => {
      let min = Infinity;
      state.platforms.forEach(p => {
        p.items.forEach(item => {
          const effective = (item.price || 0) - (item.couponAmount || 0);
          if (effective < min) min = effective;
        });
      });
      return min === Infinity ? null : min;
    },
  },

  actions: {
    reset() {
      this.searchId = null;
      this.status = 'idle';
      this.progress = 0;
      this.recognizedProduct = null;
      this.platforms = [];
      this.activeFilters = [];
      this.filterText = '';
      this.error = null;
    },

    updateProgress(data) {
      this.searchId = data.searchId;
      this.status = data.status;
      this.progress = data.progress || 0;
      if (data.recognizedProduct) {
        this.recognizedProduct = data.recognizedProduct;
      }
      if (data.platforms) {
        this.platforms = data.platforms;
      }
      if (data.error) {
        this.error = data.error;
      }
    },

    applyFilter(filter, chips) {
      this.activeFilters = chips || [];
    },

    clearFilter(key) {
      this.activeFilters = this.activeFilters.filter(f => f.key !== key);
    },

    addToHistory(searchData) {
      this.searchHistory.unshift({
        ...searchData,
        timestamp: Date.now(),
      });
      if (this.searchHistory.length > 50) {
        this.searchHistory = this.searchHistory.slice(0, 50);
      }
    },
  },
});
