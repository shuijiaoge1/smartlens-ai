<template>
  <view class="product-page" v-if="product">
    <scroll-view scroll-y class="product-scroll">
      <!-- Product Image -->
      <view class="product-image-section">
        <image
          :src="product.imageUrl || defaultImg"
          mode="aspectFill"
          class="product-hero-image"
        />
      </view>

      <!-- Basic Info -->
      <view class="product-info-section">
        <text class="product-title">{{ product.title }}</text>
        <view class="product-meta">
          <text class="platform-badge" :class="'platform-' + product.platform">
            {{ platformName }}
          </text>
          <text class="shop-name" v-if="product.shopName">{{ product.shopName }}</text>
        </view>
      </view>

      <!-- Price Section -->
      <view class="price-section-card">
        <view class="current-price-row">
          <view class="price-main">
            <text class="price-label">到手价</text>
            <text class="price-amount">¥{{ effectivePrice }}</text>
          </view>
          <view class="price-extra" v-if="product.originalPrice && product.originalPrice > product.price">
            <text class="original-price">原价 ¥{{ product.originalPrice }}</text>
            <text class="coupon-badge" v-if="product.couponAmount > 0">
              券减{{ product.couponAmount }}元
            </text>
          </view>
        </view>
        <view class="price-actions">
          <button class="buy-btn" @click="openProductUrl">去购买</button>
          <button class="fav-btn" :class="{ favorited: isFav }" @click="toggleFavorite">
            {{ isFav ? '已收藏' : '收藏' }}
          </button>
        </view>
      </view>

      <!-- Price History Chart -->
      <PriceChart
        :chartData="chartData"
        :trendInfo="trendInfo"
        :isLoading="chartLoading"
        :selectedPeriod="selectedPeriod"
        :periods="periods"
        @changePeriod="changePeriod"
      />

      <!-- Platform Comparison -->
      <view class="comparison-section" v-if="platformPrices.length > 0">
        <text class="section-title">全平台比价</text>
        <view class="comparison-list">
          <view
            v-for="(p, idx) in platformPrices"
            :key="idx"
            class="comparison-item"
          >
            <view class="comp-left">
              <text class="comp-platform" :class="'text-' + p.platform">
                {{ platformNames[p.platform] || p.platform }}
              </text>
              <text class="comp-shop">{{ p.shopName }}</text>
            </view>
            <view class="comp-center">
              <text class="comp-price">¥{{ p.price }}</text>
              <text class="comp-coupon" v-if="p.couponAmount > 0">
                券减{{ p.couponAmount }}
              </text>
            </view>
            <button class="comp-buy-btn" @click="openUrl(p.productUrl)">购买</button>
          </view>
        </view>
      </view>

      <!-- Similar Products -->
      <view class="similar-section" v-if="similarProducts.length > 0">
        <text class="section-title">相似商品推荐</text>
        <scroll-view scroll-x class="similar-scroll">
          <view
            v-for="(s, idx) in similarProducts"
            :key="idx"
            class="similar-card"
            @click="viewProduct(s)"
          >
            <image
              :src="s.thumbnailUrl || s.imageUrls?.[0] || defaultImg"
              mode="aspectFill"
              class="similar-thumb"
            />
            <text class="similar-price">¥{{ s.price || '--' }}</text>
          </view>
        </scroll-view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { usePriceChart } from '@/composables/usePriceChart';
import { useFavoritesStore } from '@/stores/favorites';
import PriceChart from '@/components/results/PriceChart.vue';

const product = ref(null);
const platformPrices = ref([]);
const similarProducts = ref([]);
const chartLoading = ref(false);
const chartData = ref(null);
const trendInfo = ref(null);
const selectedPeriod = ref(90);

const {
  periods,
  fetchHistory,
  changePeriod,
  getChartData,
  getTrendInfo,
} = usePriceChart();

const favoritesStore = useFavoritesStore();
const defaultImg = '/static/images/product-placeholder.png';

const platformNames = { taobao: '淘宝', jd: '京东', pdd: '拼多多' };

const platformName = computed(() => platformNames[product.value?.platform] || '');

const effectivePrice = computed(() => {
  if (!product.value) return '--';
  const p = product.value.price || 0;
  const c = product.value.couponAmount || 0;
  return Math.max(0, p - c).toFixed(2);
});

const isFav = computed(() => {
  if (!product.value) return false;
  return favoritesStore.isFavorite(product.value.productId || product.value.externalId);
});

onLoad(async (options) => {
  try {
    if (options?.platformPrice) {
      const p = JSON.parse(decodeURIComponent(options.platformPrice));
      product.value = p;

      // Fetch price history
      if (p.productId) {
        chartLoading.value = true;
        const history = await fetchHistory(p.productId);
        chartData.value = getChartData(history);
        trendInfo.value = getTrendInfo(history?.stats);
        chartLoading.value = false;
      }

      // Build platform comparison from the item
      platformPrices.value = [p];
    }
  } catch (err) {
    console.error('Product page init error:', err);
  }
});

