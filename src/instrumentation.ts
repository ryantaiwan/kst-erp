// Sentry 的 DSN 在 Vercel 上是以 NEXT_PUBLIC_SENTRY_DSN 注入（Sentry 原生整合），
// 本機若自行設定 SENTRY_DSN 亦可；兩者取其一，都沒有就整段停用。
function sentryDsn(): string | undefined {
  return process.env.SENTRY_DSN ?? process.env.NEXT_PUBLIC_SENTRY_DSN;
}

type CaptureRequestErrorArgs = Parameters<
  typeof import("@sentry/nextjs").captureRequestError
>;

export async function register() {
  // Vercel 將 TZ 列為保留環境變數，無法從後台設定；
  // 在 serverless function 啟動時於此指定台灣時區，讓 new Date() 的
  // 本地方法（getDate / getMonth / toLocaleString）也使用 UTC+8。
  // 注意：業務日期仍一律用 UTC 讀取（見 lib/time.ts），不受此設定影響。
  if (process.env.NEXT_RUNTIME === "nodejs") {
    process.env.TZ = "Asia/Taipei";
  }

  const dsn = sentryDsn();
  if (process.env.NEXT_RUNTIME === "nodejs" && dsn) {
    const Sentry = await import("@sentry/nextjs");
    Sentry.init({
      dsn,
      tracesSampleRate: 0.1,
      // 正式環境才送，避免本機測試污染議題清單
      enabled: process.env.VERCEL_ENV !== "development",
    });
  }
}

// App Router 的伺服器端錯誤（RSC render / Route Handler / Server Action）
// 必須靠 Next.js 呼叫這個匯出才會上報；少了它就等於完全沒有伺服器端錯誤追蹤。
export async function onRequestError(...args: CaptureRequestErrorArgs) {
  if (!sentryDsn()) return;
  try {
    const Sentry = await import("@sentry/nextjs");
    Sentry.captureRequestError(...args);
  } catch {
    // 錯誤回報本身失敗不可影響請求處理
  }
}
