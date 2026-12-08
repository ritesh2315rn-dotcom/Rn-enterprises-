export type DocumentType = 'Tax Invoice' | 'Quotation' | 'Proforma Invoice';

export type PaymentStatus = 'Draft' | 'Sent' | 'Paid';

export interface BusinessProfile {
  companyName: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  mapsUrl: string;
  gstin: string;
  address: string;
  signatoryName: string;
  bankDetails: string;
}

export interface ClientDetails {
  name: string;
  companyOrSite: string;
  phone: string;
  email: string;
  address: string;
  gstin: string;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  unit: string;
  qty: number;
  rate: number;
  category?: string;
}

export interface InvoiceRecord {
  id: string;
  documentType: DocumentType;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  status: PaymentStatus;
  client: ClientDetails;
  items: InvoiceLineItem[];
  gstPercent: number;
  discountAmount: number;
  extraChargesLabel: string;
  extraCharges: number;
  notes: string;
  updatedAt: string;
}

export type MaterialDomain = 'Electrical' | 'CCTV';

export interface MaterialCatalogItem {
  id: string;
  category: string;
  domain: MaterialDomain;
  name: string;
  rate: number;
  qty: number;
  unit: string;
  unitOptions: string[];
  company: string;
  companyOptions: string[];
  note?: string;
}

export type ServiceModalType = 'electrical' | 'cctv' | null;
export type PrintMode = 'invoice' | 'material';
