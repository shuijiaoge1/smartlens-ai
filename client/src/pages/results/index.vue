<template>
  <view class="results-page">
    <!-- Loading state -->
    <view v-if="isSearching" class="search-loading">
      <Skeleton :count="3" />
      <view class="loading-status">
        <text class="loading-title">{{ statusText }}</text>
        <text class="loading-hint">AI正在为您匹配全网商品...</text>
      </view>
    </view>

    <!-- Error state -->
    <ErrorRetry
      v-else-if="searchStore.status === 'error'"
      :message="searchStore.error"
      @retry="retrySearch"
    />

    <!-- Empty state -->
    <EmptyState
      v-else-if="searchStore.status === 'done' && searchStore.totalResults === 0"
      title="未找到匹配商品"
      description="换个角度拍照或使用更清晰的图片试试"
      actionText="重新拍照"
      @action="goToCamera"
    />

    <!-- Results -->
    <ResultList
      v-else-if="searchStore.status === 'done' || searchStore.platforms.length > 0"
      :statusText="statusText"
      :totalResults="searchStore.totalResults"
      :platforms="searchStore.platforms"
      :activeFilters="searchStore.activeFilters"
      :filterSuggestions="filterSuggestions"
      @selectProduct="goToProduct"
      @applyFilter="onApplyFilter"
      @removeChip="onRemoveChip"
      @clearFilters="onClearFilters"
    />
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { useSearchStore } from '@/stores/search';
import { useProductSearch } from '@/composables/useProductSearch';
import { useNLFilter } from '@/composables/useNLFilter';
import Skeleton from '@/components/common/Skeleton.vue';
import EmptyState from '@/components/common/EmptyState.vue';
import ErrorRetry from '@/components/common/ErrorRetry.vue';
import ResultList from '@/components/results/ResultList.vue';

const searchStore = useSearchStore();
const { isSearching, startSearch, abortSearch, applyNLFilter } = useProductSearch();
const { filterSuggestions, parseFilter, clearAllFilters } = useNLFilter();

const statusText = computed(() => {
  const map = {
    uploading: '上传图片中...',
    recognizing: 'AI识别商品中...',
    extracting: '提取商品属性中...',
    matching: '匹配相似商品中...',
    fetching_prices: '正在全网比价...',
    done: '比价结果',
    error: '搜索失败',
  };
  return map[searchStore.status] || '';
});

onLoad((options) => {
  if (options?.imageId) {
    startSearch(options.imageId, options.filterText);
  }
});

async function onApplyFilter(text) {
  try {
    await parseFilter(text);
    applyNLFilter(text);
  } catch (err) {
    uni.showToast({ title: '筛选失败', icon: 'none' });
  }
}

function onRemoveChip(key) {
  // Re-apply with removed filter
  searchStore.clearFilter(key);
  applyNLFilter(searchStore.filterText);
}

function onClearFilters() {
  clearAllFilters();
  applyNLFilter('');
}

function retrySearch() {
  // Re-search with the same image
  const imageId = searchStore.searchHistory[0]?.imageId;
  if (imageId) {
    startSearch(imageId);
  }
}

function goToProduct(item) {
  uni.navigateTo({
    url: `/pages/product/index?platformPrice=${encodeURIComponent(JSON.stringify(item))}`,
  });
}

function goToCamera() {
  uni.navigateTo({ url: '/pages/camera/index' });
}
</script>

<style scoped>
.results-page {
  min-height: 100vh;
  background: #f5f5f5;
}
.search-loading {
  padding-top: 0;
}
.loading-status {
  text-align: center;
  padding: 48rpx 24rpx;
}
.loading-title {
  display: block;
  font-size: 32rpx;
  color: #FF6B35;
  font-weight: 600;
  margin-bottom: 8rpx;
}
.loading-hint {
  font-size: 26rpx;
  color: #999;
}
</style>
