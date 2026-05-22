<template>
  <view class="camera-page">
    <!-- Camera view or preview -->
    <CameraCapture
      v-if="mode === 'camera'"
      @capture="onCapture"
      @chooseAlbum="onChooseAlbum"
    />
    <ImagePreview
      v-else-if="mode === 'preview' && capturedImage"
      :imagePath="capturedImage.path"
      @retake="mode = 'camera'"
      @confirm="onConfirm"
    />

    <!-- Uploading overlay -->
    <view class="uploading-overlay" v-if="isUploading">
      <view class="uploading-card">
        <text class="uploading-title">正在识别商品...</text>
        <view class="progress-bar">
          <view class="progress-fill" :style="{ width: uploadProgress + '%' }" />
        </view>
        <text class="uploading-hint">{{ uploadProgress }}%</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import CameraCapture from '@/components/camera/CameraCapture.vue';
import ImagePreview from '@/components/camera/ImagePreview.vue';
import { useImageCapture } from '@/composables/useImageCapture';
import { useCameraStore } from '@/stores/camera';

const mode = ref('camera');
const isUploading = ref(false);

const { captureFromAlbum, uploadImage } = useImageCapture();
const cameraStore = useCameraStore();

const capturedImage = computed(() => cameraStore.capturedImage);
const uploadProgress = computed(() => cameraStore.uploadProgress);

onLoad((options) => {
  if (options?.mode === 'preview') {
    mode.value = 'preview';
  }
});

function onCapture(imagePath) {
  if (imagePath) {
    cameraStore.setCapturedImage({ path: imagePath });
  }
  // For non-native, the capture triggers uni.chooseImage via composable
  mode.value = 'preview';
}

async function onChooseAlbum() {
  try {
    await captureFromAlbum();
    mode.value = 'preview';
  } catch (err) {
    uni.showToast({ title: err.message, icon: 'none' });
  }
}

async function onConfirm() {
  isUploading.value = true;
  try {
    const result = await uploadImage();
    // Navigate to results page with the image for search
    uni.redirectTo({
      url: `/pages/results/index?imageId=${result.imageId}`,
    });
  } catch (err) {
    uni.showToast({ title: err.message || '上传失败', icon: 'none' });
    isUploading.value = false;
  }
}
</script>

<style scoped>
.camera-page {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}
.uploading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.uploading-card {
  background: #fff;
  border-radius: 24rpx;
  padding: 48rpx 56rpx;
  text-align: center;
  min-width: 400rpx;
}
.uploading-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1a1a1a;
  display: block;
  margin-bottom: 32rpx;
}
.progress-bar {
  width: 100%;
  height: 12rpx;
  background: #f0f0f0;
  border-radius: 6rpx;
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #FF6B35, #FFA040);
  border-radius: 6rpx;
  transition: width 0.3s;
}
.uploading-hint {
  display: block;
  margin-top: 16rpx;
  font-size: 26rpx;
  color: #999;
}
</style>
