const BASE_URL = process.env.NODE_ENV === 'development' ? '' : 'https://api.smartlens.ai';

const request = (options) => {
  return new Promise((resolve, reject) => {
    const token = uni.getStorageSync('accessToken');

    uni.request({
      url: BASE_URL + options.url,
      method: options.method || 'GET',
      data: options.data,
      header: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.header,
      },
      timeout: options.timeout || 30000,
      success: (res) => {
        const { statusCode, data } = res;
        if (statusCode >= 200 && statusCode < 300) {
          if (data.code === 0) {
            resolve(data.data);
          } else {
            reject(new Error(data.message || '请求失败'));
          }
        } else if (statusCode === 401) {
          uni.removeStorageSync('accessToken');
          uni.reLaunch({ url: '/pages/login/index' });
          reject(new Error('登录已过期'));
        } else {
          reject(new Error(data.message || `请求失败(${statusCode})`));
        }
      },
      fail: (err) => {
        reject(new Error(err.errMsg || '网络异常'));
      },
    });
  });
};

const uploadFile = (filePath, onProgress) => {
  return new Promise((resolve, reject) => {
    const token = uni.getStorageSync('accessToken');

    const uploadTask = uni.uploadFile({
      url: BASE_URL + '/api/upload/image',
      filePath,
      name: 'file',
      header: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      success: (res) => {
        try {
          const data = JSON.parse(res.data);
          if (data.code === 0) {
            resolve(data.data);
          } else {
            reject(new Error(data.message || '上传失败'));
          }
        } catch {
          reject(new Error('上传失败'));
        }
      },
      fail: (err) => {
        reject(new Error(err.errMsg || '上传失败'));
      },
    });

    if (onProgress) {
      uploadTask.onProgressUpdate((res) => {
        onProgress(res.progress);
      });
    }
  });
};

export default {
  get: (url, data) => request({ url, method: 'GET', data }),
  post: (url, data) => request({ url, method: 'POST', data }),
  put: (url, data) => request({ url, method: 'PUT', data }),
  patch: (url, data) => request({ url, method: 'PATCH', data }),
  delete: (url, data) => request({ url, method: 'DELETE', data }),
  upload: uploadFile,
};
