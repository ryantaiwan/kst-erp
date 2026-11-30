import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMoney(cents: number, currency = "NT$") {
  return `${currency}${(cents / 100).toLocaleString("zh-TW", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

import { formatCalendarDate, formatTimestamp } from "./time";

/** 時間戳記顯示（台灣時區 UTC+8）：用於建立日、結算日、入庫日等真實時刻 */
export function formatDate(date: Date | null | undefined) {
  return formatTimestamp(date);
}

/** 業務日期顯示（UTC 日曆日）：用於發票日、報價日等代表「那一天」的欄位 */
export function formatBusinessDate(date: Date | null | undefined) {
  return formatCalendarDate(date);
}
