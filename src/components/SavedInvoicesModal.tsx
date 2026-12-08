import React from 'react';
import { X, Plus, Copy, Trash2, FileText, Check } from 'lucide-react';
import { InvoiceRecord } from '../types/invoice';
import { calculateInvoiceTotals, formatINRCompact } from '../data/materialsCatalog';

interface SavedInvoicesModalProps {
  open: boolean;
  invoices: InvoiceRecord[];
  activeInvoiceId: string;
  onSelect: (id: string) => void;
  onCreateNew: () => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export const SavedInvoicesModal: React.FC<SavedInvoicesModalProps> = ({
  open,
  invoices,
  activeInvoiceId,
  onSelect,
  onCreateNew,
  onDuplicate,
  onDelete,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#0a1828]/70 backdrop-blur-xs p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="saved-invoices-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl bg-white border border-[#dce4ee] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4 bg-[#10243a] text-white border-b border-[#c7a45b]/30">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#183b5c] border border-[#c7a45b]/50 flex items-center justify-center text-[#f4ead2] shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 id="saved-invoices-title" className="text-base font-bold text-white truncate">
                Saved Invoices & Quotations
              </h2>
              <p className="text-xs text-[#f4ead2]/80 truncate">
                {invoices.length} saved locally on this device
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved invoices"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-white/80 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 border-b border-[#e5ecf3] bg-[#f8fafc] flex items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-[#475569]">
            Select a record to edit or start a fresh invoice/quotation.
          </p>
          <button
            type="button"
            onClick={() => {
              onCreateNew();
              onClose();
            }}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#10243a] hover:bg-[#183b5c] text-[#f4ead2] text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
          >
            <Plus className="w-4 h-4 text-[#c7a45b]" />
            <span>New Invoice</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto rn-scroll divide-y divide-[#e5ecf3]">
          {invoices.map((inv) => {
            const isActive = inv.id === activeInvoiceId;
            const { grandTotal } = calculateInvoiceTotals(inv);
            return (
              <div
                key={inv.id}
                className={`p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                  isActive ? 'bg-[#fbf7ed]' : 'hover:bg-[#f8fafc]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelect(inv.id);
                    onClose();
                  }}
                  className="text-left flex-1 min-w-0 group"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#52657a]">
                    <span className="font-mono font-semibold text-[#10243a]">
                      {inv.invoiceNumber || 'Draft'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{inv.documentType}</span>
                    <span aria-hidden="true">·</span>
                    <span>{inv.invoiceDate}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`font-medium ${
                        inv.status === 'Paid'
                          ? 'text-emerald-700'
                          : inv.status === 'Sent'
                            ? 'text-[#183b5c]'
                            : 'text-[#8a6a24]'
                      }`}
                    >
                      {inv.status}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-sm font-semibold text-[#10243a] truncate group-hover:text-[#183b5c]">
                      {inv.client.name || 'Unnamed Customer'}
                    </span>
                    {isActive && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#b28c40] shrink-0">
                        <Check className="w-3.5 h-3.5" /> Active
                      </span>
                    )}
                  </div>
                  {inv.client.companyOrSite && (
                    <div className="text-xs text-[#64748b] truncate">{inv.client.companyOrSite}</div>
                  )}
                </button>

                <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                  <div className="text-right mr-2">
                    <div className="font-mono text-sm font-bold text-[#10243a] tabular-nums">
                      {formatINRCompact(grandTotal)}
                    </div>
                    <div className="text-[11px] text-[#64748b] tabular-nums">
                      {inv.items.length} item{inv.items.length === 1 ? '' : 's'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDuplicate(inv.id)}
                    title="Duplicate"
                    aria-label={`Duplicate ${inv.invoiceNumber}`}
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-[#dce4ee] bg-white text-[#183b5c] hover:bg-[#f3f6f9] transition-colors"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(inv.id)}
                    disabled={invoices.length <= 1}
                    title={invoices.length <= 1 ? 'Cannot delete last record' : 'Delete'}
                    aria-label={`Delete ${inv.invoiceNumber}`}
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-[#dce4ee] bg-white text-red-600 hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
