import { TopicDocumentInfo } from '../types/learningSpace';

/**
 * Downloads a Topic Document (Notes or Revision Notes) as a styled PDF document.
 * Creates an offline-ready, beautifully styled printable document and triggers browser download/print.
 */
export function downloadTopicDocumentPDF(doc: TopicDocumentInfo, subjectName: string, docType: 'Notes' | 'Revision Notes') {
  const fileName = doc.pdfFileName || `${subjectName.replace(/\s+/g, '_')}_${docType.replace(/\s+/g, '_')}.pdf`;

  // Construct styled printable HTML content
  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>${doc.title} - ${subjectName}</title>
      <style>
        @page {
          size: A4;
          margin: 20mm;
        }
        body {
          font-family: 'Georgia', 'Cambria', serif;
          color: #1e293b;
          line-height: 1.6;
          background: #ffffff;
          padding: 24px;
          margin: 0;
        }
        .header {
          border-bottom: 2px solid #0f172a;
          padding-bottom: 12px;
          margin-bottom: 24px;
        }
        .badge {
          display: inline-block;
          background: #f1f5f9;
          color: #334155;
          font-size: 11px;
          font-weight: bold;
          text-transform: uppercase;
          padding: 3px 8px;
          border-radius: 4px;
          margin-bottom: 8px;
          font-family: sans-serif;
        }
        h1 {
          font-size: 22px;
          color: #0f172a;
          margin: 6px 0;
          font-weight: 700;
        }
        .meta {
          font-size: 12px;
          color: #64748b;
          font-family: sans-serif;
        }
        .section-title {
          font-size: 16px;
          color: #0369a1;
          margin-top: 20px;
          margin-bottom: 8px;
          font-weight: bold;
          border-left: 3px solid #0284c7;
          padding-left: 8px;
        }
        p {
          font-size: 13px;
          margin: 6px 0;
          text-align: justify;
        }
        .callout {
          background: #f8fafc;
          border-left: 4px solid #f59e0b;
          padding: 10px 14px;
          margin: 12px 0;
          border-radius: 0 4px 4px 0;
          font-size: 12px;
          font-family: sans-serif;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin: 12px 0;
          font-size: 12px;
          font-family: sans-serif;
        }
        th, td {
          border: 1px solid #cbd5e1;
          padding: 6px 10px;
          text-align: left;
        }
        th {
          background: #f1f5f9;
          font-weight: 600;
        }
        .footer {
          margin-top: 36px;
          border-top: 1px solid #e2e8f0;
          padding-top: 12px;
          font-size: 11px;
          color: #94a3b8;
          text-align: center;
          font-family: sans-serif;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="badge">NOTUTORR IAS · UPSC CSE 2027 · ${docType}</div>
        <h1>${doc?.title || subjectName}</h1>
        <div class="meta">${doc?.subtitle || ''} · Read Time: ${doc?.readTime || '—'} · Updated: ${doc?.lastUpdated || '—'}</div>
      </div>

      ${(doc as any)?.htmlContent
        ? `<div class="section">${(doc as any).htmlContent}</div>`
        : (Array.isArray(doc?.sections) ? doc.sections : [])
            .map(
              (sec) => `
        <div class="section">
          <div class="section-title">${sec?.heading || ''}</div>
          ${sec?.subheading ? `<p style="font-style: italic; color: #475569; font-size: 12px;">${sec.subheading}</p>` : ''}
          ${(Array.isArray(sec?.content) ? sec.content : []).map((p) => `<p>${p}</p>`).join('')}
          ${
            sec?.keyTakeaway
              ? `<div class="callout"><strong>High-Yield Takeaway:</strong> ${sec.keyTakeaway}</div>`
              : ''
          }
          ${
            sec?.table
              ? `<table>
                  <thead>
                    <tr>${(sec.table.headers || []).map((h) => `<th>${h}</th>`).join('')}</tr>
                  </thead>
                  <tbody>
                    ${(sec.table.rows || []).map((r) => `<tr>${(r || []).map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}
                  </tbody>
                </table>`
              : ''
          }
        </div>
      `
        ).join('')}

      <div class="footer">
        © Notutorr IAS Academy · Confidential Educational Material for Enrolled Students Only · Strictly Not for Redistribution
      </div>
    </body>
    </html>
  `;

  // Open formatted print/save window or trigger download
  const blob = new Blob([htmlContent], { type: 'text/html' });
  const blobUrl = URL.createObjectURL(blob);
  
  const printWindow = window.open(blobUrl, '_blank');
  if (printWindow) {
    printWindow.addEventListener('load', () => {
      setTimeout(() => {
        printWindow.focus();
        printWindow.print();
      }, 300);
    });
  } else {
    // Fallback direct download
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = fileName.endsWith('.html') ? fileName : fileName.replace('.pdf', '.html');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
