import { CurrentAffairsWordDocument, DailyCurrentAffairsTopic } from '../types/currentAffairs';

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

  const mainsHtml = doc.mainsPracticeQuestion
    ? `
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
        ${
          doc.mainsPracticeQuestion.framework.bodyDimensions.length > 0
            ? `<div style="margin: 4px 0;">
                <span style="color: #0369a1; font-weight: 600;">Body Dimensions:</span>
                <ul style="margin: 2px 0 4px 16px; padding: 0;">
                  ${doc.mainsPracticeQuestion.framework.bodyDimensions.map((d) => `<li style="margin-bottom: 2px;">${d}</li>`).join('')}
                </ul>
              </div>`
            : ''
        }
        ${
          doc.mainsPracticeQuestion.framework.conclusion
            ? `<p style="margin: 2px 0;"><span style="color: #0369a1; font-weight: 600;">Conclusion / Way Forward:</span> ${doc.mainsPracticeQuestion.framework.conclusion}</p>`
            : ''
        }
      </div>
    </div>
  `
    : '';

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

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function mdToHtml(str: string): string {
  return escapeHtml(str)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*\n]+?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br/>');
}

function countTopicWords(t: DailyCurrentAffairsTopic): number {
  const doc = t.wordDocument;
  const parts: string[] = [doc.context || ''];
  (doc.keyHighlights || []).forEach((k) => parts.push(k));
  (doc.detailedAnalysis || []).forEach((sec) => {
    (sec.paragraphs || []).forEach((p) => parts.push(p));
    (sec.bulletPoints || []).forEach((b) => parts.push(b));
  });
  return parts
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function renderPhotoCardsHtml(
  imgs: Array<{ url: string; caption?: string }>
): string {
  if (!imgs || imgs.length === 0) return '';
  const gridClass = imgs.length === 1 ? 'media-row-single' : 'media-row-equal';
  return `<div class="${gridClass}">
    ${imgs
      .map((im) => {
        const cap = im.caption || '';
        const srcIdx = cap.toLowerCase().indexOf('source:');
        const mainCap = srcIdx >= 0 ? cap.slice(0, srcIdx).trim() : cap;
        const srcLine = srcIdx >= 0 ? cap.slice(srcIdx).trim() : '';
        return `<figure class="photo-card" style="margin:0;">
          <img src="${escapeHtml(im.url)}" alt="${escapeHtml(mainCap || 'Reference visual')}" />
          ${
            cap
              ? `<figcaption class="photo-cap">${mainCap ? escapeHtml(mainCap) : ''}${
                  srcLine
                    ? `<div class="src-line">${escapeHtml(srcLine)}</div>`
                    : ''
                }</figcaption>`
              : ''
          }
        </figure>`;
      })
      .join('')}
  </div>`;
}

function formatParagraphToScannableHtml(p: string): string {
  const trimmed = String(p || '').trim();
  if (!trimmed) return '';

  // Detect "Subheading: body..." pattern (e.g. "Static Linkage: ...", "Key Dimensions: ...", "Way Forward: ...")
  const labelMatch = trimmed.match(/^([A-Z][A-Za-z0-9\s,&/\-–]{2,45}):\s+([\s\S]+)$/);
  if (labelMatch) {
    const subTitle = labelMatch[1].trim();
    const rest = labelMatch[2].trim();
    const sentences = rest
      .split(/(?<=[.!?])\s+(?=[A-Z0-9‘“"'])/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (sentences.length >= 2) {
      return `<div class="sub-block">
        <div class="mini-subhead">${escapeHtml(subTitle)}</div>
        <ul class="clean-bullets">${sentences.map((s) => `<li>${mdToHtml(s)}</li>`).join('')}</ul>
      </div>`;
    }
    return `<div class="sub-block">
      <div class="mini-subhead">${escapeHtml(subTitle)}</div>
      <p>${mdToHtml(rest)}</p>
    </div>`;
  }

  // Break long multi-sentence prose (> 320 chars) into crisp scannable bullet points
  if (trimmed.length > 320) {
    const sentences = trimmed
      .split(/(?<=[.!?])\s+(?=[A-Z0-9‘“"'])/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (sentences.length >= 3) {
      return `<ul class="clean-bullets">${sentences.map((s) => `<li>${mdToHtml(s)}</li>`).join('')}</ul>`;
    }
  }

  return `<p>${mdToHtml(trimmed)}</p>`;
}

function renderAnalysisBlocksHtml(doc: CurrentAffairsWordDocument): string {
  return (doc.detailedAnalysis || [])
    .map((sec) => {
      const heading = sec.heading
        ? `<h4 class="subhead">${escapeHtml(sec.heading)}</h4>`
        : '';
      const paras = (sec.paragraphs || [])
        .map((p) => formatParagraphToScannableHtml(p))
        .join('');
      const bullets =
        sec.bulletPoints && sec.bulletPoints.length > 0
          ? `<ul class="clean-bullets">${sec.bulletPoints.map((b) => `<li>${mdToHtml(b)}</li>`).join('')}</ul>`
          : '';
      const table =
        sec.tableData && sec.tableData.headers && sec.tableData.rows
          ? `<table class="data-table">
              <thead><tr>${sec.tableData.headers.map((h: string) => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>
              <tbody>${sec.tableData.rows
                .map(
                  (r: string[]) =>
                    `<tr>${r.map((c: string) => `<td>${mdToHtml(c)}</td>`).join('')}</tr>`
                )
                .join('')}</tbody>
            </table>`
          : '';
      return `${heading}${paras}${bullets}${table}`;
    })
    .join('');
}

/**
 * Compiles all published Current Affairs articles of a day into a clean,
 * print-ready Notutorr IAS Daily Current Affairs PDF with Cover Page,
 * Exam-Mapped Index, Deep Analyses, GS Briefs, Prelims Rapid Fire,
 * MCQs + Answer Key, Mains Practice Blueprints, and Quick Revision Matrix.
 */
export function downloadFullDayCurrentAffairsPDF(
  displayDate: string,
  topics: DailyCurrentAffairsTopic[]
) {
  if (!topics || topics.length === 0) return;

  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : '';
  const logoUrl = `${origin}/assets/website/notutorr-logo.png`;

  // Partition topics into Deep Analyses, GS Briefs, and Prelims Rapid Fire
  const withCounts = topics.map((t, idx) => ({
    topic: t,
    idx,
    words: countTopicWords(t),
    hasMains: Boolean(t.wordDocument.mainsPracticeQuestion?.question),
  }));

  const deepCandidates = withCounts
    .filter((x) => x.hasMains && x.words >= 280)
    .sort((a, b) => b.words - a.words);
  const deepSet = new Set<number>(
    (deepCandidates.length > 0
      ? deepCandidates.slice(0, Math.min(4, deepCandidates.length))
      : withCounts.slice(0, Math.min(2, withCounts.length))
    ).map((x) => x.idx)
  );

  const deepTopics = withCounts.filter((x) => deepSet.has(x.idx));
  const remaining = withCounts.filter((x) => !deepSet.has(x.idx));
  const briefTopics = remaining.filter(
    (x) => x.words >= 200 || (x.topic.wordDocument.detailedAnalysis?.length || 0) >= 2
  );
  const factlyTopics = remaining.filter(
    (x) => !(x.words >= 200 || (x.topic.wordDocument.detailedAnalysis?.length || 0) >= 2)
  );

  const mcqTopics = topics.filter((t) => t.wordDocument.prelimsMcq?.question);
  const mainsTopics = topics.filter((t) => t.wordDocument.mainsPracticeQuestion?.question);

  const indexRows = topics
    .map(
      (t, idx) => `
      <tr>
        <td style="width:10%;color:#fcd34d;font-weight:700;">${String(idx + 1).padStart(2, '0')}</td>
        <td style="width:66%;">${escapeHtml(t.topicName)}</td>
        <td style="width:24%;text-align:right;"><span class="tag-pill-dark">${escapeHtml(t.paperName)} · ${escapeHtml(t.subjectName)}</span></td>
      </tr>`
    )
    .join('');

  const renderDeepArticle = (item: (typeof withCounts)[number]) => {
    const t = item.topic;
    const doc = t.wordDocument;
    const num = String(item.idx + 1).padStart(2, '0');
    const imgs = (doc.imageLinks || []).filter((i) => i && i.url);
    const snapshotItems = (doc.keyHighlights || []).slice(0, 4);
    const extraFacts = (doc.keyHighlights || []).slice(4);

    return `
      <div class="article">
        <div class="article-header">
          <div class="article-meta">
            <span class="badge badge-navy">#${num} · ${escapeHtml(t.paperName)}</span>
            <span class="badge badge-amber">${escapeHtml(t.subjectName)}</span>
            ${t.source ? `<span class="badge badge-slate">${escapeHtml(t.source)}</span>` : ''}
          </div>
          <h3 class="article-title">${escapeHtml(doc.title || t.topicName)}</h3>
          ${t.paperTag ? `<div class="article-sub">${escapeHtml(t.paperTag)}</div>` : ''}
        </div>
        <div class="article-body">
          ${
            snapshotItems.length > 0
              ? `<div class="snapshot-box">
                  <div class="snapshot-title">60-Second Prelims Snapshot</div>
                  <ul style="margin:0;padding-left:4.2mm;">
                    ${snapshotItems.map((k) => `<li>${mdToHtml(k)}</li>`).join('')}
                  </ul>
                </div>`
              : ''
          }
          <h4 class="subhead">Why This Matters Right Now</h4>
          ${formatParagraphToScannableHtml(doc.context)}
          ${renderPhotoCardsHtml(imgs)}
          ${renderAnalysisBlocksHtml(doc)}
          ${
            extraFacts.length > 0
              ? `<h4 class="subhead">Additional Prelims Facts</h4>
                 <ul>${extraFacts.map((k) => `<li>${mdToHtml(k)}</li>`).join('')}</ul>`
              : ''
          }
        </div>
      </div>`;
  };

  const renderBriefArticle = (item: (typeof withCounts)[number]) => {
    const t = item.topic;
    const doc = t.wordDocument;
    const num = String(item.idx + 1).padStart(2, '0');
    const imgs = (doc.imageLinks || []).filter((i) => i && i.url);
    const facts = doc.keyHighlights || [];

    return `
      <div class="article">
        <div class="article-header">
          <div class="article-meta">
            <span class="badge badge-navy">#${num} · ${escapeHtml(t.paperName)}</span>
            <span class="badge badge-teal">${escapeHtml(t.subjectName)}</span>
            ${t.source ? `<span class="badge badge-slate">${escapeHtml(t.source)}</span>` : ''}
          </div>
          <h3 class="article-title">${escapeHtml(doc.title || t.topicName)}</h3>
        </div>
        <div class="article-body">
          <h4 class="subhead">Why in the News?</h4>
          ${formatParagraphToScannableHtml(doc.context)}
          ${renderPhotoCardsHtml(imgs)}
          ${renderAnalysisBlocksHtml(doc)}
          ${
            facts.length > 0
              ? `<div class="value-box">
                  <strong>Key Prelims Takeaways:</strong>
                  <ul style="margin:0.8mm 0 0 0;padding-left:4.2mm;">
                    ${facts.map((k) => `<li>${mdToHtml(k)}</li>`).join('')}
                  </ul>
                </div>`
              : ''
          }
        </div>
      </div>`;
  };

  const renderFactlyCard = (item: (typeof withCounts)[number]) => {
    const t = item.topic;
    const doc = t.wordDocument;
    const num = String(item.idx + 1).padStart(2, '0');
    const imgs = (doc.imageLinks || []).filter((i) => i && i.url);
    return `
      <div class="factly-card">
        <div class="article-meta" style="margin-bottom:1.2mm;">
          <span class="badge badge-navy">#${num} · ${escapeHtml(t.paperName)}</span>
          <span class="badge badge-teal">${escapeHtml(t.subjectName)}</span>
          ${t.source ? `<span class="badge badge-slate">${escapeHtml(t.source)}</span>` : ''}
        </div>
        <h4>${escapeHtml(doc.title || t.topicName)}</h4>
        <p>${mdToHtml(doc.context)}</p>
        ${renderPhotoCardsHtml(imgs)}
        ${renderAnalysisBlocksHtml(doc)}
        ${
          doc.keyHighlights && doc.keyHighlights.length > 0
            ? `<ul>${doc.keyHighlights.map((k) => `<li>${mdToHtml(k)}</li>`).join('')}</ul>`
            : ''
        }
      </div>`;
  };

  const sectionAHtml =
    deepTopics.length > 0
      ? `<div class="section-banner">
          <h2>Section A · Deep Mains &amp; Prelims Analyses</h2>
          <span>Core Editorial &amp; Policy Issues</span>
        </div>
        ${deepTopics.map(renderDeepArticle).join('')}`
      : '';

  const sectionBHtml =
    briefTopics.length > 0
      ? `<div class="section-banner" style="margin-top:4mm;">
          <h2>Section B · Standard GS Briefs</h2>
          <span>Prelims + Mains Analytical Notes</span>
        </div>
        ${briefTopics.map(renderBriefArticle).join('')}`
      : '';

  const sectionCHtml =
    factlyTopics.length > 0
      ? `<div class="section-banner" style="margin-top:4mm;">
          <h2>Section C · Prelims Rapid Fire</h2>
          <span>Factual &amp; Mapping Bytes</span>
        </div>
        <div class="factly-grid">
          ${factlyTopics.map(renderFactlyCard).join('')}
        </div>`
      : '';

  const sectionDHtml =
    mcqTopics.length > 0
      ? `<div class="page-break"></div>
        <div class="section-banner">
          <h2>Section D · Prelims Practice Questions</h2>
          <span>${mcqTopics.length} Exam-Grade MCQs</span>
        </div>
        ${mcqTopics
          .map((t, i) => {
            const m = t.wordDocument.prelimsMcq!;
            return `
            <div class="mcq-card">
              <div class="mcq-head">
                <span class="badge badge-navy">Q${i + 1} · ${escapeHtml(t.paperName)}</span>
                <span class="badge badge-slate">${escapeHtml(t.subjectName)}</span>
              </div>
              <div class="mcq-q" style="white-space:pre-line;">${escapeHtml(m.question)}</div>
              <div class="mcq-options">
                ${m.options
                  .map(
                    (o, oi) =>
                      `<div><strong>(${['a', 'b', 'c', 'd'][oi]})</strong> ${escapeHtml(o)}</div>`
                  )
                  .join('')}
              </div>
            </div>`;
          })
          .join('')}
        <div class="section-banner" style="margin-top:4mm;">
          <h2>Answer Key &amp; Detailed Explanations</h2>
          <span>Prelims Self-Check</span>
        </div>
        ${mcqTopics
          .map((t, i) => {
            const m = t.wordDocument.prelimsMcq!;
            return `
            <div class="mcq-ans" style="margin-bottom:2mm;break-inside:avoid;">
              <strong>Q${i + 1}: (${escapeHtml(m.correctAnswer)})</strong> — ${mdToHtml(m.explanation)}
            </div>`;
          })
          .join('')}`
      : '';

  const sectionEHtml =
    mainsTopics.length > 0
      ? `<div class="section-banner" style="margin-top:5mm;">
          <h2>Section E · Mains Answer Writing Practice</h2>
          <span>Model Frameworks</span>
        </div>
        ${mainsTopics
          .map((t, i) => {
            const mq = t.wordDocument.mainsPracticeQuestion!;
            return `
            <div class="mains-card">
              <div class="mains-prompt">
                Q${i + 1} (${escapeHtml(t.paperName)} · ${mq.marks} Marks · ${mq.wordLimit} Words): ${escapeHtml(mq.question)}
              </div>
              <div class="mains-body">
                <p><strong>Introduction:</strong> ${mdToHtml(mq.framework.introduction)}</p>
                ${
                  mq.framework.bodyDimensions && mq.framework.bodyDimensions.length > 0
                    ? `<p style="margin-bottom:0.8mm;"><strong>Body Dimensions:</strong></p>
                       <ul>${mq.framework.bodyDimensions.map((d) => `<li>${mdToHtml(d)}</li>`).join('')}</ul>`
                    : ''
                }
                <p style="margin-bottom:0;"><strong>Conclusion / Way Forward:</strong> ${mdToHtml(mq.framework.conclusion)}</p>
              </div>
            </div>`;
          })
          .join('')}`
      : '';

  const revisionRows = topics
    .map((t, idx) => {
      const firstFact =
        t.wordDocument.keyHighlights?.[0] ||
        (t.wordDocument.context || '').split('. ').slice(0, 1).join('. ');
      return `
      <tr>
        <td style="width:6%;font-weight:700;">${String(idx + 1).padStart(2, '0')}</td>
        <td style="width:32%;font-weight:700;color:#0f172a;">${escapeHtml(t.topicName)}</td>
        <td style="width:14%;">${escapeHtml(t.paperName)}</td>
        <td style="width:48%;">${mdToHtml(firstFact)}</td>
      </tr>`;
    })
    .join('');

  const sectionFHtml = `
    <div class="section-banner" style="margin-top:5mm;">
      <h2>Section F · Quick Revision Matrix</h2>
      <span>One-Glance Recall Table</span>
    </div>
    <table class="data-table">
      <thead>
        <tr>
          <th>#</th>
          <th>Topic</th>
          <th>Paper</th>
          <th>Core Prelims / Mains Takeaway</th>
        </tr>
      </thead>
      <tbody>${revisionRows}</tbody>
    </table>`;

  const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Notutorr IAS — Daily Current Affairs | ${escapeHtml(displayDate)}</title>
<style>
  @page {
    size: A4;
    margin: 12mm 11mm 12.5mm 11mm;
    @top-left {
      content: "NOTUTORR IAS";
      font-family: "Segoe UI", Arial, sans-serif;
      font-size: 7.5pt;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: #64748b;
    }
    @top-right {
      content: "${escapeHtml(displayDate.toUpperCase())}";
      font-family: "Segoe UI", Arial, sans-serif;
      font-size: 7.5pt;
      font-weight: 600;
      letter-spacing: 0.06em;
      color: #c97b16;
    }
    @bottom-left {
      content: "notutorr.com  ·  Daily Current Affairs";
      font-family: "Segoe UI", Arial, sans-serif;
      font-size: 7pt;
      color: #94a3b8;
    }
    @bottom-right {
      content: "Page " counter(page) " of " counter(pages);
      font-family: "Segoe UI", Arial, sans-serif;
      font-size: 7.5pt;
      font-weight: 600;
      color: #475569;
    }
  }
  @page :first {
    margin: 0;
    @top-left { content: none; }
    @top-right { content: none; }
    @bottom-left { content: none; }
    @bottom-right { content: none; }
  }
  * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
    color-adjust: exact !important;
  }
  body {
    font-family: "Segoe UI", "Calibri", Arial, sans-serif;
    font-size: 8.2pt;
    line-height: 1.38;
    color: #0f172a;
    margin: 0;
    padding: 0;
    background: #ffffff;
  }
  .watermark-bg {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) rotate(-34deg);
    font-size: 92pt;
    font-weight: 900;
    letter-spacing: 0.14em;
    color: rgba(15, 36, 71, 0.055);
    pointer-events: none;
    z-index: 999;
    white-space: nowrap;
    user-select: none;
    font-family: "Segoe UI", Arial, sans-serif;
  }
  .cover {
    width: 210mm;
    min-height: 297mm;
    background: linear-gradient(155deg, #0b1b36 0%, #102a52 55%, #0d2242 100%);
    color: #ffffff;
    padding: 20mm 18mm 18mm 18mm;
    display: flex;
    flex-direction: column;
    justify-content: center;
    position: relative;
    overflow: hidden;
    page-break-after: always;
    z-index: 1000;
  }
  .cover-accent-bar {
    width: 58mm;
    height: 4px;
    background: linear-gradient(90deg, #f59e0b, #fbbf24);
    border-radius: 2px;
    margin-bottom: 8mm;
  }
  .cover-brand {
    font-size: 14pt;
    font-weight: 800;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: #fbbf24;
  }
  .cover-title {
    font-size: 32pt;
    font-weight: 800;
    line-height: 1.12;
    letter-spacing: -0.02em;
    margin: 4mm 0 3mm 0;
    color: #ffffff;
  }
  .cover-date {
    font-size: 15pt;
    font-weight: 600;
    color: #cbd5e1;
    margin: 0 0 7mm 0;
  }
  .cover-metrics {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 4mm;
    margin: 4mm 0 8mm 0;
  }
  .metric-card {
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.16);
    border-radius: 6px;
    padding: 4.2mm 3.5mm;
    text-align: center;
  }
  .metric-num { font-size: 20pt; font-weight: 800; color: #fbbf24; line-height: 1.1; }
  .metric-label { font-size: 7.2pt; letter-spacing: 0.06em; text-transform: uppercase; color: #cbd5e1; margin-top: 1.5mm; font-weight: 600; }
  .cover-index {
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: 8px;
    padding: 5mm 6mm;
  }
  .cover-index h3 {
    margin: 0 0 3mm 0;
    font-size: 8.5pt;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: #fbbf24;
  }
  .cover-index table { width: 100%; border-collapse: collapse; font-size: 8.2pt; }
  .cover-index td { padding: 1.5mm 1.5mm; border-bottom: 1px solid rgba(255, 255, 255, 0.09); color: #e2e8f0; vertical-align: top; }
  .cover-index tr:last-child td { border-bottom: none; }
  .tag-pill-dark {
    display: inline-block;
    font-size: 6.8pt;
    font-weight: 700;
    padding: 0.6mm 2mm;
    border-radius: 3px;
    background: rgba(251, 191, 36, 0.18);
    color: #fcd34d;
    white-space: nowrap;
  }
  .section-banner {
    background: linear-gradient(90deg, #0f2447, #1c3d72);
    color: #ffffff;
    padding: 2.3mm 4mm;
    border-radius: 5px;
    border-left: 4px solid #d97706;
    margin: 0 0 3mm 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    break-after: avoid;
  }
  .section-banner h2 { margin: 0; font-size: 11pt; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase; }
  .section-banner span { font-size: 7.4pt; color: #fde68a; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; }
  .page-break { page-break-before: always; }
  .article { margin-bottom: 3.5mm; border: 1px solid #e2e8f0; border-radius: 6px; overflow: hidden; background: #ffffff; }
  .article-header { background: #f1f5f9; border-bottom: 2px solid #0f2447; padding: 2.2mm 3.2mm; break-after: avoid; }
  .article-meta { display: flex; flex-wrap: wrap; gap: 2mm; align-items: center; margin-bottom: 1.4mm; }
  .badge { display: inline-block; font-size: 6.9pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; padding: 0.6mm 2mm; border-radius: 3px; }
  .badge-navy { background: #0f2447; color: #ffffff; }
  .badge-amber { background: #fef3c7; color: #92400e; border: 1px solid #fcd34d; }
  .badge-teal { background: #ccfbf1; color: #115e59; border: 1px solid #5eead4; }
  .badge-slate { background: #e2e8f0; color: #334155; }
  .article-title { margin: 0; font-size: 12pt; font-weight: 800; color: #0f172a; line-height: 1.24; }
  .article-sub { margin: 1mm 0 0 0; font-size: 7.6pt; color: #475569; font-weight: 600; }
  .article-body { padding: 2.4mm 3.2mm; }
  .snapshot-box {
    background: #fffbeb;
    border: 1px solid #fcd34d;
    border-left: 3.5px solid #d97706;
    border-radius: 4px;
    padding: 1.8mm 2.6mm;
    margin-bottom: 2.2mm;
    font-size: 7.8pt;
    break-inside: avoid;
  }
  .snapshot-title { font-size: 7.2pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.07em; color: #92400e; margin-bottom: 1mm; }
  h4.subhead {
    margin: 2.6mm 0 1.2mm 0;
    font-size: 8.6pt;
    font-weight: 800;
    color: #0f2447;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    border-bottom: 1px solid #cbd5e1;
    padding-bottom: 0.5mm;
    break-after: avoid;
  }
  .sub-block { margin: 2mm 0 2.2mm 0; }
  .mini-subhead {
    font-size: 8.6pt;
    font-weight: 800;
    color: #0f2447;
    margin: 0 0 1mm 0;
    break-after: avoid;
  }
  ul.clean-bullets { margin: 0.5mm 0 1.6mm 0; padding-left: 4.5mm; }
  ul.clean-bullets li { margin-bottom: 1mm; line-height: 1.42; color: #1e293b; text-align: left; }
  p { margin: 0 0 1.8mm 0; text-align: justify; }
  ul { margin: 0.8mm 0 2mm 0; padding-left: 4.5mm; }
  li { margin-bottom: 0.9mm; }
  .media-row-single { margin: 2mm 0; break-inside: avoid; }
  .media-row-equal { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; align-items: start; margin: 2mm 0; break-inside: avoid; }
  .photo-card { border: 1px solid #cbd5e1; border-radius: 5px; background: #f8fafc; overflow: hidden; text-align: center; break-inside: avoid; }
  .photo-card img { width: 100%; max-height: 155px; object-fit: contain; background: #f8fafc; display: block; margin: 0 auto; }
  .photo-cap { padding: 1.4mm 2.2mm; font-size: 6.9pt; line-height: 1.3; color: #334155; border-top: 1px solid #e2e8f0; text-align: left; }
  .photo-cap .src-line { color: #64748b; font-weight: 600; font-style: italic; margin-top: 0.5mm; }
  .value-box {
    background: #eff6ff;
    border: 1px solid #bfdbfe;
    border-left: 3.5px solid #1d4ed8;
    border-radius: 4px;
    padding: 1.8mm 2.6mm;
    margin-top: 2mm;
    font-size: 7.8pt;
    break-inside: avoid;
  }
  table.data-table { width: 100%; border-collapse: collapse; font-size: 7.9pt; margin: 2mm 0 3mm 0; break-inside: avoid; }
  table.data-table th { background: #0f2447; color: #ffffff; text-align: left; padding: 1.8mm 2.2mm; font-weight: 700; font-size: 7.5pt; letter-spacing: 0.03em; }
  table.data-table td { padding: 1.7mm 2.2mm; border: 1px solid #cbd5e1; vertical-align: top; }
  table.data-table tr:nth-child(even) td { background: #f8fafc; }
  .factly-grid { display: grid; grid-template-columns: 1fr; gap: 2.8mm; }
  .factly-card { border: 1px solid #cbd5e1; border-left: 4px solid #0d9488; border-radius: 4px; padding: 2.5mm 3.2mm; background: #ffffff; break-inside: avoid; }
  .factly-card h4 { margin: 0 0 1.2mm 0; font-size: 9.6pt; color: #0f172a; font-weight: 800; }
  .mcq-card { border: 1px solid #cbd5e1; border-radius: 5px; padding: 2.2mm 2.8mm; margin-bottom: 2.2mm; background: #ffffff; break-inside: avoid; font-size: 8pt; }
  .mcq-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.2mm; }
  .mcq-q { font-weight: 700; color: #0f172a; margin-bottom: 1.4mm; }
  .mcq-options { display: grid; grid-template-columns: 1fr 1fr; gap: 0.9mm 4mm; margin: 1mm 0 0.5mm 1.5mm; color: #334155; }
  .mcq-ans { background: #f0fdf4; border: 1px solid #bbf7d0; border-left: 3.5px solid #16a34a; padding: 1.8mm 2.6mm; border-radius: 4px; font-size: 7.9pt; color: #14532d; }
  .mains-card { border: 1.5px solid #0f2447; border-radius: 6px; overflow: hidden; margin-bottom: 3.8mm; break-inside: avoid; }
  .mains-prompt { background: #0f2447; color: #ffffff; padding: 2.6mm 3.5mm; font-size: 9pt; font-weight: 700; line-height: 1.38; }
  .mains-body { padding: 2.6mm 3.5mm; font-size: 8.1pt; background: #ffffff; }
</style>
</head>
<body>
<div class="watermark-bg">NOTUTORR</div>

<div class="cover">
  <div>
    <div style="display:flex;align-items:center;gap:4.5mm;margin-bottom:5mm;">
      <img src="${escapeHtml(logoUrl)}" alt="Notutorr Logo" style="height:20mm;width:auto;border-radius:4mm;background:#ffffff;padding:1.5mm;box-shadow:0 4px 14px rgba(0,0,0,0.28);" />
      <div class="cover-brand">NOTUTORR IAS</div>
    </div>
    <div class="cover-accent-bar"></div>
    <h1 class="cover-title">Daily Current Affairs</h1>
    <div class="cover-date">${escapeHtml(displayDate)}</div>

    <div class="cover-metrics">
      <div class="metric-card">
        <div class="metric-num">${deepTopics.length}</div>
        <div class="metric-label">Deep Analyses</div>
      </div>
      <div class="metric-card">
        <div class="metric-num">${briefTopics.length}</div>
        <div class="metric-label">GS Briefs</div>
      </div>
      <div class="metric-card">
        <div class="metric-num">${factlyTopics.length}</div>
        <div class="metric-label">Prelims Factly</div>
      </div>
      <div class="metric-card">
        <div class="metric-num">${mcqTopics.length} + ${mainsTopics.length}</div>
        <div class="metric-label">MCQs &amp; Mains Qs</div>
      </div>
    </div>

    <div class="cover-index">
      <h3>Today&rsquo;s Exam-Mapped Index (${topics.length} Topics)</h3>
      <table>${indexRows}</table>
    </div>
  </div>
</div>

<div style="padding:2mm 1mm;">
  ${sectionAHtml}
  ${sectionBHtml}
  ${sectionCHtml}
  ${sectionDHtml}
  ${sectionEHtml}
  ${sectionFHtml}
</div>
</body>
</html>`;

  const w = window.open('', '_blank');
  if (w) {
    w.document.open();
    w.document.write(fullHtml);
    w.document.close();
    w.focus();
    setTimeout(() => {
      try {
        w.print();
      } catch {
        // user cancelled print
      }
    }, 700);
  }
}
