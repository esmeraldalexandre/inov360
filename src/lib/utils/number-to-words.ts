// Converter número para extenso em Português
const units = ["", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove"]
const teens = ["dez", "onze", "doze", "treze", "catorze", "quinze", "dezasseis", "dezassete", "dezoito", "dezanove"]
const tens = ["", "", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"]
const hundreds = ["", "cento", "duzentos", "trezentos", "quatrocentos", "quinhentos", "seiscentos", "setecentos", "oitocentos", "novecentos"]

function convertGroup(n: number): string {
  if (n === 0) return ""
  if (n === 100) return "cem"

  let result = ""
  if (n >= 100) {
    result += hundreds[Math.floor(n / 100)]
    n %= 100
    if (n > 0) result += " e "
  }
  if (n >= 20) {
    result += tens[Math.floor(n / 10)]
    n %= 10
    if (n > 0) result += " e "
  }
  if (n >= 10) {
    result += teens[n - 10]
    return result
  }
  if (n > 0) {
    result += units[n]
  }
  return result
}

export function numberToWords(value: number): string {
  if (value === 0) return "zero kwanzas"

  const intPart = Math.floor(Math.abs(value))
  const decPart = Math.round((Math.abs(value) - intPart) * 100)

  let result = ""

  if (intPart >= 1000000) {
    const millions = Math.floor(intPart / 1000000)
    result += millions === 1 ? "um milhão" : convertGroup(millions) + " milhões"
    const remainder = intPart % 1000000
    if (remainder > 0) result += " "
  }

  const afterMillions = intPart % 1000000
  if (afterMillions >= 1000) {
    const thousands = Math.floor(afterMillions / 1000)
    if (thousands === 1) result += "mil"
    else result += convertGroup(thousands) + " mil"
    const remainder = afterMillions % 1000
    if (remainder > 0 && remainder < 100) result += " e "
    else if (remainder > 0) result += " "
  }

  const lastThree = intPart % 1000
  if (lastThree > 0) {
    if (intPart >= 1000 && lastThree < 100) {
      // already added " e "
    }
    result += convertGroup(lastThree)
  }

  result += intPart === 1 ? " kwanza" : " kwanzas"

  if (decPart > 0) {
    result += " e " + convertGroup(decPart)
    result += decPart === 1 ? " cêntimo" : " cêntimos"
  }

  return result
}
