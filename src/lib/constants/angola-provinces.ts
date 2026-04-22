export const ANGOLA_PROVINCES = [
  "Bengo",
  "Benguela",
  "Bié",
  "Cabinda",
  "Cuando Cubango",
  "Cuanza Norte",
  "Cuanza Sul",
  "Cunene",
  "Huambo",
  "Huíla",
  "Icolo e Bengo",
  "Luanda",
  "Lunda Norte",
  "Lunda Sul",
  "Malanje",
  "Moxico",
  "Namibe",
  "Uíge",
  "Zaire",
] as const

export type AngolaProvince = (typeof ANGOLA_PROVINCES)[number]

export const PAYMENT_METHODS = [
  { value: "transferencia", label: "Transferência Bancária" },
  { value: "numerario", label: "Numerário" },
  { value: "cheque", label: "Cheque" },
  { value: "multicaixa", label: "Multicaixa Express" },
  { value: "tpa", label: "TPA (Terminal de Pagamento)" },
] as const

export type PaymentMethod = (typeof PAYMENT_METHODS)[number]["value"]
