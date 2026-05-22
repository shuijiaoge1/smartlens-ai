<template>
  <view class="nl-filter">
    <view class="nl-input-row">
      <input
        v-model="inputText"
        class="nl-input"
        placeholder='试试说"便宜点的"、"只看旗舰店"'
        :disabled="loading"
        @confirm="onConfirm"
      />
      <button
        class="nl-submit"
        :disabled="!inputText.trim() || loading"
        @click="onConfirm"
      >
        {{ loading ? '...' : '筛选' }}
      </button>
    </view>
    <view class="nl-suggestions" v-if="suggestions.length > 0 && !inputText">
      <text class="suggest-label">试试:</text>
      <text
        v-for="s in suggestions"
        :key="s"
        class="suggest-item"
        @click="onSuggestion(s)"
      >{{ s }}</text>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';

const props = defineProps({
  loading: { type: Boolean, default: false },
  suggestions: { type: Array, default: () => [] },
});

const emit = defineEmits(['apply']);
const inputText = ref('');

function onConfirm() {
  if (!inputText.value.trim()) return;
  emit('apply', inputText.value.trim());
}

function onSuggestion(text) {
  inputText.value = text;
  emit('apply', text);
}

function clear() {
  inputText.value = '';
}
</script>

<style scoped>
.nl-filter {
  padding: 16rpx 24rpx;
  background: #fff;
}
.nl-input-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
}
.nl-input {
  flex: 1;
  height: 72rpx;
  background: #f5f5f5;
  border-radius: 36rpx;
  padding: 0 28rpx;
  font-size: 28rpx;
}
.nl-submit {
  width: 120rpx;
  height: 72rpx;
  background: #FF6B35;
  color: #fff;
  border-radius: 36rpx;
  font-size: 26rpx;
  border: none;
  line-height: 72rpx;
  text-align: center;
  padding: 0;
}
.nl-submit[disabled] {
  background: #ccc;
}
.nl-suggestions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12rpx;
  margin-top: 12rpx;
}
.suggest-label {
  font-size: 24rpx;
  color: #999;
}
.suggest-item {
  font-size: 24rpx;
  color: #FF6B35;
  background: #FFF3ED;
  padding: 6rpx 16rpx;
  border-radius: 20rpx;
}
</style>
