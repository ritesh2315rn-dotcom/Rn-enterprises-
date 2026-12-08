import { jsPDF } from 'jspdf';
import autoTable, { RowInput } from 'jspdf-autotable';
import {
  BusinessProfile,
  InvoiceRecord,
  MaterialCatalogItem,
  PrintMode,
} from '../types/invoice';
import {
  amountInWordsINR,
  buildTelHref,
  buildWhatsAppHref,
  calculateInvoiceTotals,
} from '../data/materialsCatalog';

const NAVY: [number, number, number] = [16, 36, 58]; // #10243a
const NAVY_MID: [number, number, number] = [24, 59, 92]; // #183b5c
const GOLD: [number, number, number] = [199, 164, 91]; // #c7a45b
const GOLD_LIGHT: [number, number, number] = [244, 234, 210]; // #f4ead2
const GOLD_TINT: [number, number, number] = [251, 247, 237]; // #fbf7ed
const SLATE_DARK: [number, number, number] = [51, 71, 91];
const SLATE_MUTED: [number, number, number] = [100, 116, 139];
const BORDER_LIGHT: [number, number, number] = [220, 228, 238];
const ROW_ALT: [number, number, number] = [249, 251, 253];

function formatPdfINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `Rs. ${new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe)}`;
}

async function deliverPdf(pdf: jsPDF, filename: string): Promise<'downloaded' | 'shared'> {
  try {
    pdf.save(filename);
    return 'downloaded';
  } catch {
    const blob = pdf.output('blob');
    const file = new File([blob], filename, { type: 'application/pdf' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: filename,
      });
      return 'shared';
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    return 'downloaded';
  }
}

function drawBrandMonogram(pdf: jsPDF, x: number, y: number, size: number) {
  pdf.setFillColor(255, 255, 255);
  pdf.setDrawColor(...GOLD);
  pdf.setLineWidth(0.6);
  pdf.roundedRect(x, y, size, size, 2.2, 2.2, 'FD');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(11);
  pdf.setTextColor(...NAVY);
  pdf.text('RN', x + size / 2, y + size * 0.63, { align: 'center' });

  pdf.setDrawColor(...GOLD);
  pdf.setLineWidth(0.5);
  pdf.line(x + 2.5, y + size - 2.5, x + size - 2.5, y + size - 2.5);
}

