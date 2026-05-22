export const PLATFORM_NAMES = {
  taobao: '淘宝',
  jd: '京东',
  pdd: '拼多多',
};

export const PLATFORM_COLORS = {
  taobao: '#FF5000',
  jd: '#E2231A',
  pdd: '#E02E24',
};

export const SHOP_TYPES = {
  flagship: '旗舰店',
  tmall: '天猫',
  self_operated: '自营',
  regular: '普通店铺',
};

export const SEARCH_STATUS_MAP = {
  idle: '待开始',
  uploading: '上传图片中...',
  recognizing: 'AI识别商品中...',
  extracting: '提取商品属性中...',
  matching: '匹配相似商品中...',
  fetching_prices: '正在全网比价...',
  done: '搜索完成',
  error: '搜索失败',
};

export const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
export const MAX_IMAGE_WIDTH = 1920;
export const COMPRESS_QUALITY = 85;

export const PRICE_HISTORY_DAYS = [30, 60, 90, 180];

export const FILTER_SUGGESTIONS = [
  '便宜点的',
  '只看旗舰店',
  '300元以内',
  '京东自营',
  '包邮的',
  '有优惠券',
  '黑色的',
  '销量高的',
];
