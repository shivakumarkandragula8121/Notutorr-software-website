import React, { useState, useEffect, useRef } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import {
  ArrowLeft,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  AlertCircle,
  Star,
} from 'lucide-react';
import { NotebookDocItem, notebookSystemService } from '../../services/notebookSystemService';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

interface NotebookPdfViewerProps {
  doc: NotebookDocItem;
  onBack: () => void;
  onDownload: (doc: NotebookDocItem) => void;
  onToggleStar: (doc: NotebookDocItem) => void;
}

export const NotebookPdfViewer: React.FC<NotebookPdfViewerProps> = ({
  doc,
  onBack,
  onDownload,
  onToggleStar,
}) => {
  const [pdfProxy, setPdfProxy] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [zoom, setZoom] = useState(1.25);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pageInput, setPageInput] = useState('1');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let cancelled = false;
    const loadPdf = async () => {
      setLoading(true);
      setError(null);
      try {
        // Refresh signed URL on open if needed
        let url = doc.file_url;
        try {
          const fresh = await notebookSystemService.openDocument(doc.id);
          if (fresh?.file_url) url = fresh.file_url;
        } catch {
          // keep existing url
        }
        if (!url) throw new Error('PDF file URL is unavailable.');
        const resp = await fetch(url);
        if (!resp.ok) throw new Error(`Failed to fetch PDF (${resp.status}).`);
        const buf = await resp.arrayBuffer();
        if (cancelled) return;
        const proxy = await pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
        if (cancelled) return;
        setPdfProxy(proxy);
        setNumPages(proxy.numPages);
        setPageNumber(1);
        setPageInput('1');
      } catch (err: any) {
        if (!cancelled) setError(err?.message || 'Unable to open PDF.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadPdf();
    return () => {
      cancelled = true;
    };
  }, [doc.id, doc.file_url]);

  useEffect(() => {
    if (!pdfProxy || !canvasRef.current) return;
    let cancelled = false;
    let renderTask: any = null;

    const renderPage = async () => {
      try {
        const page = await pdfProxy.getPage(pageNumber);
        if (cancelled || !canvasRef.current) return;
        const viewport = page.getViewport({ scale: zoom });
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        renderTask = page.render({ canvasContext: ctx, viewport, canvas });
        await renderTask.promise;
      } catch {
        // ignore cancelled render tasks
      }
    };
    renderPage();
    return () => {
      cancelled = true;
      try {
        renderTask?.cancel?.();
      } catch {}
    };
  }, [pdfProxy, pageNumber, zoom]);

  const goToPage = (target: number) => {
    const clamped = Math.max(1, Math.min(numPages || 1, target));
    setPageNumber(clamped);
    setPageInput(String(clamped));
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#080C13] text-[#F4F7FC] overflow-hidden">
      {/* PDF Viewer Top Bar */}
      <div className="px-3 sm:px-5 py-2.5 bg-[#101319] border-b border-[#1E2D42] flex flex-wrap items-center justify-between gap-2 shrink-0 text-xs">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={onBack}
            className="px-2.5 py-1.5 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#293A52] text-[#A6B1C2] hover:text-white flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
          <div className="min-w-0">
            <div className="font-bold text-[#F4F7FC] truncate">{doc.title}</div>
            <div className="text-[10px] text-[#778397]">Original PDF Document</div>
          </div>
        </div>

        {/* Navigation & Zoom Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {numPages > 0 && (
            <div className="flex items-center gap-1 bg-[#141B26] border border-[#293A52] rounded-xl px-1.5 py-1">
              <button
                type="button"
                disabled={pageNumber <= 1}
                onClick={() => goToPage(pageNumber - 1)}
                className="p-1 rounded-lg hover:bg-[#1B293D] disabled:opacity-35 cursor-pointer"
                title="Previous Page"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const num = parseInt(pageInput, 10);
                  if (!Number.isNaN(num)) goToPage(num);
                }}
                className="flex items-center gap-1 px-1"
              >
                <input
                  type="text"
                  value={pageInput}
                  onChange={(e) => setPageInput(e.target.value)}
                  className="w-9 text-center bg-[#080C13] border border-[#293A52] rounded py-0.5 text-[11px] font-semibold outline-none focus:border-[#3294FF]"
                />
                <span className="text-[11px] text-[#778397]">/ {numPages}</span>
              </form>
              <button
                type="button"
                disabled={pageNumber >= numPages}
                onClick={() => goToPage(pageNumber + 1)}
                className="p-1 rounded-lg hover:bg-[#1B293D] disabled:opacity-35 cursor-pointer"
                title="Next Page"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="flex items-center gap-1 bg-[#141B26] border border-[#293A52] rounded-xl px-1.5 py-1">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))}
              className="p-1 rounded-lg hover:bg-[#1B293D] cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-semibold text-[#A6B1C2] px-1.5 min-w-[44px] text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.4, Number((z + 0.15).toFixed(2))))}
              className="p-1 rounded-lg hover:bg-[#1B293D] cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onToggleStar(doc)}
            className={`p-2 rounded-xl border cursor-pointer ${
              doc.is_starred
                ? 'bg-amber-500/15 border-amber-400/40 text-amber-400'
                : 'bg-[#172235] border-[#293A52] text-[#A6B1C2]'
            }`}
            title="Star PDF"
          >
            <Star className="w-3.5 h-3.5" fill={doc.is_starred ? 'currentColor' : 'none'} />
          </button>

          <button
            type="button"
            onClick={() => onDownload(doc)}
            className="px-3 py-1.5 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Download</span>
          </button>
        </div>
      </div>

      {/* PDF Canvas Viewport */}
      <div className="flex-1 overflow-auto p-4 sm:p-6 flex justify-center items-start bg-[#080C13] custom-scrollbar">
        {loading ? (
          <div className="my-20 flex flex-col items-center gap-2 text-xs text-[#A6B1C2]">
            <Loader2 className="w-6 h-6 animate-spin text-[#3294FF]" />
            <span>Loading PDF document...</span>
          </div>
        ) : error ? (
          <div className="my-16 max-w-md w-full p-5 rounded-2xl bg-[#141B26] border border-rose-500/40 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
            <div className="text-sm font-semibold text-white">Could not render PDF</div>
            <p className="text-xs text-[#A6B1C2]">{error}</p>
            <button
              type="button"
              onClick={() => onDownload(doc)}
              className="px-4 py-2 rounded-xl bg-[#1677F8] text-white text-xs font-semibold cursor-pointer"
            >
              Download PDF Instead
            </button>
          </div>
        ) : (
          <div className="keep-paper-white rounded-xl overflow-hidden shadow-2xl border border-[#22324A] bg-white max-w-full">
            <canvas ref={canvasRef} className="block max-w-full h-auto" />
          </div>
        )}
      </div>
    </div>
  );
};