function toggleFavorite() {
  const id = product.value?.productId || product.value?.externalId;
  if (!id) return;
  if (isFav.value) {
    favoritesStore.removeFavorite(id);
    uni.showToast({ title: '已取消收藏', icon: 'none' });
  } else {
    favoritesStore.addFavorite(id);
    uni.showToast({ title: '已收藏', icon: 'success' });
  }
}

function openProductUrl() {
  const url = product.value?.productUrl || product.value?.affiliateUrl;
  if (url) openUrl(url);
}

function openUrl(url) {
  // #ifdef H5
  window.open(url, '_blank');
  // #endif
  // #ifdef APP-PLUS
  plus.runtime.openURL(url);
  // #endif
  // #ifdef MP
  uni.setClipboardData({ data: url, success: () => {
    uni.showToast({ title: '链接已复制', icon: 'none' });
  }});
  // #endif
}

function viewProduct(item) {
  uni.navigateTo({
    url: `/pages/product/index?platformPrice=${encodeURIComponent(JSON.stringify(item))}`,
  });
}
</script>

<style scoped>
.product-page {
  min-height: 100vh;
  background: #f5f5f5;
}
.product-scroll {
  height: 100vh;
}
.product-image-section {
  width: 100%;
  height: 500rpx;
  background: #fff;
}
.product-hero-image {
  width: 100%;
  height: 100%;
}
.product-info-section {
  background: #fff;
  padding: 24rpx;
  margin-top: -16rpx;
  border-radius: 24rpx 24rpx 0 0;
}
.product-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #1a1a1a;
  line-height: 1.5;
}
.product-meta {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-top: 16rpx;
}
.platform-badge {
  padding: 4rpx 16rpx;
  border-radius: 6rpx;
  font-size: 24rpx;
  color: #fff;
}
.platform-taobao { background: #FF5000; }
.platform-jd { background: #E2231A; }
.platform-pdd { background: #E02E24; }
.shop-name {
  font-size: 26rpx;
  color: #999;
}

.price-section-card {
  background: #fff;
  margin: 16rpx 0;
  padding: 24rpx;
}
.current-price-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
}
.price-main {
  display: flex;
  align-items: baseline;
  gap: 8rpx;
}
.price-label {
  font-size: 26rpx;
  color: #999;
}
.price-amount {
  font-size: 56rpx;
  font-weight: 700;
  color: #FA5151;
}
.price-extra {
  text-align: right;
}
.original-price {
  display: block;
  font-size: 26rpx;
  color: #999;
  text-decoration: line-through;
}
.coupon-badge {
  display: inline-block;
  margin-top: 4rpx;
  font-size: 22rpx;
  color: #FA5151;
  background: #FFF0F0;
  padding: 2rpx 12rpx;
  border-radius: 4rpx;
}
.price-actions {
  display: flex;
  gap: 20rpx;
  margin-top: 24rpx;
}
.buy-btn {
  flex: 1;
  height: 80rpx;
  background: linear-gradient(135deg, #FF6B35, #FF8C60);
  color: #fff;
  border-radius: 40rpx;
  font-size: 30rpx;
  border: none;
  line-height: 80rpx;
}
.fav-btn {
  width: 160rpx;
  height: 80rpx;
  background: #f5f5f5;
  color: #666;
  border-radius: 40rpx;
  font-size: 28rpx;
  border: none;
  line-height: 80rpx;
}
.fav-btn.favorited {
  background: #FFF3ED;
  color: #FF6B35;
}

.comparison-section {
  background: #fff;
  margin: 16rpx 0;
  padding: 24rpx;
}
.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1a1a1a;
  display: block;
  margin-bottom: 20rpx;
}
.comparison-item {
  display: flex;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
}
.comp-left {
  flex: 1;
}
.comp-platform {
  font-size: 26rpx;
  font-weight: 500;
  display: block;
}
.text-taobao { color: #FF5000; }
.text-jd { color: #E2231A; }
.text-pdd { color: #E02E24; }
.comp-shop {
  font-size: 22rpx;
  color: #999;
}
.comp-center {
  text-align: right;
  margin-right: 20rpx;
}
.comp-price {
  font-size: 32rpx;
  font-weight: 600;
  color: #FA5151;
  display: block;
}
.comp-coupon {
  font-size: 22rpx;
  color: #FA5151;
}
.comp-buy-btn {
  width: 120rpx;
  height: 60rpx;
  background: #FF6B35;
  color: #fff;
  border-radius: 30rpx;
  font-size: 26rpx;
  border: none;
  line-height: 60rpx;
  padding: 0;
}

.similar-section {
  background: #fff;
  margin: 16rpx 0;
  padding: 24rpx;
}
.similar-scroll {
  white-space: nowrap;
}
.similar-card {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
  margin-right: 20rpx;
  width: 180rpx;
}
.similar-thumb {
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  background: #f5f5f5;
}
.similar-price {
  font-size: 26rpx;
  color: #FA5151;
  font-weight: 500;
}
</style>
