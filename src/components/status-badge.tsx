import { statusLabel, statusTone, type StatusDomain } from "@/lib/status";

const TONE_CLASS: Record<string, string> = {
  success: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-700",
  danger: "bg-rose-50 text-rose-700",
  info: "bg-purple-50 text-purple-700",
  neutral: "bg-slate-100 text-slate-600",
};

/** 統一的狀態標籤：把資料庫代碼轉成繁中並給予語意色。 */
export function StatusBadge({
  status,
  domain = "master",
  plain = false,
}: {
  status: string | null | undefined;
  domain?: StatusDomain;
  plain?: boolean;
}) {
  const label = statusLabel(status, domain);
  if (plain) return <span>{label}</span>;
  return (
    <span
      className={`inline-flex rounded px-2 py-0.5 text-[11px] whitespace-nowrap ${TONE_CLASS[statusTone(status, domain)]}`}
    >
      {label}
    </span>
  );
}