function drawHeaderBand(
  pdf: jsPDF,
  business: BusinessProfile,
  badgeText: string,
  docNumber: string,
  dateText: string,
  dueDateText?: string
): number {
  const pageWidth = pdf.internal.pageSize.getWidth(); // 210mm
  const margin = 12;
  const headerHeight = 44;

  // Navy background & Gold bottom rule
  pdf.setFillColor(...NAVY);
  pdf.rect(0, 0, pageWidth, headerHeight, 'F');
  pdf.setFillColor(...GOLD);
  pdf.rect(0, headerHeight, pageWidth, 1.5, 'F');

  // Monogram & Brand Text
  drawBrandMonogram(pdf, margin, 8, 13);

  const textX = margin + 17;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(16);
  pdf.setTextColor(255, 255, 255);
  pdf.text(business.companyName || 'RN Enterprises', textX, 13);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8.8);
  pdf.setTextColor(...GOLD_LIGHT);
  pdf.text(
    business.tagline || 'Electrical Solutions • CCTV Security Systems',
    textX,
    18.5
  );

  pdf.setFontSize(8.2);
  pdf.setTextColor(235, 241, 248);
  const addrLines = pdf.splitTextToSize(
    `Location: ${business.address || 'Market Yard, Pune'}`,
    95
  );
  pdf.text(addrLines, textX, 23.5);

  if (business.gstin) {
    pdf.setFontSize(7.5);
    pdf.setTextColor(...GOLD_LIGHT);
    pdf.text(`GSTIN: ${business.gstin}`, textX, 23.5 + addrLines.length * 3.8);
  }

  // Right Document Meta Badge
  const badgeW = 44;
  const badgeH = 6.5;
  const badgeX = pageWidth - margin - badgeW;
  pdf.setFillColor(...NAVY_MID);
  pdf.setDrawColor(...GOLD);
  pdf.setLineWidth(0.35);
  pdf.roundedRect(badgeX, 7.5, badgeW, badgeH, 1.2, 1.2, 'FD');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.5);
  pdf.setTextColor(...GOLD_LIGHT);
  pdf.text(badgeText.toUpperCase(), badgeX + badgeW / 2, 11.9, { align: 'center' });

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(10.5);
  pdf.setTextColor(255, 255, 255);
  pdf.text(docNumber, pageWidth - margin, 20, { align: 'right' });

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8.2);
  pdf.setTextColor(225, 232, 240);
  pdf.text(`Date: ${dateText || '-'}`, pageWidth - margin, 25, { align: 'right' });
  if (dueDateText) {
    pdf.text(`Valid / Due: ${dueDateText}`, pageWidth - margin, 29.5, { align: 'right' });
  }

  // Interactive Contact Strip inside Header
  pdf.setDrawColor(48, 82, 116);
  pdf.setLineWidth(0.25);
  pdf.line(margin, 34, pageWidth - margin, 34);

  let linkX = margin;
  const linkY = 39.5;
  pdf.setFontSize(8);

  if (business.phone) {
    const phoneLabel = `Ph: ${business.phone}`;
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(255, 255, 255);
    pdf.text(phoneLabel, linkX, linkY);
    const w = pdf.getTextWidth(phoneLabel);
    pdf.link(linkX, linkY - 3.5, w, 4.5, { url: buildTelHref(business.phone) });
    linkX += w + 6;
  }

  if (business.whatsapp || business.phone) {
    const waLabel = 'WhatsApp';
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(...GOLD_LIGHT);
    pdf.text(waLabel, linkX, linkY);
    const w = pdf.getTextWidth(waLabel);
    pdf.link(linkX, linkY - 3.5, w, 4.5, {
      url: buildWhatsAppHref(business.whatsapp, business.phone),
    });
    linkX += w + 6;
  }

  if (business.email) {
    const emailLabel = business.email;
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(...GOLD_LIGHT);
    pdf.text(emailLabel, linkX, linkY);
    const w = pdf.getTextWidth(emailLabel);
    pdf.link(linkX, linkY - 3.5, w, 4.5, { url: `mailto:${business.email}` });
    linkX += w + 6;
  }

  if (business.mapsUrl) {
    const mapLabel = business.address || 'Market Yard, Pune';
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(...GOLD_LIGHT);
    const maxMapW = pageWidth - margin - linkX;
    if (maxMapW > 20) {
      const clipped = pdf.splitTextToSize(mapLabel, maxMapW)[0];
      pdf.text(clipped, linkX, linkY);
      const w = pdf.getTextWidth(clipped);
      pdf.link(linkX, linkY - 3.5, w, 4.5, { url: business.mapsUrl });
    }
  }

  return headerHeight + 8;
}

function addPageFooters(pdf: jsPDF, business: BusinessProfile) {
  const totalPages = pdf.getNumberOfPages();
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 12;

  for (let i = 1; i <= totalPages; i++) {
    pdf.setPage(i);
    pdf.setDrawColor(...BORDER_LIGHT);
    pdf.setLineWidth(0.25);
    pdf.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.5);
    pdf.setTextColor(...SLATE_MUTED);
    pdf.text(
      `${business.companyName || 'RN Enterprises'}  •  ${
        business.address || 'Market Yard, Pune'
      }  •  ${business.phone || '+91 7709117694'}`,
      margin,
      pageHeight - 7.5
    );
    pdf.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 7.5, {
      align: 'right',
    });
  }
}

