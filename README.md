# KST ERP

鋒冠科技有限公司（Keenness Technology Co., Ltd. / K.S.T）進銷存、帳務、發票與報價管理系統。

## 技術棧

- Next.js 16 App Router（`proxy.ts` 路由保護）+ TypeScript + Tailwind CSS 4
- Turso（libSQL / SQLite）+ Drizzle ORM
- Auth.js v5（LINE + Google 登入）+ `@auth/drizzle-adapter`（JWT session 策略）
- React Hook Form + Zod
- pdf-lib + `@pdf-lib/fontkit`（報價單 PDF，中文字型見下文）
- Vercel Blob / Vercel Cron / Resend / Sentry

詳細規格見同工作區的 `kst-erp-preview/DEV-SPEC.md`。

## 已完成模組

| 區域 | 路徑 | 說明 |
|---|---|---|
| 總覽 | `/` | 客戶 / 供應商 / 商品 / 發票 / 應收未收 KPI、最近報價單、待辦提醒 |
| 業務 | `/sales/quotes` `/sales/orders` `/sales/shipments` `/sales/customers` | 報價單（+PDF 下載）、銷貨訂單、出貨作業、客戶管理 |
| 採購 | `/purchasing/rfq` `/purchasing/orders` `/purchasing/receiving` | 詢價單、採購訂單（新增/詳情/編輯/列印，入庫連動）、入庫作業（回寫庫存） |
| 財務 | `/finance/invoices` `/finance/ap` `/finance/receivables` `/finance/profit` `/finance/tax-summary` | 銷項/進項發票（檢視/編輯/刪除）、進項對帳、應收帳款（詳情/編輯/收款）、利潤計算與分潤結算、稅務匯總（年/月/日階層展開） |
| 主資料 | `/master/products` `/master/suppliers` `/master/inventory` | 商品、供應商、庫存查詢與異動紀錄 |
| 人資 | `/hr` `/hr/employees` `/hr/departments` `/hr/attendance` `/hr/leaves` | 員工主檔（新增/編輯/刪除）、部門組織、出勤紀錄、請假申請與核准 |
| 管理 | `/admin/accounts` `/admin/permissions` `/admin/settings` `/blueprint` `/spec` | 帳號管理、角色權限矩陣、稅率/分潤/公司資料編輯、技術組合與規格索引 |

業務流已端對端實測：報價單 → 銷貨訂單 → 出貨單 → 銷項發票 → 部分收款。

### Phase 3 財務功能

- **分潤結算**（`/finance/profit`）：統計卡（總利潤 / 公司基本留 / 公司剩餘 / 業務分潤），依狀態篩選（全部 / 未結算 / 已結算），勾選多筆標記已結算，業務% 可在列表中即時調整（走 `calcProfit` 重新計算三份分配），已結算可撤銷。
- **稅務匯總**（`/finance/tax-summary`）：依期間篩選銷項/進項發票，按狀態統計、稅額摘要、月度趨勢。
  > 歷史匯入資料的 `taxCents` 多為 0（稅額內含於金額），報表同時顯示「已紀錄稅額」與「含稅金額 × 5% 推估稅額」，實際申報請依發票記載為準。
- **Excel 公式儲存格修複**：匯入指令碼的 `money()` 讀不到 ExcelJS 公式物件 `{ formula, result }`，導致利潤表的公司留 / USER 等欄位被當成 0；已新增 `moneyFromCell()` 處理。歷史資料中真正有業務分潤的筆數本就極少，故不做回填。

## 關鍵業務規則

- **稅率**：基本 5%，系統設定可改；報價單金額**未稅**、稅金外加並抓系統設定；稅率變更**不回溯**（單據存 `taxRateSnapshot`，可指定開始日期）。
- **分潤**：公司基本留 **10%**（系統設定可改）+ 業務每筆輸入%（**以利潤為基數**），剩餘回公司；須滿足 `公司% + 業務% ≤ 100%`。
- **單號**：`Q` + 民國年 3 碼 + 月 2 碼 + 日 2 碼 + 流水 3 碼（例：`Q1151028001`）。字首另有 `PO` `SH` `RC` `RFQ`。
- **金額**：一律以整數「分」儲存（`*Cents`），顯示時才除以 100。
- **權限**：帳號類型（客戶/廠商/員工）+ 角色 + 功能可見範圍（write/read/self/hidden）；未授權功能**不顯示在選單**，不是渲染後隱藏。

