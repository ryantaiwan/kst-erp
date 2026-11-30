export async function register() {
  // Vercel 將 TZ 列為保留環境變數，無法從後台設定；
  // 在 serverless function 啟動時於此指定台灣時區，讓 new Date() 的
  // 本地方法（getDate / getMonth / toLocaleString）也使用 UTC+8。
  // 注意：業務日期仍一律用 UTC 讀取（見 lib/time.ts），不受此設定影響。
  if (process.env.NEXT_RUNTIME === "nodejs") {
    process.env.TZ = "Asia/Taipei";
  }

  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.SENTRY_DSN) {
    const Sentry = await import("@sentry/nextjs");
    Sentry.init({ dsn: process.env.SENTRY_DSN, tracesSampleRate: 0.1 });
  }
}
