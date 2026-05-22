<template>
  <view class="favorites-page">
    <view class="page-header">
      <text class="header-title">我的收藏</text>
      <text class="header-count" v-if="favoritesStore.items.length > 0">
        {{ favoritesStore.items.length }} 件商品
      </text>
    </view>

    <Skeleton v-if="favoritesStore.loading" :count="3" />

    <EmptyState
      v-else-if="favoritesStore.items.length === 0"
      icon="/static/images/empty-favorites.png"
      title="暂无收藏"
      description="去拍照识物，收藏喜欢的商品吧"
      actionText="去拍照"
      @action="goToCamera"
    />

    <view v-else class="fav-list">
      <view
        v-for="item in favoritesStore.items"
        :key="item"
        class="fav-item"
        @click="viewDetail(item)"
      >
        <text class="fav-id">{{ item }}</text>
        <button class="remove-btn" @click.stop="removeItem(item)">取消收藏</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { onShow } from '@dcloudio/uni-app';
import { useFavoritesStore } from '@/stores/favorites';
import Skeleton from '@/components/common/Skeleton.vue';
import EmptyState from '@/components/common/EmptyState.vue';

const favoritesStore = useFavoritesStore();

onShow(() => {
  favoritesStore.fetchFavorites();
});

function goToCamera() {
  uni.switchTab({ url: '/pages/index/index' });
}

function viewDetail(item) {
  uni.navigateTo({ url: '/pages/product/index?productId=' + item });
}

async function removeItem(productId) {
  await favoritesStore.removeFavorite(productId);
  uni.showToast({ title: '已取消收藏', icon: 'none' });
}
</script>

<style scoped>
.favorites-page {
  min-height: 100vh;
  background: #f5f5f5;
}
.page-header {
  background: #FF6B35;
  padding: 24rpx 32rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.header-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #fff;
}
.header-count {
  font-size: 26rpx;
  color: rgba(255,255,255,0.8);
}
.fav-list {
  padding: 24rpx;
}
.fav-item {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16rpx;
}
.fav-id {
  font-size: 28rpx;
  color: #333;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.remove-btn {
  width: 140rpx;
  height: 56rpx;
  background: #f5f5f5;
  color: #999;
  border-radius: 28rpx;
  font-size: 24rpx;
  border: none;
  line-height: 56rpx;
  padding: 0;
  flex-shrink: 0;
  margin-left: 16rpx;
}
</style>
