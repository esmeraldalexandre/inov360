// IVA - Imposto sobre o Valor Acrescentado (Angola)
export const IVA_RATE = 14
export const IVA_EXEMPT_RATE = 0

// IRT - Imposto sobre o Rendimento do Trabalho
// Tabela progressiva (valores mensais em AOA)
export const IRT_BRACKETS = [
  { min: 0, max: 100000, rate: 0, deduction: 0 },
  { min: 100001, max: 150000, rate: 13, deduction: 13000 },
  { min: 150001, max: 200000, rate: 16, deduction: 17500 },
  { min: 200001, max: 300000, rate: 18, deduction: 21500 },
  { min: 300001, max: 500000, rate: 19, deduction: 24500 },
  { min: 500001, max: 1000000, rate: 20, deduction: 29500 },
  { min: 1000001, max: 1500000, rate: 21, deduction: 39500 },
  { min: 1500001, max: 2000000, rate: 22, deduction: 54500 },
  { min: 2000001, max: 2500000, rate: 23, deduction: 74500 },
  { min: 2500001, max: 5000000, rate: 24, deduction: 99500 },
  { min: 5000001, max: 10000000, rate: 24.5, deduction: 124500 },
  { min: 10000001, max: Infinity, rate: 25, deduction: 174500 },
] as const

// INSS - Instituto Nacional de Segurança Social
export const INSS_EMPLOYEE_RATE = 3 // 3% pago pelo empregado
export const INSS_EMPLOYER_RATE = 8 // 8% pago pelo empregador

export function calculateIRT(grossSalary: number): number {
  for (const bracket of IRT_BRACKETS) {
    if (grossSalary >= bracket.min && grossSalary <= bracket.max) {
      return Math.max(0, (grossSalary * bracket.rate) / 100 - bracket.deduction)
    }
  }
  return 0
}

export function calculateINSS(
  grossSalary: number,
  type: "employee" | "employer"
): number {
  const rate = type === "employee" ? INSS_EMPLOYEE_RATE : INSS_EMPLOYER_RATE
  return (grossSalary * rate) / 100
}

export function calculateNetSalary(grossSalary: number): {
  gross: number
  irt: number
  inssEmployee: number
  inssEmployer: number
  totalDeductions: number
  net: number
} {
  const irt = calculateIRT(grossSalary)
  const inssEmployee = calculateINSS(grossSalary, "employee")
  const inssEmployer = calculateINSS(grossSalary, "employer")
  const totalDeductions = irt + inssEmployee

  return {
    gross: grossSalary,
    irt,
    inssEmployee,
    inssEmployer,
    totalDeductions,
    net: grossSalary - totalDeductions,
  }
}
