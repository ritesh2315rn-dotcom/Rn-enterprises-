import React, { useMemo, useState } from 'react';
import {
  X,
  Search,
  Plus,
  Printer,
  ArrowDownToLine,
  RotateCcw,
  AlertCircle,
  Eye,
  ListChecks,
  Minus,
  Download,
} from 'lucide-react';
import {
  BusinessProfile,
  ClientDetails,
  MaterialCatalogItem,
  MaterialDomain,
} from '../types/invoice';
import { formatINR } from '../data/materialsCatalog';
import { MaterialPrintSheet } from './MaterialPrintSheet';

interface MaterialListModalProps {
  open: boolean;
  initialDomainFilter?: 'All' | MaterialDomain;
  materials: MaterialCatalogItem[];
  sheetNote: string;
  business: BusinessProfile;
  client: ClientDetails;
  invoiceNumber: string;
  invoiceDate: string;
  onUpdateMaterial: (id: string, patch: Partial<MaterialCatalogItem>) => void;
  onAddCustomMaterial: (item: MaterialCatalogItem) => void;
  onChangeSheetNote: (note: string) => void;
  onResetQuantities: () => void;
  onPushToInvoice: (selectedItems: MaterialCatalogItem[], replaceExisting: boolean) => void;
  onPrintMaterialSheet: () => void;
  onDownloadMaterialPdf: () => void;
  isExportingPdf?: boolean;
  onClose: () => void;
}

