import { defineStore } from 'pinia';

export const useCameraStore = defineStore('camera', {
  state: () => ({
    capturedImage: null,      // { path, width, height }
    uploadedImageId: null,
    uploadedImageUrl: null,
    thumbnailUrl: null,
    isCapturing: false,
    isUploading: false,
    uploadProgress: 0,
  }),

  actions: {
    setCapturedImage(image) {
      this.capturedImage = image;
    },

    setUploadResult({ imageId, imageUrl, thumbnailUrl }) {
      this.uploadedImageId = imageId;
      this.uploadedImageUrl = imageUrl;
      this.thumbnailUrl = thumbnailUrl;
      this.isUploading = false;
      this.uploadProgress = 100;
    },

    setUploading(progress) {
      this.isUploading = true;
      this.uploadProgress = progress;
    },

    clearImage() {
      this.capturedImage = null;
      this.uploadedImageId = null;
      this.uploadedImageUrl = null;
      this.thumbnailUrl = null;
      this.isUploading = false;
      this.uploadProgress = 0;
    },
  },
});
