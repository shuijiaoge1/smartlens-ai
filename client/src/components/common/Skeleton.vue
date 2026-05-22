<template>
  <view class="skeleton-container">
    <view v-for="i in count" :key="i" class="skeleton-card">
      <view class="skeleton-image shimmer" />
      <view class="skeleton-content">
        <view class="skeleton-title shimmer" />
        <view class="skeleton-text shimmer" />
        <view class="skeleton-text short shimmer" />
        <view class="skeleton-price shimmer" />
      </view>
    </view>
  </view>
</template>

<script setup>
defineProps({
  count: { type: Number, default: 3 },
});
</script>

<style scoped>
.skeleton-container {
  padding: 24rpx;
}
.skeleton-card {
  display: flex;
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 24rpx;
}
.skeleton-image {
  width: 200rpx;
  height: 200rpx;
  border-radius: 12rpx;
  flex-shrink: 0;
}
.skeleton-content {
  flex: 1;
  margin-left: 24rpx;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}
.skeleton-title {
  width: 80%;
  height: 36rpx;
  border-radius: 8rpx;
}
.skeleton-text {
  width: 100%;
  height: 28rpx;
  border-radius: 8rpx;
}
.skeleton-text.short {
  width: 50%;
}
.skeleton-price {
  width: 40%;
  height: 44rpx;
  border-radius: 8rpx;
  margin-top: 12rpx;
}
.shimmer {
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}
@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>
