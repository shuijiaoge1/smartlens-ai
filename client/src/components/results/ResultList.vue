<template>
  <view class="result-list">
    <!-- Status bar -->
    <view class="result-status" v-if="statusText">
      <text class="status-text">{{ statusText }}</text>
      <text class="status-count" v-if="totalResults > 0">
        共 {{ totalResults }} 件商品
      </text>
    </view>

    <!-- Filter bar -->
    <FilterBar
      :chips="activeFilters"
      @removeChip="$emit('removeChip', $event)"
      @clearAll="$emit('clearFilters')"
    />

    <!-- NL filter input -->
    <NLFilterInput
      :loading="false"
      :suggestions="filterSuggestions"
      @apply="$emit('applyFilter', $event)"
    />

    <!-- Results by platform -->
    <view v-for="pf in platforms" :key="pf.platform" class="platform-section">
      <view class="platform-header">
        <text class="platform-name">{{ platformNames[pf.platform] || pf.platform }}</text>
        <text class="platform-status" v-if="pf.status === 'fetching'">搜索中...</text>
        <text class="platform-count" v-else>{{ pf.items.length }}件</text>
      </view>

      <view v-if="pf.status === 'fetching' || pf.status === 'pending'" class="platform-loading">
        <Skeleton :count="2" />
      </view>

      <view v-else-if="pf.items.length === 0" class="platform-empty">
        <text>该平台暂无匹配商品</text>
      </view>

      <view v-else>
        <ProductCard
          v-for="(item, idx) in pf.items"
          :key="idx"
          :item="item"
          @click="$emit('selectProduct', item)"
        />
      </view>
    </view>
  </view>
</template>

<script setup>
import FilterBar from '../search/FilterBar.vue';
import NLFilterInput from '../search/NLFilterInput.vue';
import ProductCard from './ProductCard.vue';
import Skeleton from '../common/Skeleton.vue';

defineProps({
  statusText: { type: String, default: '' },
  totalResults: { type: Number, default: 0 },
  platforms: { type: Array, default: () => [] },
  activeFilters: { type: Array, default: () => [] },
  filterSuggestions: { type: Array, default: () => [] },
});

defineEmits(['selectProduct', 'applyFilter', 'removeChip', 'clearFilters']);

const platformNames = { taobao: '淘宝', jd: '京东', pdd: '拼多多' };
</script>

<style scoped>
.result-list {
  padding-bottom: 40rpx;
}
.result-status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 24rpx;
  background: #FF6B35;
}
.status-text {
  font-size: 26rpx;
  color: #fff;
}
.status-count {
  font-size: 24rpx;
  color: rgba(255,255,255,0.8);
}
.platform-section {
  margin-top: 0;
}
.platform-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 24rpx 8rpx;
}
.platform-name {
  font-size: 30rpx;
  font-weight: 600;
  color: #1a1a1a;
}
.platform-status {
  font-size: 24rpx;
  color: #FF6B35;
}
.platform-count {
  font-size: 24rpx;
  color: #999;
}
.platform-loading {
  padding: 0;
}
.platform-empty {
  text-align: center;
  padding: 48rpx;
  color: #999;
  font-size: 26rpx;
}
</style>
