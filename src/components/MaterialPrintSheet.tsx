import React from 'react';
import { Phone, MessageCircle, MapPin } from 'lucide-react';
import { BusinessProfile, ClientDetails, MaterialCatalogItem } from '../types/invoice';
import {
  amountInWordsINR,
  buildTelHref,
  buildWhatsAppHref,
  formatINR,
} from '../data/materialsCatalog';
import { BrandLogo } from './BrandLogo';

interface MaterialPrintSheetProps {
  business: BusinessProfile;
  client: ClientDetails;
  materials: MaterialCatalogItem[];
  sheetNote: string;
  referenceNumber: string;
  date: string;
  previewMode?: boolean;
}

export const MaterialPrintSheet: React.FC<MaterialPrintSheetProps> = ({
  business,
  client,
  materials,
  sheetNote,
  referenceNumber,
  date,
  previewMode = false,
}) => {
  const selected = materials.filter((m) => (Number(m.qty) || 0) > 0);
  const itemsToRender = selected.length > 0 ? selected : materials;

  const grouped = itemsToRender.reduce<Record<string, MaterialCatalogItem[]>>((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  const totalQty = itemsToRender.reduce((sum, m) => sum + (Number(m.qty) || 0), 0);
  const totalAmount = itemsToRender.reduce(
    (sum, m) => sum + (Number(m.qty) || 0) * (Number(m.rate) || 0),
    0
  );

  const telHref = buildTelHref(business.phone);
  const waHref = buildWhatsAppHref(business.whatsapp, business.phone);

  return (
    <div
      className={`print-sheet-mat bg-white text-[#10243a] ${
        previewMode
          ? 'rounded-xl border border-[#dce4ee] shadow-xs overflow-hidden'
          : 'hidden print:block'
      }`}
    >
      {/* Header */}
      <div className="bg-[#10243a] text-white px-6 py-4 border-b-4 border-[#c7a45b]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <BrandLogo size={42} variant="light" />
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
                {business.companyName || 'RN Enterprises'}
              </h2>
              <p className="text-xs text-[#f4ead2]">{business.tagline}</p>
              <div className="flex items-center gap-1.5 text-[11px] text-white/90 mt-0.5">
                <MapPin className="w-3 h-3 text-[#c7a45b] shrink-0" />
                <span>{business.address || 'Market Yard, Pune'}</span>
              </div>
            </div>
          </div>
          <div className="sm:text-right shrink-0">
            <div className="inline-block border border-[#c7a45b]/60 bg-[#183b5c] px-2.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-widest text-[#f4ead2]">
              Material Estimate Sheet
            </div>
            <div className="font-mono text-xs font-semibold text-white mt-1.5">
              Ref: {referenceNumber}-MAT
            </div>
            <div className="text-[11px] text-white/80 tabular-nums">Date: {date}</div>
          </div>
        </div>

        {/* Clickable Contact Links Strip */}
        <div className="mt-3 pt-2.5 border-t border-white/15 flex flex-wrap items-center gap-2.5 text-[11px] text-[#f4ead2]">
          {business.phone && (
            <a
              href={telHref}
              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#183b5c] border border-[#c7a45b]/45 font-semibold text-white"
            >
              <Phone className="w-3 h-3 text-[#c7a45b]" />
              <span>{business.phone}</span>
            </a>
          )}
          {(business.whatsapp || business.phone) && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#183b5c] border border-[#c7a45b]/45 font-semibold text-[#f4ead2]"
            >
              <MessageCircle className="w-3 h-3 text-[#c7a45b]" />
              <span>WhatsApp</span>
            </a>
          )}
          {business.mapsUrl && (
            <a
              href={business.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-white"
            >
              <MapPin className="w-3 h-3 text-[#c7a45b]" />
              <span>{business.address || 'Market Yard, Pune'}</span>
            </a>
          )}
        </div>
      </div>

      {/* Client & Summary */}
      <div className="px-6 py-4 border-b border-[#e5ecf3] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#fbfcfe]">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#8a6a24]">
            Site / Customer
          </div>
          <div className="text-sm font-bold text-[#10243a]">
            {client.name || 'Walk-in / Site Estimate'}
            {client.companyOrSite ? ` — ${client.companyOrSite}` : ''}
          </div>
          {client.address && <div className="text-xs text-[#475569]">{client.address}</div>}
        </div>
        <div className="sm:text-right">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#52657a]">
            {selected.length > 0 ? 'Selected Materials Total' : 'Full Rate Card Reference'}
          </div>
          <div className="font-mono text-lg font-extrabold text-[#10243a] tabular-nums">
            {formatINR(totalAmount)}
          </div>
        </div>
      </div>

      {/* Category Table */}
      <div className="px-6 py-4 overflow-x-auto rn-scroll print:overflow-visible">
        <table className="w-full min-w-[540px] print:min-w-0 border-collapse text-left text-xs">
          <thead>
            <tr className="bg-[#183b5c] text-[#f4ead2] text-[10px] font-bold uppercase tracking-wider">
              <th className="py-2 px-2.5 w-8">#</th>
              <th className="py-2 px-2.5">Material Description</th>
              <th className="py-2 px-2.5 w-28">Brand / Make</th>
              <th className="py-2 px-2.5 w-16 text-center">Unit</th>
              <th className="py-2 px-2.5 w-16 text-right">Qty</th>
              <th className="py-2 px-2.5 w-24 text-right">Rate (₹)</th>
              <th className="py-2 px-2.5 w-28 text-right">Total (₹)</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(grouped).map(([category, catItems]) => {
              const catTotal = catItems.reduce(
                (s, i) => s + (Number(i.qty) || 0) * (Number(i.rate) || 0),
                0
              );
              return (
                <React.Fragment key={category}>
                  <tr className="mat-cat bg-[#f4ead2]/55 border-y border-[#c7a45b]/40">
                    <td
                      colSpan={6}
                      className="py-1.5 px-2.5 font-bold text-[11px] uppercase tracking-wider text-[#10243a]"
                    >
                      {category}
                    </td>
                    <td className="py-1.5 px-2.5 text-right font-mono font-bold text-[11px] text-[#10243a] tabular-nums">
                      {formatINR(catTotal)}
                    </td>
                  </tr>
                  {catItems.map((item, idx) => {
                    const rowTotal = (Number(item.qty) || 0) * (Number(item.rate) || 0);
                    return (
                      <tr key={item.id} className="border-b border-[#eef2f6]">
                        <td className="py-2 px-2.5 font-mono text-[#64748b] tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="py-2 px-2.5 font-medium text-[#10243a]">{item.name}</td>
                        <td className="py-2 px-2.5 text-[#33475b]">{item.company}</td>
                        <td className="py-2 px-2.5 text-center text-[#475569]">{item.unit}</td>
                        <td className="py-2 px-2.5 text-right font-mono tabular-nums font-semibold">
                          {item.qty}
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono tabular-nums">
                          {formatINR(item.rate)}
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono font-semibold tabular-nums">
                          {formatINR(rowTotal)}
                        </td>
                      </tr>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Totals & Notes */}
      <div className="print-avoid-break px-6 pb-6 pt-2 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
          <div className="sm:col-span-7 rounded-xl bg-[#fbf7ed] border border-[#c7a45b]/40 p-3 flex flex-col justify-center">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#8a6a24]">
              Estimated Material Value in Words
            </div>
            <div className="text-xs font-semibold text-[#10243a] mt-1">
              {amountInWordsINR(totalAmount)}
            </div>
          </div>
          <div className="sm:col-span-5 rounded-xl border border-[#dce4ee] overflow-hidden text-xs">
            <div className="px-3.5 py-2 flex justify-between border-b border-[#eef2f6]">
              <span className="text-[#52657a]">Items / Total Qty</span>
              <span className="font-mono font-semibold tabular-nums">
                {itemsToRender.length} items ({totalQty} units)
              </span>
            </div>
            <div className="px-3.5 py-2.5 bg-[#10243a] text-[#f4ead2] flex justify-between items-center">
              <span className="font-bold uppercase tracking-wider text-[11px]">Material Total</span>
              <span className="font-mono text-sm font-extrabold tabular-nums">
                {formatINR(totalAmount)}
              </span>
            </div>
          </div>
        </div>

        {/* Notes + Signature Block */}
        <div className="pt-3 border-t border-[#e5ecf3] grid grid-cols-1 sm:grid-cols-12 gap-6 items-end">
          <div className="sm:col-span-7">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#52657a] mb-1">
              Material Note & Terms
            </div>
            <p className="text-[11px] text-[#475569] leading-relaxed whitespace-pre-line">
              {sheetNote}
            </p>
          </div>
          <div className="sm:col-span-5 flex items-end justify-between sm:justify-end gap-6 pt-4 sm:pt-0">
            <div className="text-center">
              <div className="h-9 border-b border-dashed border-[#94a3b8] w-32 mb-1.5" />
              <div className="text-[10px] text-[#52657a]">Client Approval</div>
            </div>
            <div className="text-center">
              <div className="h-9 border-b border-dashed border-[#94a3b8] w-36 mb-1.5" />
              <div className="text-[10px] font-semibold text-[#10243a]">
                {business.signatoryName || 'Authorized Signatory'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
