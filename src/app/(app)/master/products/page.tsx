import { like, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import { PageHeader } from "@/components/page-header";
import { SimpleTable } from "@/components/simple-table";
import { SimplePagination } from "@/components/simple-pagination";
import { PAGE_SIZE } from "@/lib/period";
import { StatusBadge } from "@/components/status-badge";
import { formatMoney } from "@/lib/utils";
import { ProductForm } from "./product-form";
import { ProductEdit } from "./product-edit";

export const instant = false;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { q = "", page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const where = q ? or(like(products.sku, `%${q}%`), like(products.name, `%${q}%`)) : undefined;
  const [rows, countRows] = await Promise.all([
    db.select().from(products).where(where).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
    db.select({ n: sql<number>`count(*)` }).from(products).where(where),
  ]);
  const total = countRows[0]?.n ?? 0;

  return (
    <>
      <PageHeader
        title="商品管理"
        subtitle={`共 ${total} 筆 · AU料號 / 部品型號`}
        right={
          <form className="flex gap-2">
            <input
              name="q"
              defaultValue={q}
              placeholder="搜尋 SKU / 品名"
              className="rounded-lg border border-[#e9e6f3] bg-white px-3 py-2 text-xs outline-none focus:border-[#6d4aff]"
            />
            <button className="rounded-lg bg-[#6d4aff] px-3 py-2 text-xs text-white">搜尋</button>
          </form>
        }
      />
      <div className="mb-5"><ProductForm /></div>
      <SimplePagination page={page} total={total} basePath="/master/products" extraFilters={{ q }} />
      <SimpleTable
        rows={rows}
        empty="尚無商品資料"
        caption="商品主檔清單"
        columns={[
          { key: "sku", label: "SKU / AU料號", sortable: true, render: (r) => <span className="font-medium text-[#5538d6]">{r.sku}</span> },
          { key: "name", label: "品名 / 規格", sortable: true, render: (r) => r.name },
          { key: "unit", label: "單位", render: (r) => r.unit },
          { key: "cost", label: "成本", sortable: true, render: (r) => formatMoney(r.costCents) },
          { key: "price", label: "售價", sortable: true, render: (r) => formatMoney(r.salePriceCents) },
          { key: "status", label: "狀態", render: (r) => <StatusBadge status={r.status} /> },
          { key: "edit", label: "作業", render: (r) => <ProductEdit row={r as never} /> },
        ]}
      />
    </>
  );
}
