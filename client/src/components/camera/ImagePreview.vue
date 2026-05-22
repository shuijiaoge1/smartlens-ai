<template>
  <view class="image-preview">
    <view class="preview-header">
      <text class="back-btn" @click="$emit('retake')">重拍</text>
      <text class="preview-title">确认图片</text>
      <text class="confirm-btn" @click="$emit('confirm')">使用</text>
    </view>
    <view class="preview-body">
      <image
        :src="imagePath"
        mode="aspectFit"
        class="preview-image"
      />
    </view>
    <view class="preview-footer">
      <text class="hint-text">请确保商品清晰可见，光线充足</text>
    </view>
  </view>
</template>

<script setup>
defineProps({
  imagePath: { type: String, required: true },
});

defineEmits(['retake', 'confirm']);
</script>

<style scoped>
.image-preview {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: #000;
  display: flex;
  flex-direction: column;
}
.preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 32rpx;
  padding-top: calc(44px + 24rpx);
}
.back-btn {
  color: #fff;
  font-size: 30rpx;
}
.preview-title {
  color: #fff;
  font-size: 32rpx;
  font-weight: 500;
}
.confirm-btn {
  color: #FF6B35;
  font-size: 30rpx;
  font-weight: 500;
}
.preview-body {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24rpx;
}
.preview-image {
  width: 100%;
  max-height: 80vh;
  border-radius: 12rpx;
}
.preview-footer {
  text-align: center;
  padding: 32rpx;
}
.hint-text {
  color: rgba(255,255,255,0.6);
  font-size: 26rpx;
}
</style>
