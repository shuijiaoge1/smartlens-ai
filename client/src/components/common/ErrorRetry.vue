<template>
  <view class="error-state">
    <text class="error-icon">!</text>
    <text class="error-title">{{ title }}</text>
    <text class="error-message" v-if="message">{{ message }}</text>
    <button class="retry-btn" @click="$emit('retry')">
      {{ retryText }}
    </button>
  </view>
</template>

<script setup>
defineProps({
  title: { type: String, default: '加载失败' },
  message: { type: String, default: '' },
  retryText: { type: String, default: '重试' },
});

defineEmits(['retry']);
</script>

<style scoped>
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 120rpx 48rpx;
}
.error-icon {
  width: 80rpx;
  height: 80rpx;
  background: #FA5151;
  color: #fff;
  border-radius: 50%;
  text-align: center;
  line-height: 80rpx;
  font-size: 40rpx;
  font-weight: bold;
  margin-bottom: 24rpx;
}
.error-title {
  font-size: 32rpx;
  color: #333;
  margin-bottom: 12rpx;
}
.error-message {
  font-size: 26rpx;
  color: #999;
  text-align: center;
  margin-bottom: 32rpx;
}
.retry-btn {
  background: #FF6B35;
  color: #fff;
  border-radius: 40rpx;
  padding: 16rpx 48rpx;
  font-size: 28rpx;
  border: none;
}
</style>
