"use client"

import { useEffect, useState, useCallback } from "react"
import { useParams } from "next/navigation"
import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/shared/status-badge"
import { getInvoice, postInvoice } from "@/lib/actions/invoices"
import { formatKz } from "@/lib/utils/format-currency"
import { exportInvoicePDF } from "@/lib/utils/export"
import { numberToWords } from "@/lib/utils/number-to-words"
import { Printer, Send, Loader2, FileCheck, FileX, Download } from "lucide-react"

interface InvoiceDetail {
  id: string; number: string; type: string; status: string; series: string
  issue_date: string; due_date: string | null
  subtotal: number; tax_total: number; discount_total: number; total: number; amount_paid: number
  notes: string | null; payment_method: string | null
  agt_atcud: string | null; agt_hash: string | null; agt_hash_control: string | null
  agt_software_cert: string | null; agt_qr_code: string | null
  customer: { name: string; nif: string | null; email: string | null; phone: string | null; address_line1: string | null; city: string | null; province: string | null } | null
  items: { id: string; description: string; quantity: number; unit: string; unit_price: number; tax_rate: number; tax_amount: number; line_total: number; discount_percent: number; product: { name: string; code: string | null } | null }[]
}

export default function FacturaDetalhePage() {
  const params = useParams()
  const id = params.id as string
  const [invoice, setInvoice] = useState<InvoiceDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [posting, setPosting] = useState(false)
  const [cancelling, setCancelling] = useState(false)

  const loadInvoice = useCallback(async () => {
    const res = await getInvoice(id)
    if (res.data) setInvoice(res.data as unknown as InvoiceDetail)
    setLoading(false)
  }, [id])

  useEffect(() => { loadInvoice() }, [loadInvoice])

  async function handlePost() { setPosting(true); const r = await postInvoice(id); if (!r.error) await loadInvoice(); setPosting(false) }
  async function handleCancel() {
    if (!confirm("Anular esta factura? Será gerada uma Nota de Crédito.")) return
    setCancelling(true); const { cancelInvoice } = await import("@/lib/actions/invoices"); await cancelInvoice(id); await loadInvoice(); setCancelling(false)
  }

  if (loading || !invoice) return <div className="space-y-6"><PageHeader title="Factura" description="A carregar..." /></div>

  const fmtDate = (d: string) => new Date(d).toLocaleDateString("pt-AO")
  const payLabel: Record<string, string> = { transferencia: "Transferência Bancária", numerario: "Numerário", cheque: "Cheque", multicaixa: "Multicaixa", tpa: "TPA" }
  const typeLabel = invoice.type === "proforma" ? "Proforma" : invoice.type === "credit_note" ? "Nota de Crédito" : "Factura"

  return (
    <div className="space-y-6">
      <PageHeader title={`${typeLabel} ${invoice.number}`} description={invoice.customer?.name || ""}>
        {invoice.status === "draft" && <Button onClick={handlePost} disabled={posting}>{posting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}{posting ? "A emitir..." : "Emitir"}</Button>}
        {invoice.status === "paid" && <Button className="bg-green-700 hover:bg-green-800" onClick={() => window.print()}><FileCheck className="h-4 w-4" /> Recibo</Button>}
        {["sent","partially_paid","overdue"].includes(invoice.status) && <Button variant="destructive" onClick={handleCancel} disabled={cancelling}><FileX className="h-4 w-4" />{cancelling ? "..." : "Anular"}</Button>}
        <Button variant="outline" onClick={() => window.print()}><Printer className="h-4 w-4" /> Imprimir</Button>
        <Button variant="outline" onClick={() => exportInvoicePDF({ number: invoice.number, issue_date: fmtDate(invoice.issue_date), due_date: invoice.due_date ? fmtDate(invoice.due_date) : undefined, customer_name: invoice.customer?.name || "", customer_nif: invoice.customer?.nif || undefined, customer_address: [invoice.customer?.address_line1, invoice.customer?.city].filter(Boolean).join(", ") || undefined, items: (invoice.items||[]).map(i=>({description:i.description,quantity:i.quantity,unit_price:i.unit_price,tax_rate:i.tax_rate,tax_amount:i.tax_amount,line_total:i.line_total})), subtotal: invoice.subtotal, tax_total: invoice.tax_total, total: invoice.total, agt_atcud: invoice.agt_atcud||undefined, agt_hash_control: invoice.agt_hash_control||undefined, agt_software_cert: invoice.agt_software_cert||undefined })}><Download className="h-4 w-4" /> PDF</Button>
      </PageHeader>

      {invoice.status === "paid" && <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-center gap-3 max-w-5xl mx-auto"><FileCheck className="h-5 w-5 text-green-600" /><p className="font-semibold text-green-800 text-sm">Factura Paga — Recibo Disponível</p></div>}
      {invoice.status === "cancelled" && <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-3 max-w-5xl mx-auto"><FileX className="h-5 w-5 text-red-600" /><p className="font-semibold text-red-800 text-sm">Factura Anulada — Nota de Crédito Emitida</p></div>}

      {/* FACTURA - Layout Primavera/Odoo */}
      <Card className="max-w-5xl mx-auto print:shadow-none print:border-0">
        <CardContent className="p-8 text-[13px] leading-relaxed">
          {/* Header: Empresa + Cliente */}
          <div className="flex justify-between items-start mb-6">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-900 text-sm font-bold text-white">I</div>
                <div><p className="text-lg font-bold text-blue-900 leading-none">INOV</p><p className="text-[8px] text-muted-foreground">HOLDING CORPORATE</p></div>
              </div>
              <p className="font-bold text-sm">INOV HOLDING CORPORATE-PRESTAÇÃO DE SERVIÇOS, LDA</p>
              <p>Contribuinte N.º: 5002541874</p>
              <p>Avenida Comandante Gika-Bairro Alvalade, Nº 241 1</p>
              <p>Luanda | 0000</p>
              <p>Telef. +244 943318482</p>
              <p>Capital Social 1 000 000,00</p>
              <p>geral@inov.ao</p>
            </div>
            <div className="text-right space-y-0.5">
              <p className="text-xs text-muted-foreground">Exmo.(a) Sr.(a)</p>
              <p className="font-bold text-sm">{invoice.customer?.name || "Consumidor Final"}</p>
              {invoice.customer?.address_line1 && <p>{invoice.customer.address_line1}</p>}
              <p>{invoice.customer?.city || "Luanda"}</p>
            </div>
          </div>

          {/* Título Factura */}
          <div className="border-b-2 border-black pb-1 mb-3 flex justify-between items-end">
            <h2 className="text-lg font-bold">{typeLabel} FT {invoice.number}</h2>
            <span className="text-sm font-semibold">Original</span>
          </div>

          {/* Meta: NIF, Moeda, Pagamento, Data, Vencimento */}
          <table className="w-full mb-3 text-[12px] border-collapse"><thead><tr className="bg-gray-100">
            <th className="p-2 text-left font-semibold border border-gray-300">V/N.º Contrib.</th>
            <th className="p-2 text-left font-semibold border border-gray-300">Moeda</th>
            <th className="p-2 text-left font-semibold border border-gray-300">Condição Pagamento</th>
            <th className="p-2 text-left font-semibold border border-gray-300">Data</th>
            <th className="p-2 text-left font-semibold border border-gray-300">Vencimento</th>
          </tr></thead><tbody><tr>
            <td className="p-2 border border-gray-300">{invoice.customer?.nif || "-"}</td>
            <td className="p-2 border border-gray-300">AKZ</td>
            <td className="p-2 border border-gray-300">{payLabel[invoice.payment_method || ""] || "Factura 30 dias"}</td>
            <td className="p-2 border border-gray-300 font-semibold">{fmtDate(invoice.issue_date)}</td>
            <td className="p-2 border border-gray-300 font-semibold">{invoice.due_date ? fmtDate(invoice.due_date) : "-"}</td>
          </tr></tbody></table>

          {/* Itens: Artigo, Descrição, Qtd, Un, Pr.Unit, Desc, IVA, Valor */}
          <table className="w-full mb-3 text-[12px] border-collapse"><thead><tr className="bg-gray-100">
            <th className="p-2 text-left font-semibold border border-gray-300">Artigo</th>
            <th className="p-2 text-left font-semibold border border-gray-300">Descrição</th>
            <th className="p-2 text-right font-semibold border border-gray-300">Qtd.</th>
            <th className="p-2 text-center font-semibold border border-gray-300">Un.</th>
            <th className="p-2 text-right font-semibold border border-gray-300">Pr. Unitário</th>
            <th className="p-2 text-right font-semibold border border-gray-300">Desc.</th>
            <th className="p-2 text-right font-semibold border border-gray-300">IVA</th>
            <th className="p-2 text-right font-semibold border border-gray-300">Valor</th>
          </tr></thead><tbody>
            {(invoice.items||[]).map(item => (
              <tr key={item.id}>
                <td className="p-2 border border-gray-300 font-medium">{item.product?.code || "MERCOS"}</td>
                <td className="p-2 border border-gray-300">{item.description}</td>
                <td className="p-2 border border-gray-300 text-right">{item.quantity.toFixed(2)}</td>
                <td className="p-2 border border-gray-300 text-center">{(item.unit||"un").toUpperCase()}</td>
                <td className="p-2 border border-gray-300 text-right">{formatKz(item.unit_price)}</td>
                <td className="p-2 border border-gray-300 text-right">{item.discount_percent > 0 ? `${item.discount_percent}%` : "0,00"}</td>
                <td className="p-2 border border-gray-300 text-right">{item.tax_rate.toFixed(2)}</td>
                <td className="p-2 border border-gray-300 text-right font-semibold">{formatKz(item.line_total)}</td>
              </tr>
            ))}
          </tbody></table>

          {/* AGT Line */}
          <div className="border-t border-b py-1.5 mb-4 text-[10px] text-muted-foreground">
            <p>EZ15-Processado por programa validado n.º 41/AGT/2019 | Data {fmtDate(invoice.issue_date)} / © {invoice.agt_software_cert || "INOV360"}</p>
          </div>

          {/* Tax + Totals */}
          <div className="grid grid-cols-2 gap-8 mb-4">
            <div>
              <p className="font-bold text-sm mb-2">Quadro Resumo de Impostos</p>
              <table className="w-full text-[11px] border-collapse"><thead><tr className="bg-gray-50">
                <th className="p-1.5 text-left border font-semibold">Taxa/Valor</th>
                <th className="p-1.5 text-right border font-semibold">Incid./Qtd.</th>
                <th className="p-1.5 text-right border font-semibold">Total</th>
              </tr></thead><tbody><tr>
                <td className="p-1.5 border">IVA ({invoice.items?.[0]?.tax_rate || 14}%)</td>
                <td className="p-1.5 border text-right">{formatKz(invoice.subtotal)}</td>
                <td className="p-1.5 border text-right">{formatKz(invoice.tax_total)}</td>
              </tr></tbody></table>
            </div>
            <div>
              <table className="w-full text-[12px]"><tbody>
                <tr><td className="py-1">Mercadoria/Serviços</td><td className="py-1 text-right font-medium">{formatKz(invoice.subtotal)}</td></tr>
                <tr><td className="py-1">Desconto Comercial</td><td className="py-1 text-right">0,00</td></tr>
                <tr><td className="py-1">Desconto Adicional</td><td className="py-1 text-right">0,00</td></tr>
                <tr><td className="py-1">Portes</td><td className="py-1 text-right">0,00</td></tr>
                <tr><td className="py-1">Outros Serviços</td><td className="py-1 text-right">0,00</td></tr>
                <tr><td className="py-1">Adiantamentos</td><td className="py-1 text-right">0,00</td></tr>
                <tr><td className="py-1">IEC/Outras Contribuições</td><td className="py-1 text-right">0,00</td></tr>
                <tr className="border-t"><td className="py-1">Acerto</td><td className="py-1 text-right">0,00</td></tr>
                <tr className="border-t-2 border-black"><td className="py-2 font-bold text-base">Total ( AKZ )</td><td className="py-2 text-right font-bold text-base">{formatKz(invoice.total)}</td></tr>
              </tbody></table>
              <p className="text-[11px] text-muted-foreground mt-1 italic">{numberToWords(invoice.total)}.</p>
            </div>
          </div>

          {/* Carga / Descarga */}
          <div className="grid grid-cols-2 gap-8 mb-4 text-[11px] border-t pt-3">
            <div><p className="font-semibold mb-1">Carga</p><p>N/ Morada - {fmtDate(invoice.issue_date)}</p><p>Avenida Comandante Gika-Bairro Alvalade, Nº 24</p><p>Luanda | 0000 | Angola</p></div>
            <div><p className="font-semibold mb-1">Descarga</p><p>V/ Morada</p><p>{invoice.customer?.address_line1 || ""}</p><p>{invoice.customer?.city || "Luanda"} | Angola (LUANDA)</p></div>
          </div>

          {/* Coordenadas Bancárias */}
          <div className="border-t pt-3 mb-2">
            <p className="font-bold text-sm mb-2">Coordenadas Bancárias</p>
            <table className="text-[11px]"><thead><tr>
              <th className="pr-8 text-left font-semibold">BANCO</th><th className="pr-8 text-left font-semibold">CONTA</th><th className="text-left font-semibold">IBAN</th>
            </tr></thead><tbody><tr>
              <td className="pr-8">BFA</td><td className="pr-8">35324918930001</td><td>AO06.0006.0000.3817.3164.3017.4</td>
            </tr></tbody></table>
          </div>

          <p className="text-[10px] text-muted-foreground mt-4 border-t pt-2">Operador: admin | Pág. 1/1</p>
        </CardContent>
      </Card>
    </div>
  )
}
