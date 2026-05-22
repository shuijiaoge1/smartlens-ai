<template>
  <view class="profile-page">
    <!-- User Card -->
    <view class="user-card">
      <view class="avatar-section">
        <image
          :src="authStore.user?.avatarUrl || defaultAvatar"
          mode="aspectFill"
          class="avatar"
        />
        <view class="user-info">
          <text class="nickname">{{ authStore.nickname }}</text>
          <text class="role-badge" :class="authStore.isGuest ? 'guest' : 'user'">
            {{ authStore.isGuest ? '游客' : '正式用户' }}
          </text>
        </view>
      </view>
      <view class="stats-row">
        <view class="stat-item">
          <text class="stat-value">{{ authStore.credits }}</text>
          <text class="stat-label">剩余次数</text>
        </view>
        <view class="stat-item">
          <text class="stat-value">{{ favoritesCount }}</text>
          <text class="stat-label">收藏商品</text>
        </view>
        <view class="stat-item">
          <text class="stat-value">{{ searchCount }}</text>
          <text class="stat-label">历史搜索</text>
        </view>
      </view>
      <button v-if="authStore.isGuest" class="login-btn" @click="goToLogin">
        登录/注册 解锁更多次数
      </button>
    </view>

    <!-- Menu List -->
    <view class="menu-section">
      <view class="menu-item" @click="goToFavorites">
        <text class="menu-icon">&#x2764;</text>
        <text class="menu-title">我的收藏</text>
        <text class="menu-arrow">></text>
      </view>
      <view class="menu-item" @click="goToHistory">
        <text class="menu-icon">&#x1F50D;</text>
        <text class="menu-title">搜索历史</text>
        <text class="menu-arrow">></text>
      </view>
      <view class="menu-item" @click="shareApp">
        <text class="menu-icon">&#x1F4E4;</text>
        <text class="menu-title">分享给朋友</text>
        <text class="menu-arrow">></text>
      </view>
      <view class="menu-item" @click="showAbout">
        <text class="menu-icon">&#x2139;</text>
        <text class="menu-title">关于我们</text>
        <text class="menu-arrow">></text>
      </view>
    </view>

    <view class="menu-section">
      <view class="menu-item" @click="goToSettings">
        <text class="menu-icon">&#x2699;</text>
        <text class="menu-title">设置</text>
        <text class="menu-arrow">></text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useSearchStore } from '@/stores/search';
import { useFavoritesStore } from '@/stores/favorites';

const authStore = useAuthStore();
const searchStore = useSearchStore();
const favoritesStore = useFavoritesStore();

const defaultAvatar = '/static/images/default-avatar.png';

const favoritesCount = computed(() => favoritesStore.items.length);
const searchCount = computed(() => searchStore.searchHistory.length);

function goToLogin() {
  uni.navigateTo({ url: '/pages/login/index' });
}

function goToFavorites() {
  uni.switchTab({ url: '/pages/favorites/index' });
}

function goToHistory() {
  uni.showToast({ title: '功能开发中', icon: 'none' });
}

function shareApp() {
  // #ifdef MP-WEIXIN
  // WeChat share
  // #endif
  uni.showToast({ title: '暂不支持分享', icon: 'none' });
}

function showAbout() {
  uni.showModal({
    title: '关于 SmartLens AI',
    content: 'AI智能识物比价助手 v1.0.0\n拍照识物，全网比价，帮你找到最具性价比的商品。',
    showCancel: false,
  });
}

function goToSettings() {
  uni.showToast({ title: '功能开发中', icon: 'none' });
}
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  background: #f5f5f5;
}
.user-card {
  background: linear-gradient(135deg, #FF6B35 0%, #FF8C60 100%);
  padding: 48rpx 32rpx 40rpx;
  margin-bottom: 24rpx;
}
.avatar-section {
  display: flex;
  align-items: center;
  gap: 24rpx;
  margin-bottom: 32rpx;
}
.avatar {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background: rgba(255,255,255,0.3);
  border: 4rpx solid rgba(255,255,255,0.5);
}
.nickname {
  font-size: 36rpx;
  font-weight: 600;
  color: #fff;
  display: block;
  margin-bottom: 8rpx;
}
.role-badge {
  display: inline-block;
  padding: 4rpx 16rpx;
  border-radius: 20rpx;
  font-size: 22rpx;
}
.role-badge.guest {
  background: rgba(255,255,255,0.3);
  color: #fff;
}
.role-badge.user {
  background: #07C160;
  color: #fff;
}
.stats-row {
  display: flex;
  justify-content: space-around;
}
.stat-item {
  text-align: center;
}
.stat-value {
  display: block;
  font-size: 40rpx;
  font-weight: 700;
  color: #fff;
}
.stat-label {
  font-size: 24rpx;
  color: rgba(255,255,255,0.8);
}
.login-btn {
  margin-top: 32rpx;
  background: #fff;
  color: #FF6B35;
  border-radius: 40rpx;
  font-size: 28rpx;
  border: none;
  height: 80rpx;
  line-height: 80rpx;
  font-weight: 500;
}

.menu-section {
  background: #fff;
  margin: 0 24rpx 24rpx;
  border-radius: 16rpx;
  overflow: hidden;
}
.menu-item {
  display: flex;
  align-items: center;
  padding: 28rpx 24rpx;
  border-bottom: 1rpx solid #f5f5f5;
}
.menu-item:last-child {
  border-bottom: none;
}
.menu-icon {
  font-size: 36rpx;
  margin-right: 20rpx;
}
.menu-title {
  flex: 1;
  font-size: 30rpx;
  color: #1a1a1a;
}
.menu-arrow {
  font-size: 28rpx;
  color: #ccc;
}
</style>
