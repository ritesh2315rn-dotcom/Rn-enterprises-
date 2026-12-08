import React, { useEffect, useMemo, useState } from 'react';
import {
  Zap,
  ShieldCheck,
  FolderOpen,
  Plus,
  PackageSearch,
  Printer,
  Download,
  RotateCcw,
  Share2,
  FileEdit,
  Eye,
  CheckCircle2,
  Phone,
  MapPin,
  MessageCircle,
} from 'lucide-react';
import {
  BusinessProfile,
  InvoiceLineItem,
  InvoiceRecord,
  MaterialCatalogItem,
  MaterialDomain,
  PrintMode,
  ServiceModalType,
} from './types/invoice';
import {
  DEFAULT_BUSINESS_PROFILE,
  INITIAL_MATERIAL_CATALOG,
  OLD_DEFAULT_ADDRESS,
  OLD_DEFAULT_PHONES,
  OLD_DEFAULT_WHATSAPPS,
  buildTelHref,
  buildWhatsAppHref,
  calculateInvoiceTotals,
  createBlankInvoice,
  createDefaultInvoice,
  createInvoiceNumber,
  formatINR,
} from './data/materialsCatalog';
import { BrandLogo } from './components/BrandLogo';
import { ServicePreviewModal } from './components/ServicePreviewModal';
import { InvoiceEditor } from './components/InvoiceEditor';
import { InvoicePreview } from './components/InvoicePreview';
import { MaterialListModal } from './components/MaterialListModal';
import { MaterialPrintSheet } from './components/MaterialPrintSheet';
import { SavedInvoicesModal } from './components/SavedInvoicesModal';
import { ConfirmDialog } from './components/ConfirmDialog';
import { generateStructuredA4Pdf } from './utils/pdfExport';

const STORAGE_KEY = 'rn_enterprises_workspace_v1';

const DEFAULT_MAT_NOTE =
  '1. Prices are indicative market rates for selected brands; final billing as per actual site measurement.\n2. GST extra as applicable. All materials carry standard OEM warranty.';

interface StoredWorkspace {
  business: BusinessProfile;
  invoices: InvoiceRecord[];
  activeInvoiceId: string;
  materials: MaterialCatalogItem[];
  materialSheetNote: string;
}

function loadInitialWorkspace(): StoredWorkspace {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredWorkspace>;
      if (parsed && Array.isArray(parsed.invoices) && parsed.invoices.length > 0) {
        const activeExists = parsed.invoices.some((i) => i.id === parsed.activeInvoiceId);
        const mergedBusiness: BusinessProfile = {
          ...DEFAULT_BUSINESS_PROFILE,
          ...(parsed.business || {}),
        };
        if (OLD_DEFAULT_PHONES.includes(mergedBusiness.phone)) {
          mergedBusiness.phone = DEFAULT_BUSINESS_PROFILE.phone;
        }
        if (OLD_DEFAULT_WHATSAPPS.includes(mergedBusiness.whatsapp)) {
          mergedBusiness.whatsapp = DEFAULT_BUSINESS_PROFILE.whatsapp;
        }
        if (mergedBusiness.address === OLD_DEFAULT_ADDRESS) {
          mergedBusiness.address = DEFAULT_BUSINESS_PROFILE.address;
          mergedBusiness.mapsUrl = DEFAULT_BUSINESS_PROFILE.mapsUrl;
        }
        return {
          business: mergedBusiness,
          invoices: parsed.invoices,
          activeInvoiceId: activeExists ? parsed.activeInvoiceId! : parsed.invoices[0].id,
          materials:
            Array.isArray(parsed.materials) && parsed.materials.length > 0
              ? parsed.materials
              : INITIAL_MATERIAL_CATALOG,
          materialSheetNote: parsed.materialSheetNote || DEFAULT_MAT_NOTE,
        };
      }
    }
  } catch {
    // Fallback cleanly if storage is unavailable or corrupted
  }
  const starter = createDefaultInvoice(1);
  return {
    business: DEFAULT_BUSINESS_PROFILE,
    invoices: [starter],
    activeInvoiceId: starter.id,
    materials: INITIAL_MATERIAL_CATALOG,
    materialSheetNote: DEFAULT_MAT_NOTE,
  };
}

