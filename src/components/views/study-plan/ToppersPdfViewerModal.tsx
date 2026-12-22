import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Loader2,
  Maximize2,
  Minimize2,
  MoveHorizontal,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { UpscResultDocument } from '../../../types/toppers';
import { toppersService } from '../../../services/toppersService';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

interface ToppersPdfViewerModalProps {
  doc: UpscResultDocument | null;
  isAdminPreview?: boolean;
  onClose: () => void;
}

export const ToppersPdfViewerModal: React.FC<ToppersPdfViewerModalProps> = ({
  doc,
  isAdminPreview = false,
  onClose,
}) => {
  const modalRootRef = useRef<HTMLDivElement>(null);
  const viewportWrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [pdfProxy, setPdfProxy] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageInput, setPageInput] = useState('1');
  const [zoom, setZoom] = useState(1.15);
  const [fitMode, setFitMode] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.fullscreenElement) {
        onClose();
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  useEffect(() => {
    if (!doc) return;
    let cancelled = false;
    setPdfProxy(null);
    setNumPages(0);
    setPageNumber(1);
    setPageInput('1');
    setFitMode(true);
    setLoading(true);
    setError(null);

    const load = async () => {
      try {
        const url = toppersService.getDocumentStreamUrl(doc.id, isAdminPreview);
        const resp = await fetch(url, { credentials: 'include' });
        if (!resp.ok) {
          throw new Error(
            resp.status === 404
              ? 'This official PDF document is not currently available.'
              : `Unable to load PDF (${resp.status})`,
          );
        }
        const buf = await resp.arrayBuffer();
        if (cancelled) return;
        const proxy = await pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
        if (cancelled) return;
        setPdfProxy(proxy);
        setNumPages(proxy.numPages);
      } catch (err: any) {
        if (!cancelled) setError(err?.message || 'Unable to load PDF document.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [doc, isAdminPreview]);

  const computeFitWidthZoom = useCallback(async () => {
    if (!pdfProxy || !viewportWrapRef.current) return;
    const page = await pdfProxy.getPage(pageNumber);
    const baseViewport = page.getViewport({ scale: 1 });
    const availableWidth = Math.max(280, viewportWrapRef.current.clientWidth - 40);
    const nextZoom = Math.min(2.6, Math.max(0.45, availableWidth / baseViewport.width));
    setZoom(Math.round(nextZoom * 100) / 100);
  }, [pdfProxy, pageNumber]);

  useEffect(() => {
    if (fitMode && pdfProxy) {
      computeFitWidthZoom().catch(() => {});
    }
  }, [fitMode, pdfProxy, pageNumber, isFullscreen, computeFitWidthZoom]);

  useEffect(() => {
    if (!pdfProxy || !canvasRef.current) return;
    let renderTask: pdfjsLib.RenderTask | null = null;
    let cancelled = false;

    const renderPage = async () => {
      try {
        const page = await pdfProxy.getPage(pageNumber);
        if (cancelled || !canvasRef.current) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const viewport = page.getViewport({ scale: zoom * dpr });
        const cssViewport = page.getViewport({ scale: zoom });
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        canvas.style.width = `${Math.floor(cssViewport.width)}px`;
        canvas.style.height = `${Math.floor(cssViewport.height)}px`;

        renderTask = page.render({ canvasContext: ctx, viewport, canvas });
        await renderTask.promise;
      } catch (err: any) {
        if (err?.name !== 'RenderingCancelledException' && !cancelled) {
          console.error('[ToppersPdfViewer] Render error:', err);
        }
      }
    };

    renderPage();
    return () => {
      cancelled = true;
      renderTask?.cancel();
    };
  }, [pdfProxy, pageNumber, zoom]);

  if (!doc) return null;

  const goToPage = (target: number) => {
    if (!numPages) return;
    const clamped = Math.max(1, Math.min(numPages, target));
    setPageNumber(clamped);
    setPageInput(String(clamped));
  };

  const handleToggleFullscreen = async () => {
    if (!modalRootRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await modalRootRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // ignore if fullscreen denied
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await toppersService.triggerDocumentDownload(doc, isAdminPreview);
    } catch (err) {
      console.error('[ToppersPdfViewer] Download error:', err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-120 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-0 sm:p-4">
      <div
        ref={modalRootRef}
        className="w-full h-full sm:max-w-6xl sm:h-[92vh] bg-[#071429] border-0 sm:border sm:border-sky-400/20 sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden text-white"
      >
        {/* Viewer Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[#0B1B36] border-b border-sky-400/15 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center shrink-0 text-sky-300">
              <FileText size={18} />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-white truncate">{doc.documentTitle}</h3>
              <p className="text-[11px] text-slate-300 truncate">
                {doc.originalFilename || 'Official UPSC Document'} • {doc.fileSize}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* Page Navigation */}
            <div className="flex items-center gap-1 bg-[#071429] border border-sky-400/20 rounded-xl px-2 py-1">
              <button
                type="button"
                onClick={() => goToPage(pageNumber - 1)}
                disabled={pageNumber <= 1 || !numPages}
                className="p-1 rounded-lg hover:bg-white/10 disabled:opacity-35 transition"
                title="Previous Page"
              >
                <ChevronLeft size={16} />
              </button>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const parsed = parseInt(pageInput, 10);
                  if (Number.isFinite(parsed)) goToPage(parsed);
                }}
                className="flex items-center gap-1 text-xs font-semibold"
              >
                <input
                  type="text"
                  value={pageInput}
                  onChange={(e) => setPageInput(e.target.value)}
                  onBlur={() => {
                    const parsed = parseInt(pageInput, 10);
                    if (Number.isFinite(parsed)) goToPage(parsed);
                    else setPageInput(String(pageNumber));
                  }}
                  aria-label="Page number"
                  className="w-10 text-center bg-white/10 border border-white/15 rounded-md py-0.5 text-xs text-white focus:outline-none focus:border-sky-400"
                />
                <span className="text-slate-400">/ {numPages || '—'}</span>
              </form>
              <button
                type="button"
                onClick={() => goToPage(pageNumber + 1)}
                disabled={!numPages || pageNumber >= numPages}
                className="p-1 rounded-lg hover:bg-white/10 disabled:opacity-35 transition"
                title="Next Page"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Zoom & Fit Controls */}
            <div className="flex items-center gap-1 bg-[#071429] border border-sky-400/20 rounded-xl px-2 py-1">
              <button
                type="button"
                onClick={() => {
                  setFitMode(false);
                  setZoom((z) => Math.max(0.45, Math.round((z - 0.15) * 100) / 100));
                }}
                className="p-1 rounded-lg hover:bg-white/10 transition"
                title="Zoom Out"
              >
                <ZoomOut size={15} />
              </button>
              <span className="text-xs font-semibold text-slate-200 min-w-[42px] text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => {
                  setFitMode(false);
                  setZoom((z) => Math.min(2.8, Math.round((z + 0.15) * 100) / 100));
                }}
                className="p-1 rounded-lg hover:bg-white/10 transition"
                title="Zoom In"
              >
                <ZoomIn size={15} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setFitMode(true);
                  computeFitWidthZoom().catch(() => {});
                }}
                className={`hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold transition ${
                  fitMode
                    ? 'bg-sky-500/25 text-sky-200 border border-sky-400/40'
                    : 'text-slate-300 hover:bg-white/10'
                }`}
                title="Fit to Width"
              >
                <MoveHorizontal size={13} /> Fit Width
              </button>
            </div>

            {/* Download PDF */}
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#168BEE] hover:bg-sky-500 text-xs font-bold text-white shadow-sm transition disabled:opacity-60"
            >
              {downloading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
              <span className="hidden sm:inline">Download PDF</span>
            </button>

            {/* Fullscreen */}
            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="hidden sm:inline-flex p-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 transition"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>

            {/* Close */}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-rose-500/25 border border-white/10 hover:border-rose-400/40 text-slate-200 transition"
              title="Close Viewer"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* PDF Canvas Viewport */}
        <div
          ref={viewportWrapRef}
          className="flex-1 overflow-auto bg-[#040C1B] flex items-start justify-center p-4 sm:p-6"
        >
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full min-h-[320px] gap-3 text-slate-300">
              <Loader2 size={28} className="animate-spin text-sky-400" />
              <p className="text-sm font-medium">Loading official PDF document...</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center h-full min-h-[320px] gap-3 text-center max-w-md">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-400/30 flex items-center justify-center text-rose-300">
                <FileText size={22} />
              </div>
              <h4 className="text-base font-bold text-white">Document Unavailable</h4>
              <p className="text-xs text-slate-300 leading-relaxed">{error}</p>
            </div>
          ) : (
            <canvas
              ref={canvasRef}
              className="rounded-lg shadow-2xl border border-white/10 bg-white max-w-full"
            />
          )}
        </div>
      </div>
    </div>
  );
};
