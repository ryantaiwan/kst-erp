/**
 * 狀態代碼的繁體中文對照表。
 *
 * 資料庫沿用英文代碼（部分發票為中文），過去各頁面各自維護 STATUS_LABEL，
 * 導致翻譯不一致，且商品／客戶／稅務報表直接把代碼顯示給使用者。
 * 統一由此處提供標籤與語意色，新頁面請直接使用 statusLabel / StatusBadge。
 */
export type StatusDomain =
  | "master"
  | "employee"
  | "quote"
  | "order"
  | "purchaseOrder"
  | "rfq"
  | "invoice"
  | "leave"
  | "attendance"
  | "account";

export type StatusTone = "neutral" | "success" | "warning" | "danger" | "info";

const LABELS: Record<StatusDomain, Record<string, string>> = {
  master: {
    active: "啟用",
    inactive: "停用",
    disabled: "停用",
  },
  employee: {
    active: "在職",
    on_leave: "留職停薪",
    resigned: "離職",
    inactive: "離職",
  },
  quote: {
    draft: "草稿",
    confirmed: "已確認",
    converted: "已轉訂單",
    expired: "已過期",
    void: "作廢",
  },
  order: {
    draft: "草稿",
    confirmed: "已確認",
    processing: "處理中",
    partial_shipped: "部分出貨",
    shipped: "已出貨",
    received: "已收款",
    closed: "已結案",
    cancelled: "已取消",
    void: "作廢",
  },
  purchaseOrder: {
    draft: "草稿",
    confirmed: "已確認",
    ordered: "已下單",
    partial_received: "部分入庫",
    received: "已入庫",
    closed: "已結案",
    cancelled: "已取消",
  },
  rfq: {
    draft: "草稿",
    sent: "已詢價",
    converted: "已轉採購單",
    closed: "已結案",
  },
  invoice: {
    未開: "未開立",
    已開立: "已開立",
    待付款: "待付款",
    paid: "已付款",
    v: "作廢",
    void: "作廢",
    作廢: "作廢",
    w: "作廢",
    u: "作廢",
    p: "已付款",
  },
  leave: {
    pending: "待審核",
    approved: "已核准",
    rejected: "已駁回",
    cancelled: "已取消",
  },
  attendance: {
    normal: "正常",
    late: "遲到",
    absent: "缺席",
    leave: "請假",
  },
  account: {
    active: "啟用",
    inactive: "停用",
    pending: "待審核",
  },
};

const TONES: Record<string, StatusTone> = {
  啟用: "success",
  在職: "success",
  正常: "success",
  已確認: "success",
  已核准: "success",
  已開立: "success",
  已入庫: "success",
  已出貨: "success",
  已收款: "success",
  已付款: "success",
  已結案: "neutral",
  已轉訂單: "info",
  已轉採購單: "info",
  已詢價: "info",
  處理中: "info",
  部分出貨: "warning",
  部分入庫: "warning",
  待付款: "warning",
  待審核: "warning",
  草稿: "neutral",
  停用: "neutral",
  離職: "neutral",
  留職停薪: "warning",
  未開立: "neutral",
  已取消: "neutral",
  已過期: "danger",
  已駁回: "danger",
  遲到: "danger",
  缺席: "danger",
  作廢: "danger",
};

/** 取得繁體中文狀態標籤；未知代碼保留原值，避免誤解。 */
export function statusLabel(status: string | null | undefined, domain: StatusDomain = "master"): string {
  if (!status) return "—";
  return LABELS[domain]?.[status] ?? status;
}

/** 取得狀態對應的語意色。 */
export function statusTone(status: string | null | undefined, domain: StatusDomain = "master"): StatusTone {
  return TONES[statusLabel(status, domain)] ?? "neutral";
}
