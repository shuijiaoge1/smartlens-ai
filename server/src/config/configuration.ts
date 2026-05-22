export default () => ({
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),

  database: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'smartlens',
    password: process.env.DB_PASSWORD || 'smartlens123',
    database: process.env.DB_DATABASE || 'smartlens_ai',
  },

  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD || undefined,
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'dev-secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },

  volcano: {
    accessKey: process.env.VOLCANO_ACCESS_KEY || '',
    secretKey: process.env.VOLCANO_SECRET_KEY || '',
    visualApiHost: process.env.VOLCANO_VISUAL_API_HOST || 'visual.volcengineapi.com',
    arkApiKey: process.env.VOLCANO_ARK_API_KEY || '',
    arkModel: process.env.VOLCANO_ARK_MODEL || 'doubao-pro-32k',
  },

  oss: {
    endpoint: process.env.OSS_ENDPOINT || 'localhost',
    port: parseInt(process.env.OSS_PORT || '9000', 10),
    accessKey: process.env.OSS_ACCESS_KEY || 'minioadmin',
    secretKey: process.env.OSS_SECRET_KEY || 'minioadmin',
    bucket: process.env.OSS_BUCKET || 'smartlens-images',
    useSSL: process.env.OSS_USE_SSL === 'true',
  },

  taobao: {
    appKey: process.env.TAOBAO_APP_KEY || '',
    appSecret: process.env.TAOBAO_APP_SECRET || '',
    adzoneId: process.env.TAOBAO_ADZONE_ID || '',
  },

  jd: {
    appKey: process.env.JD_APP_KEY || '',
    appSecret: process.env.JD_APP_SECRET || '',
  },

  pdd: {
    clientId: process.env.PDD_CLIENT_ID || '',
    clientSecret: process.env.PDD_CLIENT_SECRET || '',
  },
});
