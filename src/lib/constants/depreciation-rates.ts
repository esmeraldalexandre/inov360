// Mapa de Depreciação/Amortização - Lei 207/15 (Angola)
// Taxas anuais de amortização por categoria de bem
export const DEPRECIATION_CATEGORIES = [
  // Edifícios e Construções
  { category: "Edifícios Industriais", rate: 5.00, life: 20, account: "431" },
  { category: "Edifícios Comerciais e Administrativos", rate: 4.00, life: 25, account: "431" },
  { category: "Construções Ligeiras", rate: 10.00, life: 10, account: "431" },

  // Equipamento Básico
  { category: "Máquinas e Equipamentos Industriais", rate: 12.50, life: 8, account: "432" },
  { category: "Ferramentas e Utensílios", rate: 25.00, life: 4, account: "432" },
  { category: "Moldes e Modelos", rate: 20.00, life: 5, account: "432" },

  // Equipamento de Transporte
  { category: "Viaturas Ligeiras", rate: 25.00, life: 4, account: "434" },
  { category: "Viaturas Pesadas", rate: 20.00, life: 5, account: "434" },
  { category: "Motociclos", rate: 25.00, life: 4, account: "434" },
  { category: "Barcos e Embarcações", rate: 10.00, life: 10, account: "434" },

  // Equipamento Administrativo
  { category: "Mobiliário de Escritório", rate: 12.50, life: 8, account: "435" },
  { category: "Equipamento Informático", rate: 33.33, life: 3, account: "435" },
  { category: "Software", rate: 33.33, life: 3, account: "444" },
  { category: "Equipamento de Comunicação", rate: 20.00, life: 5, account: "435" },
  { category: "Equipamento de Segurança", rate: 12.50, life: 8, account: "435" },

  // Outros
  { category: "Equipamento de Climatização", rate: 12.50, life: 8, account: "433" },
  { category: "Equipamento Eléctrico", rate: 10.00, life: 10, account: "433" },
  { category: "Instalações e Benfeitorias", rate: 10.00, life: 10, account: "431" },
  { category: "Activos Biológicos", rate: 20.00, life: 5, account: "437" },
  { category: "Propriedade Intelectual", rate: 20.00, life: 5, account: "442" },
  { category: "Marcas e Patentes", rate: 10.00, life: 10, account: "443" },
] as const

export type DepreciationCategory = (typeof DEPRECIATION_CATEGORIES)[number]
