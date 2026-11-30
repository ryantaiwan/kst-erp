/**
 * 統一时區工具（台灣 UTC+8）。
 *
 * 系統有兩類日期，必須分開處理：
 *  1. 業務日期（日曆日）：存成 UTC 午夜 `YYYY-MM-DDT00:00:00Z`，代表「那一天」。
 *     讀取時用 UTC，避免 +8 小時後跨越到隔日。例：發票日、報價日、到期日。
 *  2. 時間戳記（真實時刻）：存成實際 UTC 時刻，代表「那一刻」。
 *     讀取時轉 Asia/Taipei，讓台灣使用者看到直覺的時間。例：建立日、結算日、入庫時間。
 */

export const TAIWAN_TIMEZONE = "Asia/Taipei";

/** 業務日期（日曆日）格式化：用 UTC 讀取，避免跨日 */
export function formatCalendarDate(date: Date | null | undefined): string {
  if (!date) return "—";
  return new Intl.DateTimeFormat("zh-TW", {
    year: "numeric", month: "2-digit", day: "2-digit", timeZone: "UTC",
  }).format(date);
}

/** 時間戳記格式化：轉成台灣時間（UTC+8） */
export function formatTimestamp(date: Date | null | undefined): string {
  if (!date) return "—";
  return new Intl.DateTimeFormat("zh-TW", {
    year: "numeric", month: "2-digit", day: "2-digit", timeZone: TAIWAN_TIMEZONE,
  }).format(date);
}

/** 時間戳記格式化（含時分）：轉成台灣時間 */
export function formatTimestampWithTime(date: Date | null | undefined): string {
  if (!date) return "—";
  return new Intl.DateTimeFormat("zh-TW", {
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hour12: false,
    timeZone: TAIWAN_TIMEZONE,
  }).format(date);
}

/** 取得台灣時區的「今天」YYYY-MM-DD（表單預設值用） */
export function todayInTaiwan(): string {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric", month: "2-digit", day: "2-digit", timeZone: TAIWAN_TIMEZONE,
  }).format(new Date());
}

/** 取得台灣時區的年月日數字（單號、期別判斷用） */
export function taiwanDateParts(date = new Date()): { year: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    year: "numeric", month: "2-digit", day: "2-digit", timeZone: TAIWAN_TIMEZONE,
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return { year: get("year"), month: get("month"), day: get("day") };
}

/** 把 Date 轉成表單 input[type=date] 的值（台灣時區） */
export function toDateInputValue(date: Date | null | undefined): string {
  if (!date) return "";
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric", month: "2-digit", day: "2-digit", timeZone: TAIWAN_TIMEZONE,
  }).format(date);
}

/** 把 Date 轉成業務日期的 input 值（UTC 日曆日） */
export function toCalendarInputValue(date: Date | null | undefined): string {
  if (!date) return "";
  return date.toISOString().slice(0, 10);
}
