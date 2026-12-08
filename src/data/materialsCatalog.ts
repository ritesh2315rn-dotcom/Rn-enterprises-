import { BusinessProfile, InvoiceRecord, MaterialCatalogItem } from '../types/invoice';

export const OLD_DEFAULT_PHONES = ['+91 98765 43210', '+91 XXXXXXXXXX'];
export const OLD_DEFAULT_WHATSAPPS = ['919876543210', '91XXXXXXXXXX'];
export const OLD_DEFAULT_ADDRESS =
  'Shop No. 14, Ground Floor, Vishwakarma Complex, Sector 12, Industrial Area';

export const DEFAULT_BUSINESS_PROFILE: BusinessProfile = {
  companyName: 'RN Enterprises',
  tagline: 'Electrical Solutions • CCTV Security Systems',
  phone: '+91 7709117694',
  whatsapp: '917709117694',
  email: 'info@rnenterprises.in',
  website: 'https://rnenterprises.in',
  mapsUrl: 'https://maps.google.com/?q=Market+Yard,+Pune',
  gstin: '27AABCR1234E1Z5',
  address: 'Market Yard, Pune',
  signatoryName: 'Ratan N. (Authorized Signatory)',
  bankDetails: 'UPI / NEFT: RN Enterprises • HDFC Bank • A/C: 50200012345678 • IFSC: HDFC0001234',
};

export function buildTelHref(phone: string): string {
  const cleaned = phone.trim().replace(/[^+\dA-Za-z]/g, '');
  return `tel:${cleaned || '+917709117694'}`;
}

export function buildWhatsAppHref(whatsapp: string, phone?: string): string {
  const raw = (whatsapp || phone || '917709117694').trim();
  const cleaned = raw.replace(/[^0-9A-Za-z]/g, '');
  return `https://wa.me/${cleaned || '917709117694'}`;
}

export function todayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDaysISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createInvoiceNumber(seq = 1): string {
  const year = new Date().getFullYear();
  return `RNE-${year}-${String(seq).padStart(3, '0')}`;
}

export function createDefaultInvoice(seq = 1): InvoiceRecord {
  return {
    id: `inv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    documentType: 'Quotation',
    invoiceNumber: createInvoiceNumber(seq),
    invoiceDate: todayISO(),
    dueDate: addDaysISO(15),
    status: 'Draft',
    client: {
      name: 'Apex Builders & Residency',
      companyOrSite: 'Wing B Commercial Fit-Out',
      phone: '+91 98220 11450',
      email: 'projects@apexresidency.in',
      address: 'Plot 42, Ring Road, Phase 2',
      gstin: '',
    },
    items: [
      {
        id: 'item_1',
        description: 'Polycab FR-LSH Copper Wire 2.5 sqmm (Power Circuit)',
        unit: 'Coil',
        qty: 4,
        rate: 2450,
        category: 'Wires & Cables',
      },
      {
        id: 'item_2',
        description: 'Havells 12-Way Double Door SPN Distribution Board',
        unit: 'Nos',
        qty: 2,
        rate: 2250,
        category: 'Switchgear & Distribution',
      },
      {
        id: 'item_3',
        description: 'Hikvision 4MP ColorVu Bullet IP Camera (Outdoor)',
        unit: 'Nos',
        qty: 4,
        rate: 3650,
        category: 'CCTV Cameras & Recorders',
      },
      {
        id: 'item_4',
        description: 'Electrical DB Dressing & CCTV Commissioning Labour',
        unit: 'Lot',
        qty: 1,
        rate: 4500,
        category: 'Installation & Labour',
      },
    ],
    gstPercent: 18,
    discountAmount: 0,
    extraChargesLabel: 'Site Conveyance & Mounting',
    extraCharges: 0,
    notes:
      '1. Quotation valid for 15 days from date of issue.\n2. Standard manufacturer warranty applies to all electrical & CCTV hardware.\n3. 50% advance with work order; balance upon testing & handover.',
    updatedAt: new Date().toISOString(),
  };
}

export function createBlankInvoice(seq = 1): InvoiceRecord {
  return {
    id: `inv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    documentType: 'Tax Invoice',
    invoiceNumber: createInvoiceNumber(seq),
    invoiceDate: todayISO(),
    dueDate: addDaysISO(15),
    status: 'Draft',
    client: {
      name: '',
      companyOrSite: '',
      phone: '',
      email: '',
      address: '',
      gstin: '',
    },
    items: [
      {
        id: `item_${Date.now()}`,
        description: '',
        unit: 'Nos',
        qty: 1,
        rate: 0,
      },
    ],
    gstPercent: 18,
    discountAmount: 0,
    extraChargesLabel: 'Installation / Site Charges',
    extraCharges: 0,
    notes:
      '1. Goods once sold / installed will carry standard manufacturer warranty.\n2. Payment due within 15 days of invoice date.',
    updatedAt: new Date().toISOString(),
  };
}

