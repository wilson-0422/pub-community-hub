export const APP_CONFIG = {
  port: process.env.PORT || 3000,
  sessionSecret: process.env.SESSION_SECRET || 'community-hub-secret-key-2024',
  sessionMaxAge: 24 * 60 * 60 * 1000,
  appName: '社区交流平台',
  postsPerPage: 10,
} as const;

export type AppConfig = typeof APP_CONFIG;
