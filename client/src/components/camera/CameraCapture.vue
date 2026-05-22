<template>
  <view class="camera-capture">
    <view class="camera-preview">
      <!-- APP native camera -->
      <!-- #ifdef APP-PLUS -->
      <camera
        v-if="showCamera"
        device-position="back"
        flash="auto"
        class="camera-view"
        @error="onCameraError"
      />
      <view v-else class="camera-placeholder">
        <text class="placeholder-text">相机不可用</text>
      </view>
      <!-- #endif -->
      <!-- #ifndef APP-PLUS -->
      <view class="camera-placeholder-h5">
        <text class="h5-icon">📷</text>
        <text class="h5-title">拍照识物</text>
        <text class="h5-hint">点击下方按钮拍照或从相册选择</text>
      </view>
      <!-- #endif -->
    </view>

    <view class="camera-controls">
      <view class="control-btn album-btn" @click="$emit('chooseAlbum')">
        <text class="btn-icon">📁</text>
        <text class="btn-label">相册</text>
      </view>

      <view class="control-btn capture-btn" @click="takePhoto">
        <view class="capture-ring">
          <view class="capture-inner" />
        </view>
      </view>

      <view class="control-btn placeholder-btn" />
    </view>

    <view class="tips">
      <text>将商品置于取景框内，AI自动识别</text>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';

const showCamera = ref(true);

const emit = defineEmits(['capture', 'chooseAlbum']);

function takePhoto() {
  // #ifdef APP-PLUS
  const cameraContext = uni.createCameraContext();
  cameraContext.takePhoto({
    quality: 'high',
    success: (res) => {
      emit('capture', res.tempImagePath);
    },
    fail: (err) => {
      console.error('Take photo failed:', err);
    },
  });
  // #endif

  // #ifndef APP-PLUS
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['camera'],
    success: (res) => {
      emit('capture', res.tempFilePaths[0]);
    },
    fail: (err) => {
      console.error('Choose image failed:', err);
    },
  });
  // #endif
}

function onCameraError(err) {
  console.error('Camera error:', err);
  showCamera.value = false;
}
</script>

<style scoped>
.camera-capture {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: #000;
  display: flex;
  flex-direction: column;
}
.camera-preview {
  flex: 1;
  position: relative;
}
.camera-view {
  width: 100%;
  height: 100%;
}
.camera-placeholder {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}
.placeholder-text {
  color: #666;
  font-size: 32rpx;
}
.camera-placeholder-h5 {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
}
.h5-icon {
  font-size: 120rpx;
}
.h5-title {
  color: #fff;
  font-size: 40rpx;
  font-weight: 600;
}
.h5-hint {
  color: rgba(255,255,255,0.5);
  font-size: 26rpx;
}
.camera-controls {
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding: 48rpx 0 80rpx;
}
.control-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}
.btn-icon {
  font-size: 48rpx;
}
.btn-label {
  font-size: 24rpx;
  color: #fff;
}
.capture-btn {
  width: 140rpx;
  height: 140rpx;
}
.capture-ring {
  width: 140rpx;
  height: 140rpx;
  border-radius: 50%;
  border: 6rpx solid #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}
.capture-inner {
  width: 110rpx;
  height: 110rpx;
  border-radius: 50%;
  background: #fff;
}
.tips {
  position: absolute;
  top: 120rpx;
  left: 0;
  right: 0;
  text-align: center;
}
.tips text {
  color: rgba(255,255,255,0.8);
  font-size: 28rpx;
  background: rgba(0,0,0,0.3);
  padding: 12rpx 32rpx;
  border-radius: 32rpx;
}
</style>
