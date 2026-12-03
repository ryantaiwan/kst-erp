"use client";

import { useEffect } from "react";

/**
 * 為 SimpleTable 加上用户端排序：在瀏覽器端重新排列既有列，
 * 不改變伺服器元件傳入的 render function，也不會影響既有分頁網址。
 */
export function TableSort() {
  useEffect(() => {
    const cleanups: Array<() => void> = [];

    document.querySelectorAll<HTMLTableElement>("table[data-sortable-table]").forEach((table) => {
      const headers = Array.from(table.querySelectorAll<HTMLTableCellElement>("th[data-sort-key]"));
      headers.forEach((th) => {
        const onClick = () => {
          const tbody = table.tBodies[0];
          const index = Array.from(th.parentElement?.children ?? []).indexOf(th);
          if (!tbody || index < 0) return;

          const nextDir = th.dataset.sortDir === "asc" ? "desc" : "asc";
          const sign = nextDir === "asc" ? 1 : -1;
          const rows = Array.from(tbody.rows);
          rows.sort((a, b) => {
            const av = (a.cells[index]?.textContent ?? "").trim();
            const bv = (b.cells[index]?.textContent ?? "").trim();
            const an = Number(av.replace(/[^\d.-]/g, ""));
            const bn = Number(bv.replace(/[^\d.-]/g, ""));
            const numeric = av !== "" && bv !== "" && !Number.isNaN(an) && !Number.isNaN(bn);
            return (numeric ? an - bn : av.localeCompare(bv, "zh-Hant")) * sign;
          });
          rows.forEach((row) => tbody.appendChild(row));

          headers.forEach((header) => {
            header.dataset.sortDir = "";
            header.setAttribute("aria-sort", "none");
          });
          th.dataset.sortDir = nextDir;
          th.setAttribute("aria-sort", nextDir === "asc" ? "ascending" : "descending");
        };
        th.addEventListener("click", onClick);
        cleanups.push(() => th.removeEventListener("click", onClick));
      });
    });

    return () => cleanups.forEach((fn) => fn());
  }, []);

  return null;
}
