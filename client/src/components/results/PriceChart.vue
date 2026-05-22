<template>
  <view class="price-chart">
    <view class="chart-header">
      <text class="chart-title">历史价格趋势</text>
      <view class="period-selector">
        <text
          v-for="p in periods"
          :key="p.value"
          class="period-item"
          :class="{ active: p.value === selectedPeriod }"
          @click="$emit('changePeriod', p.value)"
        >{{ p.label }}</text>
      </view>
    </view>

    <!-- Chart area -->
    <view class="chart-body" v-if="chartData">
      <view class="chart-canvas" id="priceChartCanvas">
        <!-- uCharts renders here -->
      </view>
      <view class="chart-legend">
        <view
          v-for="(s, i) in chartData.series"
          :key="i"
          class="legend-item"
        >
          <view class="legend-dot" :style="{ background: chartColors[i] }" />
          <text class="legend-name">{{ s.name }}</text>
        </view>
      </view>
    </view>

    <view v-else-if="isLoading" class="chart-loading">
      <text>加载价格数据...</text>
    </view>

    <view v-else class="chart-empty">
      <text>暂无历史价格数据</text>
    </view>

    <!-- Stats summary -->
    <view class="chart-stats" v-if="trendInfo">
      <view class="stat-item">
        <text class="stat-label">当前最低</text>
        <text class="stat-value price-red">¥{{ trendInfo.current }}</text>
      </view>
      <view class="stat-item">
        <text class="stat-label">历史最低</text>
        <text class="stat-value price-green">¥{{ trendInfo.lowest }}</text>
      </view>
      <view class="stat-item">
        <text class="stat-label">30天走势</text>
        <text class="stat-value" :class="trendClass">{{ trendInfo.trendText }}</text>
      </view>
    </view>

    <!-- Advice -->
    <view class="chart-advice" v-if="trendInfo">
      <text>{{ trendInfo.advice }}</text>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  chartData: { type: Object, default: null },
  trendInfo: { type: Object, default: null },
  isLoading: { type: Boolean, default: false },
  selectedPeriod: { type: Number, default: 90 },
  periods: { type: Array, default: () => [] },
});

defineEmits(['changePeriod']);

const chartColors = ['#FF5000', '#E2231A', '#E02E24', '#10AEFF', '#07C160'];

const trendClass = computed(() => {
  if (!props.trendInfo) return '';
  if (props.trendInfo.trend === 'down') return 'price-green';
  if (props.trendInfo.trend === 'up') return 'price-red';
  return '';
});
</script>

<style scoped>
.price-chart {
  background: #fff;
  border-radius: 16rpx;
  margin: 24rpx;
  overflow: hidden;
}
.chart-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx;
  border-bottom: 1rpx solid #f0f0f0;
}
.chart-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #1a1a1a;
}
.period-selector {
  display: flex;
  gap: 8rpx;
}
.period-item {
  font-size: 24rpx;
  color: #999;
  padding: 6rpx 16rpx;
  border-radius: 20rpx;
  background: #f5f5f5;
}
.period-item.active {
  color: #fff;
  background: #FF6B35;
}
.chart-body {
  padding: 16rpx 24rpx;
}
.chart-canvas {
  width: 100%;
  height: 360rpx;
}
.chart-legend {
  display: flex;
  justify-content: center;
  gap: 32rpx;
  margin-top: 12rpx;
}
.legend-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
}
.legend-dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
}
.legend-name {
  font-size: 24rpx;
  color: #666;
}
.chart-loading,
.chart-empty {
  text-align: center;
  padding: 80rpx;
  color: #999;
  font-size: 26rpx;
}
.chart-stats {
  display: flex;
  padding: 24rpx;
  border-top: 1rpx solid #f0f0f0;
}
.stat-item {
  flex: 1;
  text-align: center;
}
.stat-label {
  display: block;
  font-size: 24rpx;
  color: #999;
  margin-bottom: 8rpx;
}
.stat-value {
  font-size: 30rpx;
  font-weight: 600;
  color: #1a1a1a;
}
.price-red { color: #FA5151; }
.price-green { color: #07C160; }
.chart-advice {
  padding: 16rpx 24rpx 24rpx;
}
.chart-advice text {
  font-size: 26rpx;
  color: #FF6B35;
  background: #FFF3ED;
  padding: 12rpx 20rpx;
  border-radius: 8rpx;
  display: block;
  text-align: center;
}
</style>
