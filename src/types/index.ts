export interface Customer {
  id: string
  organization_id: string
  type: "company" | "individual"
  name: string
  nif: string | null
  email: string | null
  phone: string | null
  mobile: string | null
  website: string | null
  address_line1: string | null
  address_line2: string | null
  city: string | null
  province: string | null
  country: string
  contact_person: string | null
  notes: string | null
  credit_limit: number
  payment_terms: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Product {
  id: string
  organization_id: string
  type: "product" | "service"
  code: string | null
  name: string
  description: string | null
  unit: string
  unit_price: number
  cost_price: number
  tax_rate: number
  tax_exempt: boolean
  category: string | null
  stock_quantity: number
  min_stock_quantity: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Invoice {
  id: string
  organization_id: string
  customer_id: string | null
  number: string | null
  type: "invoice" | "credit_note" | "debit_note" | "proforma" | "receipt"
  status: "draft" | "sent" | "paid" | "partially_paid" | "overdue" | "cancelled"
  issue_date: string
  due_date: string | null
  currency: string
  subtotal: number
  tax_total: number
  discount_total: number
  total: number
  amount_paid: number
  notes: string | null
  terms: string | null
  payment_method: string | null
  created_by: string | null
  created_at: string
  updated_at: string
  customer?: Customer
  items?: InvoiceItem[]
}

export interface InvoiceItem {
  id: string
  invoice_id: string
  product_id: string | null
  description: string
  quantity: number
  unit: string
  unit_price: number
  discount_percent: number
  discount_amount: number
  tax_rate: number
  tax_amount: number
  line_total: number
  sort_order: number
}

export interface BankAccount {
  id: string
  organization_id: string
  bank_name: string
  bank_code: string | null
  account_number: string | null
  iban: string | null
  swift: string | null
  account_type: "corrente" | "poupanca" | "salarios"
  currency: string
  opening_balance: number
  current_balance: number
  is_primary: boolean
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface BankTransaction {
  id: string
  organization_id: string
  bank_account_id: string
  type: "credit" | "debit"
  amount: number
  date: string
  description: string | null
  reference: string | null
  category: string | null
  invoice_id: string | null
  payment_id: string | null
  reconciled: boolean
  imported_from: string | null
  reconciled_with_type: string | null
  reconciled_with_id: string | null
  reconciled_at: string | null
  reconciled_by: string | null
  purchase_invoice_id: string | null
  requisition_id: string | null
  created_at: string
}

export interface Payment {
  id: string
  organization_id: string
  invoice_id: string | null
  bank_account_id: string | null
  amount: number
  payment_date: string
  payment_method: string | null
  reference: string | null
  notes: string | null
  type: "received" | "made"
  created_by: string | null
  created_at: string
  invoice?: Invoice
  bank_account?: BankAccount
}

export interface Account {
  id: string
  organization_id: string
  code: string
  name: string
  type: "asset" | "liability" | "equity" | "revenue" | "expense"
  parent_code: string | null
  is_group: boolean
  is_active: boolean
  description: string | null
  created_at: string
}

export interface JournalEntry {
  id: string
  organization_id: string
  entry_number: string | null
  date: string
  description: string
  reference: string | null
  source_type: "manual" | "invoice" | "payment" | "payroll" | null
  source_id: string | null
  status: "draft" | "posted" | "cancelled"
  total_debit: number
  total_credit: number
  created_by: string | null
  posted_at: string | null
  created_at: string
  lines?: JournalEntryLine[]
}

export interface JournalEntryLine {
  id: string
  journal_entry_id: string
  account_id: string
  description: string | null
  debit: number
  credit: number
  sort_order: number
  account?: Account
}
