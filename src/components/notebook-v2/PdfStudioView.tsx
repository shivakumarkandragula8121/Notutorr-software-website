import React, { useState, useEffect, useRef } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { PDFDocument, degrees, rgb } from 'pdf-lib';
import {
  Upload,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  Search,
  RotateCw,
  FilePlus,
  Trash2,
  Download,
  Save,
  Bookmark,
  MessageSquare,
  FileText,
  Merge,
  Scissors,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { notebookSystemService } from '../../services/notebookSystemService';
import { DigitalStationeryToolbar, StationeryState } from './DigitalStationeryToolbar';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

interface PdfStudioViewProps {
  pdfs: any[];
  subjects: any[];
  onRefresh: () => void;
  onExtractToNote: (title: string, htmlContent: string) => void;
}

export const PdfStudioView: React.FC<PdfStudioViewProps> = ({
  pdfs,
  subjects,
  onRefresh,
  onExtractToNote,
}) => {
  const [selectedDoc, setSelectedDoc] = useState<any | null>(pdfs[0] || null);
  const [pdfProxy, setPdfProxy] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [zoom, setZoom] = useState<number>(1.2);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchHits, setSearchHits] = useState<number[]>([]);
  const [annotations, setAnnotations] = useState<any[]>([]);
  const [savingStatus, setSavingStatus] = useState<string>('');
  const [stationery, setStationery] = useState<StationeryState>({
    activeTool: 'highlight',
    highlightColor: '#FEF08A',
    penColor: '#258FD0',
    strokeWidth: 3,
    penOpacity: 0.85,
  });

  const pdfCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawCanvasRef = useRef<HTMLCanvasElement>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const mergeInputRef = useRef<HTMLInputElement>(null);
  const isDrawingRef = useRef(false);
  const currentStrokeRef = useRef<{ x: number; y: number }[]>([]);

  useEffect(() => {
    if (!selectedDoc && pdfs.length > 0) setSelectedDoc(pdfs[0]);
  }, [pdfs, selectedDoc]);

  // Load PDF bytes & annotations when selectedDoc changes
  useEffect(() => {
    if (!selectedDoc?.file_url) {
      setPdfProxy(null);
      setNumPages(0);
      return;
    }
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch(selectedDoc.file_url);
        const buf = await res.arrayBuffer();
        if (cancelled) return;
        const u8 = new Uint8Array(buf);
        setPdfBytes(u8);
        const doc = await pdfjsLib.getDocument({ data: u8.slice() }).promise;
        if (cancelled) return;
        setPdfProxy(doc);
        setNumPages(doc.numPages);
        setPageNumber(1);
        const anns = await notebookSystemService.listAnnotations(selectedDoc.id);
        if (!cancelled) setAnnotations(anns);
      } catch {
        // ignore load error
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [selectedDoc?.id, selectedDoc?.file_url]);

  // Render current PDF page + annotation overlay
  useEffect(() => {
    if (!pdfProxy || !pdfCanvasRef.current) return;
    let cancelled = false;
    const render = async () => {
      const page = await pdfProxy.getPage(pageNumber);
      const viewport = page.getViewport({ scale: zoom });
      const canvas = pdfCanvasRef.current!;
      const ctx = canvas.getContext('2d')!;
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      if (drawCanvasRef.current) {
        drawCanvasRef.current.width = viewport.width;
        drawCanvasRef.current.height = viewport.height;
      }
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;
      if (!cancelled) redrawAnnotations();
    };
    render();
    return () => {
      cancelled = true;
    };
  }, [pdfProxy, pageNumber, zoom, annotations]);

  const redrawAnnotations = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const pageAnns = annotations.filter((a) => Number(a.page_number) === pageNumber);
    for (const ann of pageAnns) {
      const p = ann.payload || {};
      ctx.save();
      ctx.strokeStyle = ann.color || '#258FD0';
      ctx.fillStyle = ann.color || '#FEF08A';
      ctx.lineWidth = Number(p.strokeWidth || 3);
      ctx.globalAlpha = Number(p.opacity ?? (ann.annotation_type === 'highlight' ? 0.35 : 1));

      if ((ann.annotation_type === 'pen' || ann.annotation_type === 'pencil' || ann.annotation_type === 'highlight') && Array.isArray(p.points) && p.points.length > 1) {
        ctx.beginPath();
        ctx.moveTo(p.points[0].x * zoom, p.points[0].y * zoom);
        for (let i = 1; i < p.points.length; i++) {
          ctx.lineTo(p.points[i].x * zoom, p.points[i].y * zoom);
        }
        if (ann.annotation_type === 'highlight') ctx.lineWidth = 16 * zoom;
        ctx.lineCap = 'round';
        ctx.stroke();
      } else if (ann.annotation_type === 'rectangle' && p.w && p.h) {
        ctx.strokeRect(p.x * zoom, p.y * zoom, p.w * zoom, p.h * zoom);
      } else if (ann.annotation_type === 'circle' && p.r) {
        ctx.beginPath();
        ctx.arc(p.x * zoom, p.y * zoom, p.r * zoom, 0, Math.PI * 2);
        ctx.stroke();
      } else if ((ann.annotation_type === 'line' || ann.annotation_type === 'arrow') && p.x2 !== undefined) {
        ctx.beginPath();
        ctx.moveTo(p.x * zoom, p.y * zoom);
        ctx.lineTo(p.x2 * zoom, p.y2 * zoom);
        ctx.stroke();
      } else if (ann.annotation_type === 'comment' || ann.annotation_type === 'sticky') {
        ctx.globalAlpha = 0.92;
        ctx.fillStyle = ann.color || '#FEF08A';
        ctx.fillRect(p.x * zoom, p.y * zoom, 150, 44);
        ctx.fillStyle = '#0F172A';
        ctx.font = '11px sans-serif';
        ctx.fillText(String(p.text || 'Note').slice(0, 24), p.x * zoom + 8, p.y * zoom + 25);
      }
      ctx.restore();
    }
  };

  const getRelCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = drawCanvasRef.current!.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / zoom,
      y: (e.clientY - rect.top) / zoom,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!selectedDoc || stationery.activeTool === 'cursor') return;
    isDrawingRef.current = true;
    currentStrokeRef.current = [getRelCoords(e)];
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    currentStrokeRef.current.push(getRelCoords(e));
  };

  const handlePointerUp = async () => {
    if (!isDrawingRef.current || !selectedDoc) return;
    isDrawingRef.current = false;
    const pts = currentStrokeRef.current;
    if (pts.length === 0) return;

    let payload: any = { points: pts, strokeWidth: stationery.strokeWidth, opacity: stationery.penOpacity };
    if (stationery.activeTool === 'rectangle' && pts.length >= 2) {
      const start = pts[0];
      const end = pts[pts.length - 1];
      payload = { x: start.x, y: start.y, w: end.x - start.x, h: end.y - start.y, strokeWidth: stationery.strokeWidth };
    } else if (stationery.activeTool === 'circle' && pts.length >= 2) {
      const start = pts[0];
      const end = pts[pts.length - 1];
      const r = Math.hypot(end.x - start.x, end.y - start.y);
      payload = { x: start.x, y: start.y, r, strokeWidth: stationery.strokeWidth };
    } else if ((stationery.activeTool === 'line' || stationery.activeTool === 'arrow') && pts.length >= 2) {
      payload = { x: pts[0].x, y: pts[0].y, x2: pts[pts.length - 1].x, y2: pts[pts.length - 1].y, strokeWidth: stationery.strokeWidth };
    }

    const color = stationery.activeTool === 'highlight' ? stationery.highlightColor : stationery.penColor;
    setSavingStatus('Saving annotation...');
    try {
      const res = await notebookSystemService.saveAnnotation({
        documentId: selectedDoc.id,
        pageNumber,
        annotationType: stationery.activeTool,
        color,
        payload,
      });
      setAnnotations((prev) => [
        ...prev,
        { id: res.id, document_id: selectedDoc.id, page_number: pageNumber, annotation_type: stationery.activeTool, color, payload },
      ]);
      setSavingStatus('Annotation saved to database');
    } catch {
      setSavingStatus('Failed to save annotation');
    }
  };

  const handleUploadPdf = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const up = await notebookSystemService.uploadFile(file.name, String(reader.result || ''), file.type);
      const saved = await notebookSystemService.saveDocument({
        docType: 'pdf',
        subjectId: subjects[0]?.id || null,
        title: file.name.replace(/\.pdf$/i, ''),
        fileUrl: up.fileUrl,
        fileName: up.fileName,
        fileMime: up.fileMime,
        fileSizeBytes: up.fileSizeBytes,
      });
      onRefresh();
      setSelectedDoc({
        id: saved.id,
        title: file.name.replace(/\.pdf$/i, ''),
        file_url: up.fileUrl,
        file_name: up.fileName,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSearchPdf = async () => {
    if (!pdfProxy || !searchQuery.trim()) return;
    const hits: number[] = [];
    const q = searchQuery.toLowerCase();
    for (let i = 1; i <= numPages; i++) {
      const pg = await pdfProxy.getPage(i);
      const txt = await pg.getTextContent();
      const str = txt.items.map((it: any) => it.str || '').join(' ').toLowerCase();
      if (str.includes(q)) hits.push(i);
    }
    setSearchHits(hits);
    if (hits.length > 0) setPageNumber(hits[0]);
  };

  const handleExtractPageText = async () => {
    if (!pdfProxy || !selectedDoc) return;
    const pg = await pdfProxy.getPage(pageNumber);
    const txt = await pg.getTextContent();
    const extracted = txt.items.map((it: any) => it.str || '').join(' ').trim();
    onExtractToNote(
      `${selectedDoc.title} (Page ${pageNumber} Extract)`,
      `<p><strong>Source PDF:</strong> ${selectedDoc.title} — <em>Page ${pageNumber}</em></p><hr/><p>${extracted}</p>`
    );
  };

  // PDF-LIB Page Operations (Rotate, Add Blank, Move, Delete, Split, Merge, Export Annotated)
  const mutatePdfAndReload = async (mutator: (doc: PDFDocument) => Promise<void>, filenameSuffix = 'edited') => {
    if (!pdfBytes || !selectedDoc) return;
    const pdfDoc = await PDFDocument.load(pdfBytes);
    await mutator(pdfDoc);
    const out = await pdfDoc.save();
    const blob = new Blob([new Uint8Array(out)], { type: 'application/pdf' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${selectedDoc.title}_${filenameSuffix}.pdf`;
    a.click();
  };

  const handleRotatePage = () =>
    mutatePdfAndReload(async (d) => {
      const pg = d.getPage(pageNumber - 1);
      pg.setRotation(degrees((pg.getRotation().angle + 90) % 360));
    }, 'rotated');

  const handleAddBlankPage = () =>
    mutatePdfAndReload(async (d) => {
      d.insertPage(pageNumber);
    }, 'with_blank');

  const handleDeleteCurrentPage = () =>
    mutatePdfAndReload(async (d) => {
      if (d.getPageCount() > 1) d.removePage(pageNumber - 1);
    }, 'trimmed');

  const handleMovePage = (dir: -1 | 1) =>
    mutatePdfAndReload(async (d) => {
      const idx = pageNumber - 1;
      const target = idx + dir;
      if (target < 0 || target >= d.getPageCount()) return;
      const [copied] = await d.copyPages(d, [idx]);
      d.removePage(idx);
      d.insertPage(target, copied);
    }, 'reordered');

  const handleSplitCurrentPage = () =>
    mutatePdfAndReload(async (d) => {
      const splitDoc = await PDFDocument.create();
      const [copied] = await splitDoc.copyPages(d, [pageNumber - 1]);
      splitDoc.addPage(copied);
      const out = await splitDoc.save();
      const blob = new Blob([new Uint8Array(out)], { type: 'application/pdf' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${selectedDoc?.title}_page_${pageNumber}.pdf`;
      a.click();
    }, `page_${pageNumber}`);

  const handleMergePdf = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !pdfBytes) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const otherBytes = new Uint8Array(reader.result as ArrayBuffer);
      const base = await PDFDocument.load(pdfBytes);
      const other = await PDFDocument.load(otherBytes);
      const copied = await base.copyPages(other, other.getPageIndices());
      copied.forEach((p) => base.addPage(p));
      const out = await base.save();
      const blob = new Blob([new Uint8Array(out)], { type: 'application/pdf' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${selectedDoc?.title || 'merged'}_merged.pdf`;
      a.click();
    };
    reader.readAsArrayBuffer(file);
  };

  const handleExportAnnotatedPdf = () =>
    mutatePdfAndReload(async (d) => {
      for (const ann of annotations) {
        const pgIdx = Number(ann.page_number || 1) - 1;
        if (pgIdx < 0 || pgIdx >= d.getPageCount()) continue;
        const pg = d.getPage(pgIdx);
        const { height } = pg.getSize();
        if (ann.annotation_type === 'comment' || ann.annotation_type === 'sticky') {
          pg.drawText(`[Note]: ${ann.payload?.text || ''}`, {
            x: Number(ann.payload?.x || 40),
            y: Math.max(20, height - Number(ann.payload?.y || 40)),
            size: 10,
            color: rgb(0.1, 0.2, 0.6),
          });
        }
      }
    }, 'annotated');

  const handleAddCommentAtCenter = async () => {
    if (!selectedDoc) return;
    const text = window.prompt('Enter PDF Comment / Sticky Note:');
    if (!text) return;
    const payload = { x: 80, y: 120, text };
    const res = await notebookSystemService.saveAnnotation({
      documentId: selectedDoc.id,
      pageNumber,
      annotationType: 'comment',
      color: '#FEF08A',
      payload,
    });
    setAnnotations((prev) => [
      ...prev,
      { id: res.id, document_id: selectedDoc.id, page_number: pageNumber, annotation_type: 'comment', color: '#FEF08A', payload },
    ]);
  };

  return (
    <div className="flex flex-col h-full space-y-3 text-white">
      {/* Top PDF Studio Bar */}
      <div className="bg-[#11253A] border border-[#29425B] rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <input ref={uploadInputRef} type="file" accept=".pdf" className="hidden" onChange={handleUploadPdf} />
          <button type="button" onClick={() => uploadInputRef.current?.click()} className="px-3 py-1.5 rounded-xl bg-[#258FD0] hover:bg-[#55B9F0] hover:text-[#0B1728] font-bold flex items-center gap-1.5 cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> Upload PDF
          </button>

          <select
            value={selectedDoc?.id || ''}
            onChange={(e) => setSelectedDoc(pdfs.find((p) => p.id === e.target.value) || null)}
            className="px-3 py-1.5 rounded-xl bg-[#0B1728] border border-[#29425B] text-white font-semibold max-w-[220px]"
          >
            {pdfs.length === 0 && <option value="">No PDFs uploaded yet</option>}
            {pdfs.map((p) => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>

          <div className="flex items-center gap-1 bg-[#0B1728] border border-[#29425B] rounded-xl px-2 py-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search in PDF..."
              className="bg-transparent text-xs outline-none w-28"
            />
            <button type="button" onClick={handleSearchPdf} className="text-[#55B9F0] cursor-pointer"><Search className="w-3.5 h-3.5" /></button>
            {searchHits.length > 0 && <span className="text-[10px] text-emerald-400">{searchHits.length} pgs</span>}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" onClick={() => setZoom((z) => Math.max(0.6, z - 0.2))} className="p-1.5 rounded-lg bg-[#17314A] border border-[#29425B] cursor-pointer" title="Zoom Out"><ZoomOut className="w-3.5 h-3.5" /></button>
          <span className="px-1 font-mono text-[11px]">{Math.round(zoom * 100)}%</span>
          <button type="button" onClick={() => setZoom((z) => Math.min(2.4, z + 0.2))} className="p-1.5 rounded-lg bg-[#17314A] border border-[#29425B] cursor-pointer" title="Zoom In"><ZoomIn className="w-3.5 h-3.5" /></button>

          <button type="button" onClick={handleAddCommentAtCenter} className="px-2.5 py-1.5 rounded-lg bg-[#17314A] border border-[#29425B] flex items-center gap-1 cursor-pointer" title="Add Comment"><MessageSquare className="w-3.5 h-3.5 text-yellow-300" /> Comment</button>
          <button type="button" onClick={handleExtractPageText} className="px-2.5 py-1.5 rounded-lg bg-[#17314A] border border-[#29425B] flex items-center gap-1 cursor-pointer" title="Extract Page Text to Note"><FileText className="w-3.5 h-3.5 text-[#55B9F0]" /> Extract</button>

          <button type="button" onClick={handleRotatePage} className="p-1.5 rounded-lg bg-[#17314A] border border-[#29425B] cursor-pointer" title="Rotate Page"><RotateCw className="w-3.5 h-3.5" /></button>
          <button type="button" onClick={handleAddBlankPage} className="p-1.5 rounded-lg bg-[#17314A] border border-[#29425B] cursor-pointer" title="Add Blank Page"><FilePlus className="w-3.5 h-3.5" /></button>
          <button type="button" onClick={() => handleMovePage(-1)} className="p-1.5 rounded-lg bg-[#17314A] border border-[#29425B] cursor-pointer" title="Move Page Up"><ArrowUp className="w-3.5 h-3.5" /></button>
          <button type="button" onClick={() => handleMovePage(1)} className="p-1.5 rounded-lg bg-[#17314A] border border-[#29425B] cursor-pointer" title="Move Page Down"><ArrowDown className="w-3.5 h-3.5" /></button>
          <button type="button" onClick={handleDeleteCurrentPage} className="p-1.5 rounded-lg bg-[#17314A] border border-[#29425B] text-rose-400 cursor-pointer" title="Delete Page"><Trash2 className="w-3.5 h-3.5" /></button>
          <button type="button" onClick={handleSplitCurrentPage} className="p-1.5 rounded-lg bg-[#17314A] border border-[#29425B] cursor-pointer" title="Split Current Page"><Scissors className="w-3.5 h-3.5" /></button>
          <input ref={mergeInputRef} type="file" accept=".pdf" className="hidden" onChange={handleMergePdf} />
          <button type="button" onClick={() => mergeInputRef.current?.click()} className="p-1.5 rounded-lg bg-[#17314A] border border-[#29425B] cursor-pointer" title="Merge PDF"><Merge className="w-3.5 h-3.5" /></button>

          {selectedDoc?.file_url && (
            <a href={selectedDoc.file_url} download={selectedDoc.file_name || 'original.pdf'} className="px-2.5 py-1.5 rounded-lg bg-[#17314A] border border-[#29425B] flex items-center gap-1 text-[#AFC2D4] hover:text-white">
              <Download className="w-3.5 h-3.5" /> Original
            </a>
          )}
          <button type="button" onClick={handleExportAnnotatedPdf} className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1 cursor-pointer">
            <Save className="w-3.5 h-3.5" /> Export Annotated
          </button>
        </div>
      </div>

      {/* Digital Stationery Toolbar */}
      <DigitalStationeryToolbar
        state={stationery}
        onChange={setStationery}
        onAddMarker={async (mType, color) => {
          if (!selectedDoc) return;
          await notebookSystemService.saveAnnotation({
            documentId: selectedDoc.id,
            pageNumber,
            annotationType: 'comment',
            color,
            payload: { x: 20, y: 20, text: `${mType.toUpperCase()} Pg ${pageNumber}` },
          });
          setSavingStatus(`${mType} saved`);
        }}
      />

      {savingStatus && <div className="text-[11px] text-[#55B9F0] px-2">{savingStatus}</div>}

      {/* Main Reader: Thumbnail Panel + PDF Canvas + Annotation Layer */}
      {!selectedDoc ? (
        <div className="flex-1 bg-[#11253A] border border-[#29425B] rounded-2xl flex flex-col items-center justify-center p-10 text-center space-y-3">
          <Upload className="w-10 h-10 text-[#55B9F0]" />
          <h3 className="text-base font-bold text-white">No PDF Selected</h3>
          <p className="text-xs text-[#AFC2D4] max-w-md">
            Upload any UPSC PDF, NCERT chapter, coaching handout, or newspaper dossier to read and annotate it inside PDF Studio.
          </p>
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-3 min-h-[480px] overflow-hidden">
          {/* Thumbnail / Page Panel */}
          <div className="lg:col-span-2 bg-[#11253A] border border-[#29425B] rounded-2xl p-3 overflow-y-auto space-y-2">
            <div className="text-[11px] font-bold text-[#AFC2D4] uppercase">Pages ({numPages})</div>
            {Array.from({ length: numPages }, (_, i) => i + 1).map((pg) => (
              <button
                key={pg}
                type="button"
                onClick={() => setPageNumber(pg)}
                className={`w-full px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between border cursor-pointer ${
                  pageNumber === pg
                    ? 'bg-[#258FD0] text-white border-[#55B9F0]'
                    : 'bg-[#17314A] text-[#AFC2D4] border-[#29425B] hover:text-white'
                }`}
              >
                <span>Page {pg}</span>
                {annotations.some((a) => Number(a.page_number) === pg) && (
                  <Bookmark className="w-3 h-3 text-yellow-300" />
                )}
              </button>
            ))}
          </div>

          {/* PDF Canvas + Annotation Canvas */}
          <div className="lg:col-span-10 bg-[#080F1A] border border-[#29425B] rounded-2xl p-4 overflow-auto flex flex-col items-center">
            <div className="flex items-center gap-3 mb-3 text-xs">
              <button type="button" disabled={pageNumber <= 1} onClick={() => setPageNumber((p) => p - 1)} className="p-1.5 rounded-lg bg-[#17314A] disabled:opacity-40 cursor-pointer"><ChevronLeft className="w-4 h-4" /></button>
              <span className="font-mono">Page {pageNumber} of {numPages}</span>
              <button type="button" disabled={pageNumber >= numPages} onClick={() => setPageNumber((p) => p + 1)} className="p-1.5 rounded-lg bg-[#17314A] disabled:opacity-40 cursor-pointer"><ChevronRight className="w-4 h-4" /></button>
            </div>

            <div className="relative inline-block shadow-2xl border border-[#29425B]">
              <canvas ref={pdfCanvasRef} className="block bg-white" />
              <canvas
                ref={drawCanvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                className="absolute inset-0 cursor-crosshair touch-none"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
