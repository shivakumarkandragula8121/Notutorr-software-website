import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Lock,
  Maximize2,
  Minimize2,
  Search,
  ZoomIn,
  ZoomOut,
  X,
} from 'lucide-react';
import { LibraryBook } from '../../../types/downloads';
import { digitalLibraryService } from '../../../services/digitalLibraryService';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

interface DigitalLibraryPdfReaderProps {
  book: LibraryBook;
  allowDownload?: boolean;
  onBack: () => void;
}

export const DigitalLibraryPdfReader: React.FC<DigitalLibraryPdfReaderProps> = ({
  book,
  allowDownload = true,
  onBack,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [pdfProxy, setPdfProxy] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState(book.totalPages || 0);
  const [pageNumber, setPageNumber] = useState(Math.max(1, book.lastPage || 1));
  const [pageInput, setPageInput] = useState(String(Math.max(1, book.lastPage || 1)));
  const [zoom, setZoom] = useState(1.2);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // In-PDF text search
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchMatches, setSearchMatches] = useState<number[]>([]);
  const [matchCursor, setMatchCursor] = useState(0);
  const [downloadMsg, setDownloadMsg] = useState<string | null>(null);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const loadPdf = async () => {
      setLoading(true);
      setError(null);
      try {
        const url = digitalLibraryService.getBookStreamUrl(book.id, true);
        const resp = await fetch(url, {
          headers: digitalLibraryService.getAuthHeaders(),
          credentials: 'include',
        });
        if (!resp.ok) {
          const errJson = await resp.json().catch(() => ({}));
          throw new Error(
            errJson?.message ||
              (resp.status === 403 ? 'Access restricted for your current plan.' : `Unable to load PDF (${resp.status}).`)
          );
        }
        const buf = await resp.arrayBuffer();
        if (cancelled) return;
        const proxy = await pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
        if (cancelled) return;
        setPdfProxy(proxy);
        setNumPages(proxy.numPages);
        const resumePage = Math.max(1, Math.min(proxy.numPages, book.lastPage || 1));
        setPageNumber(resumePage);
        setPageInput(String(resumePage));
      } catch (err: any) {
        if (!cancelled) setError(err?.message || 'Unable to load PDF.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadPdf();
    return () => {
      cancelled = true;
    };
  }, [book.id]);

  // Render active page to high-DPI canvas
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
        // ignore cancelled render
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

  // Persist reading resume page (debounced)
  useEffect(() => {
    if (!pdfProxy || numPages <= 0) return;
    const t = setTimeout(() => {
      digitalLibraryService.saveReadingProgress(book.id, pageNumber, numPages);
    }, 600);
    return () => clearTimeout(t);
  }, [book.id, pageNumber, numPages, pdfProxy]);

  const goToPage = (target: number) => {
    const clamped = Math.max(1, Math.min(numPages || 1, target));
    setPageNumber(clamped);
    setPageInput(String(clamped));
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // ignore if fullscreen denied
    }
  };

  const runInPdfSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfProxy || !searchQuery.trim()) return;
    setSearching(true);
    const term = searchQuery.trim().toLowerCase();
    const hits: number[] = [];
    try {
      const scanLimit = Math.min(numPages, 250);
      for (let i = 1; i <= scanLimit; i++) {
        const page = await pdfProxy.getPage(i);
        const content = await page.getTextContent();
        const text = (content.items || []).map((it: any) => it.str || '').join(' ').toLowerCase();
        if (text.includes(term)) hits.push(i);
      }
      setSearchMatches(hits);
      setMatchCursor(0);
      if (hits.length > 0) goToPage(hits[0]);
    } finally {
      setSearching(false);
    }
  };

  const handleDownloadClick = async () => {
    setDownloadMsg(null);
    const result = await digitalLibraryService.downloadBook(book);
    if (!result.ok) {
      setDownloadMsg(result.error || 'Download blocked.');
      setTimeout(() => setDownloadMsg(null), 3500);
    }
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex flex-col bg-[#060911] text-[#F4F7FC] select-none"
    >
      {/* Top Luxury Reading Desk Bar */}
      <div className="px-3 sm:px-5 py-2.5 bg-[#0D1422] border-b border-[#24344F] flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={onBack}
            className="px-3 py-1.5 rounded-xl bg-[#162235] hover:bg-[#1D2D46] border border-[#2C4161] text-xs font-bold text-[#E2E8F0] hover:text-white flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#D4A853]" />
            <span>Back to Library</span>
          </button>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold text-[#F4F7FC] truncate">{book.title}</div>
            <div className="text-[10px] text-[#8E9BB0] truncate">
              {[book.shelfName, book.language, book.fileSize].filter(Boolean).join(' · ')}
            </div>
          </div>
        </div>

        {/* Center Page Controls */}
        {!loading && !error && numPages > 0 && (
          <div className="flex items-center gap-1.5 bg-[#090E18] border border-[#22324B] rounded-xl px-2 py-1">
            <button
              type="button"
              onClick={() => goToPage(pageNumber - 1)}
              disabled={pageNumber <= 1}
              className="p-1 rounded-lg hover:bg-[#162235] disabled:opacity-40 cursor-pointer"
              title="Previous Page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                goToPage(Number(pageInput) || 1);
              }}
              className="flex items-center gap-1 text-xs"
            >
              <input
                type="text"
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                onBlur={() => goToPage(Number(pageInput) || pageNumber)}
                className="w-10 text-center bg-[#141E30] border border-[#2B3E5C] rounded-md py-0.5 text-xs font-bold text-white outline-none"
              />
              <span className="text-[#8E9BB0] font-semibold">/ {numPages}</span>
            </form>
            <button
              type="button"
              onClick={() => goToPage(pageNumber + 1)}
              disabled={pageNumber >= numPages}
              className="p-1 rounded-lg hover:bg-[#162235] disabled:opacity-40 cursor-pointer"
              title="Next Page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Right Zoom, Search, Fullscreen, Download */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="hidden sm:flex items-center gap-1 bg-[#090E18] border border-[#22324B] rounded-xl px-1.5 py-1">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.15).toFixed(2)))}
              className="p-1 rounded-lg hover:bg-[#162235] cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-bold text-[#CBD5E1] w-11 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.4, +(z + 0.15).toFixed(2)))}
              className="p-1 rounded-lg hover:bg-[#162235] cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowSearch((s) => !s)}
            className={`p-2 rounded-xl border text-xs font-bold cursor-pointer ${
              showSearch
                ? 'bg-[#3294FF]/20 border-[#3294FF] text-[#60B0FF]'
                : 'bg-[#162235] border-[#2C4161] text-[#CBD5E1] hover:text-white'
            }`}
            title="Search inside PDF"
          >
            <Search className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-2 rounded-xl bg-[#162235] border border-[#2C4161] text-[#CBD5E1] hover:text-white cursor-pointer"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          {allowDownload && (
            <button
              type="button"
              onClick={handleDownloadClick}
              className="px-3 py-1.5 rounded-xl bg-[#D4A853] hover:bg-[#C3943E] text-[#111827] text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Download</span>
            </button>
          )}
        </div>
      </div>

      {/* Optional In-PDF Search Bar */}
      {showSearch && (
        <div className="px-4 py-2 bg-[#0B111E] border-b border-[#22324B] flex flex-wrap items-center justify-between gap-2 text-xs">
          <form onSubmit={runInPdfSearch} className="flex items-center gap-2 flex-1 max-w-md">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search keyword inside this PDF..."
              className="flex-1 px-3 py-1.5 rounded-lg bg-[#080C14] border border-[#293A52] text-white outline-none focus:border-[#3294FF]"
            />
            <button
              type="submit"
              disabled={searching}
              className="px-3 py-1.5 rounded-lg bg-[#3294FF] text-white font-bold cursor-pointer disabled:opacity-50"
            >
              {searching ? 'Scanning...' : 'Find'}
            </button>
          </form>

          {searchMatches.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-[#94A3B8]">
                Found on {searchMatches.length} page(s) — showing p. {searchMatches[matchCursor]}
              </span>
              <button
                type="button"
                onClick={() => {
                  const prev = (matchCursor - 1 + searchMatches.length) % searchMatches.length;
                  setMatchCursor(prev);
                  goToPage(searchMatches[prev]);
                }}
                className="px-2 py-1 rounded bg-[#162235] border border-[#293A52] cursor-pointer"
              >
                Prev Match
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = (matchCursor + 1) % searchMatches.length;
                  setMatchCursor(next);
                  goToPage(searchMatches[next]);
                }}
                className="px-2 py-1 rounded bg-[#162235] border border-[#293A52] cursor-pointer"
              >
                Next Match
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowSearch(false)}
            className="p-1 text-[#8E9BB0] hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {downloadMsg && (
        <div className="px-4 py-1.5 bg-amber-500/20 border-b border-amber-500/40 text-amber-200 text-xs text-center font-semibold">
          {downloadMsg}
        </div>
      )}

      {/* Main Reading Viewport */}
      <div className="flex-1 overflow-auto p-3 sm:p-6 flex flex-col items-center bg-[#060911]">
        {loading ? (
          <div className="my-auto flex flex-col items-center gap-3 text-[#A6B1C2]">
            <Loader2 className="w-8 h-8 animate-spin text-[#D4A853]" />
            <div className="text-xs font-semibold">Opening PDF from Digital Library Vault...</div>
          </div>
        ) : error ? (
          <div className="my-auto max-w-md rounded-2xl border border-[#293A52] bg-[#111927] p-6 text-center space-y-3">
            <Lock className="w-10 h-10 text-amber-400 mx-auto" />
            <div className="text-sm font-bold text-white">{error}</div>
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 rounded-xl bg-[#3294FF] text-white text-xs font-bold cursor-pointer"
            >
              Return to Library
            </button>
          </div>
        ) : (
          <div className="shadow-2xl rounded-lg overflow-hidden border border-[#24344F] bg-white">
            <canvas ref={canvasRef} className="block max-w-full" />
          </div>
        )}
      </div>

      {/* Mobile Zoom Floating Footer */}
      {!loading && !error && (
        <div className="sm:hidden px-4 py-2 bg-[#0D1422] border-t border-[#24344F] flex items-center justify-center gap-4 text-xs">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.15).toFixed(2)))}
            className="px-3 py-1 rounded-lg bg-[#162235] border border-[#2C4161]"
          >
            Zoom -
          </button>
          <span className="font-bold">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.4, +(z + 0.15).toFixed(2)))}
            className="px-3 py-1 rounded-lg bg-[#162235] border border-[#2C4161]"
          >
            Zoom +
          </button>
        </div>
      )}
    </div>
  );
};
