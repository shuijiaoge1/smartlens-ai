import { ref } from 'vue';
import { useCameraStore } from '@/stores/camera';
import { uploadApi } from '@/api/endpoints';

export function useImageCapture() {
  const cameraStore = useCameraStore();
  const isProcessing = ref(false);
  const error = ref(null);

  async function captureFromCamera() {
    return new Promise((resolve, reject) => {
      uni.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['camera'],
        success: async (res) => {
          const filePath = res.tempFilePaths[0];

          // Compress
          try {
            const compressed = await compressImage(filePath);
            cameraStore.setCapturedImage(compressed);
            resolve(compressed);
          } catch (err) {
            reject(err);
          }
        },
        fail: (err) => {
          reject(new Error(err.errMsg || '拍照失败'));
        },
      });
    });
  }

  async function captureFromAlbum() {
    return new Promise((resolve, reject) => {
      uni.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album'],
        success: async (res) => {
          const filePath = res.tempFilePaths[0];
          try {
            const compressed = await compressImage(filePath);
            cameraStore.setCapturedImage(compressed);
            resolve(compressed);
          } catch (err) {
            reject(err);
          }
        },
        fail: (err) => {
          reject(new Error(err.errMsg || '选择图片失败'));
        },
      });
    });
  }

  function compressImage(filePath) {
    return new Promise((resolve) => {
      // #ifdef H5
      // uni.compressImage not available on H5, return original
      resolve({ path: filePath, width: 0, height: 0 });
      // #endif
      // #ifndef H5
      uni.compressImage({
        src: filePath,
        quality: 85,
        maxWidth: 1920,
        maxHeight: 1920,
        success: (res) => {
          resolve({
            path: res.tempFilePath,
            width: 0,
            height: 0,
          });
        },
        fail: () => {
          resolve({ path: filePath, width: 0, height: 0 });
        },
      });
      // #endif
    });
  }

  async function uploadImage(onProgress) {
    if (!cameraStore.capturedImage) {
      throw new Error('请先拍摄或选择图片');
    }

    isProcessing.value = true;
    error.value = null;
    cameraStore.setUploading(0);

    try {
      let result;
      // #ifdef H5
      result = await uploadViaFetch(cameraStore.capturedImage.path, (progress) => cameraStore.setUploading(progress));
      // #endif
      // #ifndef H5
      result = await uploadApi.uploadImage(
        cameraStore.capturedImage.path,
        (progress) => cameraStore.setUploading(progress),
      );
      // #endif
      cameraStore.setUploadResult(result);
      return result;
    } catch (err) {
      error.value = err.message;
      throw err;
    } finally {
      isProcessing.value = false;
    }
  }

  // H5: use fetch + FormData for reliable upload
  async function uploadViaFetch(filePath, onProgress) {
    const token = uni.getStorageSync('accessToken');

    // Convert blob URL or path to a File/Blob
    const response = await fetch(filePath);
    const blob = await response.blob();

    const formData = new FormData();
    const ext = blob.type === 'image/png' ? 'png' : 'jpg';
    formData.append('file', blob, `capture.${ext}`);

    // Simulate progress since fetch doesn't support native progress events
    if (onProgress) onProgress(30);

    const res = await fetch('/api/upload/image', {
      method: 'POST',
      headers: {
        Authorization: token ? `Bearer ${token}` : '',
      },
      body: formData,
    });

    if (onProgress) onProgress(80);

    if (!res.ok) {
      throw new Error(`上传失败 (${res.status})`);
    }

    const data = await res.json();
    if (data.code !== 0) {
      throw new Error(data.message || '上传失败');
    }

    if (onProgress) onProgress(100);
    return data.data;
  }

  function clearImage() {
    cameraStore.clearImage();
    error.value = null;
  }

  return {
    isProcessing,
    error,
    captureFromCamera,
    captureFromAlbum,
    uploadImage,
    clearImage,
  };
}
