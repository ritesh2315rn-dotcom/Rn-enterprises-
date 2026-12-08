import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  PackageSearch,
  Building2,
  User,
  FileSpreadsheet,
  ChevronDown,
  ChevronUp,
  Calculator,
} from 'lucide-react';
import {
  BusinessProfile,
  DocumentType,
  InvoiceLineItem,
  InvoiceRecord,
  PaymentStatus,
} from '../types/invoice';
import { calculateInvoiceTotals, formatINR } from '../data/materialsCatalog';

interface InvoiceEditorProps {
  invoice: InvoiceRecord;
  business: BusinessProfile;
  onChangeInvoice: (updater: (prev: InvoiceRecord) => InvoiceRecord) => void;
  onChangeBusiness: (updater: (prev: BusinessProfile) => BusinessProfile) => void;
  onOpenMaterialModal: () => void;
}

const UNIT_OPTIONS = ['Nos', 'Mtr', 'Coil', 'Box', 'Set', 'Pcs', 'Lot', 'Point', 'Cam', 'Day'];

export const InvoiceEditor: React.FC<InvoiceEditorProps> = ({
  invoice,
  business,
  onChangeInvoice,
  onChangeBusiness,
  onOpenMaterialModal,
}) => {
  const [showBusinessSection, setShowBusinessSection] = useState(false);

  const totals = calculateInvoiceTotals(invoice);

  const updateField = <K extends keyof InvoiceRecord>(key: K, value: InvoiceRecord[K]) => {
    onChangeInvoice((prev) => ({
      ...prev,
      [key]: value,
      updatedAt: new Date().toISOString(),
    }));
  };

  const updateClient = (field: keyof InvoiceRecord['client'], value: string) => {
    onChangeInvoice((prev) => ({
      ...prev,
      client: { ...prev.client, [field]: value },
      updatedAt: new Date().toISOString(),
    }));
  };

  const updateItem = (id: string, patch: Partial<InvoiceLineItem>) => {
    onChangeInvoice((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
      updatedAt: new Date().toISOString(),
    }));
  };

  const addBlankRow = () => {
    const newItem: InvoiceLineItem = {
      id: `item_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      description: '',
      unit: 'Nos',
      qty: 1,
      rate: 0,
    };
    onChangeInvoice((prev) => ({
      ...prev,
      items: [...prev.items, newItem],
      updatedAt: new Date().toISOString(),
    }));
  };

  const removeRow = (id: string) => {
    onChangeInvoice((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
      updatedAt: new Date().toISOString(),
    }));
  };

  return (
    <div className="editor-panel space-y-5">
      {/* 1. Document & Client Details Card */}
      <section className="rounded-2xl bg-white border border-[#dce4ee] shadow-xs overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 bg-[#f8fafc] border-b border-[#e5ecf3] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="w-4 h-4 text-[#183b5c]" />
            <h2 className="text-sm sm:text-base font-bold text-[#10243a]">
              Invoice & Quotation Details
            </h2>
          </div>
          <span className="text-xs font-mono font-medium text-[#8a6a24]">
            {invoice.invoiceNumber}
          </span>
        </div>

        <div className="p-4 sm:p-5 space-y-5">
          {/* Document Meta Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#33475b] mb-1.5">
                Document Type
              </label>
              <select
                value={invoice.documentType}
                onChange={(e) => updateField('documentType', e.target.value as DocumentType)}
                className="w-full min-h-[44px] rounded-xl border border-[#cfd9e4] bg-white px-3 text-sm text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
              >
                <option value="Quotation">Quotation</option>
                <option value="Tax Invoice">Tax Invoice</option>
                <option value="Proforma Invoice">Proforma Invoice</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#33475b] mb-1.5">
                Number
              </label>
              <input
                type="text"
                value={invoice.invoiceNumber}
                onChange={(e) => updateField('invoiceNumber', e.target.value)}
                placeholder="RNE-2026-001"
                className="w-full min-h-[44px] rounded-xl border border-[#cfd9e4] bg-white px-3 text-sm font-mono text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#33475b] mb-1.5">
                Date
              </label>
              <input
                type="date"
                value={invoice.invoiceDate}
                onChange={(e) => updateField('invoiceDate', e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#cfd9e4] bg-white px-3 text-sm text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#33475b] mb-1.5">
                Status
              </label>
              <select
                value={invoice.status}
                onChange={(e) => updateField('status', e.target.value as PaymentStatus)}
                className="w-full min-h-[44px] rounded-xl border border-[#cfd9e4] bg-white px-3 text-sm text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
              >
                <option value="Draft">Draft</option>
                <option value="Sent">Sent</option>
                <option value="Paid">Paid</option>
              </select>
            </div>
          </div>

          <div className="border-t border-[#eef2f6] pt-4">
            <div className="flex items-center gap-2 mb-3">
              <User className="w-4 h-4 text-[#183b5c]" />
              <h3 className="text-sm font-bold text-[#10243a]">Customer / Site Information</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#33475b] mb-1.5">
                  Customer Name
                </label>
                <input
                  type="text"
                  value={invoice.client.name}
                  onChange={(e) => updateClient('name', e.target.value)}
                  placeholder="Client or Organization Name"
                  className="w-full min-h-[44px] rounded-xl border border-[#cfd9e4] bg-white px-3 text-sm text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#33475b] mb-1.5">
                  Project / Site Name
                </label>
                <input
                  type="text"
                  value={invoice.client.companyOrSite}
                  onChange={(e) => updateClient('companyOrSite', e.target.value)}
                  placeholder="Apartment, Showroom, Factory..."
                  className="w-full min-h-[44px] rounded-xl border border-[#cfd9e4] bg-white px-3 text-sm text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#33475b] mb-1.5">
                  Phone / WhatsApp
                </label>
                <input
                  type="tel"
                  value={invoice.client.phone}
                  onChange={(e) => updateClient('phone', e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full min-h-[44px] rounded-xl border border-[#cfd9e4] bg-white px-3 text-sm text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#33475b] mb-1.5">
                  Valid Until / Due Date
                </label>
                <input
                  type="date"
                  value={invoice.dueDate}
                  onChange={(e) => updateField('dueDate', e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#cfd9e4] bg-white px-3 text-sm text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
                />
              </div>

              <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#33475b] mb-1.5">
                    Billing / Site Address
                  </label>
                  <input
                    type="text"
                    value={invoice.client.address}
                    onChange={(e) => updateClient('address', e.target.value)}
                    placeholder="Street, Landmark, City, PIN"
                    className="w-full min-h-[44px] rounded-xl border border-[#cfd9e4] bg-white px-3 text-sm text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#33475b] mb-1.5">
                    Client GSTIN (Optional)
                  </label>
                  <input
                    type="text"
                    value={invoice.client.gstin}
                    onChange={(e) => updateClient('gstin', e.target.value.toUpperCase())}
                    placeholder="27XXXXX..."
                    className="w-full min-h-[44px] rounded-xl border border-[#cfd9e4] bg-white px-3 text-sm font-mono text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Editable Line Items Table */}
      <section className="rounded-2xl bg-white border border-[#dce4ee] shadow-xs overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 bg-[#f8fafc] border-b border-[#e5ecf3] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#10243a]">
              Work & Material Line Items
            </h2>
            <p className="text-xs text-[#52657a]">
              Add custom rows or import directly from the Material Rate Card.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenMaterialModal}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#c7a45b] bg-[#fbf7ed] hover:bg-[#f4ead2] text-[#10243a] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors"
            >
              <PackageSearch className="w-4 h-4 text-[#b28c40]" />
              <span>Pick Materials</span>
            </button>
            <button
              type="button"
              onClick={addBlankRow}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#10243a] hover:bg-[#183b5c] text-[#f4ead2] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Plus className="w-4 h-4 text-[#c7a45b]" />
              <span>Add Row</span>
            </button>
          </div>
        </div>

        {/* Horizontal scroll wrapper for mobile */}
        <div className="overflow-x-auto rn-scroll">
          <table className="w-full min-w-[680px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e5ecf3] bg-[#fbfcfe] text-[11px] font-bold uppercase tracking-wider text-[#52657a]">
                <th className="py-2.5 pl-4 pr-2 w-10">#</th>
                <th className="py-2.5 px-2">Item / Service Description</th>
                <th className="py-2.5 px-2 w-24">Unit</th>
                <th className="py-2.5 px-2 w-24 text-right">Qty</th>
                <th className="py-2.5 px-2 w-32 text-right">Rate (₹)</th>
                <th className="py-2.5 px-2 w-32 text-right">Total (₹)</th>
                <th className="py-2.5 pl-2 pr-4 w-12 text-center">Del</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f6]">
              {invoice.items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 px-4 text-center">
                    <p className="text-sm font-medium text-[#33475b]">No line items added yet.</p>
                    <p className="text-xs text-[#64748b] mt-1">
                      Tap "Add Row" or "Pick Materials" to build your invoice or quotation.
                    </p>
                  </td>
                </tr>
              ) : (
                invoice.items.map((item, idx) => {
                  const lineTotal = (Number(item.qty) || 0) * (Number(item.rate) || 0);
                  return (
                    <tr key={item.id} className="hover:bg-[#f8fafc]/70 transition-colors">
                      <td className="py-2.5 pl-4 pr-2 text-xs font-mono text-[#64748b] tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) => updateItem(item.id, { description: e.target.value })}
                          placeholder="e.g. Polycab 2.5 sqmm Wire or 4MP IP Camera"
                          className="w-full min-h-[40px] rounded-lg border border-[#d6e0ea] bg-white px-2.5 text-sm text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <select
                          value={item.unit}
                          onChange={(e) => updateItem(item.id, { unit: e.target.value })}
                          className="w-full min-h-[40px] rounded-lg border border-[#d6e0ea] bg-white px-2 text-sm text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
                        >
                          {UNIT_OPTIONS.map((u) => (
                            <option key={u} value={u}>
                              {u}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="number"
                          min={0}
                          step="any"
                          value={item.qty}
                          onChange={(e) =>
                            updateItem(item.id, { qty: Math.max(0, Number(e.target.value)) })
                          }
                          className="w-full min-h-[40px] rounded-lg border border-[#d6e0ea] bg-white px-2.5 text-sm font-mono text-right text-[#10243a] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="number"
                          min={0}
                          step="any"
                          value={item.rate}
                          onChange={(e) =>
                            updateItem(item.id, { rate: Math.max(0, Number(e.target.value)) })
                          }
                          className="w-full min-h-[40px] rounded-lg border border-[#d6e0ea] bg-white px-2.5 text-sm font-mono text-right text-[#10243a] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
                        />
                      </td>
                      <td className="py-2 px-2 text-right font-mono text-sm font-semibold text-[#10243a] tabular-nums whitespace-nowrap">
                        {formatINR(lineTotal)}
                      </td>
                      <td className="py-2 pl-2 pr-4 text-center">
                        <button
                          type="button"
                          onClick={() => removeRow(item.id)}
                          aria-label={`Remove item ${idx + 1}`}
                          className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Summary & Charges Footer */}
        <div className="p-4 sm:p-5 bg-[#f8fafc] border-t border-[#e5ecf3] grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#33475b] mb-1.5">
                Notes / Terms & Conditions
              </label>
              <textarea
                rows={4}
                value={invoice.notes}
                onChange={(e) => updateField('notes', e.target.value)}
                placeholder="Warranty, payment terms, validity..."
                className="w-full rounded-xl border border-[#cfd9e4] bg-white p-3 text-sm text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#52657a]">
              <Calculator className="w-3.5 h-3.5 text-[#b28c40]" />
              <span>Tax, Discount & Charges</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#33475b] mb-1">
                  GST Rate (%)
                </label>
                <select
                  value={invoice.gstPercent}
                  onChange={(e) => updateField('gstPercent', Number(e.target.value))}
                  className="w-full min-h-[44px] rounded-xl border border-[#cfd9e4] bg-white px-3 text-sm font-mono text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
                >
                  <option value={0}>0% (No GST)</option>
                  <option value={5}>5% GST</option>
                  <option value={12}>12% GST</option>
                  <option value={18}>18% GST</option>
                  <option value={28}>28% GST</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#33475b] mb-1">
                  Discount (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={invoice.discountAmount}
                  onChange={(e) =>
                    updateField('discountAmount', Math.max(0, Number(e.target.value)))
                  }
                  className="w-full min-h-[44px] rounded-xl border border-[#cfd9e4] bg-white px-3 text-sm font-mono text-right text-[#10243a] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#33475b] mb-1">
                  Extra Charge Label
                </label>
                <input
                  type="text"
                  value={invoice.extraChargesLabel}
                  onChange={(e) => updateField('extraChargesLabel', e.target.value)}
                  placeholder="Conveyance / Installation"
                  className="w-full min-h-[44px] rounded-xl border border-[#cfd9e4] bg-white px-3 text-sm text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#33475b] mb-1">
                  Extra Charges (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={invoice.extraCharges}
                  onChange={(e) =>
                    updateField('extraCharges', Math.max(0, Number(e.target.value)))
                  }
                  className="w-full min-h-[44px] rounded-xl border border-[#cfd9e4] bg-white px-3 text-sm font-mono text-right text-[#10243a] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
                />
              </div>
            </div>

            <div className="rounded-xl bg-[#10243a] text-white p-3.5 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#f4ead2]">
                Grand Total
              </span>
              <span className="font-mono text-lg font-bold text-[#f4ead2] tabular-nums">
                {formatINR(totals.grandTotal)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Business & Contact/Location Links (Collapsible) */}
      <section className="rounded-2xl bg-white border border-[#dce4ee] shadow-xs overflow-hidden">
        <button
          type="button"
          onClick={() => setShowBusinessSection((s) => !s)}
          className="w-full min-h-[52px] px-4 sm:px-5 py-3 bg-[#f8fafc] hover:bg-[#f1f5f9] flex items-center justify-between gap-3 text-left transition-colors"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Building2 className="w-4 h-4 text-[#183b5c] shrink-0" />
            <div className="min-w-0">
              <span className="block text-sm font-bold text-[#10243a] truncate">
                RN Enterprises Profile & Contact Links
              </span>
              <span className="block text-xs text-[#52657a] truncate">
                Phone, WhatsApp, Website, Google Maps, GSTIN & Bank Details
              </span>
            </div>
          </div>
          {showBusinessSection ? (
            <ChevronUp className="w-4 h-4 text-[#52657a] shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#52657a] shrink-0" />
          )}
        </button>

        {showBusinessSection && (
          <div className="p-4 sm:p-5 border-t border-[#e5ecf3] grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#33475b] mb-1">
                Company Name
              </label>
              <input
                type="text"
                value={business.companyName}
                onChange={(e) =>
                  onChangeBusiness((p) => ({ ...p, companyName: e.target.value }))
                }
                className="w-full min-h-[44px] rounded-xl border border-[#cfd9e4] px-3 text-sm text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#33475b] mb-1">
                Tagline
              </label>
              <input
                type="text"
                value={business.tagline}
                onChange={(e) => onChangeBusiness((p) => ({ ...p, tagline: e.target.value }))}
                className="w-full min-h-[44px] rounded-xl border border-[#cfd9e4] px-3 text-sm text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#33475b] mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={business.phone}
                onChange={(e) => onChangeBusiness((p) => ({ ...p, phone: e.target.value }))}
                placeholder="+91 7709117694"
                className="w-full min-h-[44px] rounded-xl border border-[#cfd9e4] px-3 text-sm text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#33475b] mb-1">
                WhatsApp Number (with country code)
              </label>
              <input
                type="text"
                value={business.whatsapp}
                onChange={(e) => onChangeBusiness((p) => ({ ...p, whatsapp: e.target.value }))}
                placeholder="917709117694"
                className="w-full min-h-[44px] rounded-xl border border-[#cfd9e4] px-3 text-sm font-mono text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#33475b] mb-1">
                Email
              </label>
              <input
                type="email"
                value={business.email}
                onChange={(e) => onChangeBusiness((p) => ({ ...p, email: e.target.value }))}
                className="w-full min-h-[44px] rounded-xl border border-[#cfd9e4] px-3 text-sm text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#33475b] mb-1">
                Website URL
              </label>
              <input
                type="url"
                value={business.website}
                onChange={(e) => onChangeBusiness((p) => ({ ...p, website: e.target.value }))}
                className="w-full min-h-[44px] rounded-xl border border-[#cfd9e4] px-3 text-sm text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#33475b] mb-1">
                Google Maps Location Link
              </label>
              <input
                type="url"
                value={business.mapsUrl}
                onChange={(e) => onChangeBusiness((p) => ({ ...p, mapsUrl: e.target.value }))}
                placeholder="https://maps.google.com/?q=..."
                className="w-full min-h-[44px] rounded-xl border border-[#cfd9e4] px-3 text-sm text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#33475b] mb-1">
                Business GSTIN
              </label>
              <input
                type="text"
                value={business.gstin}
                onChange={(e) =>
                  onChangeBusiness((p) => ({ ...p, gstin: e.target.value.toUpperCase() }))
                }
                className="w-full min-h-[44px] rounded-xl border border-[#cfd9e4] px-3 text-sm font-mono text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#33475b] mb-1">
                Authorized Signatory
              </label>
              <input
                type="text"
                value={business.signatoryName}
                onChange={(e) =>
                  onChangeBusiness((p) => ({ ...p, signatoryName: e.target.value }))
                }
                className="w-full min-h-[44px] rounded-xl border border-[#cfd9e4] px-3 text-sm text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#33475b] mb-1">
                Office / Shop Address
              </label>
              <input
                type="text"
                value={business.address}
                onChange={(e) => onChangeBusiness((p) => ({ ...p, address: e.target.value }))}
                className="w-full min-h-[44px] rounded-xl border border-[#cfd9e4] px-3 text-sm text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#33475b] mb-1">
                Bank / UPI Payment Details
              </label>
              <input
                type="text"
                value={business.bankDetails}
                onChange={(e) => onChangeBusiness((p) => ({ ...p, bankDetails: e.target.value }))}
                className="w-full min-h-[44px] rounded-xl border border-[#cfd9e4] px-3 text-sm text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
