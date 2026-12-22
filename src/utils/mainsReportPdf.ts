import { PDFDocument, StandardFonts, rgb, PDFPage } from 'pdf-lib';
import { MainsFullLengthAttemptRecord } from '../data/mainsPracticeData';

function toSafeAscii(text: string): string {
  return String(text || '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u00B7/g, '|')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function wrapText(text: string, maxChars: number): string[] {
  const clean = toSafeAscii(text);
  if (!clean) return ['-'];
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if ((current + (current ? ' ' : '') + w).length <= maxChars) {
      current += (current ? ' ' : '') + w;
    } else {
      if (current) lines.push(current);
      current = w.length > maxChars ? w.slice(0, maxChars - 3) + '...' : w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function downloadMainsExaminationReportPdf(
  attempt: MainsFullLengthAttemptRecord
): Promise<void> {
  const doc = await PDFDocument.create();
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const pageWidth = 595.28; // A4
  const pageHeight = 841.89;
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;

  const colors = {
    navy: rgb(0.055, 0.095, 0.175),
    blue: rgb(0.086, 0.467, 0.973),
    slate: rgb(0.28, 0.34, 0.42),
    muted: rgb(0.45, 0.51, 0.6),
    border: rgb(0.84, 0.88, 0.93),
    surface: rgb(0.96, 0.975, 0.995),
    green: rgb(0.06, 0.55, 0.36),
    red: rgb(0.8, 0.18, 0.22),
    amber: rgb(0.75, 0.45, 0.05),
    white: rgb(1, 1, 1),
  };

  let page: PDFPage = doc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - 40;

  const addPageWithHeader = () => {
    page = doc.addPage([pageWidth, pageHeight]);
    y = pageHeight - 42;
    page.drawRectangle({
      x: margin,
      y: y - 2,
      width: contentWidth,
      height: 22,
      color: colors.surface,
      borderColor: colors.border,
      borderWidth: 0.75,
    });
    page.drawText('NOTUTORR MAINS EXAMINATION REPORT', {
      x: margin + 8,
      y: y + 5,
      size: 8,
      font: fontBold,
      color: colors.navy,
    });
    page.drawText(toSafeAscii(`${attempt.paperName} | Attempt ID: ${attempt.id}`), {
      x: pageWidth - margin - 230,
      y: y + 5,
      size: 7.5,
      font: fontRegular,
      color: colors.muted,
    });
    y -= 26;
  };

  const ensureSpace = (needed: number) => {
    if (y - needed < 54) {
      addPageWithHeader();
    }
  };

  // Top Header Card
  page.drawRectangle({
    x: margin,
    y: y - 76,
    width: contentWidth,
    height: 76,
    color: colors.navy,
  });
  page.drawRectangle({
    x: margin,
    y: y - 4,
    width: contentWidth,
    height: 4,
    color: colors.blue,
  });

  page.drawText('NOTUTORR', {
    x: margin + 16,
    y: y - 26,
    size: 16,
    font: fontBold,
    color: colors.white,
  });
  page.drawText('UPSC CIVIL SERVICES MAINS EXAMINATION REPORT', {
    x: margin + 16,
    y: y - 42,
    size: 8.5,
    font: fontBold,
    color: rgb(0.62, 0.78, 0.99),
  });
  page.drawText(
    toSafeAscii(
      `Candidate: ${attempt.candidateName} | Paper: ${attempt.paperName} | Date: ${attempt.dateFormatted}`
    ),
    {
      x: margin + 16,
      y: y - 60,
      size: 8.5,
      font: fontRegular,
      color: rgb(0.84, 0.89, 0.96),
    }
  );
  y -= 92;

  // Score Summary Cards (4 boxes)
  const cardGap = 8;
  const cardW = (contentWidth - cardGap * 3) / 4;
  const summaryCards = [
    {
      label: 'EVALUATED SCORE',
      value:
        typeof attempt.finalMarks === 'number'
          ? `${attempt.finalMarks} / ${attempt.maxMarks}`
          : `Pending / ${attempt.maxMarks}`,
      sub: attempt.evaluationStatus,
    },
    {
      label: 'UPLOADED',
      value: `${attempt.answersUploadedCount} / ${attempt.questionsConfigured.length}`,
      sub: 'Handwritten Scans',
    },
    {
      label: 'PENDING UPLOAD',
      value: `${attempt.pendingUploadsCount}`,
      sub: `Not Attempted: ${attempt.notAttemptedCount}`,
    },
    {
      label: 'TIME TAKEN',
      value: `${attempt.timeTakenMinutes} Min`,
      sub: `Prescribed: ${attempt.durationMinutes} Min`,
    },
  ];

  summaryCards.forEach((card, idx) => {
    const cx = margin + idx * (cardW + cardGap);
    page.drawRectangle({
      x: cx,
      y: y - 54,
      width: cardW,
      height: 54,
      color: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
    });
    page.drawText(card.label, {
      x: cx + 8,
      y: y - 14,
      size: 6.5,
      font: fontBold,
      color: colors.muted,
    });
    page.drawText(toSafeAscii(card.value), {
      x: cx + 8,
      y: y - 31,
      size: 11,
      font: fontBold,
      color: colors.navy,
    });
    page.drawText(toSafeAscii(card.sub), {
      x: cx + 8,
      y: y - 45,
      size: 7,
      font: fontRegular,
      color: colors.slate,
    });
  });

  y -= 72;

  // Question-wise Upload & Evaluation Table Header
  page.drawText('QUESTION-WISE ANSWER SUBMISSION & AI EVALUATION SUMMARY', {
    x: margin,
    y,
    size: 9.5,
    font: fontBold,
    color: colors.navy,
  });
  y -= 14;

  const colQ = margin;
  const colSubject = margin + 32;
  const colStatus = margin + 175;
  const colMarks = margin + 275;
  const colNotes = margin + 340;

  const drawTableHeader = () => {
    page.drawRectangle({
      x: margin,
      y: y - 18,
      width: contentWidth,
      height: 18,
      color: colors.navy,
    });
    const hdrColor = colors.white;
    const hdrY = y - 12;
    page.drawText('Q#', { x: colQ + 5, y: hdrY, size: 7.5, font: fontBold, color: hdrColor });
    page.drawText('SUBJECT & QUESTION', { x: colSubject, y: hdrY, size: 7.5, font: fontBold, color: hdrColor });
    page.drawText('UPLOAD', { x: colStatus, y: hdrY, size: 7.5, font: fontBold, color: hdrColor });
    page.drawText('MARKS', { x: colMarks, y: hdrY, size: 7.5, font: fontBold, color: hdrColor });
    page.drawText('EVALUATION STATUS', { x: colNotes, y: hdrY, size: 7.5, font: fontBold, color: hdrColor });
    y -= 20;
  };

  drawTableHeader();

  for (const q of attempt.questionsConfigured) {
    const st = attempt.questionStates[q.questionNumber];
    const qLines = wrapText(`${q.subject}: ${q.questionText}`, 30).slice(0, 3);
    const evalText =
      st?.evaluationStatus === 'evaluated'
        ? st.evaluationSummary || 'AI Evaluated'
        : st?.status === 'uploaded'
          ? 'Ready for AI Evaluation'
          : st?.status === 'pending-upload'
            ? 'Upload answer sheet in History'
            : 'Not Attempted';
    const evalLines = wrapText(evalText, 30).slice(0, 2);
    const rowHeight = Math.max(qLines.length, evalLines.length) * 10 + 10;

    if (y - rowHeight < 54) {
      addPageWithHeader();
      drawTableHeader();
    }

    page.drawRectangle({
      x: margin,
      y: y - rowHeight,
      width: contentWidth,
      height: rowHeight,
      color: q.questionNumber % 2 === 0 ? colors.surface : colors.white,
      borderColor: colors.border,
      borderWidth: 0.5,
    });

    const uploadLabel =
      st?.status === 'uploaded'
        ? 'Uploaded'
        : st?.status === 'pending-upload'
          ? 'Pending'
          : 'Not Attempted';
    const uploadColor =
      st?.status === 'uploaded'
        ? colors.green
        : st?.status === 'pending-upload'
          ? colors.amber
          : colors.muted;

    const marksText =
      st?.evaluationStatus === 'evaluated' && typeof st.suggestedMarks === 'number'
        ? `${st.suggestedMarks} / ${q.marks}`
        : `- / ${q.marks}`;

    page.drawText(`Q${q.questionNumber}`, {
      x: colQ + 5,
      y: y - 12,
      size: 7.5,
      font: fontBold,
      color: colors.navy,
    });

    qLines.forEach((line, idx) => {
      page.drawText(line, {
        x: colSubject,
        y: y - 12 - idx * 10,
        size: 7,
        font: idx === 0 ? fontBold : fontRegular,
        color: colors.slate,
      });
    });

    page.drawText(uploadLabel, {
      x: colStatus,
      y: y - 12,
      size: 7.5,
      font: fontBold,
      color: uploadColor,
    });

    page.drawText(marksText, {
      x: colMarks,
      y: y - 12,
      size: 7.5,
      font: fontBold,
      color: colors.navy,
    });

    evalLines.forEach((line, idx) => {
      page.drawText(line, {
        x: colNotes,
        y: y - 12 - idx * 10,
        size: 7,
        font: fontRegular,
        color: colors.slate,
      });
    });

    y -= rowHeight;
  }

  ensureSpace(30);
  // Page numbers & footer on all pages
  const totalPages = doc.getPageCount();
  for (let i = 0; i < totalPages; i++) {
    const p = doc.getPage(i);
    p.drawText('Generated by NOTUTORR Practice & Assessment (Mains Examination Module)', {
      x: margin,
      y: 22,
      size: 7.5,
      font: fontRegular,
      color: colors.muted,
    });
    p.drawText(`Page ${i + 1} of ${totalPages}`, {
      x: pageWidth - margin - 52,
      y: 22,
      size: 7.5,
      font: fontBold,
      color: colors.slate,
    });
  }

  const pdfBytes = await doc.save();
  const copy = new Uint8Array(pdfBytes.byteLength);
  copy.set(pdfBytes);
  const blob = new Blob([copy.buffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `NOTUTORR-Mains-${attempt.paperId}-${attempt.id}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
