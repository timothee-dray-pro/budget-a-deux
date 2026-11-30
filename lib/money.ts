// Amounts are integers in cents everywhere, so sums are always exact.

export const MAX_AMOUNT = 999_999;

/** Parses "12", "12,5", "12.50 €" or "1 200,00". Returns null when invalid. */
export function parseAmount(input: unknown): number | null {
  if (typeof input !== "string") return null;
  const match = /^(\d{1,6})(?:[.,](\d{1,2}))?$/.exec(input.replace(/[\s  €]/g, ""));
  if (!match) return null;
  const cents = Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  return cents <= MAX_AMOUNT ? cents : null;
}

const exact = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
const round = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

/** 2000 -> "20 €", 1250 -> "12,50 €". */
export function formatEuro(cents: number): string {
  return (cents % 100 === 0 ? round : exact).format(cents / 100).replace("-", "−");
}

/** Plain value for an input field: 1250 -> "12,50". */
export function toInput(cents: number): string {
  return (cents / 100).toFixed(cents % 100 === 0 ? 0 : 2).replace(".", ",");
}
