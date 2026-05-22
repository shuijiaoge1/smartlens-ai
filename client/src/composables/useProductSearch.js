import { ref } from 'vue';
import { useSearchStore } from '@/stores/search';
import { createSSEConnection } from '@/api/sse';
import { wsManager } from '@/api/websocket';

export function useProductSearch() {
  const searchStore = useSearchStore();
  const isSearching = ref(false);
  const sseConnection = ref(null);

  function startSearch(imageId, filterText) {
    searchStore.reset();
    isSearching.value = true;

    sseConnection.value = createSSEConnection(
      '/api/search/photo',
      { imageId, filterText },
      {
        onMessage: (data) => {
          try {
            let progress = typeof data === 'string' ? JSON.parse(data) : data;
            // Unwrap response interceptor wrapping if present
            if (progress && progress.code !== undefined && progress.data !== undefined) {
              progress = typeof progress.data === 'string' ? JSON.parse(progress.data) : progress.data;
            }
            searchStore.updateProgress(progress);

            if (progress.status === 'done') {
              isSearching.value = false;
              searchStore.addToHistory({
                imageId,
                recognizedProduct: progress.recognizedProduct,
                totalResults: searchStore.totalResults,
              });
              // Subscribe to real-time updates for this search
              wsManager.subscribeSearch(progress.searchId);
            } else if (progress.status === 'error') {
              isSearching.value = false;
            }
          } catch (err) {
            console.error('SSE parse error:', err);
          }
        },
        onError: (err) => {
          searchStore.updateProgress({ status: 'error', error: err.message });
          isSearching.value = false;
        },
        onComplete: () => {
          isSearching.value = false;
        },
      },
    );
  }

  function abortSearch() {
    sseConnection.value?.abort();
    isSearching.value = false;
    searchStore.reset();
  }

  function applyNLFilter(filterText) {
    const items = searchStore.allItems;
    wsManager.applyFilter(searchStore.searchId, filterText, items);
    searchStore.activeFilters = [];
  }

  return {
    isSearching,
    startSearch,
    abortSearch,
    applyNLFilter,
  };
}
