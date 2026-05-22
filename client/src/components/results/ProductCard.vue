<template>
  <view class="product-card" @click="$emit('click', item)">
    <!-- Header: Platform + Shop Type -->
    <view class="card-header">
      <view class="platform-badge" :class="'platform-' + item.platform">
        <text>{{ platformName }}</text>
      </view>
      <view class="shop-badge" v-if="item.shopType === 'flagship' || item.shopType === 'tmall'">
        <text>旗舰店</text>
      </view>
      <view class="shop-badge self" v-else-if="item.shopType === 'self_operated'">
        <text>自营</text>
      </view>
      <text class="shop-name">{{ item.shopName }}</text>
    </view>

    <!-- Body: Image + Info -->
    <view class="card-body">
      <image
        :src="item.imageUrl || defaultImage"
        mode="aspectFill"
        class="product-image"
        @error="onImageError"
      />
      <view class="product-info">
        <text class="product-title">{{ item.title }}</text>
        <view class="product-tags" v-if="item.couponAmount > 0">
          <text class="tag coupon">券减{{ item.couponAmount }}元</text>
        </view>
      </view>
    </view>

    <!-- Footer: Price + Sales -->
    <view class="card-footer">
      <view class="price-section">
        <text class="price-symbol">¥</text>
        <text class="price-value">{{ effectivePrice }}</text>
        <text class="price-original" v-if="item.originalPrice && item.originalPrice > item.price">
          ¥{{ item.originalPrice }}
        </text>
        <text class="price-discount" v-if="discount">
          {{ discount }}
        </text>
      </view>
      <view class="extra-info">
        <text class="sales" v-if="item.salesVolume">月销{{ formatSales(item.salesVolume) }}</text>
        <text class="shipping" v-if="item.shippingFee === 0">包邮</text>
        <text class="rating" v-if="item.sellerRating">★{{ item.sellerRating }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  item: { type: Object, required: true },
});

defineEmits(['click']);

const defaultImage = '/static/images/product-placeholder.png';

const platformNames = { taobao: '淘宝', jd: '京东', pdd: '拼多多' };

const platformName = computed(() => platformNames[props.item.platform] || props.item.platform);

const effectivePrice = computed(() => {
  const p = props.item.price || 0;
  const c = props.item.couponAmount || 0;
  return Math.max(0, p - c).toFixed(2);
});

const discount = computed(() => {
  if (!props.item.originalPrice || props.item.originalPrice <= props.item.price) return null;
  const d = Math.round((1 - props.item.price / props.item.originalPrice) * 100);
  return `${d}%`;
});

function formatSales(volume) {
  if (volume >= 10000) return (volume / 10000).toFixed(1) + '万';
  if (volume >= 1000) return (volume / 1000).toFixed(1) + '千';
  return volume.toString();
}

function onImageError(e) {
  // Fallback image handling
}
</script>

<style scoped>
.product-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin: 16rpx 24rpx;
  box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.06);
}
.card-header {
  display: flex;
  align-items: center;
  gap: 10rpx;
  margin-bottom: 16rpx;
}
.platform-badge {
  padding: 4rpx 12rpx;
  border-radius: 6rpx;
  font-size: 22rpx;
  color: #fff;
}
.platform-taobao { background: #FF5000; }
.platform-jd { background: #E2231A; }
.platform-pdd { background: #E02E24; }
.shop-badge {
  padding: 4rpx 10rpx;
  border-radius: 6rpx;
  background: #FFE8D6;
  font-size: 20rpx;
  color: #FF6B35;
}
.shop-badge.self {
  background: #FFEBEB;
  color: #E2231A;
}
.shop-name {
  font-size: 24rpx;
  color: #999;
  flex: 1;
  text-align: right;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.card-body {
  display: flex;
  gap: 20rpx;
}
.product-image {
  width: 200rpx;
  height: 200rpx;
  border-radius: 12rpx;
  background: #f5f5f5;
  flex-shrink: 0;
}
.product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.product-title {
  font-size: 28rpx;
  color: #1a1a1a;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.product-tags {
  display: flex;
  gap: 8rpx;
  margin-top: 8rpx;
}
.tag {
  padding: 4rpx 12rpx;
  border-radius: 6rpx;
  font-size: 22rpx;
}
.tag.coupon {
  background: #FFF0F0;
  color: #FA5151;
}
.card-footer {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-top: 16rpx;
}
.price-section {
  display: flex;
  align-items: baseline;
  gap: 6rpx;
}
.price-symbol {
  font-size: 26rpx;
  color: #FA5151;
  font-weight: 500;
}
.price-value {
  font-size: 40rpx;
  color: #FA5151;
  font-weight: 700;
}
.price-original {
  font-size: 24rpx;
  color: #999;
  text-decoration: line-through;
}
.price-discount {
  font-size: 22rpx;
  color: #FA5151;
  background: #FFF0F0;
  padding: 2rpx 8rpx;
  border-radius: 4rpx;
}
.extra-info {
  display: flex;
  gap: 12rpx;
  font-size: 22rpx;
  color: #999;
}
.shipping {
  color: #07C160;
}
.rating {
  color: #FF9500;
}
</style>
