<template>
  <view class="app">
    <router-view />
  </view>
</template>

<script setup>
import { onLaunch } from '@dcloudio/uni-app';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();

onLaunch(async () => {
  // Auto login as guest on app launch
  const token = uni.getStorageSync('accessToken');
  if (token) {
    try {
      await authStore.fetchProfile();
    } catch {
      authStore.logout();
      await authStore.guestLogin();
    }
  } else {
    await authStore.guestLogin();
  }
});
</script>

<style lang="scss">
@import '@/uni.scss';

page {
  background-color: #f5f5f5;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}
</style>