export const INITIAL_MATERIAL_CATALOG: MaterialCatalogItem[] = [
  // Wires & Cables (Electrical)
  {
    id: 'mat_w1',
    category: 'Wires & Cables',
    domain: 'Electrical',
    name: '1.0 sqmm FR-LSH Copper Wire (90m Coil)',
    rate: 1180,
    qty: 0,
    unit: 'Coil',
    unitOptions: ['Coil', 'Mtr', 'Box'],
    company: 'Polycab',
    companyOptions: ['Polycab', 'Finolex', 'Havells', 'RR Kabel', 'KEI'],
  },
  {
    id: 'mat_w2',
    category: 'Wires & Cables',
    domain: 'Electrical',
    name: '1.5 sqmm FR-LSH Copper Wire (90m Coil)',
    rate: 1640,
    qty: 0,
    unit: 'Coil',
    unitOptions: ['Coil', 'Mtr', 'Box'],
    company: 'Polycab',
    companyOptions: ['Polycab', 'Finolex', 'Havells', 'RR Kabel', 'KEI'],
  },
  {
    id: 'mat_w3',
    category: 'Wires & Cables',
    domain: 'Electrical',
    name: '2.5 sqmm FR-LSH Copper Wire (90m Coil)',
    rate: 2450,
    qty: 0,
    unit: 'Coil',
    unitOptions: ['Coil', 'Mtr', 'Box'],
    company: 'Polycab',
    companyOptions: ['Polycab', 'Finolex', 'Havells', 'RR Kabel', 'KEI'],
  },
  {
    id: 'mat_w4',
    category: 'Wires & Cables',
    domain: 'Electrical',
    name: '4.0 sqmm FR-LSH Copper Wire (90m Coil)',
    rate: 3780,
    qty: 0,
    unit: 'Coil',
    unitOptions: ['Coil', 'Mtr', 'Box'],
    company: 'Finolex',
    companyOptions: ['Finolex', 'Polycab', 'Havells', 'RR Kabel'],
  },
  {
    id: 'mat_w5',
    category: 'Wires & Cables',
    domain: 'Electrical',
    name: '6.0 sqmm Main Line Copper Wire (90m Coil)',
    rate: 5650,
    qty: 0,
    unit: 'Coil',
    unitOptions: ['Coil', 'Mtr'],
    company: 'Polycab',
    companyOptions: ['Polycab', 'Finolex', 'Havells', 'KEI'],
  },

  // Switchgear & Distribution (Electrical)
  {
    id: 'mat_s1',
    category: 'Switchgear & Distribution',
    domain: 'Electrical',
    name: 'SP MCB 6A–32A (C-Curve)',
    rate: 220,
    qty: 0,
    unit: 'Nos',
    unitOptions: ['Nos', 'Box'],
    company: 'Havells',
    companyOptions: ['Havells', 'Legrand', 'Schneider', 'L&T', 'ABB'],
  },
  {
    id: 'mat_s2',
    category: 'Switchgear & Distribution',
    domain: 'Electrical',
    name: 'DP Isolator 40A / 63A',
    rate: 580,
    qty: 0,
    unit: 'Nos',
    unitOptions: ['Nos'],
    company: 'Legrand',
    companyOptions: ['Legrand', 'Havells', 'Schneider', 'ABB'],
  },
  {
    id: 'mat_s3',
    category: 'Switchgear & Distribution',
    domain: 'Electrical',
    name: 'RCCB / ELCB 40A 30mA (2-Pole)',
    rate: 2150,
    qty: 0,
    unit: 'Nos',
    unitOptions: ['Nos'],
    company: 'Schneider',
    companyOptions: ['Schneider', 'Legrand', 'Havells', 'ABB'],
  },
  {
    id: 'mat_s4',
    category: 'Switchgear & Distribution',
    domain: 'Electrical',
    name: '12-Way Double Door SPN Distribution Board',
    rate: 2250,
    qty: 0,
    unit: 'Nos',
    unitOptions: ['Nos'],
    company: 'Havells',
    companyOptions: ['Havells', 'Legrand', 'Schneider', 'Anchor'],
  },
  {
    id: 'mat_s5',
    category: 'Switchgear & Distribution',
    domain: 'Electrical',
    name: 'Modular Switch 6A / 16A Socket Set with Plate',
    rate: 390,
    qty: 0,
    unit: 'Set',
    unitOptions: ['Set', 'Nos'],
    company: 'Anchor Roma',
    companyOptions: ['Anchor Roma', 'Legrand', 'Havells', 'GM', 'Goldmedal'],
  },

  // Conduits, Lighting & Earthing (Electrical)
  {
    id: 'mat_c1',
    category: 'Conduits, Lighting & Earthing',
    domain: 'Electrical',
    name: 'Heavy Duty PVC Conduit Pipe 25mm (3m Length)',
    rate: 135,
    qty: 0,
    unit: 'Pcs',
    unitOptions: ['Pcs', 'Bundle', 'Mtr'],
    company: 'Precision',
    companyOptions: ['Precision', 'Polycab', 'AKG', 'Finolex'],
  },
  {
    id: 'mat_c2',
    category: 'Conduits, Lighting & Earthing',
    domain: 'Electrical',
    name: 'LED Ceiling Panel Light 15W/18W (Cool/Warm)',
    rate: 480,
    qty: 0,
    unit: 'Nos',
    unitOptions: ['Nos', 'Box'],
    company: 'Philips',
    companyOptions: ['Philips', 'Havells', 'Syska', 'Wipro', 'Crompton'],
  },
  {
    id: 'mat_c3',
    category: 'Conduits, Lighting & Earthing',
    domain: 'Electrical',
    name: 'LED Outdoor Flood Light 50W IP66 Waterproof',
    rate: 1450,
    qty: 0,
    unit: 'Nos',
    unitOptions: ['Nos'],
    company: 'Philips',
    companyOptions: ['Philips', 'Havells', 'Crompton', 'Bajaj'],
  },
  {
    id: 'mat_c4',
    category: 'Conduits, Lighting & Earthing',
    domain: 'Electrical',
    name: 'Chemical Earthing Electrode Kit with Backfill Compound',
    rate: 3400,
    qty: 0,
    unit: 'Set',
    unitOptions: ['Set'],
    company: 'TruePower',
    companyOptions: ['TruePower', 'Ashlok', 'Standard Copper'],
  },
  {
    id: 'mat_c5',
    category: 'Conduits, Lighting & Earthing',
    domain: 'Electrical',
    name: 'Electrical Point Wiring & DB Installation Labour',
    rate: 350,
    qty: 0,
    unit: 'Point',
    unitOptions: ['Point', 'Lot', 'Day'],
    company: 'RN Enterprises',
    companyOptions: ['RN Enterprises'],
  },

  // CCTV Cameras & Recorders (CCTV)
  {
    id: 'mat_v1',
    category: 'CCTV Cameras & Recorders',
    domain: 'CCTV',
    name: '2MP Full HD Outdoor Bullet Camera (IR 20m)',
    rate: 1450,
    qty: 0,
    unit: 'Nos',
    unitOptions: ['Nos'],
    company: 'Hikvision',
    companyOptions: ['Hikvision', 'CP Plus', 'Dahua', 'Uniview'],
  },
  {
    id: 'mat_v2',
    category: 'CCTV Cameras & Recorders',
    domain: 'CCTV',
    name: '2MP Full HD Indoor Dome Camera with Audio',
    rate: 1380,
    qty: 0,
    unit: 'Nos',
    unitOptions: ['Nos'],
    company: 'CP Plus',
    companyOptions: ['CP Plus', 'Hikvision', 'Dahua', 'Uniview'],
  },
  {
    id: 'mat_v3',
    category: 'CCTV Cameras & Recorders',
    domain: 'CCTV',
    name: '4MP IP ColorVu Night-Vision Bullet Camera (PoE)',
    rate: 3650,
    qty: 0,
    unit: 'Nos',
    unitOptions: ['Nos'],
    company: 'Hikvision',
    companyOptions: ['Hikvision', 'Dahua', 'CP Plus', 'Uniview'],
  },
  {
    id: 'mat_v4',
    category: 'CCTV Cameras & Recorders',
    domain: 'CCTV',
    name: '4-Channel HD DVR / NVR Recorder',
    rate: 4200,
    qty: 0,
    unit: 'Nos',
    unitOptions: ['Nos'],
    company: 'Hikvision',
    companyOptions: ['Hikvision', 'CP Plus', 'Dahua'],
  },
  {
    id: 'mat_v5',
    category: 'CCTV Cameras & Recorders',
    domain: 'CCTV',
    name: '8-Channel HD DVR / NVR Recorder',
    rate: 6400,
    qty: 0,
    unit: 'Nos',
    unitOptions: ['Nos'],
    company: 'Hikvision',
    companyOptions: ['Hikvision', 'CP Plus', 'Dahua'],
  },
  {
    id: 'mat_v6',
    category: 'CCTV Cameras & Recorders',
    domain: 'CCTV',
    name: 'Surveillance Hard Disk Drive 1TB (24x7 Rated)',
    rate: 4350,
    qty: 0,
    unit: 'Nos',
    unitOptions: ['Nos'],
    company: 'WD Purple',
    companyOptions: ['WD Purple', 'Seagate SkyHawk', 'Toshiba S300'],
  },
  {
    id: 'mat_v7',
    category: 'CCTV Cameras & Recorders',
    domain: 'CCTV',
    name: 'Surveillance Hard Disk Drive 2TB (24x7 Rated)',
    rate: 6200,
    qty: 0,
    unit: 'Nos',
    unitOptions: ['Nos'],
    company: 'Seagate SkyHawk',
    companyOptions: ['Seagate SkyHawk', 'WD Purple', 'Toshiba S300'],
  },

  // CCTV Cabling, Power & Accessories (CCTV)
  {
    id: 'mat_a1',
    category: 'CCTV Cabling, Power & Accessories',
    domain: 'CCTV',
    name: '3+1 CCTV Coaxial Cable (90m Pure Copper)',
    rate: 1650,
    qty: 0,
    unit: 'Coil',
    unitOptions: ['Coil', 'Mtr'],
    company: 'D-Link',
    companyOptions: ['D-Link', 'Finolex', 'Polycab', 'CP Plus', 'Hikvision'],
  },
  {
    id: 'mat_a2',
    category: 'CCTV Cabling, Power & Accessories',
    domain: 'CCTV',
    name: 'Cat6 UTP Pure Copper LAN Cable (305m Box)',
    rate: 6800,
    qty: 0,
    unit: 'Box',
    unitOptions: ['Box', 'Mtr', 'Coil'],
    company: 'D-Link',
    companyOptions: ['D-Link', 'Polycab', 'Finolex', 'Molex'],
  },
  {
    id: 'mat_a3',
    category: 'CCTV Cabling, Power & Accessories',
    domain: 'CCTV',
    name: '8-Port Gigabit PoE Switch (2 Uplink)',
    rate: 3250,
    qty: 0,
    unit: 'Nos',
    unitOptions: ['Nos'],
    company: 'TP-Link',
    companyOptions: ['TP-Link', 'D-Link', 'Hikvision', 'CP Plus'],
  },
  {
    id: 'mat_a4',
    category: 'CCTV Cabling, Power & Accessories',
    domain: 'CCTV',
    name: '8-Channel 12V 10A Regulated SMPS Power Supply',
    rate: 950,
    qty: 0,
    unit: 'Nos',
    unitOptions: ['Nos'],
    company: 'CP Plus',
    companyOptions: ['CP Plus', 'Hikvision', 'Erd', 'Consistent'],
  },
  {
    id: 'mat_a5',
    category: 'CCTV Cabling, Power & Accessories',
    domain: 'CCTV',
    name: '2U Wall Mount Metal CCTV / Network Rack with Lock',
    rate: 1450,
    qty: 0,
    unit: 'Nos',
    unitOptions: ['Nos'],
    company: 'Valrack',
    companyOptions: ['Valrack', 'D-Link', 'Netrack'],
  },
  {
    id: 'mat_a6',
    category: 'CCTV Cabling, Power & Accessories',
    domain: 'CCTV',
    name: 'PVC Weatherproof Camera Junction Box + BNC/DC Set',
    rate: 160,
    qty: 0,
    unit: 'Set',
    unitOptions: ['Set', 'Nos'],
    company: 'Standard',
    companyOptions: ['Standard', 'CP Plus', 'Hikvision'],
  },
  {
    id: 'mat_a7',
    category: 'CCTV Cabling, Power & Accessories',
    domain: 'CCTV',
    name: 'CCTV Camera Mounting, Cabling & Mobile View Setup',
    rate: 550,
    qty: 0,
    unit: 'Cam',
    unitOptions: ['Cam', 'Lot'],
    company: 'RN Enterprises',
    companyOptions: ['RN Enterprises'],
  },
];

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