## PDF 中文字型

pdf-lib 內建的 `subset: true` 與 Noto CJK 不相容（會缺字）。本專案的解法：

1. Noto Sans CJK TC（OTF）→ `otf2ttf` 轉 TrueType → fontTools 靜態子集化 → `public/fonts/NotoSansTC-Regular-subset.ttf`（3 MB）。
2. 載入時用 fontkit **手動動態裁字**，只內嵌該次 PDF 實際出現的文字，並以 `embedFont(..., { subset: false })` 關閉 pdf-lib 自身子集化。

PDF 由 4.4 MB 降至 1.9 MB，中文完整無缺字。詳見 `src/lib/quote-pdf.ts` 與 DEV-SPEC 第 7.2 節。

## 本機開發

```bash
npm install
cp .env.example .env.local
# 填入 .env.local 內的環境變數
npm run dev
```

開啟 http://localhost:3000

## 常用指令

```bash
npm run dev          # 開發伺服器
npm run build        # 正式構建
npm run db:generate  # 產生 Drizzle migration
npm run db:migrate   # 套用 migration 到 Turso
npm run db:seed      # 寫入初始設定
npm run db:import    # 匯入歷史 Excel
npm run db:sync      # 把本機 local.db 同步到遠端 Turso
npm run admin:list   # 列出帳號
npm run admin:promote -- <email>  # 手動提升管理員
```

第一個登入的帳號會自動成為管理員。

### Session 策略

採用 **JWT session**（30 天）而非 Auth.js 預設的 database session。原因：`proxy.ts` 在資料庫連線之前執行，必須能獨立驗證登入狀態。`auth.config.ts`（proxy 用）與 `auth.ts`（主組態）必須保持一致的 `session.strategy`，否則登入成功後仍會被彈回登入頁。

### 本機產生測試登入 token

```bash
npx tsx scripts/dev-token.ts   # 輸出 JWT，可直接設成 authjs.session-token cookie
```

## 環境變數

複制 `.env.example` 為 `.env.local` 並填入：

- `TURSO_DATABASE_URL` / `TURSO_AUTH_TOKEN`
- `AUTH_SECRET`
- `AUTH_LINE_ID` / `AUTH_LINE_SECRET`
- `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET`
- `AUTH_ENABLE_GOOGLE`（`false` 時關閉 Google 登入，只留 LINE）
- `AUTH_URL`（部署站的正式網址）
- `AUTH_TRUST_HOST=true`
- `BLOB_READ_WRITE_TOKEN`、`RESEND_API_KEY`、`SENTRY_DSN`（可選）

`.env.local` 已被 `.gitignore` 排除，不會提交到版本控制。

> **LINE 登入注意**：`AUTH_LINE_ID` 與 `AUTH_LINE_SECRET` 必須來自**同一個** LINE Login 頻道。
> 若兩者不同頻道，LINE 會回 `invalid_client / invalid client_secret`，Auth.js 表現為 `Configuration` 錯誤。

## Vercel 部署

1. 在 Vercel 匯入此倉庫
2. Root Directory 設為 `kst-erp`（若倉庫根目錄就是本專案則可留空）
3. Framework Preset 選擇 Next.js
4. 在 Vercel 後臺填入上述環境變數
5. 在 LINE / Google 後臺加入正式回撥網址

### 正式站

`https://kst-erp.vercel.app`（別名 `kst-erp` → 專案 `kst-erp`，scope `kst18`）

LINE Login 回撥網址須設為：`https://kst-erp.vercel.app/api/auth/callback/line`

### 依賴安全

`package.json` 的 `overrides` 將間接依賴提升至安全版本（`esbuild >= 0.25.12`、`uuid ^11.1.1`、`zod ^4.6.7`），`npm audit` 為 **0 vulnerabilities**。

## 資料匯入

## 完整功能清單（含後續補齊）

原先「只能看不能改」的頁面已全部補上寫入功能：

