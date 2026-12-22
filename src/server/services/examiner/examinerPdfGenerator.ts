import { PDFDocument, PDFPage, StandardFonts, rgb } from 'pdf-lib';
import {
  AnswerEvaluationRecord,
  AnswerPageRecord,
  EvaluationCorrectionRecord,
  readExaminerFile,
  saveExaminerFile,
} from './examinerStore';
import { StructuredExaminerOutput } from './examinerEngine';
import { MANDATORY_EVALUATION_DISCLAIMER } from '../avish/mainsEvaluatorSkill';

const RED = rgb(0.84, 0.12, 0.14);
const RED_SOFT = rgb(0.99, 0.93, 0.93);
const DARK = rgb(0.08, 0.12, 0.2);
const MUTED = rgb(0.35, 0.42, 0.52);
const BLUE = rgb(0.09, 0.46, 0.92);
const BORDER = rgb(0.84, 0.87, 0.91);

function sanitizePdfText(text: string): string {
  return String(text || '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '*')
    .replace(/[^\x20-\x7E\n]/g, ' ');
}

function wrapLines(text: string, maxChars: number): string[] {
  const clean = sanitizePdfText(text);
  const paragraphs = clean.split('\n');
  const lines: string[] = [];
  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = '';
    for (const w of words) {
      if ((current + ' ' + w).trim().length > maxChars) {
        if (current) lines.push(current);
        current = w;
      } else {
        current = current ? `${current} ${w}` : w;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function drawRedPenOverlay(
  page: PDFPage,
  corrections: EvaluationCorrectionRecord[],
  fontBold: any,
  fontRegular: any,
  pageNumber: number
): void {
  const { width, height } = page.getSize();
  const pageCorrs = corrections.filter((c) => c.pageNumber === pageNumber);

  // Subtle top-right examiner rubric badge (never a fake UPSC stamp)
  page.drawRectangle({
    x: width - 190,
    y: height - 28,
    width: 175,
    height: 18,
    color: RED_SOFT,
    borderColor: RED,
    borderWidth: 0.75,
  });
  page.drawText(`Notutorr AI Red-Pen Review | Pg ${pageNumber}`, {
    x: width - 184,
    y: height - 22,
    size: 7.5,
    font: fontBold,
    color: RED,
  });

  for (const c of pageCorrs) {
    const x = (c.xPct / 100) * width;
    const w = Math.max(30, (c.wPct / 100) * width);
    const h = Math.max(12, (c.hPct / 100) * height);
    const yTop = height - (c.yPct / 100) * height;
    const yBottom = Math.max(24, yTop - h);

    if (c.correctionType === 'RED_UNDERLINE') {
      page.drawLine({
        start: { x, y: yBottom },
        end: { x: Math.min(width - 20, x + w), y: yBottom },
        thickness: 1.6,
        color: RED,
      });
    } else if (c.correctionType === 'RED_STRIKE_THROUGH') {
      page.drawLine({
        start: { x, y: yBottom + h / 2 },
        end: { x: Math.min(width - 20, x + w), y: yBottom + h / 2 },
        thickness: 1.6,
        color: RED,
      });
    } else if (c.correctionType === 'RED_CIRCLE') {
      page.drawEllipse({
        x: x + Math.min(w, 110) / 2,
        y: yBottom + h / 2,
        xScale: Math.min(w, 110) / 2,
        yScale: Math.max(10, h / 2),
        borderColor: RED,
        borderWidth: 1.4,
      });
    } else if (c.correctionType === 'RED_BRACKET') {
      page.drawLine({ start: { x, y: yTop }, end: { x, y: yBottom }, thickness: 1.6, color: RED });
      page.drawLine({ start: { x, y: yTop }, end: { x: x + 8, y: yTop }, thickness: 1.6, color: RED });
      page.drawLine({ start: { x, y: yBottom }, end: { x: x + 8, y: yBottom }, thickness: 1.6, color: RED });
    } else if (c.correctionType === 'RED_ARROW') {
      page.drawLine({ start: { x: width - 165, y: yBottom + 6 }, end: { x: x + 20, y: yBottom + 6 }, thickness: 1.2, color: RED });
    }

    // Draw margin/inline red-pen callout note
    const noteText = sanitizePdfText(`[${c.correctionType.replace('RED_', '')}] ${c.comment}`).slice(0, 110);
    const boxW = Math.min(195, width - 30);
    const boxX = Math.max(15, width - boxW - 14);
    const boxY = Math.max(16, yBottom - 20);
    const noteLines = wrapLines(noteText, 38).slice(0, 2);
    const boxH = 10 + noteLines.length * 9;

    page.drawRectangle({
      x: boxX,
      y: boxY,
      width: boxW,
      height: boxH,
      color: RED_SOFT,
      borderColor: RED,
      borderWidth: 0.7,
    });
    noteLines.forEach((ln, idx) => {
      page.drawText(ln, {
        x: boxX + 5,
        y: boxY + boxH - 10 - idx * 9,
        size: 7,
        font: idx === 0 ? fontBold : fontRegular,
        color: RED,
      });
    });
  }
}

export async function generateAnnotatedEvaluationPdf(params: {
  evaluation: AnswerEvaluationRecord;
  pages: AnswerPageRecord[];
  corrections: EvaluationCorrectionRecord[];
  report: StructuredExaminerOutput;
}): Promise<{ pdfBuffer: Buffer; pdfStoragePath: string }> {
  const pdfDoc = await PDFDocument.create();
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // 1. Embed original uploaded pages (preserving handwriting & layout) + overlay red-pen annotations
  let embeddedPageNum = 0;
  for (const pg of params.pages) {
    const buf = readExaminerFile(pg.storagePath);
    if (!buf) continue;

    if (pg.mimeType === 'application/pdf') {
      const srcDoc = await PDFDocument.load(buf, { ignoreEncryption: true });
      const copied = await pdfDoc.copyPages(srcDoc, srcDoc.getPageIndices());
      for (const copiedPage of copied) {
        embeddedPageNum += 1;
        pdfDoc.addPage(copiedPage);
        drawRedPenOverlay(copiedPage, params.corrections, fontBold, fontRegular, embeddedPageNum);
      }
    } else if (pg.mimeType === 'image/png' || pg.mimeType === 'image/jpeg') {
      embeddedPageNum += 1;
      const img =
        pg.mimeType === 'image/png' ? await pdfDoc.embedPng(buf) : await pdfDoc.embedJpg(buf);
      const a4W = 595.28;
      const a4H = 841.89;
      const page = pdfDoc.addPage([a4W, a4H]);
      const scale = Math.min((a4W - 36) / img.width, (a4H - 48) / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      page.drawImage(img, {
        x: (a4W - drawW) / 2,
        y: a4H - drawH - 34,
        width: drawW,
        height: drawH,
      });
      drawRedPenOverlay(page, params.corrections, fontBold, fontRegular, embeddedPageNum);
    }
  }

  // 2. Append Structured Notutorr AI Evaluation Report Pages
  const a4W = 595.28;
  const a4H = 841.89;
  const margin = 42;
  let reportPage = pdfDoc.addPage([a4W, a4H]);
  let cursorY = a4H - margin;

  const ensureSpace = (needed: number) => {
    if (cursorY - needed < margin + 20) {
      reportPage = pdfDoc.addPage([a4W, a4H]);
      cursorY = a4H - margin;
    }
  };

  const drawHeading = (title: string) => {
    ensureSpace(28);
    cursorY -= 8;
    reportPage.drawText(sanitizePdfText(title), {
      x: margin,
      y: cursorY,
      size: 11.5,
      font: fontBold,
      color: BLUE,
    });
    cursorY -= 4;
    reportPage.drawLine({
      start: { x: margin, y: cursorY },
      end: { x: a4W - margin, y: cursorY },
      thickness: 0.75,
      color: BORDER,
    });
    cursorY -= 12;
  };

  const drawBody = (text: string, size = 9.5, color = DARK, bold = false) => {
    const lines = wrapLines(text, 92);
    for (const ln of lines) {
      ensureSpace(14);
      if (ln) {
        reportPage.drawText(ln, {
          x: margin,
          y: cursorY,
          size,
          font: bold ? fontBold : fontRegular,
          color,
        });
      }
      cursorY -= 13;
    }
  };

  // Report Header
  reportPage.drawRectangle({
    x: margin,
    y: cursorY - 54,
    width: a4W - margin * 2,
    height: 60,
    color: rgb(0.95, 0.97, 1),
    borderColor: BLUE,
    borderWidth: 1,
  });
  reportPage.drawText('NOTUTORR AI - UPSC MAINS ANSWER EVALUATION REPORT', {
    x: margin + 12,
    y: cursorY - 16,
    size: 12,
    font: fontBold,
    color: DARK,
  });
  reportPage.drawText(
    sanitizePdfText(
      `Indicative Score: ${params.report.overallIndicativeMarks} / ${params.report.maxMarks} (${params.report.performanceBand})  |  Rubric: ${params.evaluation.rubricVersion}`
    ),
    {
      x: margin + 12,
      y: cursorY - 34,
      size: 10,
      font: fontBold,
      color: RED,
    }
  );
  reportPage.drawText(
    sanitizePdfText(
      `Paper: ${params.report.questionIdentification.paper}  |  Words: ${params.report.wordCountAnalysis.actualWordCount} / ${params.report.wordCountAnalysis.prescribedLimit}`
    ),
    {
      x: margin + 12,
      y: cursorY - 48,
      size: 8.5,
      font: fontRegular,
      color: MUTED,
    }
  );
  cursorY -= 72;

  drawHeading('1. Question & Directive Analysis');
  drawBody(`Question: ${params.evaluation.questionText || params.report.questionIdentification.centralDemand}`, 9.5, DARK, true);
  drawBody(`Subject / Topic: ${params.report.questionIdentification.subject} - ${params.report.questionIdentification.topic}`);
  drawBody(`Central Demand: ${params.report.questionIdentification.centralDemand}`, 9, DARK);
  drawBody(`Directive (${params.report.directiveAnalysis.directiveWord}): ${params.report.directiveAnalysis.expectedTreatment || ''}`);
  drawBody(`Directive Adherence: ${params.report.directiveAnalysis.adherenceRemarks}`);
  if (Array.isArray(params.report.coreDemands) && params.report.coreDemands.length > 0) {
    drawBody('Core Question Demands:', 9, DARK, true);
    params.report.coreDemands.forEach((d, idx) => drawBody(`  ${idx + 1}. ${d}`, 9, MUTED));
  }

  drawHeading('2. Six-Dimensional Criterion-Wise Marks');
  for (const c of params.report.criteria) {
    drawBody(
      `${c.criterion} (${c.weightPercent}%): ${c.scoreOutOf10}/10 -> +${c.weightedContribution} marks`,
      9.5,
      DARK,
      true
    );
    drawBody(`   ${c.justification}`, 8.8, MUTED);
  }

  drawHeading('3. Examiner Justification & Word Count');
  drawBody(params.report.examinerJustification);
  drawBody(
    `Word Count: ${params.report.wordCountAnalysis.actualWordCount} vs ${params.report.wordCountAnalysis.prescribedLimit} prescribed (Variance: ${params.report.wordCountAnalysis.varianceWords >= 0 ? '+' : ''}${params.report.wordCountAnalysis.varianceWords}). ${params.report.wordCountAnalysis.concisenessRemarks}`,
    9,
    MUTED
  );

  drawHeading('4. Strengths & Missing Dimensions');
  params.report.strengths.forEach((s) => drawBody(`+ ${s}`));
  params.report.missingDimensions.forEach((m) => drawBody(`- Missing: ${m}`, 9.5, RED));

  if (params.report.mistakes.length > 0 || (params.report.factualCorrections && params.report.factualCorrections.length > 0)) {
    drawHeading('5. Major Mistakes & Factual Corrections');
    params.report.mistakes.forEach((mk, i) => {
      drawBody(`${i + 1}. "${mk.statement}" (${mk.nature})`, 9.5, RED, true);
      if (mk.whyProblematic) drawBody(`   Why problematic: ${mk.whyProblematic}`, 9, MUTED);
      drawBody(`   Correction: ${mk.correction}`, 9, DARK);
      if (mk.improvement) drawBody(`   Improvement: ${mk.improvement}`, 9, DARK);
    });
    (params.report.factualCorrections || []).forEach((fc, i) => {
      drawBody(`Factual #${i + 1} [${fc.classification}]: "${fc.claim}"`, 9.2, RED, true);
      drawBody(`   Verified Correction: ${fc.correction}`, 9, DARK);
    });
  }

  drawHeading('6. Section & Paragraph Comments');
  drawBody(`Introduction: ${params.report.introAssessment}`);
  drawBody(`Body: ${params.report.bodyAssessment}`);
  drawBody(`Conclusion: ${params.report.conclusionAssessment}`);
  drawBody(`Presentation: ${params.report.presentationAssessment}`);
  params.report.paragraphComments.forEach((pc) => {
    drawBody(`Paragraph ${pc.paragraphNumber}: ${pc.comment}`, 9, MUTED);
  });

  drawHeading('7. NOTUTORR AI - ILLUSTRATIVE IMPROVED ANSWER');
  drawBody(params.report.improvedModelAnswer);

  drawHeading('8. Personal Improvement Plan (5 Areas)');
  const pip = params.report.personalImprovementPlan;
  drawBody(`1. Knowledge & Content: ${pip.knowledgeAndContent}`);
  drawBody(`2. Analytical Thinking: ${pip.analyticalThinking}`);
  drawBody(`3. Structure & Organisation: ${pip.structureAndOrganisation}`);
  drawBody(`4. Examples & Value Addition: ${pip.examplesAndValueAddition}`);
  drawBody(`5. Word & Time Management: ${pip.wordAndTimeManagement}`);

  drawHeading('9. Final Examiner Remarks & Disclaimer');
  drawBody(params.report.finalExaminerRemarks);
  cursorY -= 6;
  drawBody(MANDATORY_EVALUATION_DISCLAIMER, 8.5, MUTED, true);

  const pdfBytes = await pdfDoc.save();
  const pdfBuffer = Buffer.from(pdfBytes);
  const relPath = `reports/${params.evaluation.id}_annotated_report.pdf`;
  saveExaminerFile(relPath, pdfBuffer);

  return { pdfBuffer, pdfStoragePath: relPath };
}
