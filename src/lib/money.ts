export function formatMoney(cents: number, currency = "TRY") {
  const value = cents / 100;
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
}

