<template>
  <view class="login-page">
    <view class="login-header">
      <text class="login-logo">SmartLens AI</text>
      <text class="login-slogan">登录解锁更多功能</text>
    </view>

    <view class="login-form">
      <!-- Phone Login -->
      <view class="login-tabs">
        <text
          class="tab-item"
          :class="{ active: loginType === 'phone' }"
          @click="loginType = 'phone'"
        >手机登录</text>
        <text
          class="tab-item"
          :class="{ active: loginType === 'wechat' }"
          @click="loginType = 'wechat'"
        >微信登录</text>
      </view>

      <view v-if="loginType === 'phone'" class="phone-form">
        <view class="input-group">
          <text class="input-prefix">+86</text>
          <input
            v-model="phone"
            class="phone-input"
            type="number"
            maxlength="11"
            placeholder="请输入手机号"
          />
        </view>
        <view class="input-group">
          <input
            v-model="code"
            class="code-input"
            type="number"
            maxlength="6"
            placeholder="验证码"
          />
          <button class="code-btn" @click="sendCode" :disabled="codeCountdown > 0">
            {{ codeCountdown > 0 ? `${codeCountdown}s` : '获取验证码' }}
          </button>
        </view>
        <button class="submit-btn" @click="phoneLogin" :disabled="!canLogin">
          登录
        </button>
      </view>

      <view v-else class="wechat-form">
        <button class="wechat-btn" @click="wechatLogin">
          <text class="wechat-icon">&#x1F4AC;</text>
          微信一键登录
        </button>
      </view>

      <!-- Guest skip -->
      <view class="guest-skip" @click="skipLogin">
        <text>跳过，游客模式体验</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();
const loginType = ref('phone');
const phone = ref('');
const code = ref('');
const codeCountdown = ref(0);

const canLogin = computed(() => {
  if (loginType.value === 'phone') {
    return phone.value.length === 11 && code.value.length === 6;
  }
  return true;
});

function sendCode() {
  if (phone.value.length !== 11) {
    uni.showToast({ title: '请输入正确的手机号', icon: 'none' });
    return;
  }
  // In production: call SMS API
  codeCountdown.value = 60;
  const timer = setInterval(() => {
    codeCountdown.value--;
    if (codeCountdown.value <= 0) {
      clearInterval(timer);
    }
  }, 1000);
  uni.showToast({ title: '验证码已发送', icon: 'none' });
}

async function phoneLogin() {
  if (!canLogin.value) return;
  try {
    await authStore.phoneLogin(phone.value, code.value);
    uni.showToast({ title: '登录成功', icon: 'success' });
    setTimeout(() => uni.navigateBack(), 1500);
  } catch (err) {
    uni.showToast({ title: err.message || '登录失败', icon: 'none' });
  }
}

async function wechatLogin() {
  uni.showToast({ title: '微信登录功能开发中', icon: 'none' });
  // In production:
  // uni.login({ provider: 'weixin', success: async (res) => {
  //   await authStore.wechatLogin(res.code);
  //   uni.navigateBack();
  // }});
}

async function skipLogin() {
  try {
    await authStore.guestLogin();
    uni.navigateBack();
  } catch {
    uni.navigateBack();
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: #fff;
  padding: 0 48rpx;
}
.login-header {
  text-align: center;
  padding: 120rpx 0 64rpx;
}
.login-logo {
  display: block;
  font-size: 52rpx;
  font-weight: 700;
  color: #FF6B35;
  margin-bottom: 16rpx;
}
.login-slogan {
  font-size: 28rpx;
  color: #999;
}
.login-tabs {
  display: flex;
  justify-content: center;
  gap: 64rpx;
  margin-bottom: 48rpx;
}
.tab-item {
  font-size: 30rpx;
  color: #999;
  padding-bottom: 12rpx;
}
.tab-item.active {
  color: #FF6B35;
  border-bottom: 3rpx solid #FF6B35;
  font-weight: 500;
}
.input-group {
  display: flex;
  align-items: center;
  background: #f5f5f5;
  border-radius: 16rpx;
  padding: 0 24rpx;
  margin-bottom: 24rpx;
  height: 100rpx;
}
.input-prefix {
  font-size: 28rpx;
  color: #666;
  margin-right: 16rpx;
  padding-right: 16rpx;
  border-right: 1rpx solid #e0e0e0;
}
.phone-input,
.code-input {
  flex: 1;
  font-size: 30rpx;
}
.code-btn {
  width: 200rpx;
  height: 64rpx;
  background: #FF6B35;
  color: #fff;
  border-radius: 32rpx;
  font-size: 24rpx;
  border: none;
  line-height: 64rpx;
  padding: 0;
  flex-shrink: 0;
}
.code-btn[disabled] {
  background: #ccc;
}
.submit-btn {
  width: 100%;
  height: 100rpx;
  background: #FF6B35;
  color: #fff;
  border-radius: 50rpx;
  font-size: 32rpx;
  font-weight: 500;
  border: none;
  margin-top: 32rpx;
}
.submit-btn[disabled] {
  background: #ccc;
}
.wechat-btn {
  width: 100%;
  height: 100rpx;
  background: #07C160;
  color: #fff;
  border-radius: 50rpx;
  font-size: 30rpx;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
}
.wechat-icon {
  font-size: 36rpx;
}
.guest-skip {
  text-align: center;
  margin-top: 64rpx;
}
.guest-skip text {
  font-size: 28rpx;
  color: #999;
}
</style>