export const MaterialListModal: React.FC<MaterialListModalProps> = ({
  open,
  initialDomainFilter = 'All',
  materials,
  sheetNote,
  business,
  client,
  invoiceNumber,
  invoiceDate,
  onUpdateMaterial,
  onAddCustomMaterial,
  onChangeSheetNote,
  onResetQuantities,
  onPushToInvoice,
  onPrintMaterialSheet,
  onDownloadMaterialPdf,
  isExportingPdf = false,
  onClose,
}) => {
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState<'All' | MaterialDomain>(initialDomainFilter);
  const [activeTab, setActiveTab] = useState<'ratecard' | 'preview'>('ratecard');
  const [showAddForm, setShowAddForm] = useState(false);
  const [replaceExisting, setReplaceExisting] = useState(false);

  // New custom material form state
  const [customName, setCustomName] = useState('');
  const [customCategory, setCustomCategory] = useState('Wires & Cables');
  const [customDomain, setCustomDomain] = useState<MaterialDomain>('Electrical');
  const [customCompany, setCustomCompany] = useState('Polycab');
  const [customUnit, setCustomUnit] = useState('Nos');
  const [customRate, setCustomRate] = useState<number>(0);
  const [customQty, setCustomQty] = useState<number>(1);

  // Sync initial domain filter when modal opens with a specific service filter
  React.useEffect(() => {
    if (open) {
      setDomainFilter(initialDomainFilter);
      setActiveTab('ratecard');
    }
  }, [open, initialDomainFilter]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return materials.filter((item) => {
      if (domainFilter !== 'All' && item.domain !== domainFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q)
      );
    });
  }, [materials, search, domainFilter]);

  const grouped = useMemo(() => {
    return filtered.reduce<Record<string, MaterialCatalogItem[]>>((acc, item) => {
      if (!acc[item.category]) acc[item.category] = [];
      acc[item.category].push(item);
      return acc;
    }, {});
  }, [filtered]);

  const selectedItems = useMemo(
    () => materials.filter((m) => (Number(m.qty) || 0) > 0),
    [materials]
  );

  const selectedTotal = useMemo(
    () =>
      selectedItems.reduce(
        (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.rate) || 0),
        0
      ),
    [selectedItems]
  );

  const handleAddCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const newItem: MaterialCatalogItem = {
      id: `mat_custom_${Date.now()}`,
      category: customCategory.trim() || 'Custom Materials',
      domain: customDomain,
      name: customName.trim(),
      rate: Math.max(0, Number(customRate) || 0),
      qty: Math.max(0, Number(customQty) || 0),
      unit: customUnit,
      unitOptions: ['Nos', 'Mtr', 'Coil', 'Box', 'Set', 'Pcs', 'Lot'],
      company: customCompany.trim() || 'Standard',
      companyOptions: [
        customCompany.trim() || 'Standard',
        'Polycab',
        'Havells',
        'Finolex',
        'Hikvision',
        'CP Plus',
        'RN Enterprises',
      ],
    };
    onAddCustomMaterial(newItem);
    setCustomName('');
    setCustomRate(0);
    setCustomQty(1);
    setShowAddForm(false);
  };

  if (!open) return null;

  return (
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#0a1828]/75 backdrop-blur-xs p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="material-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl h-[92vh] flex flex-col rounded-2xl bg-white border border-[#dce4ee] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#10243a] text-white border-b border-[#c7a45b]/35 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 id="material-modal-title" className="text-base sm:text-lg font-bold text-white truncate">
              Material List & Rate Card
            </h2>
            <p className="text-xs text-[#f4ead2]/85 truncate">
              Select quantities, brand/company & unit rates to push to invoice or print sheet
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center p-1 rounded-xl bg-[#183b5c] border border-white/10">
              <button
                type="button"
                onClick={() => setActiveTab('ratecard')}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  activeTab === 'ratecard'
                    ? 'bg-[#c7a45b] text-[#10243a]'
                    : 'text-[#f4ead2] hover:text-white'
                }`}
              >
                <ListChecks className="w-3.5 h-3.5" />
                <span>Rate Card</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('preview')}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  activeTab === 'preview'
                    ? 'bg-[#c7a45b] text-[#10243a]'
                    : 'text-[#f4ead2] hover:text-white'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Sheet Preview</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Material List"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-white/80 hover:text-white hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Search & Filter Toolbar (only on Rate Card tab) */}
        {activeTab === 'ratecard' && (
          <div className="px-4 sm:px-6 py-3 bg-[#f8fafc] border-b border-[#e5ecf3] flex flex-col lg:flex-row lg:items-center justify-between gap-3 shrink-0">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#64748b] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search wire, MCB, camera, DVR, brand..."
                  className="w-full min-h-[44px] pl-9 pr-3 rounded-xl border border-[#cfd9e4] bg-white text-sm text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
                />
              </div>

              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#e9eff5] self-start sm:self-auto">
                {(['All', 'Electrical', 'CCTV'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setDomainFilter(tab)}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      domainFilter === tab
                        ? 'bg-[#10243a] text-[#f4ead2] shadow-xs'
                        : 'text-[#33475b] hover:text-[#10243a]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm((v) => !v)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#cfd9e4] bg-white hover:bg-[#f3f6f9] text-xs font-semibold text-[#10243a] inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Plus className="w-4 h-4 text-[#b28c40]" />
                <span>Add Custom Item</span>
              </button>
              <button
                type="button"
                onClick={onResetQuantities}
                disabled={selectedItems.length === 0}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#cfd9e4] bg-white hover:bg-red-50 hover:text-red-700 disabled:opacity-40 text-xs font-semibold text-[#33475b] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear Qty</span>
              </button>
            </div>
          </div>
        )}

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto rn-scroll p-4 sm:p-6 space-y-5 bg-[#f3f6f9]">
          {activeTab === 'preview' ? (
            <MaterialPrintSheet
              business={business}
              client={client}
              materials={materials}
              sheetNote={sheetNote}
              referenceNumber={invoiceNumber}
              date={invoiceDate}
              previewMode
            />
          ) : (
            <>
              {/* Custom Material Form */}
              {showAddForm && (
                <form
                  onSubmit={handleAddCustomSubmit}
                  className="rounded-2xl bg-white border border-[#c7a45b]/60 p-4 shadow-xs space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#10243a]">
                      Add Custom Material to Rate Card
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="text-xs font-medium text-[#52657a] hover:text-[#10243a]"
                    >
                      Cancel
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                    <div className="lg:col-span-2">
                      <label className="block text-[11px] font-semibold text-[#33475b] mb-1">
                        Material Name
                      </label>
                      <input
                        type="text"
                        required
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value)}
                        placeholder="e.g. 16A Modular Power Socket"
                        className="w-full min-h-[40px] rounded-lg border border-[#cfd9e4] px-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#33475b] mb-1">
                        Category
                      </label>
                      <input
                        type="text"
                        value={customCategory}
                        onChange={(e) => setCustomCategory(e.target.value)}
                        className="w-full min-h-[40px] rounded-lg border border-[#cfd9e4] px-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#33475b] mb-1">
                        System Type
                      </label>
                      <select
                        value={customDomain}
                        onChange={(e) => setCustomDomain(e.target.value as MaterialDomain)}
                        className="w-full min-h-[40px] rounded-lg border border-[#cfd9e4] px-2 text-sm bg-white"
                      >
                        <option value="Electrical">Electrical</option>
                        <option value="CCTV">CCTV</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#33475b] mb-1">
                        Brand / Make
                      </label>
                      <input
                        type="text"
                        value={customCompany}
                        onChange={(e) => setCustomCompany(e.target.value)}
                        className="w-full min-h-[40px] rounded-lg border border-[#cfd9e4] px-2.5 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#33475b] mb-1">
                          Unit
                        </label>
                        <input
                          type="text"
                          value={customUnit}
                          onChange={(e) => setCustomUnit(e.target.value)}
                          className="w-full min-h-[40px] rounded-lg border border-[#cfd9e4] px-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#33475b] mb-1">
                          Rate
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={customRate}
                          onChange={(e) => setCustomRate(Number(e.target.value))}
                          className="w-full min-h-[40px] rounded-lg border border-[#cfd9e4] px-2 text-sm font-mono text-right"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#33475b] mb-1">
                          Qty
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={customQty}
                          onChange={(e) => setCustomQty(Number(e.target.value))}
                          className="w-full min-h-[40px] rounded-lg border border-[#cfd9e4] px-2 text-sm font-mono text-right"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="min-h-[40px] px-4 rounded-xl bg-[#10243a] text-[#f4ead2] text-xs font-semibold hover:bg-[#183b5c]"
                    >
                      Save Material Item
                    </button>
                  </div>
                </form>
              )}

              {/* Material Table */}
              <div className="rounded-2xl bg-white border border-[#dce4ee] shadow-xs overflow-hidden">
                <div className="overflow-x-auto rn-scroll">
                  <table className="w-full min-w-[820px] border-collapse text-left">
                    <thead>
                      <tr className="bg-[#10243a] text-[#f4ead2] text-[11px] font-bold uppercase tracking-wider">
                        <th className="py-3 px-4">Material Description</th>
                        <th className="py-3 px-3 w-40">Brand / Company</th>
                        <th className="py-3 px-3 w-28">Unit</th>
                        <th className="py-3 px-3 w-32 text-right">Rate (₹)</th>
                        <th className="py-3 px-3 w-40 text-center">Quantity</th>
                        <th className="py-3 px-4 w-32 text-right">Line Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.keys(grouped).length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-sm text-[#64748b]">
                            No materials matched "{search}". Try clearing your filter or add a custom item.
                          </td>
                        </tr>
                      ) : (
                        Object.entries(grouped).map(([category, items]) => {
                          const catSubtotal = items.reduce(
                            (sum, i) => sum + (Number(i.qty) || 0) * (Number(i.rate) || 0),
                            0
                          );
                          return (
                            <React.Fragment key={category}>
                              <tr className="mat-cat bg-[#f4ead2]/65 border-y border-[#c7a45b]/40">
                                <td
                                  colSpan={5}
                                  className="py-2 px-4 text-xs font-extrabold uppercase tracking-wider text-[#10243a]"
                                >
                                  {category}
                                  <span className="ml-2 font-normal text-[#52657a] normal-case">
                                    ({items.length} items)
                                  </span>
                                </td>
                                <td className="py-2 px-4 text-right font-mono text-xs font-bold text-[#10243a] tabular-nums">
                                  {formatINR(catSubtotal)}
                                </td>
                              </tr>
                              {items.map((item) => {
                                const qty = Number(item.qty) || 0;
                                const lineTotal = qty * (Number(item.rate) || 0);
                                return (
                                  <tr
                                    key={item.id}
                                    className={`border-b border-[#eef2f6] transition-colors ${
                                      qty > 0 ? 'bg-[#fbf7ed]/60' : 'hover:bg-[#f8fafc]'
                                    }`}
                                  >
                                    <td className="py-2.5 px-4">
                                      <div className="text-sm font-medium text-[#10243a]">
                                        {item.name}
                                      </div>
                                      <div className="text-[11px] text-[#64748b]">
                                        {item.domain}
                                      </div>
                                    </td>

                                    <td className="py-2 px-3">
                                      <select
                                        value={item.company}
                                        onChange={(e) =>
                                          onUpdateMaterial(item.id, { company: e.target.value })
                                        }
                                        className="mat-company w-full min-h-[40px] rounded-lg border border-[#d6e0ea] bg-white px-2 text-xs font-medium text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
                                      >
                                        {item.companyOptions.map((c) => (
                                          <option key={c} value={c}>
                                            {c}
                                          </option>
                                        ))}
                                      </select>
                                    </td>

                                    <td className="py-2 px-3">
                                      <select
                                        value={item.unit}
                                        onChange={(e) =>
                                          onUpdateMaterial(item.id, { unit: e.target.value })
                                        }
                                        className="w-full min-h-[40px] rounded-lg border border-[#d6e0ea] bg-white px-2 text-xs font-medium text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
                                      >
                                        {item.unitOptions.map((u) => (
                                          <option key={u} value={u}>
                                            {u}
                                          </option>
                                        ))}
                                      </select>
                                    </td>

                                    <td className="py-2 px-3">
                                      <input
                                        type="number"
                                        min={0}
                                        step="any"
                                        value={item.rate}
                                        onChange={(e) =>
                                          onUpdateMaterial(item.id, {
                                            rate: Math.max(0, Number(e.target.value)),
                                          })
                                        }
                                        className="w-full min-h-[40px] rounded-lg border border-[#d6e0ea] bg-white px-2.5 text-sm font-mono text-right text-[#10243a] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
                                      />
                                    </td>

                                    <td className="py-2 px-3">
                                      <div className="flex items-center justify-center gap-1">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            onUpdateMaterial(item.id, {
                                              qty: Math.max(0, qty - 1),
                                            })
                                          }
                                          aria-label={`Decrease quantity for ${item.name}`}
                                          className="min-w-[36px] min-h-[40px] flex items-center justify-center rounded-lg border border-[#d6e0ea] bg-white text-[#10243a] hover:bg-[#f3f6f9]"
                                        >
                                          <Minus className="w-3.5 h-3.5" />
                                        </button>
                                        <input
                                          type="number"
                                          min={0}
                                          step="any"
                                          value={item.qty}
                                          onChange={(e) =>
                                            onUpdateMaterial(item.id, {
                                              qty: Math.max(0, Number(e.target.value)),
                                            })
                                          }
                                          className="r-qty w-16 min-h-[40px] rounded-lg border border-[#d6e0ea] bg-white px-2 text-sm font-mono text-center font-semibold text-[#10243a] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
                                        />
                                        <button
                                          type="button"
                                          onClick={() =>
                                            onUpdateMaterial(item.id, { qty: qty + 1 })
                                          }
                                          aria-label={`Increase quantity for ${item.name}`}
                                          className="min-w-[36px] min-h-[40px] flex items-center justify-center rounded-lg border border-[#d6e0ea] bg-white text-[#10243a] hover:bg-[#f3f6f9]"
                                        >
                                          <Plus className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    </td>

                                    <td className="py-2.5 px-4 text-right font-mono text-sm font-bold text-[#10243a] tabular-nums">
                                      {formatINR(lineTotal)}
                                    </td>
                                  </tr>
                                );
                              })}
                            </React.Fragment>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Warning / Note Box & Sheet Notes */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-[#fbf7ed] border border-[#c7a45b]/60 p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-[#9c772c] shrink-0 mt-0.5" />
                  <div className="text-xs text-[#3f3112] leading-relaxed">
                    <div className="font-bold text-[#10243a] mb-1">
                      Rate Card & Site Measurement Notice
                    </div>
                    Rates shown are standard market estimates excluding GST (unless specified).
                    Final cable length, conduit runs, and switchgear quantities are billed as per
                    actual site measurement. Selected brand availability is subject to stock.
                  </div>
                </div>

                <div className="rounded-2xl bg-white border border-[#dce4ee] p-4">
                  <label className="block text-xs font-bold text-[#10243a] mb-1.5">
                    Material Sheet Footer Notes (Printed on .print-sheet-mat)
                  </label>
                  <textarea
                    rows={2}
                    value={sheetNote}
                    onChange={(e) => onChangeSheetNote(e.target.value)}
                    className="w-full rounded-xl border border-[#cfd9e4] px-3 py-2 text-xs text-[#10243a] focus:outline-none focus:ring-2 focus:ring-[#c7a45b]"
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Sticky Modal Footer */}
        <div className="px-4 sm:px-6 py-3.5 bg-white border-t border-[#dce4ee] flex flex-col lg:flex-row lg:items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center justify-between sm:justify-start gap-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#52657a]">
                Selected Materials ({selectedItems.length})
              </div>
              <div className="font-mono text-lg sm:text-xl font-extrabold text-[#10243a] tabular-nums">
                {formatINR(selectedTotal)}
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-[#33475b] cursor-pointer select-none min-h-[36px]">
              <input
                type="checkbox"
                checked={replaceExisting}
                onChange={(e) => setReplaceExisting(e.target.checked)}
                className="w-4 h-4 accent-[#10243a] rounded"
              />
              <span>Replace current invoice items</span>
            </label>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <button
              type="button"
              disabled={isExportingPdf}
              onClick={onDownloadMaterialPdf}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#cfd9e4] bg-white text-[#10243a] hover:bg-[#f3f6f9] disabled:opacity-50 text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
            >
              <Download className="w-4 h-4 text-[#b28c40]" />
              <span>{isExportingPdf ? 'Generating PDF...' : 'Download PDF'}</span>
            </button>

            <button
              type="button"
              disabled={isExportingPdf}
              onClick={onPrintMaterialSheet}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#183b5c] text-[#183b5c] hover:bg-[#f3f6f9] disabled:opacity-50 text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Print Sheet</span>
            </button>

            <button
              type="button"
              disabled={selectedItems.length === 0}
              onClick={() => onPushToInvoice(selectedItems, replaceExisting)}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#10243a] hover:bg-[#183b5c] disabled:opacity-45 disabled:cursor-not-allowed text-[#f4ead2] text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
            >
              <ArrowDownToLine className="w-4 h-4 text-[#c7a45b]" />
              <span>Push to Invoice ({selectedItems.length})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
