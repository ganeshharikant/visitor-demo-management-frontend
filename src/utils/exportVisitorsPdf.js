import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { resolveImageUrl } from './imageUrl';

async function loadImageForPdf(url) {
  if (!url) return null;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();

    const objectUrl = URL.createObjectURL(blob);
    try {
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = objectUrl;
      });

      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);

      return {
        dataUrl: canvas.toDataURL('image/jpeg', 0.85),
        width: canvas.width,
        height: canvas.height,
      };
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } catch {
    return null;
  }
}

export async function exportVisitorsPdf(items, { query = '', industry = '' } = {}) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

  const [logoImg, cardImages] = await Promise.all([
    loadImageForPdf('/logo.jpeg'),
    Promise.all(items.map((v) => loadImageForPdf(resolveImageUrl(v.visiting_card_url || v.visiting_card)))),
  ]);

  // Header
  if (logoImg) {
    doc.addImage(logoImg.dataUrl, 'JPEG', 14, 10, 12, 12);
  }
  const titleX = logoImg ? 30 : 14;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text('Pthree · Visitor List Report', titleX, 16);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  doc.text('Print & Pack Tech Expo 2026 | December 19–21', titleX, 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  const filterParts = [`Total: ${items.length}`];
  if (industry) filterParts.push(`Industry: ${industry}`);
  if (query) filterParts.push(`Search: "${query}"`);
  filterParts.push(`Generated: ${new Date().toLocaleString()}`);
  doc.text(filterParts.join('   |   '), titleX, 27);

  const rows = items.map((v, idx) => [
    String(idx + 1),
    `${v.customer_name}\n${v.company_name}`,
    `${v.email}\n${v.phone}`,
    `${v.industry_type}\n${v.industry_city}, ${v.industry_state}`,
    v.demo_status === 'given'
      ? 'Given'
      : v.demo_status === 'not_given'
      ? 'Not Given'
      : v.demo_requested
      ? 'Interested'
      : 'Not Interested',
    v.email_status === 'sent' ? 'Sent' : v.email_status === 'failed' ? 'Follow-up' : 'Pending',
    cardImages[idx] ? '' : 'Not provided',
  ]);

  autoTable(doc, {
    startY: 33,
    head: [['#', 'Customer & Company', 'Contact', 'Industry & Location', 'Demo', 'Email', 'Visiting Card']],
    body: rows,
    theme: 'grid',
    styles: {
      fontSize: 8.5,
      cellPadding: 3,
      valign: 'middle',
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.25,
    },
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 46 },
      2: { cellWidth: 50 },
      3: { cellWidth: 52 },
      4: { cellWidth: 24, halign: 'center' },
      5: { cellWidth: 24, halign: 'center' },
      6: { cellWidth: 42, halign: 'center' },
    },
    didParseCell(data) {
      if (data.section === 'body' && cardImages[data.row.index]) {
        data.cell.styles.minCellHeight = 26;
      }
    },
    didDrawCell(data) {
      if (data.section === 'body' && data.column.index === 6) {
        const img = cardImages[data.row.index];
        if (!img) return;

        const pad = 2;
        const maxW = data.cell.width - pad * 2;
        const maxH = data.cell.height - pad * 2;
        const ratio = Math.min(maxW / img.width, maxH / img.height);
        const drawW = img.width * ratio;
        const drawH = img.height * ratio;
        const x = data.cell.x + (data.cell.width - drawW) / 2;
        const y = data.cell.y + (data.cell.height - drawH) / 2;

        doc.addImage(img.dataUrl, 'JPEG', x, y, drawW, drawH);
      }
    },
  });

  const dateStamp = new Date().toISOString().slice(0, 10);
  doc.save(`visitors-list-${dateStamp}.pdf`);
}

export async function exportVisitorPdf(visitor) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const [logoImg, cardImg] = await Promise.all([
    loadImageForPdf('/logo.jpeg'),
    loadImageForPdf(resolveImageUrl(visitor.visiting_card_url || visitor.visiting_card)),
  ]);

  if (logoImg) doc.addImage(logoImg.dataUrl, 'JPEG', 14, 10, 12, 12);
  const titleX = logoImg ? 30 : 14;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(15, 23, 42);
  doc.text('Pthree · Visitor Profile', titleX, 16);
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text('Print & Pack Tech Expo 2026 | December 19–21', titleX, 23);

  doc.setFontSize(15);
  doc.setTextColor(15, 23, 42);
  doc.text(String(visitor.customer_name || 'Visitor'), 14, 42);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(String(visitor.company_name || ''), 14, 48);

  const demoStatus = visitor.demo_requested
    ? visitor.demo_status === 'given'
      ? 'Interested · Completed'
      : visitor.demo_status === 'not_given'
      ? 'Interested · Not Given'
      : 'Interested · Pending'
    : 'Not Interested';
  const registered = visitor.created_at
    ? new Date(visitor.created_at).toLocaleString()
    : '—';

  autoTable(doc, {
    startY: 57,
    head: [['Visitor Details', 'Information']],
    body: [
      ['Email', visitor.email || '—'],
      ['Phone', visitor.phone || '—'],
      ['Industry', visitor.industry_type || '—'],
      ['Location', [visitor.industry_city, visitor.industry_state].filter(Boolean).join(', ') || '—'],
      ['Priority', visitor.priority || '—'],
      ['Interest', visitor.interest || '—'],
      ['Demo Status', demoStatus],
      ['Email Status', visitor.email_status || 'Pending'],
      ['Registered', registered],
    ],
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 10,
      cellPadding: 4,
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.25,
    },
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { cellWidth: 48, fontStyle: 'bold' }, 1: { cellWidth: 134 } },
  });

  let contentY = (doc.lastAutoTable?.finalY || 120) + 10;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('Visiting Card', 14, contentY);
  contentY += 5;
  if (cardImg) {
    const maxW = 150;
    const maxH = 70;
    const ratio = Math.min(maxW / cardImg.width, maxH / cardImg.height);
    const width = cardImg.width * ratio;
    const height = cardImg.height * ratio;
    if (contentY + height > 280) {
      doc.addPage();
      contentY = 20;
    }
    doc.addImage(cardImg.dataUrl, 'JPEG', 14, contentY, width, height);
  } else {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text('No visiting card provided', 14, contentY + 5);
  }

  const safePart = (value) => String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
  const customer = safePart(visitor.customer_name) || 'visitor';
  const company = safePart(visitor.company_name);
  const companyPart = company ? `-${company}` : '';
  doc.save(`visitor-${customer}${companyPart}-${visitor.id || 'record'}.pdf`);
}
