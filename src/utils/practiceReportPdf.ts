import { PDFDocument, StandardFonts, rgb, PDFFont, PDFPage } from 'pdf-lib';
import { PracticeAttemptRecord } from '../data/practiceAssessmentData';

function wrapText(text: string, maxChars: number): string[] {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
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

export async function downloadPracticeReportPdf(attempt: PracticeAttemptRecord): Promise<void> {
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
      color: colors.navy,
    });
    page.drawText('NOTUTORR PRACTICE & ASSESSMENT  |  OFFICIAL EXAMINATION REPORT CARD', {
      x: margin + 10,
      y: y + 5,
      size: 8,
      font: fontBold,
      color: colors.white,
    });
    page.drawText(`Attempt: ${attempt.id}`, {
      x: pageWidth - margin - 130,
      y: y + 5,
      size: 8,
      font: fontRegular,
      color: rgb(0.78, 0.86, 0.96),
    });
    y -= 24;
  };

  // PAGE 1 TOP EDITORIAL HEADER
  page.drawRectangle({
    x: 0,
    y: pageHeight - 96,
    width: pageWidth,
    height: 96,
    color: colors.navy,
  });
  page.drawRectangle({
    x: 0,
    y: pageHeight - 99,
    width: pageWidth,
    height: 3,
    color: colors.blue,
  });

  page.drawText('NOTUTORR', {
    x: margin,
    y: pageHeight - 36,
    size: 19,
    font: fontBold,
    color: colors.white,
  });
  page.drawText('UPSC CIVIL SERVICES EXAMINATION — ASSESSMENT REPORT', {
    x: margin,
    y: pageHeight - 53,
    size: 9,
    font: fontBold,
    color: rgb(0.45, 0.72, 0.99),
  });
  page.drawText(
    `Candidate: ${attempt.candidateName}   |   Exam: ${attempt.examinationName}   |   Date: ${attempt.dateFormatted}`,
    {
      x: margin,
      y: pageHeight - 76,
      size: 9,
      font: fontRegular,
      color: rgb(0.87, 0.91, 0.96),
    }
  );
  page.drawText(`ID: ${attempt.id}`, {
    x: pageWidth - margin - fontBold.widthOfTextAtSize(`ID: ${attempt.id}`, 8.5),
    y: pageHeight - 35,
    size: 8.5,
    font: fontBold,
    color: rgb(0.85, 0.92, 1),
  });

  y = pageHeight - 122;

  // PERFORMANCE SUMMARY GRID
  page.drawText('PERFORMANCE SUMMARY', { x: margin, y, size: 10.5, font: fontBold, color: colors.navy });
  y -= 10;

  const summaryItems = [
    ['Total Questions', String(attempt.totalQuestions)],
    ['Attempted', String(attempt.attempted)],
    ['Correct', String(attempt.correct)],
    ['Incorrect', String(attempt.incorrect)],
    ['Unanswered', String(attempt.unanswered)],
    ['Negative Marks', `-${attempt.negativeMarks.toFixed(2)}`],
    ['Final Score', `${attempt.finalScore.toFixed(2)} / ${attempt.maxMarks}`],
    ['Accuracy', `${attempt.accuracy}%`],
  ];

  const boxW = (contentWidth - 18) / 4;
  const boxH = 38;
  summaryItems.forEach(([label, val], idx) => {
    const col = idx % 4;
    const row = Math.floor(idx / 4);
    const bx = margin + col * (boxW + 6);
    const by = y - row * (boxH + 6) - boxH;
    page.drawRectangle({
      x: bx,
      y: by,
      width: boxW,
      height: boxH,
      color: colors.surface,
      borderColor: colors.border,
      borderWidth: 0.75,
    });
    page.drawText(label.toUpperCase(), {
      x: bx + 8,
      y: by + boxH - 13,
      size: 7,
      font: fontBold,
      color: colors.muted,
    });
    const valColor =
      label === 'Correct'
        ? colors.green
        : label === 'Incorrect' || label === 'Negative Marks'
          ? colors.red
          : label === 'Final Score'
            ? colors.blue
            : colors.navy;
    page.drawText(val, {
      x: bx + 8,
      y: by + 9,
      size: 12,
      font: fontBold,
      color: valColor,
    });
  });

  y -= boxH * 2 + 28;

  // SUBJECT ANALYSIS BARS
  page.drawText('SUBJECT-WISE ACCURACY ANALYSIS', { x: margin, y, size: 10.5, font: fontBold, color: colors.navy });
  y -= 16;

  for (const sub of attempt.subjectAnalysis) {
    if (y < 120) addPageWithHeader();
    page.drawText(sub.subject, { x: margin, y, size: 8.5, font: fontBold, color: colors.slate });
    const statLabel = `${sub.correct}/${sub.attempted} attempted (${sub.accuracy}%)`;
    page.drawText(statLabel, {
      x: pageWidth - margin - fontRegular.widthOfTextAtSize(statLabel, 8),
      y,
      size: 8,
      font: fontRegular,
      color: colors.muted,
    });
    y -= 8;
    page.drawRectangle({
      x: margin,
      y,
      width: contentWidth,
      height: 6,
      color: rgb(0.91, 0.93, 0.96),
    });
    const barW = Math.max(2, (contentWidth * Math.min(100, sub.accuracy)) / 100);
    page.drawRectangle({
      x: margin,
      y,
      width: barW,
      height: 6,
      color: sub.accuracy >= 70 ? colors.green : sub.accuracy >= 45 ? colors.blue : colors.amber,
    });
    y -= 14;
  }

  y -= 8;

  // STRENGTHS & WEAKNESSES
  if (y < 190) addPageWithHeader();
  page.drawText('STRENGTHS, WEAKNESSES & REVISION STRATEGY', {
    x: margin,
    y,
    size: 10.5,
    font: fontBold,
    color: colors.navy,
  });
  y -= 14;

  const drawBullets = (heading: string, bullets: string[], accent: ReturnType<typeof rgb>, font: PDFFont) => {
    if (y < 80) addPageWithHeader();
    page.drawText(heading, { x: margin, y, size: 8.5, font: fontBold, color: accent });
    y -= 12;
    for (const item of bullets) {
      for (const line of wrapText(`• ${item}`, 94)) {
        if (y < 60) addPageWithHeader();
        page.drawText(line, { x: margin + 6, y, size: 8, font, color: colors.slate });
        y -= 11;
      }
    }
    y -= 6;
  };

  drawBullets(
    'Strengths Identified:',
    attempt.strengths.map((s) => `${s.subject} (${s.topic}): ${s.note}`),
    colors.green,
    fontRegular
  );
  drawBullets(
    'Priority Weak Areas:',
    attempt.weaknesses.map((w) => `${w.subject} (${w.topic}): ${w.note}`),
    colors.red,
    fontRegular
  );
  drawBullets('Recommended Revision Plan:', attempt.revisionStrategy, colors.blue, fontRegular);

  // QUESTION-WISE MISTAKE ANALYSIS TABLE
  if (y < 140) addPageWithHeader();
  y -= 4;
  page.drawText('QUESTION-WISE MISTAKE & PERFORMANCE LOG', {
    x: margin,
    y,
    size: 10.5,
    font: fontBold,
    color: colors.navy,
  });
  y -= 14;

  const drawTableHeader = () => {
    page.drawRectangle({ x: margin, y: y - 4, width: contentWidth, height: 18, color: colors.navy });
    page.drawText('Q#', { x: margin + 6, y: y + 2, size: 7.5, font: fontBold, color: colors.white });
    page.drawText('Subject & Topic', { x: margin + 32, y: y + 2, size: 7.5, font: fontBold, color: colors.white });
    page.drawText('Ans', { x: margin + 178, y: y + 2, size: 7.5, font: fontBold, color: colors.white });
    page.drawText('Key', { x: margin + 204, y: y + 2, size: 7.5, font: fontBold, color: colors.white });
    page.drawText('Result', { x: margin + 230, y: y + 2, size: 7.5, font: fontBold, color: colors.white });
    page.drawText('Mistake Analysis & Improvement', { x: margin + 286, y: y + 2, size: 7.5, font: fontBold, color: colors.white });
    y -= 20;
  };

  drawTableHeader();

  // Prioritize incorrect + attempted questions cleanly, capping clean editorial table cleanly at all rows
  for (const rec of attempt.questionRecords) {
    const noteLines = wrapText(
      rec.result === 'Correct'
        ? `Accurate selection. Reinforce: ${rec.recommendedImprovement}`
        : `${rec.explanationOfMistake} Improvement: ${rec.recommendedImprovement}`,
      46
    );
    const rowHeight = Math.max(18, noteLines.length * 9 + 6);
    if (y - rowHeight < 48) {
      addPageWithHeader();
      drawTableHeader();
    }

    page.drawRectangle({
      x: margin,
      y: y - rowHeight + 12,
      width: contentWidth,
      height: rowHeight,
      borderColor: colors.border,
      borderWidth: 0.4,
      color: rec.result === 'Incorrect' ? rgb(0.995, 0.96, 0.96) : colors.white,
    });

    page.drawText(String(rec.questionNumber), { x: margin + 6, y, size: 7.5, font: fontBold, color: colors.navy });
    page.drawText(`${rec.subject.slice(0, 22)}`, { x: margin + 32, y, size: 7.2, font: fontBold, color: colors.slate });
    page.drawText(`${rec.topic.slice(0, 26)}`, { x: margin + 32, y: y - 9, size: 6.5, font: fontRegular, color: colors.muted });
    page.drawText(rec.studentAnswer || '-', { x: margin + 182, y, size: 7.5, font: fontBold, color: colors.slate });
    page.drawText(rec.correctAnswer, { x: margin + 208, y, size: 7.5, font: fontBold, color: colors.green });
    page.drawText(rec.result, {
      x: margin + 230,
      y,
      size: 7.2,
      font: fontBold,
      color: rec.result === 'Correct' ? colors.green : rec.result === 'Incorrect' ? colors.red : colors.muted,
    });

    noteLines.forEach((nl, nIdx) => {
      page.drawText(nl, {
        x: margin + 286,
        y: y - nIdx * 9,
        size: 6.8,
        font: fontRegular,
        color: colors.slate,
      });
    });

    y -= rowHeight;
  }

  // Footer with page numbers across all pages
  const totalPages = doc.getPageCount();
  for (let pIdx = 0; pIdx < totalPages; pIdx++) {
    const p = doc.getPage(pIdx);
    p.drawLine({
      start: { x: margin, y: 28 },
      end: { x: pageWidth - margin, y: 28 },
      thickness: 0.5,
      color: colors.border,
    });
    p.drawText('Notutorr IAS Academy · Practice & Assessment Performance Report', {
      x: margin,
      y: 16,
      size: 7.5,
      font: fontRegular,
      color: colors.muted,
    });
    const pageLabel = `Page ${pIdx + 1} of ${totalPages}`;
    p.drawText(pageLabel, {
      x: pageWidth - margin - fontBold.widthOfTextAtSize(pageLabel, 7.5),
      y: 16,
      size: 7.5,
      font: fontBold,
      color: colors.slate,
    });
  }

  const pdfBytes = await doc.save();
  const pdfCopy = new Uint8Array(pdfBytes.byteLength);
  pdfCopy.set(pdfBytes);
  const blob = new Blob([pdfCopy.buffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Notutorr_Report_${attempt.examType.toUpperCase()}_${attempt.id}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
