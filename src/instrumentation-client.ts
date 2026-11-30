// Sentry 客戶端初始化：僅在有 DSN 時啟用（本機無 DSN 時不動作）
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
if (dsn) {
  import("@sentry/nextjs").then((Sentry) => {
    Sentry.init({ dsn, tracesSampleRate: 0.1, debug: false });
  }).catch(() => { /* Sentry 初始化失敗不應影響應用 */ });
}
