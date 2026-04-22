"use client"

import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"
import * as XLSX from "xlsx"

// =============================================
// PDF EXPORT
// =============================================
export function exportToPDF(options: {
  title: string
  subtitle?: string
  headers: string[]
  rows: (string | number)[][]
  filename: string
  orientation?: "portrait" | "landscape"
  totals?: (string | number)[]
}) {
  const doc = new jsPDF({ orientation: options.orientation || "portrait" })

  // Header
  doc.setFontSize(18)
  doc.setTextColor(30, 64, 175) // blue-900
  doc.text("INOV 360", 14, 20)
  doc.setFontSize(8)
  doc.setTextColor(100)
  doc.text("INOV Holding, Lda. | NIF: 5412345678 | www.inov360.ao", 14, 26)

  // Title
  doc.setFontSize(14)
  doc.setTextColor(0)
  doc.text(options.title, 14, 38)

  if (options.subtitle) {
    doc.setFontSize(9)
    doc.setTextColor(100)
    doc.text(options.subtitle, 14, 44)
  }

  // Table
  const startY = options.subtitle ? 50 : 44
  const body = [...options.rows]
  if (options.totals) {
    body.push(options.totals)
  }

  autoTable(doc, {
    head: [options.headers],
    body,
    startY,
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [30, 64, 175], textColor: [255, 255, 255], fontStyle: "bold" },
    footStyles: { fillColor: [240, 240, 240], fontStyle: "bold" },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    didParseCell: (data) => {
      // Bold last row if it's totals
      if (options.totals && data.row.index === body.length - 1) {
        data.cell.styles.fontStyle = "bold"
        data.cell.styles.fillColor = [240, 240, 240]
      }
    },
  })

  // Footer
  const pageCount = doc.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(7)
    doc.setTextColor(150)
    const pageHeight = doc.internal.pageSize.getHeight()
    doc.text(
      `Documento gerado por INOV 360 — ${new Date().toLocaleDateString("pt-AO")} — Página ${i}/${pageCount}`,
      14,
      pageHeight - 10
    )
  }

  doc.save(`${options.filename}.pdf`)
}

