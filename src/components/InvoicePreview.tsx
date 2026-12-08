import React from 'react';
import { Phone, MessageCircle, Globe, MapPin, Mail } from 'lucide-react';
import { BusinessProfile, InvoiceRecord } from '../types/invoice';
import {
  amountInWordsINR,
  buildTelHref,
  buildWhatsAppHref,
  calculateInvoiceTotals,
  formatINR,
} from '../data/materialsCatalog';
import { BrandLogo } from './BrandLogo';

interface InvoicePreviewProps {
  invoice: InvoiceRecord;
  business: BusinessProfile;
}

export const InvoicePreview: React.FC<InvoicePreviewProps> = ({ invoice, business }) => {
  const totals = calculateInvoiceTotals(invoice);
  const telHref = buildTelHref(business.phone);
  const waHref = buildWhatsAppHref(business.whatsapp, business.phone);

  return (
    <div className="print-sheet-invoice bg-white rounded-2xl border border-[#dce4ee] shadow-sm overflow-hidden print:rounded-none print:border-none print:shadow-none">
      {/* Top Navy & Gold Brand Header */}
      <div className="bg-[#10243a] text-white px-5 sm:px-7 py-5 border-b-4 border-[#c7a45b]">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <BrandLogo size={46} variant="light" />
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                {business.companyName || 'RN Enterprises'}
              </h2>
              <p className="text-xs sm:text-sm text-[#f4ead2] font-medium mt-0.5">
                {business.tagline}
              </p>
              <div className="mt-1.5 flex items-center gap-1.5 text-xs sm:text-[13px] font-medium text-white/90">
                <MapPin className="w-3.5 h-3.5 text-[#c7a45b] shrink-0" />
                <span>{business.address || 'Market Yard, Pune'}</span>
              </div>
              {business.gstin && (
                <p className="text-[11px] font-mono text-[#f4ead2]/90 mt-1">
                  GSTIN: {business.gstin}
                </p>
              )}
            </div>
          </div>

          <div className="sm:text-right shrink-0">
            <div className="inline-block border border-[#c7a45b]/60 bg-[#183b5c] px-3 py-1 rounded-md">
              <span className="text-xs font-bold uppercase tracking-widest text-[#f4ead2]">
                {invoice.documentType}
              </span>
            </div>
            <div className="mt-2 font-mono text-sm font-bold text-white">
              {invoice.invoiceNumber || 'RNE-DRAFT'}
            </div>
            <div className="text-xs text-white/80 mt-0.5 tabular-nums">
              Date: {invoice.invoiceDate || '—'}
            </div>
            {invoice.dueDate && (
              <div className="text-xs text-white/70 tabular-nums">
                Valid / Due: {invoice.dueDate}
              </div>
            )}
          </div>
        </div>

        {/* Interactive Contact & Location Links Strip */}
        <div className="mt-4 pt-3 border-t border-white/15 flex flex-wrap items-center gap-2.5 text-xs text-[#f4ead2]">
          {business.phone && (
            <a
              href={telHref}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#183b5c] border border-[#c7a45b]/45 font-semibold text-white hover:bg-[#224d76] transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#c7a45b]" />
              <span>{business.phone}</span>
            </a>
          )}
          {(business.whatsapp || business.phone) && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#183b5c] border border-[#c7a45b]/45 font-semibold text-[#f4ead2] hover:bg-[#224d76] transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#c7a45b]" />
              <span>WhatsApp</span>
            </a>
          )}
          {business.email && (
            <a
              href={`mailto:${business.email}`}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-[#c7a45b]" />
              <span>{business.email}</span>
            </a>
          )}
          {business.website && (
            <a
              href={business.website.startsWith('http') ? business.website : `https://${business.website}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-[#c7a45b]" />
              <span>{business.website.replace(/^https?:\/\//, '')}</span>
            </a>
          )}
          {business.mapsUrl && (
            <a
              href={business.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-[#c7a45b]" />
              <span>Location Map</span>
            </a>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-5 sm:p-7 space-y-6">
        {/* Bill To & Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-5 border-b border-[#e5ecf3]">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#8a6a24]">
              Bill To / Client Details
            </div>
            <div className="mt-1.5 text-base font-bold text-[#10243a]">
              {invoice.client.name || 'Customer Name'}
            </div>
            {invoice.client.companyOrSite && (
              <div className="text-sm font-medium text-[#183b5c]">
                {invoice.client.companyOrSite}
              </div>
            )}
            {invoice.client.address && (
              <div className="text-xs text-[#475569] mt-1 leading-relaxed">
                {invoice.client.address}
              </div>
            )}
            <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#52657a]">
              {invoice.client.phone && <span>Ph: {invoice.client.phone}</span>}
              {invoice.client.gstin && (
                <span className="font-mono">GSTIN: {invoice.client.gstin}</span>
              )}
            </div>
          </div>

          <div className="sm:text-right flex flex-col justify-between bg-[#f8fafc] sm:bg-transparent p-3 sm:p-0 rounded-xl border border-[#e5ecf3] sm:border-none">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#52657a]">
                Amount Payable
              </div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-[#10243a] tabular-nums">
                {formatINR(totals.grandTotal)}
              </div>
            </div>
            <div className="mt-2 text-xs text-[#52657a]">
              Status:{' '}
              <span className="font-semibold text-[#10243a]">{invoice.status}</span>
            </div>
          </div>
        </div>

        {/* Line Items Table */}
        <div className="overflow-x-auto rn-scroll print:overflow-visible">
          <table className="w-full min-w-[500px] print:min-w-0 border-collapse text-left">
            <thead>
              <tr className="bg-[#10243a] text-[#f4ead2] text-[11px] font-bold uppercase tracking-wider">
                <th className="py-2.5 px-3 w-10 rounded-tl-lg print:rounded-none">#</th>
                <th className="py-2.5 px-3">Description</th>
                <th className="py-2.5 px-3 w-16 text-center">Unit</th>
                <th className="py-2.5 px-3 w-16 text-right">Qty</th>
                <th className="py-2.5 px-3 w-28 text-right">Rate</th>
                <th className="py-2.5 px-3 w-32 text-right rounded-tr-lg print:rounded-none">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5ecf3] text-sm">
              {invoice.items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-[#64748b]">
                    Add items in the editor or Material Rate Card to populate this invoice.
                  </td>
                </tr>
              ) : (
                invoice.items.map((item, index) => {
                  const lineAmount = (Number(item.qty) || 0) * (Number(item.rate) || 0);
                  return (
                    <tr key={item.id} className="odd:bg-white even:bg-[#f9fbfd]">
                      <td className="py-2.5 px-3 font-mono text-xs text-[#64748b] tabular-nums">
                        {index + 1}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-[#10243a]">
                        {item.description || 'Untitled Item'}
                      </td>
                      <td className="py-2.5 px-3 text-center text-xs text-[#475569]">
                        {item.unit}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#10243a]">
                        {item.qty}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#33475b]">
                        {formatINR(item.rate)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums text-[#10243a]">
                        {formatINR(lineAmount)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Totals & Amount in Words */}
        <div className="print-avoid-break grid grid-cols-1 sm:grid-cols-12 gap-5 pt-2">
          <div className="sm:col-span-7 space-y-3">
            <div className="rounded-xl bg-[#fbf7ed] border border-[#c7a45b]/40 p-3.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#8a6a24]">
                Total Amount in Words
              </div>
              <div className="text-xs sm:text-sm font-semibold text-[#10243a] mt-1">
                {amountInWordsINR(totals.grandTotal)}
              </div>
            </div>

            {business.bankDetails && (
              <div className="rounded-xl bg-[#f8fafc] border border-[#e5ecf3] p-3.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#52657a]">
                  Payment / Bank Details
                </div>
                <div className="text-xs text-[#33475b] mt-1 leading-relaxed">
                  {business.bankDetails}
                </div>
              </div>
            )}
          </div>

          <div className="sm:col-span-5">
            <div className="rounded-xl border border-[#dce4ee] overflow-hidden">
              <div className="divide-y divide-[#eef2f6] text-sm">
                <div className="px-4 py-2.5 flex items-center justify-between">
                  <span className="text-[#52657a]">Subtotal</span>
                  <span className="font-mono font-medium text-[#10243a] tabular-nums">
                    {formatINR(totals.subtotal)}
                  </span>
                </div>

                {totals.discount > 0 && (
                  <div className="px-4 py-2.5 flex items-center justify-between text-emerald-700">
                    <span>Discount</span>
                    <span className="font-mono font-medium tabular-nums">
                      - {formatINR(totals.discount)}
                    </span>
                  </div>
                )}

                {invoice.gstPercent > 0 && (
                  <div className="px-4 py-2.5 flex items-center justify-between">
                    <span className="text-[#52657a]">GST ({invoice.gstPercent}%)</span>
                    <span className="font-mono font-medium text-[#10243a] tabular-nums">
                      {formatINR(totals.gstAmount)}
                    </span>
                  </div>
                )}

                {totals.extraCharges > 0 && (
                  <div className="px-4 py-2.5 flex items-center justify-between">
                    <span className="text-[#52657a] truncate pr-2">
                      {invoice.extraChargesLabel || 'Extra Charges'}
                    </span>
                    <span className="font-mono font-medium text-[#10243a] tabular-nums">
                      {formatINR(totals.extraCharges)}
                    </span>
                  </div>
                )}

                <div className="px-4 py-3 bg-[#10243a] text-white flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#f4ead2]">
                    Grand Total
                  </span>
                  <span className="font-mono text-base font-extrabold text-[#f4ead2] tabular-nums">
                    {formatINR(totals.grandTotal)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Notes & Signature */}
        <div className="print-avoid-break pt-4 border-t border-[#e5ecf3] grid grid-cols-1 sm:grid-cols-12 gap-6 items-end">
          <div className="sm:col-span-7">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#52657a] mb-1">
              Terms & Conditions
            </div>
            <p className="text-xs text-[#475569] whitespace-pre-line leading-relaxed">
              {invoice.notes || 'Standard warranty and payment terms apply.'}
            </p>
          </div>
          <div className="sm:col-span-5 sm:text-right pt-4 sm:pt-0">
            <div className="inline-block text-center sm:text-right">
              <div className="text-xs font-semibold text-[#10243a]">
                For {business.companyName || 'RN Enterprises'}
              </div>
              <div className="h-10 border-b border-dashed border-[#94a3b8] w-48 ml-auto my-2" />
              <div className="text-xs text-[#52657a]">
                {business.signatoryName || 'Authorized Signatory'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
