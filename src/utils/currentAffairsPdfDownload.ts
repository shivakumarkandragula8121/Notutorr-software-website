import { CurrentAffairsWordDocument } from '../types/currentAffairs';

/**
 * Downloads a Current Affairs article document as a styled printable PDF.
 * Formatted with official UPSC CSE header, syllabus mapping, editorial analysis,
 * Prelims micro-pointers, Mains model question framework, and source attribution.
 */
export function downloadCurrentAffairsArticlePDF(
  doc: CurrentAffairsWordDocument,
  topicName: string,
  paperName: string,
  displayDate: string
) {
  const fileName = doc.pdfFileName || `Notutorr_CA_${displayDate.replace(/[^a-zA-Z0-9]/g, '_')}_${topicName.slice(0, 30).replace(/\s+/g, '_')}.pdf`;

  const syllabusHtml = doc.syllabusMapping
    .map(
      (m) => `
      <div style="margin-bottom: 6px; padding: 6px 10px; background: #f8fafc; border-left: 3px solid #0284c7; border-radius: 4px;">
        <span style="font-weight: 700; color: #0369a1; font-size: 11px; text-transform: uppercase;">[${m.paper}]</span>
        <span style="font-size: 12px; color: #334155; margin-left: 6px;">${m.topic}</span>
        <span style="float: right; font-size: 10px; font-weight: 600; color: #0284c7; background: #e0f2fe; padding: 2px 6px; border-radius: 9999px;">${m.relevanceType}</span>
      </div>
    `
    )
    .join('');

  const highlightsHtml = doc.keyHighlights
    .map(
      (h) => `
      <li style="margin-bottom: 6px; font-size: 12.5px; color: #1e293b; line-height: 1.5;">${h}</li>
    `
    )
    .join('');

  const analysisHtml = doc.detailedAnalysis
    .map(
      (sec) => `
      <div style="margin-top: 18px; margin-bottom: 14px;">
        <h3 style="font-size: 15px; color: #0f172a; border-left: 3px solid #f59e0b; padding-left: 8px; margin: 0 0 8px 0; font-weight: 700;">
          ${sec.heading}
        </h3>
        ${sec.paragraphs.map((p) => `<p style="font-size: 12.5px; color: #334155; line-height: 1.6; margin: 4px 0 8px 0; text-align: justify;">${p}</p>`).join('')}
        ${
          sec.bulletPoints && sec.bulletPoints.length > 0
            ? `<ul style="margin: 6px 0 10px 18px; padding: 0;">
                ${sec.bulletPoints.map((bp) => `<li style="font-size: 12px; color: #334155; margin-bottom: 4px;">${bp}</li>`).join('')}
              </ul>`
            : ''
        }
        ${
          sec.tableData
            ? `<table style="width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 11.5px;">
                <thead>
                  <tr style="background: #f1f5f9;">
                    ${sec.tableData.headers.map((th) => `<th style="border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; color: #0f172a;">${th}</th>`).join('')}
                  </tr>
                </thead>
                <tbody>
                  ${sec.tableData.rows
                    .map(
                      (row) => `
                    <tr>
                      ${row.map((cell) => `<td style="border: 1px solid #e2e8f0; padding: 6px 8px; color: #334155;">${cell}</td>`).join('')}
                    </tr>
                  `
                    )
                    .join('')}
                </tbody>
              </table>`
            : ''
        }
      </div>
    `
    )
    .join('');

  const prelimsPointersHtml = doc.prelimsPointers
    .map(
      (pt) => `
      <div style="margin-bottom: 8px; padding: 8px 12px; background: #fefce8; border: 1px solid #fef08a; border-radius: 6px;">
        <span style="font-weight: 700; color: #854d0e; font-size: 12px; display: block; margin-bottom: 2px;">⚡ ${pt.title}</span>
        <span style="font-size: 12px; color: #713f12; line-height: 1.5;">${pt.explanation}</span>
      </div>
    `
    )
    .join('');

  const mainsHtml = `
    <div style="margin-top: 18px; padding: 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
        <span style="font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px;">Mains Practice Question</span>
        <span style="font-size: 11px; font-weight: 600; color: #0284c7; background: #e0f2fe; padding: 2px 8px; border-radius: 9999px;">
          ${doc.mainsPracticeQuestion.marks} Marks · ${doc.mainsPracticeQuestion.wordLimit} Words
        </span>
      </div>
      <p style="font-size: 13px; font-weight: 600; color: #0f172a; margin: 4px 0 10px 0; font-family: serif; font-style: italic;">
        "${doc.mainsPracticeQuestion.question}"
      </p>
      <div style="font-size: 11.5px; color: #475569; background: #ffffff; padding: 10px 12px; border: 1px solid #f1f5f9; border-radius: 6px;">
        <strong style="color: #0f172a; display: block; margin-bottom: 4px;">Structured Answering Framework:</strong>
        <p style="margin: 2px 0;"><span style="color: #0369a1; font-weight: 600;">Introduction:</span> ${doc.mainsPracticeQuestion.framework.introduction}</p>
        <div style="margin: 4px 0;">
          <span style="color: #0369a1; font-weight: 600;">Body Dimensions:</span>
          <ul style="margin: 2px 0 4px 16px; padding: 0;">
            ${doc.mainsPracticeQuestion.framework.bodyDimensions.map((d) => `<li style="margin-bottom: 2px;">${d}</li>`).join('')}
          </ul>
        </div>
        <p style="margin: 2px 0;"><span style="color: #0369a1; font-weight: 600;">Conclusion / Way Forward:</span> ${doc.mainsPracticeQuestion.framework.conclusion}</p>
      </div>
    </div>
  `;

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>${topicName} - ${displayDate}</title>
      <style>
        @page {
          size: A4;
          margin: 18mm 16mm;
        }
        body {
          font-family: 'Georgia', 'Cambria', 'Times New Roman', serif;
          color: #0f172a;
          line-height: 1.55;
          background: #ffffff;
          padding: 16px;
          margin: 0;
        }
        .header {
          border-bottom: 2px solid #0f172a;
          padding-bottom: 12px;
          margin-bottom: 16px;
        }
        .meta-line {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          font-size: 11px;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          display: flex;
          justify-content: space-between;
          margin-bottom: 6px;
        }
        h1 {
          font-size: 21px;
          color: #0f172a;
          margin: 6px 0 4px 0;
          font-weight: 800;
          line-height: 1.3;
        }
        .subtitle {
          font-size: 13px;
          color: #475569;
          margin: 0 0 10px 0;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        }
        .citation-strip {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          font-size: 11px;
          color: #0369a1;
          background: #f0f9ff;
          border: 1px solid #bae6fd;
          padding: 4px 10px;
          border-radius: 4px;
          display: inline-block;
          margin-bottom: 14px;
          font-weight: 600;
        }
        .section-header {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          font-size: 13px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.6px;
          color: #1e293b;
          border-bottom: 1px solid #cbd5e1;
          padding-bottom: 4px;
          margin: 18px 0 10px 0;
        }
        .footer {
          margin-top: 30px;
          border-top: 1px solid #e2e8f0;
          padding-top: 10px;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          font-size: 10px;
          color: #94a3b8;
          display: flex;
          justify-content: space-between;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="meta-line">
          <span>NOTUTORR IAS ACADEMY · UPSC CSE 2027</span>
          <span>DAILY CURRENT AFFAIRS DOSSIER</span>
        </div>
        <h1>${topicName}</h1>
        <div class="subtitle">${doc.subtitle}</div>
        <div class="citation-strip">
          📅 ${displayDate} · 📰 ${doc.sourceCitation} · 📚 ${paperName} · ⏱️ ${doc.readTime} Read
        </div>
      </div>

      <div class="section-header">1. SYLLABUS MAPPING & EXAM RELEVANCE</div>
      ${syllabusHtml}

      <div class="section-header">2. CONTEXT & WHY IN THE NEWS?</div>
      <p style="font-size: 12.5px; color: #334155; line-height: 1.6; text-align: justify;">${doc.context}</p>

      <div class="section-header">3. KEY HIGHLIGHTS & CORE DATA POINTS</div>
      <ul style="margin: 0 0 10px 20px; padding: 0;">
        ${highlightsHtml}
      </ul>

      <div class="section-header">4. IN-DEPTH EDITORIAL ANALYSIS</div>
      ${analysisHtml}

      <div class="section-header">5. PRELIMS FOCUS & MICRO-CONCEPTS</div>
      ${prelimsPointersHtml}

      <div class="section-header">6. MAINS ANSWER WRITING DRILL</div>
      ${mainsHtml}

      <div class="section-header">7. SOURCE ATTRIBUTION & OFFICIAL VERIFICATION</div>
      <p style="font-size: 11.5px; color: #64748b; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
        ${doc.sourcesAttribution}
      </p>

      <div class="footer">
        <span>Prepared by Notutorr IAS Academic Research Team · Strictly for Aspirant Personal Revision</span>
        <span>Verified against The Hindu, The Indian Express & PIB</span>
      </div>
    </body>
    </html>
  `;

  // Open printable window and trigger print to PDF
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      try {
        printWindow.print();
      } catch {
        // Silently handle if print dialog is cancelled
      }
    }, 450);
  } else {
    // Fallback: Blob download
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName.replace('.pdf', '.html');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}