// =============================================
// INVOICE PDF EXPORT
// =============================================
export function exportInvoicePDF(invoice: {
  number: string
  issue_date: string
  due_date?: string
  customer_name: string
  customer_nif?: string
  customer_address?: string
  items: { description: string; quantity: number; unit_price: number; tax_rate: number; tax_amount: number; line_total: number }[]
  subtotal: number
  tax_total: number
  total: number
  agt_atcud?: string
  agt_hash_control?: string
  agt_software_cert?: string
  notes?: string
}) {
  const doc = new jsPDF()

  // Company Header
  doc.setFontSize(20)
  doc.setTextColor(30, 64, 175)
  doc.text("INOV 360", 14, 22)
  doc.setFontSize(9)
  doc.setTextColor(80)
  doc.text("INOV Holding, Lda.", 14, 28)
  doc.text("NIF: 5412345678", 14, 33)
  doc.text("Rua da Missão, Luanda, Angola", 14, 38)
  doc.text("Tel: +244 923 000 000 | info@inov360.ao", 14, 43)

  // Invoice Title
  doc.setFontSize(16)
  doc.setTextColor(0)
  doc.text("FACTURA", 150, 22, { align: "right" })
  doc.setFontSize(12)
  doc.text(invoice.number, 150, 29, { align: "right" })
  doc.setFontSize(9)
  doc.setTextColor(80)
  doc.text(`Data: ${invoice.issue_date}`, 150, 36, { align: "right" })
  if (invoice.due_date) doc.text(`Vencimento: ${invoice.due_date}`, 150, 41, { align: "right" })

  // AGT Bar
  doc.setFillColor(245, 245, 245)
  doc.rect(14, 48, 182, 8, "F")
  doc.setFontSize(7)
  doc.setTextColor(80)
  doc.text(`ATCUD: ${invoice.agt_atcud || "N/A"} | Hash: ${invoice.agt_hash_control || "N/A"} | Software: ${invoice.agt_software_cert || "INOV360-2026"}`, 16, 53)

  // Customer
  doc.setFontSize(8)
  doc.setTextColor(100)
  doc.text("ADQUIRENTE", 14, 65)
  doc.setFontSize(10)
  doc.setTextColor(0)
  doc.text(invoice.customer_name, 14, 71)
  doc.setFontSize(9)
  doc.setTextColor(80)
  if (invoice.customer_nif) doc.text(`NIF: ${invoice.customer_nif}`, 14, 76)
  if (invoice.customer_address) doc.text(invoice.customer_address, 14, 81)

  // Items Table
  const itemRows = invoice.items.map((item, i) => [
    String(i + 1),
    item.description,
    String(item.quantity),
    formatNum(item.unit_price),
    `${item.tax_rate}%`,
    formatNum(item.tax_amount),
    formatNum(item.line_total),
  ])

  autoTable(doc, {
    head: [["#", "Descrição", "Qtd.", "Preço Unit.", "IVA%", "IVA Valor", "Total"]],
    body: itemRows,
    startY: 88,
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [30, 64, 175], textColor: [255, 255, 255] },
    columnStyles: {
      0: { cellWidth: 10 },
      2: { halign: "center", cellWidth: 15 },
      3: { halign: "right", cellWidth: 28 },
      4: { halign: "center", cellWidth: 15 },
      5: { halign: "right", cellWidth: 25 },
      6: { halign: "right", cellWidth: 28 },
    },
  })

  // Totals
  const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 5
  doc.setFontSize(9)
  doc.text("Subtotal:", 130, finalY)
  doc.text(formatNum(invoice.subtotal) + " Kz", 196, finalY, { align: "right" })
  doc.text("IVA:", 130, finalY + 6)
  doc.text(formatNum(invoice.tax_total) + " Kz", 196, finalY + 6, { align: "right" })
  doc.setFontSize(12)
  doc.setFont("helvetica", "bold")
  doc.line(130, finalY + 10, 196, finalY + 10)
  doc.text("TOTAL:", 130, finalY + 17)
  doc.text(formatNum(invoice.total) + " Kz", 196, finalY + 17, { align: "right" })
  doc.setFont("helvetica", "normal")

  // Notes
  if (invoice.notes) {
    doc.setFontSize(8)
    doc.setTextColor(80)
    doc.text("Observações: " + invoice.notes, 14, finalY + 28, { maxWidth: 180 })
  }

  // AGT Footer
  doc.setFontSize(7)
  doc.setTextColor(120)
  const footerY = doc.internal.pageSize.getHeight() - 20
  doc.text("Documento processado por programa certificado pela AGT. " + (invoice.agt_software_cert || "INOV360-2026"), 105, footerY, { align: "center" })
  doc.text(`${invoice.number} — ATCUD: ${invoice.agt_atcud || "N/A"} — Hash: ${invoice.agt_hash_control || "N/A"}`, 105, footerY + 4, { align: "center" })
  doc.text("INOV 360 — www.inov360.ao", 105, footerY + 8, { align: "center" })

  doc.save(`${invoice.number.replace(/\s/g, "_").replace(/\//g, "-")}.pdf`)
}

// =============================================
// EXCEL EXPORT
// =============================================
export function exportToExcel(options: {
  title: string
  headers: string[]
  rows: (string | number)[][]
  filename: string
  sheetName?: string
  totals?: (string | number)[]
}) {
  const wsData = [
    ["INOV 360 — INOV Holding, Lda."],
    [options.title],
    [`Gerado em: ${new Date().toLocaleDateString("pt-AO")}`],
    [],
    options.headers,
    ...options.rows,
  ]

  if (options.totals) {
    wsData.push([])
    wsData.push(options.totals)
  }

  const ws = XLSX.utils.aoa_to_sheet(wsData)

  // Column widths
  ws["!cols"] = options.headers.map(() => ({ wch: 18 }))

  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, options.sheetName || "Dados")
  XLSX.writeFile(wb, `${options.filename}.xlsx`)
}

// Helper
function formatNum(v: number): string {
  return new Intl.NumberFormat("pt-AO", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v)
}