- **系統設定** `/admin/settings`：新增/修改稅率（含生效日）、分潤公司基本留、公司資料、Google 登入開關。
- **主資料**：客戶、供應商、商品的新增/編輯；庫存手動調整（自動寫 `inventoryTransactions`）；帳號角色/類型/資料範圍/狀態編輯。
- **發票管理** `/finance/invoices`：新增發票、作廢。
- **交易動作**：報價單編輯、銷貨訂單狀態變更、出貨品項 Release No / Serial No 登入、詢價單發出、採購訂單部分入庫。
- **應收提醒**：以 Resend 寄送催款信（需 `RESEND_API_KEY`）。
- **資料範圍過濾**：`src/lib/scope.ts` 依 `accountType` 與 `dataScope` 過濾客戶/供應商側查詢；未繫結的客戶/廠商回傳哨兵值，**fail-closed** 不洩漏資料。
- **周邊套件**：Sentry（有 DSN 才啟用）、Recharts 稅務趨勢圖、報價單確認後 PDF 存檔至 Vercel Blob（需 `BLOB_READ_WRITE_TOKEN`）。
- `/blueprint`、`/spec` 兩頁補齊（已加入 proxy 保護）。

> 注：Google 登入開關資料庫僅作**記錄**，實際啟用仍需 Vercel 環境變數 `AUTH_ENABLE_GOOGLE=true` 與 Google OAuth 金鑰。

## 人資模組（Phase 4）

四張新表：`department`、`employee`、`attendance_record`、`leave_request`，由 `drizzle/0001_hr_module.sql` 建立（已套用至遠端 Turso）。

- 員工主檔與登入帳號 `users` 可選配關聯（`userId`），薪資等敏感欄位獨立於帳號表。
- 員工狀態：`active`（在職）/ `on_leave`（留職停薪）/ `resigned`（離職）；設為離職時自動寫入 `leaveDate`。
- 出勤類型：正常 / 遲到 / 早退 / 曠職 / 出差 / 假日加班，可記工作與加班時數。
- 請假類型：特休 / 事假 / 病假 / 婚假 / 喪假 / 產假 / 陪產假 / 補休；待審核 → 核准/駁回/取消，核准後時數計入統計。
- `/hr/*` 已加入 `proxy.ts` 保護清單，未登入一律 307 導 `/signin`；選單 feature key 為 `hr`。

`npm run db:import` 會讀取：

- `C:/Users/profe/Desktop/進銷存開發/鋒冠科技 - 客戶部品處理表 匯入用.xlsx`
- `C:/Users/profe/Desktop/進銷存開發/鋒冠科技 - 發票記錄表 參考用.xlsx`

並輸出 `IMPORT-REPORT.md`。

## 記錄瀏覽預設值

- 應收帳款預設顯示**當年度 / 目前期別的前一期**（2026 年 11 月 → 2026 年第 5 期）。
- 期別下拉由近至遠排列（第 6 期 → 第 1 期）。
- 其他發票頁面預設為全部年度，可自行篩選。
- 稅務匯總報表以「年 → 月 → 日」三層展開，點年度與月份逐層開啟，避免資料過多難以閱讀。

## 單據輸出與預覽

- 報價單詳情頁內嵌 PDF 預覽（iframe），可另開新視窗或下載。
- 銷貨訂單 / 採購訂單詳情頁提供「輸出 / 預覽」按鈕，使用瀏覽器列印功能輸出單據。

## 客戶基本資料與兩層部門

客戶不再是單一公司檔：列表點公司名稱進入 `/sales/customers/[id]` 詳情頁，內含三個分頁籤：

- **基本資料**：代號、名稱、統一編號、地址、電話、傳真、付款條件、狀態
- **聯絡人**：可歸屬到客戶內部部門，記錄手機/電話/分機/Email/主要聯絡人
- **部門組織**：客戶公司內部結構，兩層（上層部門 → 下級部門），可供聯絡人歸屬

資料表：`customer_department`（migration `0002_customer_department.sql`），`customer_contact` 新增 `department_id`（`0003_contact_department.sql`）。刪除部門時下級會提升到上一層，聯絡人的部門會清空。

> 注意：這是**客戶公司內部的部門**，與人資模組的 `department`（鋒冠科技自己的部門）不同。
