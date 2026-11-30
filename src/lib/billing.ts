/**
 * 共用商業規則：稅額、分潤。
 * 所有金額都以整數「分」計算，避免浮點誤差。
 */

export function calcTaxCents(subtotalCents: number, rateBasisPoints: number) {
  return Math.round((subtotalCents * rateBasisPoints) / 10_000);
}

export function calcTotals(subtotalCents: number, rateBasisPoints: number) {
  const taxCents = calcTaxCents(subtotalCents, rateBasisPoints);
  return { taxCents, totalCents: subtotalCents + taxCents };
}

export type ProfitInput = {
  revenueCents: number;
  costCents: number;
  companyBasePercent: number;
  salespersonPercent: number;
};

export function calcProfit(input: ProfitInput) {
  const { revenueCents, costCents, companyBasePercent, salespersonPercent } = input;

  if (companyBasePercent < 0 || companyBasePercent > 100) {
    throw new Error("公司基本留比例必須在 0–100 之間");
  }
  if (salespersonPercent < 0 || salespersonPercent > 100) {
    throw new Error("業務分潤比例必須在 0–100 之間");
  }
  if (companyBasePercent + salespersonPercent > 100) {
    throw new Error("公司基本留 + 業務分潤不得超過 100%");
  }

  const profitCents = revenueCents - costCents;
  const companyBaseCents = Math.round((profitCents * companyBasePercent) / 100);
  const salespersonCents = Math.round((profitCents * salespersonPercent) / 100);
  const companyRemainderCents = profitCents - companyBaseCents - salespersonCents;

  return {
    profitCents,
    companyBaseCents,
    salespersonPercent,
    salespersonCents,
    companyRemainderCents,
  };
}
