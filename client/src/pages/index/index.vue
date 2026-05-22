<template>
  <view class="home-page">
    <!-- Hero Section -->
    <view class="hero-section">
      <view class="hero-bg" />
      <text class="hero-title">AI 智能识物比价</text>
      <text class="hero-subtitle">一拍即知，全网比价</text>
      <view class="hero-actions">
        <button class="action-btn camera-btn" @click="goToCamera">
          <text class="btn-icon">&#x1F4F7;</text>
          <text class="btn-text">拍照识物</text>
        </button>
        <button class="action-btn album-btn" @click="goToAlbum">
          <text class="btn-icon">&#x1F5BC;</text>
          <text class="btn-text">相册选图</text>
        </button>
      </view>
    </view>

    <!-- Recent Searches -->
    <view class="section" v-if="searchHistory.length > 0">
      <view class="section-header">
        <text class="section-title">最近搜索</text>
        <text class="section-action" @click="clearHistory">清空</text>
      </view>
      <scroll-view scroll-x class="history-scroll">
        <view
          v-for="(item, idx) in searchHistory"
          :key="idx"
          class="history-card"
          @click="goToResults(item)"
        >
          <image
            :src="item.imageUrl || defaultImg"
            mode="aspectFill"
            class="history-thumb"
          />
          <text class="history-text">{{ item.recognizedProduct?.title || '历史搜索' }}</text>
        </view>
      </scroll-view>
    </view>

    <!-- Features -->
    <view class="section">
      <view class="section-header">
        <text class="section-title">核心功能</text>
      </view>
      <view class="feature-grid">
        <view class="feature-item" v-for="f in features" :key="f.title">
          <text class="feature-icon">{{ f.icon }}</text>
          <text class="feature-title">{{ f.title }}</text>
          <text class="feature-desc">{{ f.desc }}</text>
        </view>
      </view>
    </view>

    <!-- How it works -->
    <view class="section">
      <view class="section-header">
        <text class="section-title">使用步骤</text>
      </view>
      <view class="steps">
        <view class="step-item" v-for="(s, i) in steps" :key="i">
          <view class="step-num">{{ i + 1 }}</view>
          <view class="step-content">
            <text class="step-title">{{ s.title }}</text>
            <text class="step-desc">{{ s.desc }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { useSearchStore } from '@/stores/search';
import { useImageCapture } from '@/composables/useImageCapture';

const searchStore = useSearchStore();
const { captureFromAlbum } = useImageCapture();

const defaultImg = '/static/images/placeholder.png';

const searchHistory = computed(() => searchStore.searchHistory.slice(0, 5));

const features = [
  { icon: '📷', title: 'AI拍照识别', desc: '拍摄商品自动识别品类属性' },
  { icon: '💰', title: '全网比价', desc: '淘宝/京东/拼多多价格对比' },
  { icon: '📊', title: '价格趋势', desc: '历史价格一图了然' },
  { icon: '🔍', title: '智能筛选', desc: '自然语言筛选商品' },
];

const steps = [
  { title: '拍摄商品', desc: '对准商品拍照，AI自动识别' },
  { title: '智能匹配', desc: '自动匹配全平台相似商品' },
  { title: '价格对比', desc: '查看各平台价格和优惠信息' },
  { title: '智能筛选', desc: '说出你的需求，AI帮你筛选' },
];

function goToCamera() {
  uni.navigateTo({ url: '/pages/camera/index?mode=camera' });
}

async function goToAlbum() {
  try {
    await captureFromAlbum();
    uni.navigateTo({ url: '/pages/camera/index?mode=preview' });
  } catch (err) {
    uni.showToast({ title: err.message, icon: 'none' });
  }
}

function goToResults(item) {
  uni.navigateTo({ url: '/pages/results/index' });
}

function clearHistory() {
  searchStore.searchHistory = [];
}
</script>

<style scoped>
.home-page {
  min-height: 100vh;
  padding-bottom: 40rpx;
}
.hero-section {
  position: relative;
  padding: 80rpx 32rpx 64rpx;
  overflow: hidden;
}
.hero-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, #FF6B35 0%, #FF8C60 50%, #FFA040 100%);
}
.hero-title {
  position: relative;
  display: block;
  color: #fff;
  font-size: 48rpx;
  font-weight: 700;
  text-align: center;
  margin-bottom: 12rpx;
}
.hero-subtitle {
  position: relative;
  display: block;
  color: rgba(255,255,255,0.9);
  font-size: 28rpx;
  text-align: center;
  margin-bottom: 48rpx;
}
.hero-actions {
  position: relative;
  display: flex;
  justify-content: center;
  gap: 32rpx;
}
.action-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
  width: 220rpx;
  height: 180rpx;
  background: rgba(255,255,255,0.95);
  border-radius: 24rpx;
  border: none;
  justify-content: center;
  padding: 0;
  box-shadow: 0 8rpx 24rpx rgba(0,0,0,0.1);
}
.btn-icon {
  font-size: 56rpx;
}
.btn-text {
  font-size: 28rpx;
  color: #FF6B35;
  font-weight: 500;
}

.section {
  margin: 32rpx 24rpx;
}
.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}
.section-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #1a1a1a;
}
.section-action {
  font-size: 26rpx;
  color: #999;
}

.history-scroll {
  white-space: nowrap;
}
.history-card {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
  margin-right: 24rpx;
  width: 160rpx;
}
.history-thumb {
  width: 140rpx;
  height: 140rpx;
  border-radius: 16rpx;
  background: #f5f5f5;
}
.history-text {
  font-size: 22rpx;
  color: #666;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 140rpx;
}

.feature-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20rpx;
}
.feature-item {
  background: #fff;
  border-radius: 16rpx;
  padding: 32rpx 24rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}
.feature-icon {
  font-size: 44rpx;
}
.feature-title {
  font-size: 28rpx;
  font-weight: 500;
  color: #1a1a1a;
}
.feature-desc {
  font-size: 24rpx;
  color: #999;
  text-align: center;
}

.steps {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
}
.step-item {
  display: flex;
  align-items: flex-start;
  gap: 20rpx;
  padding: 20rpx 0;
}
.step-item + .step-item {
  border-top: 1rpx solid #f5f5f5;
}
.step-num {
  width: 48rpx;
  height: 48rpx;
  background: #FF6B35;
  color: #fff;
  border-radius: 50%;
  text-align: center;
  line-height: 48rpx;
  font-size: 24rpx;
  font-weight: 600;
  flex-shrink: 0;
}
.step-title {
  font-size: 28rpx;
  color: #1a1a1a;
  font-weight: 500;
  display: block;
  margin-bottom: 4rpx;
}
.step-desc {
  font-size: 24rpx;
  color: #999;
}
</style>
