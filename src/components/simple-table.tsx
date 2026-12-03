import { TableSort } from "./table-sort";

export type Column<T> = {
  key: string;
  label: string;
  render: (row: T) => React.ReactNode;
  /** 是否允許在瀏覽器端按此欄排序 */
  sortable?: boolean;
};

export function SimpleTable<T>({
  columns,
  rows,
  empty,
  caption,
}: {
  columns: Column<T>[];
  rows: T[];
  empty?: string;
  caption?: string;
}) {
  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-[#e9e6f3] bg-white p-12 text-center text-sm text-[#6f6a89]">
        {empty ?? "尚無資料"}
      </div>
    );
  }

  return (
    <div className="max-h-[70vh] overflow-auto rounded-xl border border-[#e9e6f3] bg-white">
      <TableSort />
      <table data-sortable-table className="w-full min-w-max text-[12px]">
        <caption className="sr-only">{caption ?? "資料清單"}</caption>
        <thead>
          <tr className="bg-[#fbfaff] text-left text-[#6f6a89]">
            {columns.map((c) => (
              <th
                key={c.key}
                data-sort-key={c.sortable ? c.key : undefined}
                aria-sort={c.sortable ? "none" : undefined}
                className={`sticky top-0 z-10 whitespace-nowrap bg-[#fbfaff] px-4 py-3 font-medium ${
                  c.sortable ? "cursor-pointer select-none hover:bg-[#e9e3fb] hover:text-[#26223d]" : ""
                }`}
                title={c.sortable ? `按${c.label}排序` : undefined}
              >
                {c.label}
                {c.sortable ? <span aria-hidden className="ml-1 text-[10px] text-[#6f6a89]">↕</span> : null}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-[#f1eff7] odd:bg-white even:bg-[#fdfcff] hover:bg-[#f3f0fc]">
              {columns.map((c) => (
                <td key={c.key} className="whitespace-nowrap px-4 py-3">
                  {c.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
