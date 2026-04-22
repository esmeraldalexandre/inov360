export const ANGOLA_BANKS = [
  { code: "BAI", name: "BAI - Banco Angolano de Investimentos", swift: "BAIAAOAL" },
  { code: "BFA", name: "BFA - Banco de Fomento Angola", swift: "BFMXAOLU" },
  { code: "BIC", name: "Banco BIC", swift: "BICAAOAL" },
  { code: "BPC", name: "BPC - Banco de Poupança e Crédito", swift: "BPCXAOLU" },
  { code: "BMA", name: "Millennium Atlantico", swift: "ATLAAOLU" },
  { code: "SBA", name: "Standard Bank Angola", swift: "SBICAOLU" },
  { code: "BEC", name: "Banco Económico", swift: "BESCAOLU" },
  { code: "BYT", name: "Banco Yetu", swift: "BYTUAOLU" },
  { code: "BPR", name: "Banco Prestígio", swift: "BPREAOLU" },
  { code: "BCGA", name: "Banco Caixa Geral Angola", swift: "CGDIAOLU" },
  { code: "BSL", name: "Banco Sol", swift: "BSOLAOLU" },
  { code: "BVR", name: "Banco Valor", swift: "BVALAOLU" },
  { code: "BKV", name: "Banco Keve", swift: "BKEVAOLU" },
  { code: "BDA", name: "Banco de Desenvolvimento de Angola", swift: "BDANAOLU" },
  { code: "BNI", name: "Banco de Negócios Internacional", swift: "BNIAOLU" },
  { code: "BCH", name: "Banco Comercial do Huambo", swift: "BCHAOLU" },
  { code: "FNB", name: "FNB Angola", swift: "FIRNAOAL" },
] as const

export type AngolaBank = (typeof ANGOLA_BANKS)[number]