export default function App() {
  const initial = useMemo(() => loadInitialWorkspace(), []);

  const [business, setBusiness] = useState<BusinessProfile>(initial.business);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(initial.invoices);
  const [activeInvoiceId, setActiveInvoiceId] = useState<string>(initial.activeInvoiceId);
  const [materials, setMaterials] = useState<MaterialCatalogItem[]>(initial.materials);
  const [materialSheetNote, setMaterialSheetNote] = useState<string>(initial.materialSheetNote);

  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const [serviceModal, setServiceModal] = useState<ServiceModalType>(null);
  const [materialModalOpen, setMaterialModalOpen] = useState(false);
  const [materialDomainFilter, setMaterialDomainFilter] = useState<'All' | MaterialDomain>('All');
  const [savedModalOpen, setSavedModalOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [printMode, setPrintMode] = useState<PrintMode>('invoice');
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const activeInvoice = useMemo(
    () => invoices.find((inv) => inv.id === activeInvoiceId) || invoices[0],
    [invoices, activeInvoiceId]
  );

  // Persist workspace to localStorage
  useEffect(() => {
    try {
      const payload: StoredWorkspace = {
        business,
        invoices,
        activeInvoiceId,
        materials,
        materialSheetNote,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors in restricted WebViews
    }
  }, [business, invoices, activeInvoiceId, materials, materialSheetNote]);

  // Keep body print mode class synced
  useEffect(() => {
    document.body.classList.remove('print-mode-invoice', 'print-mode-material');
    document.body.classList.add(
      printMode === 'material' ? 'print-mode-material' : 'print-mode-invoice'
    );
  }, [printMode]);

  // Restore invoice print mode after printing finishes
  useEffect(() => {
    const handleAfterPrint = () => {
      setPrintMode('invoice');
    };
    window.addEventListener('afterprint', handleAfterPrint);
    return () => window.removeEventListener('afterprint', handleAfterPrint);
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
  };

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  const updateActiveInvoice = (updater: (prev: InvoiceRecord) => InvoiceRecord) => {
    setInvoices((prevList) =>
      prevList.map((inv) => (inv.id === activeInvoice.id ? updater(inv) : inv))
    );
  };

  const handleCreateNewInvoice = () => {
    const nextSeq = invoices.length + 1;
    const fresh = createBlankInvoice(nextSeq);
    setInvoices((prev) => [fresh, ...prev]);
    setActiveInvoiceId(fresh.id);
    setMobileTab('edit');
    showToast(`Created ${fresh.invoiceNumber}`);
  };

  const handleDuplicateInvoice = (id: string) => {
    const source = invoices.find((i) => i.id === id);
    if (!source) return;
    const copy: InvoiceRecord = {
      ...source,
      id: `inv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      invoiceNumber: createInvoiceNumber(invoices.length + 1),
      status: 'Draft',
      items: source.items.map((item) => ({
        ...item,
        id: `item_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      })),
      updatedAt: new Date().toISOString(),
    };
    setInvoices((prev) => [copy, ...prev]);
    setActiveInvoiceId(copy.id);
    showToast(`Duplicated as ${copy.invoiceNumber}`);
  };

  const handleDeleteInvoice = (id: string) => {
    if (invoices.length <= 1) return;
    const remaining = invoices.filter((i) => i.id !== id);
    setInvoices(remaining);
    if (activeInvoiceId === id) {
      setActiveInvoiceId(remaining[0].id);
    }
    showToast('Invoice deleted');
  };

  const handleAddQuickItem = () => {
    const row: InvoiceLineItem = {
      id: `item_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      description: '',
      unit: 'Nos',
      qty: 1,
      rate: 0,
    };
    updateActiveInvoice((prev) => ({
      ...prev,
      items: [...prev.items, row],
      updatedAt: new Date().toISOString(),
    }));
    setMobileTab('edit');
    showToast('Added new line item row');
  };

  const handleUpdateMaterial = (id: string, patch: Partial<MaterialCatalogItem>) => {
    setMaterials((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };

  const handleAddCustomMaterial = (item: MaterialCatalogItem) => {
    setMaterials((prev) => [...prev, item]);
    showToast(`Added "${item.name}" to rate card`);
  };

  const handleResetMaterialQuantities = () => {
    setMaterials((prev) => prev.map((m) => ({ ...m, qty: 0 })));
    showToast('Cleared material quantities');
  };

  const handlePushMaterialsToInvoice = (
    selectedItems: MaterialCatalogItem[],
    replaceExisting: boolean
  ) => {
    const mapped: InvoiceLineItem[] = selectedItems.map((m, idx) => ({
      id: `item_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
      description: m.company && m.company !== 'Standard' ? `${m.company} ${m.name}` : m.name,
      unit: m.unit,
      qty: m.qty,
      rate: m.rate,
      category: m.category,
    }));

    updateActiveInvoice((prev) => ({
      ...prev,
      items: replaceExisting ? mapped : [...prev.items, ...mapped],
      updatedAt: new Date().toISOString(),
    }));

    setMaterialModalOpen(false);
    showToast(`Pushed ${mapped.length} material item${mapped.length === 1 ? '' : 's'} to invoice`);
  };

  const exportA4Pdf = async (mode: PrintMode, options?: { fromPrintFallback?: boolean }) => {
    if (isExportingPdf) return;
    setIsExportingPdf(true);

    const safeNumber = (activeInvoice.invoiceNumber || 'RNE-2026-001').replace(
      /[^a-zA-Z0-9_-]+/g,
      '-'
    );
    const filename =
      mode === 'material' ? `${safeNumber}-Material-Sheet.pdf` : `${safeNumber}.pdf`;

    try {
      const delivery = await generateStructuredA4Pdf({
        mode,
        business,
        invoice: activeInvoice,
        materials,
        materialSheetNote,
        filename,
      });

      if (options?.fromPrintFallback) {
        showToast(
          delivery === 'shared'
            ? `Shared A4 PDF (${filename})`
            : `Print blocked in preview — downloaded ${filename}`
        );
      } else {
        showToast(
          delivery === 'shared' ? `Shared ${filename}` : `Downloaded ${filename}`
        );
      }
    } catch {
      showToast('Could not generate PDF. Please try Share or browser Print.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const triggerPrint = (mode: PrintMode) => {
    setPrintMode(mode);
    document.body.classList.remove('print-mode-invoice', 'print-mode-material');
    document.body.classList.add(
      mode === 'material' ? 'print-mode-material' : 'print-mode-invoice'
    );

    if (mode === 'invoice') {
      setMobileTab('preview');
    }

    // Focus the printable A4 area and trigger window.print(), falling back to PDF export if blocked
    window.setTimeout(() => {
      const targetSelector = mode === 'material' ? '.print-sheet-mat' : '.print-sheet-invoice';
      const printableEl = document.querySelector<HTMLElement>(targetSelector);
      if (printableEl) {
        printableEl.scrollIntoView({ block: 'nearest', behavior: 'instant' as ScrollBehavior });
      }

      let beforePrintFired = false;
      const handleBeforePrint = () => {
        beforePrintFired = true;
      };
      window.addEventListener('beforeprint', handleBeforePrint, { once: true });

      let threw = false;
      const startedAt = performance.now();
      try {
        window.focus();
        if (typeof window.print === 'function') {
          window.print();
        } else {
          threw = true;
        }
      } catch {
        threw = true;
      }
      const elapsed = performance.now() - startedAt;

      // In sandboxed iframes or WebViews without print support, window.print() returns immediately
      // without firing beforeprint (or throws). Automatically download/share a clean A4 PDF instead.
      window.setTimeout(() => {
        window.removeEventListener('beforeprint', handleBeforePrint);
        if (threw || (!beforePrintFired && elapsed < 150)) {
          void exportA4Pdf(mode, { fromPrintFallback: true });
        }
      }, 280);
    }, 100);
  };

  const handleShareSummary = async () => {
    const totals = calculateInvoiceTotals(activeInvoice);
    const lines = [
      `*${business.companyName}* — ${activeInvoice.documentType}`,
      `Ref: ${activeInvoice.invoiceNumber} | Date: ${activeInvoice.invoiceDate}`,
      `Client: ${activeInvoice.client.name || 'Customer'}${
        activeInvoice.client.companyOrSite ? ` (${activeInvoice.client.companyOrSite})` : ''
      }`,
      '',
      ...activeInvoice.items.map(
        (it, i) =>
          `${i + 1}. ${it.description || 'Item'} — ${it.qty} ${it.unit} x ${formatINR(
            it.rate
          )} = ${formatINR(it.qty * it.rate)}`
      ),
      '',
      `Subtotal: ${formatINR(totals.subtotal)}`,
      activeInvoice.gstPercent > 0
        ? `GST (${activeInvoice.gstPercent}%): ${formatINR(totals.gstAmount)}`
        : null,
      `*Grand Total: ${formatINR(totals.grandTotal)}*`,
      '',
      `Contact: ${business.phone}`,
    ]
      .filter(Boolean)
      .join('\n');

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${business.companyName} ${activeInvoice.invoiceNumber}`,
          text: lines,
        });
        return;
      } catch {
        // User cancelled or share unsupported; fall back to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(lines);
      showToast('Quotation summary copied for WhatsApp / SMS');
    } catch {
      showToast('Ready to print or export PDF');
    }
  };

  const handleConfirmResetAll = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    const starter = createDefaultInvoice(1);
    setBusiness(DEFAULT_BUSINESS_PROFILE);
    setInvoices([starter]);
    setActiveInvoiceId(starter.id);
    setMaterials(INITIAL_MATERIAL_CATALOG);
    setMaterialSheetNote(DEFAULT_MAT_NOTE);
    setConfirmResetOpen(false);
    showToast('All data reset to RN Enterprises defaults');
  };

  const openMaterialModalFor = (domain: 'All' | MaterialDomain) => {
    setMaterialDomainFilter(domain);
    setMaterialModalOpen(true);
  };

  const telHref = buildTelHref(business.phone);
  const waHref = buildWhatsAppHref(business.whatsapp, business.phone);

  return (
    <div className="min-h-screen flex flex-col bg-[#f3f6f9] text-[#10243a] pb-20 md:pb-8">
      {/* 1. Top Bar: RN Enterprises Brand + Contact Details + Interactive ELECTRICAL & CCTV Badges */}
      <header className="no-print bg-[#10243a] text-white border-b-2 border-[#c7a45b] shadow-sm">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo size={42} variant="light" />
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-white truncate">
                {business.companyName || 'RN Enterprises'}
              </h1>
              <p className="text-xs text-[#f4ead2]/90 truncate">
                {business.tagline || 'Electrical Solutions • CCTV Security Systems'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            {/* Prominent Contact & Location Quick Actions */}
            {business.phone && (
              <a
                href={telHref}
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#183b5c] hover:bg-[#224d76] border border-[#c7a45b]/50 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#c7a45b] shrink-0" />
                <span>{business.phone}</span>
              </a>
            )}

            {(business.whatsapp || business.phone) && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#183b5c] hover:bg-[#224d76] border border-[#c7a45b]/50 text-[#f4ead2] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#c7a45b] shrink-0" />
                <span>WhatsApp</span>
              </a>
            )}

            {business.address && (
              <a
                href={business.mapsUrl || 'https://maps.google.com/?q=Market+Yard,+Pune'}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#183b5c]/70 hover:bg-[#224d76] border border-[#c7a45b]/35 text-[#f4ead2]/95 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-[#c7a45b] shrink-0" />
                <span className="truncate max-w-[180px] sm:max-w-[220px]">{business.address}</span>
              </a>
            )}

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setServiceModal('electrical')}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#183b5c] hover:bg-[#224d76] border border-[#c7a45b]/60 text-[#f4ead2] text-xs font-bold tracking-wider inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <Zap className="w-3.5 h-3.5 text-[#c7a45b]" />
                <span>ELECTRICAL</span>
              </button>

              <button
                type="button"
                onClick={() => setServiceModal('cctv')}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#183b5c] hover:bg-[#224d76] border border-[#c7a45b]/60 text-[#f4ead2] text-xs font-bold tracking-wider inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#c7a45b]" />
                <span>CCTV</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 2. Quick Action Controls Toolbar */}
      <div className="action-toolbar no-print bg-white border-b border-[#dce4ee]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSavedModalOpen(true)}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#cfd9e4] bg-white hover:bg-[#f3f6f9] text-xs sm:text-sm font-semibold text-[#10243a] inline-flex items-center gap-2 whitespace-nowrap transition-colors"
            >
              <FolderOpen className="w-4 h-4 text-[#183b5c]" />
              <span>Invoices ({invoices.length})</span>
            </button>

            <button
              type="button"
              onClick={handleCreateNewInvoice}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#cfd9e4] bg-white hover:bg-[#f3f6f9] text-xs sm:text-sm font-semibold text-[#10243a] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Plus className="w-4 h-4 text-[#b28c40]" />
              <span>New</span>
            </button>

            <button
              type="button"
              onClick={handleAddQuickItem}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#cfd9e4] bg-white hover:bg-[#f3f6f9] text-xs sm:text-sm font-semibold text-[#10243a] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Plus className="w-4 h-4 text-[#183b5c]" />
              <span>Add Item</span>
            </button>

            <button
              type="button"
              onClick={() => openMaterialModalFor('All')}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#c7a45b] bg-[#fbf7ed] hover:bg-[#f4ead2] text-xs sm:text-sm font-semibold text-[#10243a] inline-flex items-center gap-2 whitespace-nowrap transition-colors"
            >
              <PackageSearch className="w-4 h-4 text-[#9c772c]" />
              <span>Material List / Rate Card</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleShareSummary}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#cfd9e4] bg-white hover:bg-[#f3f6f9] text-xs sm:text-sm font-semibold text-[#183b5c] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>Share</span>
            </button>

            <button
              type="button"
              disabled={isExportingPdf}
              onClick={() => void exportA4Pdf('invoice')}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#cfd9e4] bg-white hover:bg-[#f3f6f9] disabled:opacity-50 text-xs sm:text-sm font-semibold text-[#10243a] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Download className="w-4 h-4 text-[#b28c40]" />
              <span>{isExportingPdf ? 'Exporting...' : 'Download PDF'}</span>
            </button>

            <button
              type="button"
              disabled={isExportingPdf}
              onClick={() => triggerPrint('invoice')}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#10243a] hover:bg-[#183b5c] disabled:opacity-60 text-[#f4ead2] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors shadow-xs"
            >
              <Printer className="w-4 h-4 text-[#c7a45b]" />
              <span>Print / PDF</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              title="Reset all saved data"
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-xs sm:text-sm font-semibold text-red-700 inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile View Switcher (Segmented Tab Bar) */}
      <div className="no-print md:hidden px-4 pt-3">
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#e3eaf1] border border-[#cfd9e4]">
          <button
            type="button"
            onClick={() => setMobileTab('edit')}
            className={`min-h-[42px] rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
              mobileTab === 'edit'
                ? 'bg-[#10243a] text-[#f4ead2] shadow-xs'
                : 'text-[#33475b]'
            }`}
          >
            <FileEdit className="w-3.5 h-3.5" />
            <span>Edit Invoice</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('preview')}
            className={`min-h-[42px] rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
              mobileTab === 'preview'
                ? 'bg-[#10243a] text-[#f4ead2] shadow-xs'
                : 'text-[#33475b]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Live A4 Preview</span>
          </button>
        </div>
      </div>

      {/* 3. Main Responsive Workspace (Editor + Live A4 Preview) */}
      <main className="workspace-grid flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-4 sm:py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div
            className={`lg:col-span-6 ${
              mobileTab === 'edit' ? 'block' : 'hidden md:block'
            }`}
          >
            <InvoiceEditor
              invoice={activeInvoice}
              business={business}
              onChangeInvoice={updateActiveInvoice}
              onChangeBusiness={setBusiness}
              onOpenMaterialModal={() => openMaterialModalFor('All')}
            />
          </div>

          <div
            className={`lg:col-span-6 lg:sticky lg:top-5 ${
              mobileTab === 'preview' ? 'block' : 'hidden md:block'
            }`}
          >
            <div className="no-print mb-2.5 flex items-center justify-between text-xs text-[#52657a]">
              <span className="font-semibold text-[#10243a]">
                Live A4 Printable Preview
              </span>
              <span>Auto-saved locally</span>
            </div>
            <InvoicePreview invoice={activeInvoice} business={business} />
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="no-print max-w-[1440px] w-full mx-auto px-4 sm:px-6 pt-2 pb-4 text-xs text-[#52657a] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div>
          {business.companyName} · {business.tagline}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          {business.phone && (
            <a
              href={telHref}
              className="inline-flex items-center gap-1 hover:text-[#10243a]"
            >
              <Phone className="w-3.5 h-3.5 text-[#b28c40]" />
              <span>{business.phone}</span>
            </a>
          )}
          {(business.whatsapp || business.phone) && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#10243a]"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#b28c40]" />
              <span>WhatsApp</span>
            </a>
          )}
          {business.mapsUrl && (
            <a
              href={business.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#10243a]"
            >
              <MapPin className="w-3.5 h-3.5 text-[#b28c40]" />
              <span>{business.address || 'Market Yard, Pune'}</span>
            </a>
          )}
        </div>
      </footer>

      {/* Mobile Bottom Action Bar (<= 10% mobile height, thumb-zone ergonomics) */}
      <div className="mobile-bottom-bar no-print md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/95 backdrop-blur-md border-t border-[#dce4ee] px-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => openMaterialModalFor('All')}
          className="flex-1 min-h-[42px] rounded-xl border border-[#c7a45b] bg-[#fbf7ed] text-[#10243a] text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
        >
          <PackageSearch className="w-4 h-4 text-[#9c772c]" />
          <span>Materials</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileTab((t) => (t === 'edit' ? 'preview' : 'edit'))}
          className="flex-1 min-h-[42px] rounded-xl border border-[#cfd9e4] bg-white text-[#10243a] text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
        >
          {mobileTab === 'edit' ? (
            <>
              <Eye className="w-4 h-4 text-[#183b5c]" />
              <span>Preview</span>
            </>
          ) : (
            <>
              <FileEdit className="w-4 h-4 text-[#183b5c]" />
              <span>Edit</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => triggerPrint('invoice')}
          className="flex-1 min-h-[42px] rounded-xl bg-[#10243a] text-[#f4ead2] text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
        >
          <Printer className="w-4 h-4 text-[#c7a45b]" />
          <span>Print PDF</span>
        </button>
      </div>

      {/* Dedicated Hidden-On-Screen Printable Material Sheet (.print-sheet-mat) */}
      <MaterialPrintSheet
        business={business}
        client={activeInvoice.client}
        materials={materials}
        sheetNote={materialSheetNote}
        referenceNumber={activeInvoice.invoiceNumber}
        date={activeInvoice.invoiceDate}
      />

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          className="toast-banner no-print fixed bottom-16 md:bottom-6 right-4 z-50 rounded-xl bg-[#10243a] text-[#f4ead2] border border-[#c7a45b]/60 px-4 py-3 shadow-xl flex items-center gap-2.5 text-xs sm:text-sm font-medium"
        >
          <CheckCircle2 className="w-4 h-4 text-[#c7a45b] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Modals */}
      <ServicePreviewModal
        type={serviceModal}
        onClose={() => setServiceModal(null)}
        onOpenMaterials={(domain) => openMaterialModalFor(domain)}
      />

      <MaterialListModal
        open={materialModalOpen}
        initialDomainFilter={materialDomainFilter}
        materials={materials}
        sheetNote={materialSheetNote}
        business={business}
        client={activeInvoice.client}
        invoiceNumber={activeInvoice.invoiceNumber}
        invoiceDate={activeInvoice.invoiceDate}
        onUpdateMaterial={handleUpdateMaterial}
        onAddCustomMaterial={handleAddCustomMaterial}
        onChangeSheetNote={setMaterialSheetNote}
        onResetQuantities={handleResetMaterialQuantities}
        onPushToInvoice={handlePushMaterialsToInvoice}
        onPrintMaterialSheet={() => triggerPrint('material')}
        onDownloadMaterialPdf={() => void exportA4Pdf('material')}
        isExportingPdf={isExportingPdf}
        onClose={() => setMaterialModalOpen(false)}
      />

      <SavedInvoicesModal
        open={savedModalOpen}
        invoices={invoices}
        activeInvoiceId={activeInvoice.id}
        onSelect={(id) => {
          setActiveInvoiceId(id);
          showToast('Loaded invoice');
        }}
        onCreateNew={handleCreateNewInvoice}
        onDuplicate={handleDuplicateInvoice}
        onDelete={handleDeleteInvoice}
        onClose={() => setSavedModalOpen(false)}
      />

      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset All App Data?"
        message="This will clear all locally saved invoices, custom line items, material quantities, and restore RN Enterprises default settings. This cannot be undone."
        confirmLabel="Yes, Reset Everything"
        cancelLabel="Keep My Data"
        danger
        onConfirm={handleConfirmResetAll}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
}