export function formatINRCompact(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(safe);
}

export function calculateInvoiceTotals(invoice: InvoiceRecord) {
  const subtotal = invoice.items.reduce((sum, item) => {
    const q = Number.isFinite(item.qty) ? item.qty : 0;
    const r = Number.isFinite(item.rate) ? item.rate : 0;
    return sum + q * r;
  }, 0);
  const discount = Math.max(0, Math.min(subtotal, Number(invoice.discountAmount) || 0));
  const taxableBase = Math.max(0, subtotal - discount);
  const gstAmount = (taxableBase * (Number(invoice.gstPercent) || 0)) / 100;
  const extraCharges = Math.max(0, Number(invoice.extraCharges) || 0);
  const grandTotal = taxableBase + gstAmount + extraCharges;
  return {
    subtotal,
    discount,
    taxableBase,
    gstAmount,
    extraCharges,
    grandTotal,
  };
}

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function twoDigitsToWords(n: number): string {
  if (n < 20) return ONES[n];
  return TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '');
}

function threeDigitsToWords(n: number): string {
  if (n === 0) return '';
  if (n < 100) return twoDigitsToWords(n);
  const rem = n % 100;
  return ONES[Math.floor(n / 100)] + ' Hundred' + (rem ? ' ' + twoDigitsToWords(rem) : '');
}

export function amountInWordsINR(amount: number): string {
  const rounded = Math.round((Number.isFinite(amount) ? amount : 0) * 100) / 100;
  const rupees = Math.floor(rounded);
  const paise = Math.round((rounded - rupees) * 100);

  if (rupees === 0 && paise === 0) return 'Rupees Zero Only';

  const crore = Math.floor(rupees / 10000000);
  const lakh = Math.floor((rupees % 10000000) / 100000);
  const thousand = Math.floor((rupees % 100000) / 1000);
  const hundreds = rupees % 1000;

  const parts: string[] = [];
  if (crore) parts.push(`${threeDigitsToWords(crore)} Crore`);
  if (lakh) parts.push(`${twoDigitsToWords(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigitsToWords(thousand)} Thousand`);
  if (hundreds) parts.push(threeDigitsToWords(hundreds));

  const rupeeStr = parts.length ? `Rupees ${parts.join(' ')}` : '';
  const paiseStr = paise ? ` and ${twoDigitsToWords(paise)} Paise` : '';
  return `${rupeeStr}${paiseStr} Only`.trim();
}