export async function generateStructuredA4Pdf(params: {
  mode: PrintMode;
  business: BusinessProfile;
  invoice: InvoiceRecord;
  materials: MaterialCatalogItem[];
  materialSheetNote: string;
  filename: string;
}): Promise<'downloaded' | 'shared'> {
  const { mode, business, invoice, materials, materialSheetNote, filename } = params;
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = pdf.internal.pageSize.getWidth(); // 210mm
  const pageHeight = pdf.internal.pageSize.getHeight(); // 297mm
  const margin = 12; // 186mm usable width

  if (mode === 'invoice') {
    const totals = calculateInvoiceTotals(invoice);
    let y = drawHeaderBand(
      pdf,
      business,
      invoice.documentType,
      invoice.invoiceNumber || 'RNE-DRAFT',
      invoice.invoiceDate,
      invoice.dueDate
    );

    // Client & Amount Payable Block
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.8);
    pdf.setTextColor(138, 106, 36);
    pdf.text('BILL TO / CLIENT DETAILS', margin, y);

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(11);
    pdf.setTextColor(...NAVY);
    pdf.text(invoice.client.name || 'Customer Name', margin, y + 5.5);

    let clientY = y + 10;
    if (invoice.client.companyOrSite) {
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9);
      pdf.setTextColor(...NAVY_MID);
      const siteLines = pdf.splitTextToSize(invoice.client.companyOrSite, 118);
      pdf.text(siteLines, margin, clientY);
      clientY += siteLines.length * 4.2;
    }
    if (invoice.client.address) {
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8.5);
      pdf.setTextColor(...SLATE_DARK);
      const addrLines = pdf.splitTextToSize(invoice.client.address, 118);
      pdf.text(addrLines, margin, clientY);
      clientY += addrLines.length * 4;
    }
    const contactParts = [
      invoice.client.phone ? `Ph: ${invoice.client.phone}` : '',
      invoice.client.gstin ? `GSTIN: ${invoice.client.gstin}` : '',
    ].filter(Boolean);
    if (contactParts.length > 0) {
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8.2);
      pdf.setTextColor(...SLATE_MUTED);
      pdf.text(contactParts.join('   •   '), margin, clientY);
      clientY += 4.5;
    }

    // Right Payable Card
    const boxW = 58;
    const boxX = pageWidth - margin - boxW;
    pdf.setFillColor(...GOLD_TINT);
    pdf.setDrawColor(...GOLD);
    pdf.setLineWidth(0.35);
    pdf.roundedRect(boxX, y - 2, boxW, 20, 2, 2, 'FD');

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.5);
    pdf.setTextColor(138, 106, 36);
    pdf.text('AMOUNT PAYABLE', boxX + boxW - 3.5, y + 3, { align: 'right' });

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12.5);
    pdf.setTextColor(...NAVY);
    pdf.text(formatPdfINR(totals.grandTotal), boxX + boxW - 3.5, y + 10, {
      align: 'right',
    });

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(...SLATE_DARK);
    pdf.text(`Status: ${invoice.status}`, boxX + boxW - 3.5, y + 15, {
      align: 'right',
    });

    const tableStartY = Math.max(clientY + 3, y + 23);

    const bodyRows: RowInput[] =
      invoice.items.length > 0
        ? invoice.items.map((item, idx) => {
            const qty = Number(item.qty) || 0;
            const rate = Number(item.rate) || 0;
            return [
              String(idx + 1),
              item.description || 'Untitled Item',
              item.unit || 'Nos',
              String(qty),
              formatPdfINR(rate),
              formatPdfINR(qty * rate),
            ];
          })
        : [['1', 'No line items added', '-', '0', formatPdfINR(0), formatPdfINR(0)]];

    // Exact 186mm column widths with full text wrapping
    autoTable(pdf, {
      startY: tableStartY,
      margin: { left: margin, right: margin, bottom: 18 },
      head: [['#', 'Description', 'Unit', 'Qty', 'Rate', 'Amount']],
      body: bodyRows,
      theme: 'grid',
      showHead: 'everyPage',
      rowPageBreak: 'avoid',
      styles: {
        font: 'helvetica',
        fontSize: 8.8,
        cellPadding: { top: 2.8, right: 2.8, bottom: 2.8, left: 2.8 },
        textColor: NAVY,
        lineColor: BORDER_LIGHT,
        lineWidth: 0.22,
        overflow: 'linebreak',
        valign: 'middle',
      },
      headStyles: {
        fillColor: NAVY,
        textColor: GOLD_LIGHT,
        fontStyle: 'bold',
        fontSize: 8.5,
        halign: 'left',
      },
      alternateRowStyles: {
        fillColor: ROW_ALT,
      },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center', textColor: SLATE_MUTED },
        1: { cellWidth: 86, halign: 'left' },
        2: { cellWidth: 18, halign: 'center', textColor: SLATE_DARK },
        3: { cellWidth: 16, halign: 'right' },
        4: { cellWidth: 28, halign: 'right', textColor: SLATE_DARK },
        5: { cellWidth: 28, halign: 'right', fontStyle: 'bold' },
      },
      didParseCell: (data) => {
        if (data.section === 'head') {
          if (data.column.index === 0 || data.column.index === 2) {
            data.cell.styles.halign = 'center';
          } else if (data.column.index >= 3) {
            data.cell.styles.halign = 'right';
          }
        }
      },
    });

    const finalY =
      (pdf as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ??
      tableStartY + 20;

    let summaryY = finalY + 7;
    if (summaryY > pageHeight - 78) {
      pdf.addPage();
      summaryY = 16;
    }

    // Left Column: Amount in Words + Bank Details (102mm)
    const leftW = 102;
    const wordsText = amountInWordsINR(totals.grandTotal);
    const wordsLines = pdf.splitTextToSize(wordsText, leftW - 7);
    const wordsBoxH = Math.max(15, 8 + wordsLines.length * 4.2);

    pdf.setFillColor(...GOLD_TINT);
    pdf.setDrawColor(...GOLD);
    pdf.setLineWidth(0.3);
    pdf.roundedRect(margin, summaryY, leftW, wordsBoxH, 1.8, 1.8, 'FD');

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.3);
    pdf.setTextColor(138, 106, 36);
    pdf.text('TOTAL AMOUNT IN WORDS', margin + 3.5, summaryY + 4.8);

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.5);
    pdf.setTextColor(...NAVY);
    pdf.text(wordsLines, margin + 3.5, summaryY + 9.5);

    let leftEndY = summaryY + wordsBoxH;

    if (business.bankDetails) {
      const bankY = leftEndY + 3.5;
      const bankLines = pdf.splitTextToSize(business.bankDetails, leftW - 7);
      const bankBoxH = Math.max(13, 8 + bankLines.length * 3.8);

      pdf.setFillColor(248, 250, 252);
      pdf.setDrawColor(...BORDER_LIGHT);
      pdf.roundedRect(margin, bankY, leftW, bankBoxH, 1.8, 1.8, 'FD');

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(7.2);
      pdf.setTextColor(...SLATE_MUTED);
      pdf.text('PAYMENT / BANK DETAILS', margin + 3.5, bankY + 4.6);

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      pdf.setTextColor(...SLATE_DARK);
      pdf.text(bankLines, margin + 3.5, bankY + 9);
      leftEndY = bankY + bankBoxH;
    }

    // Right Column: Totals Summary Box (78mm)
    const rightW = 78;
    const rightX = pageWidth - margin - rightW;
    const summaryRows: Array<{ label: string; value: string; accent?: boolean }> = [
      { label: 'Subtotal', value: formatPdfINR(totals.subtotal) },
    ];
    if (totals.discount > 0) {
      summaryRows.push({ label: 'Discount', value: `- ${formatPdfINR(totals.discount)}` });
    }
    if (invoice.gstPercent > 0) {
      summaryRows.push({
        label: `GST (${invoice.gstPercent}%)`,
        value: formatPdfINR(totals.gstAmount),
      });
    }
    if (totals.extraCharges > 0) {
      summaryRows.push({
        label: (invoice.extraChargesLabel || 'Extra Charges').slice(0, 24),
        value: formatPdfINR(totals.extraCharges),
      });
    }

    let ry = summaryY;
    summaryRows.forEach((row) => {
      pdf.setFillColor(255, 255, 255);
      pdf.setDrawColor(...BORDER_LIGHT);
      pdf.rect(rightX, ry, rightW, 7.5, 'FD');

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8.5);
      pdf.setTextColor(...SLATE_DARK);
      pdf.text(row.label, rightX + 3, ry + 5);

      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(...NAVY);
      pdf.text(row.value, rightX + rightW - 3, ry + 5, { align: 'right' });
      ry += 7.5;
    });

    // Grand Total Navy Bar
    pdf.setFillColor(...NAVY);
    pdf.rect(rightX, ry, rightW, 9.5, 'F');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.5);
    pdf.setTextColor(...GOLD_LIGHT);
    pdf.text('GRAND TOTAL', rightX + 3, ry + 6);

    pdf.setFontSize(10.5);
    pdf.text(formatPdfINR(totals.grandTotal), rightX + rightW - 3, ry + 6.2, {
      align: 'right',
    });
    const rightEndY = ry + 9.5;

    // Terms & Signature Block
    let footerBlockY = Math.max(leftEndY, rightEndY) + 8;
    if (footerBlockY > pageHeight - 36) {
      pdf.addPage();
      footerBlockY = 18;
    }

    pdf.setDrawColor(...BORDER_LIGHT);
    pdf.line(margin, footerBlockY, pageWidth - margin, footerBlockY);
    footerBlockY += 5;

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.5);
    pdf.setTextColor(...SLATE_MUTED);
    pdf.text('TERMS & CONDITIONS', margin, footerBlockY);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(...SLATE_DARK);
    const notesLines = pdf.splitTextToSize(
      invoice.notes || 'Standard warranty and payment terms apply.',
      115
    );
    pdf.text(notesLines, margin, footerBlockY + 4.5);

    // Authorized Signatory
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.2);
    pdf.setTextColor(...NAVY);
    pdf.text(`For ${business.companyName || 'RN Enterprises'}`, pageWidth - margin, footerBlockY, {
      align: 'right',
    });

    pdf.setDrawColor(...SLATE_MUTED);
    pdf.setLineDashPattern([1, 1], 0);
    pdf.line(pageWidth - margin - 48, footerBlockY + 13, pageWidth - margin, footerBlockY + 13);
    pdf.setLineDashPattern([], 0);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.8);
    pdf.setTextColor(...SLATE_MUTED);
    pdf.text(
      business.signatoryName || 'Authorized Signatory',
      pageWidth - margin,
      footerBlockY + 17.5,
      { align: 'right' }
    );
  } else {
    // Material Estimate Sheet A4 PDF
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

    const y = drawHeaderBand(
      pdf,
      business,
      'MATERIAL ESTIMATE SHEET',
      `${invoice.invoiceNumber || 'RNE'}-MAT`,
      invoice.invoiceDate
    );

    // Site / Customer Strip
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.5);
    pdf.setTextColor(138, 106, 36);
    pdf.text('SITE / CUSTOMER', margin, y);

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10.5);
    pdf.setTextColor(...NAVY);
    const clientTitle = `${invoice.client.name || 'Walk-in / Site Estimate'}${
      invoice.client.companyOrSite ? ` — ${invoice.client.companyOrSite}` : ''
    }`;
    pdf.text(pdf.splitTextToSize(clientTitle, 120), margin, y + 5);

    if (invoice.client.address) {
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8.2);
      pdf.setTextColor(...SLATE_DARK);
      pdf.text(pdf.splitTextToSize(invoice.client.address, 120), margin, y + 10);
    }

    // Right Total Card
    const boxW = 58;
    const boxX = pageWidth - margin - boxW;
    pdf.setFillColor(...GOLD_TINT);
    pdf.setDrawColor(...GOLD);
    pdf.roundedRect(boxX, y - 2, boxW, 17, 2, 2, 'FD');

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.2);
    pdf.setTextColor(138, 106, 36);
    pdf.text(
      selected.length > 0 ? 'SELECTED MATERIALS TOTAL' : 'RATE CARD ESTIMATE',
      boxX + boxW - 3.5,
      y + 3,
      { align: 'right' }
    );
    pdf.setFontSize(12);
    pdf.setTextColor(...NAVY);
    pdf.text(formatPdfINR(totalAmount), boxX + boxW - 3.5, y + 10.5, { align: 'right' });

    const bodyRows: RowInput[] = [];
    Object.entries(grouped).forEach(([category, catItems]) => {
      const catTotal = catItems.reduce(
        (s, i) => s + (Number(i.qty) || 0) * (Number(i.rate) || 0),
        0
      );
      bodyRows.push([
        {
          content: category.toUpperCase(),
          colSpan: 6,
          styles: {
            fillColor: GOLD_LIGHT,
            textColor: NAVY,
            fontStyle: 'bold',
            fontSize: 8,
            halign: 'left',
          },
        },
        {
          content: formatPdfINR(catTotal),
          styles: {
            fillColor: GOLD_LIGHT,
            textColor: NAVY,
            fontStyle: 'bold',
            fontSize: 8,
            halign: 'right',
          },
        },
      ]);

      catItems.forEach((item, idx) => {
        const qty = Number(item.qty) || 0;
        const rate = Number(item.rate) || 0;
        bodyRows.push([
          String(idx + 1),
          item.name,
          item.company || 'Standard',
          item.unit,
          String(qty),
          formatPdfINR(rate),
          formatPdfINR(qty * rate),
        ]);
      });
    });

    // Exact 186mm column widths
    autoTable(pdf, {
      startY: y + 19,
      margin: { left: margin, right: margin, bottom: 18 },
      head: [['#', 'Material Description', 'Brand', 'Unit', 'Qty', 'Rate', 'Total']],
      body: bodyRows,
      theme: 'grid',
      showHead: 'everyPage',
      rowPageBreak: 'avoid',
      styles: {
        font: 'helvetica',
        fontSize: 8.3,
        cellPadding: { top: 2.3, right: 2.3, bottom: 2.3, left: 2.3 },
        textColor: NAVY,
        lineColor: BORDER_LIGHT,
        lineWidth: 0.22,
        overflow: 'linebreak',
        valign: 'middle',
      },
      headStyles: {
        fillColor: NAVY_MID,
        textColor: GOLD_LIGHT,
        fontStyle: 'bold',
        fontSize: 8,
      },
      columnStyles: {
        0: { cellWidth: 9, halign: 'center', textColor: SLATE_MUTED },
        1: { cellWidth: 69, halign: 'left' },
        2: { cellWidth: 28, halign: 'left', textColor: SLATE_DARK },
        3: { cellWidth: 16, halign: 'center', textColor: SLATE_DARK },
        4: { cellWidth: 14, halign: 'right', fontStyle: 'bold' },
        5: { cellWidth: 25, halign: 'right', textColor: SLATE_DARK },
        6: { cellWidth: 25, halign: 'right', fontStyle: 'bold' },
      },
      didParseCell: (data) => {
        if (data.section === 'head') {
          if (data.column.index === 0 || data.column.index === 3) {
            data.cell.styles.halign = 'center';
          } else if (data.column.index >= 4) {
            data.cell.styles.halign = 'right';
          }
        }
      },
    });

    const finalY =
      (pdf as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 40;
    let summaryY = finalY + 7;
    if (summaryY > pageHeight - 65) {
      pdf.addPage();
      summaryY = 16;
    }

    // Words Box (Left) + Totals Box (Right)
    const leftW = 102;
    const wordsLines = pdf.splitTextToSize(amountInWordsINR(totalAmount), leftW - 7);
    const wordsH = Math.max(15, 8 + wordsLines.length * 4);
    pdf.setFillColor(...GOLD_TINT);
    pdf.setDrawColor(...GOLD);
    pdf.roundedRect(margin, summaryY, leftW, wordsH, 1.8, 1.8, 'FD');

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.2);
    pdf.setTextColor(138, 106, 36);
    pdf.text('ESTIMATED MATERIAL VALUE IN WORDS', margin + 3.5, summaryY + 4.8);
    pdf.setFontSize(8.3);
    pdf.setTextColor(...NAVY);
    pdf.text(wordsLines, margin + 3.5, summaryY + 9.2);

    const rightW = 78;
    const rightX = pageWidth - margin - rightW;
    pdf.setFillColor(255, 255, 255);
    pdf.setDrawColor(...BORDER_LIGHT);
    pdf.rect(rightX, summaryY, rightW, 7.5, 'FD');
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.2);
    pdf.setTextColor(...SLATE_DARK);
    pdf.text('Items / Total Qty', rightX + 3, summaryY + 5);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(...NAVY);
    pdf.text(`${itemsToRender.length} items (${totalQty})`, rightX + rightW - 3, summaryY + 5, {
      align: 'right',
    });

    pdf.setFillColor(...NAVY);
    pdf.rect(rightX, summaryY + 7.5, rightW, 9, 'F');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.3);
    pdf.setTextColor(...GOLD_LIGHT);
    pdf.text('MATERIAL TOTAL', rightX + 3, summaryY + 13.2);
    pdf.setFontSize(10);
    pdf.text(formatPdfINR(totalAmount), rightX + rightW - 3, summaryY + 13.4, {
      align: 'right',
    });

    let footerBlockY = Math.max(summaryY + wordsH, summaryY + 17) + 8;
    if (footerBlockY > pageHeight - 34) {
      pdf.addPage();
      footerBlockY = 18;
    }

    pdf.setDrawColor(...BORDER_LIGHT);
    pdf.line(margin, footerBlockY, pageWidth - margin, footerBlockY);
    footerBlockY += 5;

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.5);
    pdf.setTextColor(...SLATE_MUTED);
    pdf.text('MATERIAL NOTE & TERMS', margin, footerBlockY);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(...SLATE_DARK);
    const noteLines = pdf.splitTextToSize(materialSheetNote || '', 105);
    pdf.text(noteLines, margin, footerBlockY + 4.5);

    // Dual Signature Block
    pdf.setDrawColor(...SLATE_MUTED);
    pdf.setLineDashPattern([1, 1], 0);
    pdf.line(pageWidth - margin - 74, footerBlockY + 13, pageWidth - margin - 42, footerBlockY + 13);
    pdf.line(pageWidth - margin - 36, footerBlockY + 13, pageWidth - margin, footerBlockY + 13);
    pdf.setLineDashPattern([], 0);

    pdf.setFontSize(7.5);
    pdf.setTextColor(...SLATE_MUTED);
    pdf.text('Client Approval', pageWidth - margin - 58, footerBlockY + 17.5, {
      align: 'center',
    });
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(...NAVY);
    pdf.text(
      business.signatoryName || 'Authorized Signatory',
      pageWidth - margin - 18,
      footerBlockY + 17.5,
      { align: 'center' }
    );
  }

  addPageFooters(pdf, business);
  return deliverPdf(pdf, filename);
}
