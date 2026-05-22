<template>
  <view class="filter-bar" v-if="chips.length > 0 || showInput">
    <scroll-view scroll-x class="filter-chips">
      <view
        v-for="chip in chips"
        :key="chip.key"
        class="filter-chip"
        @click="$emit('removeChip', chip.key)"
      >
        <text class="chip-text">{{ chip.label }}</text>
        <text class="chip-close">x</text>
      </view>
    </scroll-view>
    <view v-if="chips.length > 0" class="filter-clear" @click="$emit('clearAll')">
      <text>清除</text>
    </view>
  </view>
</template>

<script setup>
defineProps({
  chips: { type: Array, default: () => [] },
  showInput: { type: Boolean, default: false },
});

defineEmits(['removeChip', 'clearAll']);
</script>

<style scoped>
.filter-bar {
  display: flex;
  align-items: center;
  padding: 16rpx 24rpx;
  background: #fff;
  border-bottom: 1rpx solid #f0f0f0;
}
.filter-chips {
  flex: 1;
  white-space: nowrap;
  display: flex;
  gap: 12rpx;
}
.filter-chip {
  display: inline-flex;
  align-items: center;
  gap: 6rpx;
  background: #FFF3ED;
  border: 1rpx solid #FF6B35;
  border-radius: 28rpx;
  padding: 8rpx 20rpx;
  flex-shrink: 0;
}
.chip-text {
  font-size: 24rpx;
  color: #FF6B35;
}
.chip-close {
  font-size: 20rpx;
  color: #FF6B35;
  margin-left: 4rpx;
}
.filter-clear {
  padding: 8rpx 16rpx;
  flex-shrink: 0;
}
.filter-clear text {
  font-size: 24rpx;
  color: #999;
}
</style>
