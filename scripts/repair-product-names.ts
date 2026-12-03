import { config } from "dotenv";
config({ path: ".env.local" });

import ExcelJS from "exceljs";
import path from "node:path";
import { createClient } from "@libsql/client";

/**
 * 一次性資料修復：早期匯入把「維修明細」的出貨日（第 9 欄）誤寫入 product.name，
 * 正確品名在第 8 欄。此腳本同時修復本機 local.db 與遠端 Turso 的日期型品名。
 */
const FILE = path.join(
  "C:/Users/profe/Desktop/進銷存開發",
  "鋒冠科技 - 客戶部品處理表 匯入用.xlsx",
);
const DATE_NAME = /^\d{4}-\d{2}-\d{2}/;

function text(v: ExcelJS.CellValue): string {
  if (v == null) return "";
  if (typeof v === "string") return v;
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === "object") {
    if ("richText" in v && Array.isArray(v.richText)) return v.richText.map((x) => x.text).join("");
    if ("text" in v) return String(v.text);
    if ("result" in v && v.result != null) return String(v.result);
  }
  return String(v);
}

async function main() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(FILE);

  const nameBySku = new Map<string, string>();
  const add = (sku: string, name: string) => {
    if (!sku || !name || DATE_NAME.test(name)) return;
    if (!nameBySku.has(sku)) nameBySku.set(sku, name);
  };

  const repair = wb.getWorksheet("維修明細(L6AH2)");
  repair?.eachRow((row, n) => {
    if (n === 1) return;
    add(text(row.getCell(6).value) || text(row.getCell(7).value), text(row.getCell(8).value));
  });
  const sales = wb.getWorksheet("銷售明細 (L6AH2)");
  sales?.eachRow((row, n) => {
    if (n === 1) return;
    add(text(row.getCell(4).value), text(row.getCell(5).value));
  });
  console.log(`建立 ${nameBySku.size} 筆料號對照`);

  const targets = [
    { label: "本機", url: "file:./local.db", authToken: undefined },
    {
      label: "遠端",
      url: process.env.TURSO_DATABASE_URL ?? "",
      authToken: process.env.TURSO_AUTH_TOKEN,
    },
  ].filter((t) => t.url);

  for (const target of targets) {
    const client = createClient({ url: target.url, authToken: target.authToken });
    const rows = await client.execute("SELECT id, sku, name FROM product");
    let fixed = 0;
    let missing = 0;
    for (const row of rows.rows) {
      const sku = String(row.sku ?? "");
      const name = String(row.name ?? "");
      if (!DATE_NAME.test(name)) continue;
      const correct = nameBySku.get(sku);
      if (!correct) {
        missing++;
        continue;
      }
      await client.execute({
        sql: "UPDATE product SET name = ? WHERE id = ?",
        args: [correct, String(row.id)],
      });
      fixed++;
    }
    console.log(`${target.label}：修復 ${fixed} 筆，找不到對照 ${missing} 筆`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
