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

export async function exportFeedbackDetailPdf(detail) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const [logoImg, demoImg] = await Promise.all([
    loadImageForPdf('/logo.jpeg'),
    loadImageForPdf(resolveImageUrl(detail.images?.[0] || '')),
  ]);

  if (logoImg) {
    doc.addImage(logoImg.dataUrl, 'JPEG', 14, 10, 12, 12);
  }
  const titleX = logoImg ? 30 : 14;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(15, 23, 42);
  doc.text('Pthree · Demo Feedback:', titleX, 16);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  doc.text('Print & Pack Tech Expo 2026 | December 19–21', titleX, 22);

  autoTable(doc, {
    startY: 29,
    head: [['Customer Details', 'Value']],
    body: [
      ['Customer', detail.customer_name],
      ['Company', detail.company_name],
      ['Email', detail.email],
      ['Phone', detail.phone],
      ['Demo Presenter', detail.presenter],
      ['Demo Outcome', detail.demo_status === 'given' ? 'Demo given' : 'Demo not given'],
      ['Presenter Notes', detail.notes || '—'],
    ],
    theme: 'grid',
    styles: {
      fontSize: 9,
      cellPadding: 3,
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.25,
    },
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    columnStyles: {
      0: { cellWidth: 44, fontStyle: 'bold' },
      1: { cellWidth: 138 },
    },
  });

  const qaStartY = (doc.lastAutoTable?.finalY || 90) + 8;
  autoTable(doc, {
    startY: qaStartY,
    head: [['#', 'Question', 'Response']],
    body: (detail.answers || []).map((a) => [
      String(a.id).padStart(2, '0'),
      a.prompt,
      a.answer || 'No response provided',
    ]),
    theme: 'grid',
    styles: {
      fontSize: 9,
      cellPadding: 3,
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.25,
    },
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    columnStyles: {
      0: { cellWidth: 12, halign: 'center' },
      1: { cellWidth: 85 },
      2: { cellWidth: 85 },
    },
  });

  if (demoImg) {
    let imgY = (doc.lastAutoTable?.finalY || 180) + 10;
    const maxW = 140;
    const maxH = 80;
    const ratio = Math.min(maxW / demoImg.width, maxH / demoImg.height);
    const drawW = demoImg.width * ratio;
    const drawH = demoImg.height * ratio;

    if (imgY + drawH + 15 > 285) {
      doc.addPage();
      imgY = 20;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text('Supporting Demo Image', 14, imgY);
    doc.addImage(demoImg.dataUrl, 'JPEG', 14, imgY + 4, drawW, drawH);
  }

  const slug = detail.customer_name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'customer';
  doc.save(`feedback-${slug}.pdf`);
}
