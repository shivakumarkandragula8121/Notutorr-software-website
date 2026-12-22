import React, { useEffect, useRef, useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Loader2, AlertCircle, FileText } from 'lucide-react';

interface ExactDocumentViewerProps {
  fileUrl?: string;
  localBuffer?: ArrayBuffer | null;
  fileType: 'docx' | 'pdf';
  fileName?: string;
  protectCopy?: boolean;
}

export const ExactDocumentViewer: React.FC<ExactDocumentViewerProps> = ({
  fileUrl,
  localBuffer,
  fileType,
  fileName,
  protectCopy = true,
}) => {
  const docxHostRef = useRef<HTMLDivElement>(null);
  const pdfHostRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState<number>(100);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);

  useEffect(() => {
    let cancelled = false;

    const loadAndRender = async () => {
      setLoading(true);
      setError(null);
      setPageCount(0);

      try {
        let arrayBuffer: ArrayBuffer | null = localBuffer ? localBuffer.slice(0) : null;
        if (!arrayBuffer && fileUrl) {
          const resp = await fetch(fileUrl);
          if (!resp.ok) {
            throw new Error(`Could not load document (${resp.status}).`);
          }
          arrayBuffer = await resp.arrayBuffer();
        }
        if (!arrayBuffer) {
          setLoading(false);
          return;
        }
        if (cancelled) return;

        if (fileType === 'docx') {
          const docx = await import('docx-preview');
          if (cancelled || !docxHostRef.current) return;
          docxHostRef.current.innerHTML = '';
          await docx.renderAsync(arrayBuffer, docxHostRef.current, undefined, {
            className: 'notutorr-docx-render',
            inWrapper: true,
            ignoreWidth: false,
            ignoreHeight: false,
            ignoreFonts: false,
            breakPages: true,
            ignoreLastRenderedPageBreak: false,
            experimental: false,
            trimXmlDeclaration: true,
            useBase64URL: true,
            renderHeaders: true,
            renderFooters: true,
            renderFootnotes: true,
            renderEndnotes: true,
          });
          if (!cancelled) {
            const sections = docxHostRef.current.querySelectorAll('section.notutorr-docx-render');
            setPageCount(sections.length || 1);
          }
        } else {
          const pdfjsLib = await import('pdfjs-dist');
          // Use bundled worker URL compatible with Vite
          pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
            'pdfjs-dist/build/pdf.worker.min.mjs',
            import.meta.url
          ).toString();

          const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
          const pdf = await loadingTask.promise;
          if (cancelled || !pdfHostRef.current) return;

          pdfHostRef.current.innerHTML = '';
          setPageCount(pdf.numPages);

          for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
            if (cancelled) return;
            const page = await pdf.getPage(pageNum);
            const scale = 1.6;
            const viewport = page.getViewport({ scale });

            const pageWrap = document.createElement('div');
            pageWrap.style.margin = '0 auto 20px auto';
            pageWrap.style.background = '#FFFFFF';
            pageWrap.style.boxShadow = '0 4px 20px rgba(15, 23, 42, 0.12)';
            pageWrap.style.borderRadius = '6px';
            pageWrap.style.overflow = 'hidden';
            pageWrap.style.width = `${viewport.width / 1.15}px`;
            pageWrap.style.maxWidth = '100%';

            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            canvas.style.width = '100%';
            canvas.style.height = 'auto';
            canvas.style.display = 'block';

            pageWrap.appendChild(canvas);
            pdfHostRef.current.appendChild(pageWrap);

            if (ctx) {
              await page.render({ canvasContext: ctx, viewport, canvas }).promise;
            }
          }
        }
      } catch (err: any) {
        if (!cancelled) {
          setError(err?.message || 'Failed to render document.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadAndRender();
    return () => {
      cancelled = true;
    };
  }, [fileUrl, localBuffer, fileType]);

  return (
    <div
      onCopy={protectCopy ? (e) => e.preventDefault() : undefined}
      onCut={protectCopy ? (e) => e.preventDefault() : undefined}
      onContextMenu={protectCopy ? (e) => e.preventDefault() : undefined}
      className={`w-full rounded-b-2xl border border-slate-200 bg-slate-100 overflow-hidden ${
        protectCopy ? 'select-none' : ''
      }`}
    >
      {/* Compact Viewer Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-slate-200/80 border-b border-slate-300 text-slate-700 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="w-3.5 h-3.5 text-blue-600 shrink-0" />
          <span className="font-bold truncate">{fileName || 'Uploaded Document'}</span>
          <span className="px-2 py-0.5 rounded-full bg-white border border-slate-300 text-[10px] font-bold uppercase text-slate-600">
            {fileType === 'pdf' ? 'PDF (As-Is)' : 'MS Word .DOCX (As-Is)'}
          </span>
          {pageCount > 0 && (
            <span className="text-[11px] text-slate-500 font-medium">
              {pageCount} {pageCount === 1 ? 'Page' : 'Pages'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(60, z - 15))}
            className="p-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 cursor-pointer"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="px-2 text-[11px] font-bold min-w-[46px] text-center">{zoom}%</span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(180, z + 15))}
            className="p-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 cursor-pointer"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(100)}
            className="p-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 cursor-pointer ml-1"
            title="Reset Zoom"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Document Canvas Area */}
      <div className="w-full overflow-auto p-4 sm:p-6 bg-[#E5E7EB] min-h-[520px] max-h-[82vh]">
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 text-slate-600 gap-2">
            <Loader2 className="w-7 h-7 animate-spin text-blue-600" />
            <span className="text-xs font-bold">Rendering exact document layout...</span>
          </div>
        )}

        {error && !loading && (
          <div className="max-w-lg mx-auto my-12 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div
          style={{
            transform: `scale(${zoom / 100})`,
            transformOrigin: 'top center',
            transition: 'transform 120ms ease',
          }}
        >
          {fileType === 'docx' ? (
            <div
              ref={docxHostRef}
              className="notutorr-docx-host"
              style={{
                display: loading ? 'none' : 'block',
              }}
            />
          ) : (
            <div
              ref={pdfHostRef}
              style={{
                display: loading ? 'none' : 'block',
              }}
            />
          )}
        </div>
      </div>

      {/* Clean styling override so docx-preview wrapper blends cleanly with white pages */}
      <style>{`
        .notutorr-docx-host .notutorr-docx-render-wrapper {
          background: transparent !important;
          padding: 0 !important;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 20px;
        }
        .notutorr-docx-host section.notutorr-docx-render {
          background: #FFFFFF !important;
          box-shadow: 0 6px 24px rgba(15, 23, 42, 0.12) !important;
          border-radius: 4px;
          margin-bottom: 0 !important;
        }
      `}</style>
    </div>
  );
};
