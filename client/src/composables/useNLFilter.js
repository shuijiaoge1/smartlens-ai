import { ref } from 'vue';
import { filterApi } from '@/api/endpoints';
import { useSearchStore } from '@/stores/search';

export function useNLFilter() {
  const searchStore = useSearchStore();
  const filterText = ref('');
  const isParsing = ref(false);
  const suggestions = ref([
    '便宜点的',
    '只看旗舰店',
    '300元以内',
    '京东自营',
    '包邮的',
    '有优惠券',
  ]);

  async function parseFilter(text) {
    if (!text.trim()) return;

    isParsing.value = true;
    try {
      const result = await filterApi.parse(text);
      searchStore.filterText = text;
      searchStore.applyFilter(result.filter, result.chips);
      return result;
    } catch (err) {
      console.error('Filter parse error:', err);
      throw err;
    } finally {
      isParsing.value = false;
    }
  }

  function clearFilter(key) {
    searchStore.clearFilter(key);
  }

  function clearAllFilters() {
    searchStore.activeFilters = [];
    searchStore.filterText = '';
    filterText.value = '';
  }

  function addSuggestion(text) {
    if (!suggestions.value.includes(text)) {
      suggestions.value.unshift(text);
      if (suggestions.value.length > 10) {
        suggestions.value = suggestions.value.slice(0, 10);
      }
    }
  }

  return {
    filterText,
    isParsing,
    suggestions,
    parseFilter,
    clearFilter,
    clearAllFilters,
    addSuggestion,
  };
}
