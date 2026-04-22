export function formatCurrency(value: number, currency = "AOA"): string {
  return new Intl.NumberFormat("pt-AO", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

export function formatKz(value: number): string {
  return (
    new Intl.NumberFormat("pt-AO", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value) + " Kz"
  )
}

export function parseCurrencyInput(value: string): number {
  const cleaned = value.replace(/[^\d,-]/g, "").replace(",", ".")
  return parseFloat(cleaned) || 0
}
