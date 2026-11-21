import React, { useState } from 'react';
import {
  X,
  Download,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  FileText,
  Printer,
} from 'lucide-react';

interface PdfViewerModalProps {
  url: string;
  title: string;
  isOpen: boolean;
  onClose: () => void;
}

export const PdfViewerModal: React.FC<PdfViewerModalProps> = ({
  url,
  title,
  isOpen,
  onClose,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages] = useState(12);
  const [zoomLevel, setZoomLevel] = useState(100);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex flex-col antialiased animate-in fade-in duration-150">
      {/* Top Header Bar */}
      <div className="h-12 bg-[#1E293B] text-white px-4 flex items-center justify-between border-b border-slate-700 shrink-0 select-none">
        <div className="flex items-center gap-2.5 min-w-0">
          <FileText className="w-4 h-4 text-red-400 shrink-0" />
          <span className="text-xs font-semibold truncate max-w-sm sm:max-w-md">
            {title || 'Document.pdf'}
          </span>
        </div>

        {/* Page Nav & Zoom Controls */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Pagination */}
          <div className="flex items-center gap-1 bg-slate-800 px-2 py-0.5 rounded text-xs">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="p-1 hover:text-blue-400 disabled:opacity-30 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-[11px] px-1">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="p-1 hover:text-blue-400 disabled:opacity-30 cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-4 w-px bg-slate-700 mx-1" />

          {/* Zoom */}
          <div className="flex items-center gap-1 bg-slate-800 px-1.5 py-0.5 rounded text-xs">
            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.max(50, z - 15))}
              className="p-1 hover:text-blue-400 cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono w-10 text-center">{zoomLevel}%</span>
            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.min(200, z + 15))}
              className="p-1 hover:text-blue-400 cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-4 w-px bg-slate-700 mx-1 hidden sm:block" />

          {/* Download Original */}
          <a
            href={url}
            download={title || 'document.pdf'}
            className="p-1.5 rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer hidden sm:flex items-center gap-1 text-xs"
            title="Download Original"
          >
            <Download className="w-4 h-4" />
            <span className="text-[11px]">Download</span>
          </a>

          {/* Close */}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded hover:bg-red-600 text-slate-300 hover:text-white transition-colors cursor-pointer ml-1"
            title="Close Viewer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Canvas / PDF Document Viewport */}
      <div className="flex-1 overflow-auto bg-[#334155] p-6 flex justify-center items-start">
        <div
          style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
          className="transition-transform duration-100 ease-out shadow-2xl bg-white w-full max-w-[800px] min-h-[1050px] p-10 sm:p-14 text-slate-900 rounded-sm space-y-6"
        >
          {/* Document Header */}
          <div className="border-b-2 border-slate-900 pb-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500">
                Government of India · UPSC CSE Knowledge Resource
              </p>
              <h1 className="text-xl font-bold text-slate-900 mt-1">{title}</h1>
            </div>
            <div className="text-right">
              <span className="inline-block px-2.5 py-1 bg-blue-100 text-blue-900 font-mono text-[11px] font-bold rounded">
                PAGE {currentPage}
              </span>
            </div>
          </div>

          {/* Document Body preview */}
          <div className="prose prose-slate max-w-none text-xs sm:text-sm space-y-4 leading-relaxed font-serif">
            <p className="font-semibold text-slate-800 italic">
              Executive Summary & Constitutional Analysis for Civil Services Examination
            </p>
            <p>
              The landmark declaration underscored the inalienable nature of personal liberty,
              privacy, and informational autonomy. The constitution does not merely grant privacy;
              it acknowledges it as an inherent attribute of human dignity without which the
              exercise of freedom of expression under Article 19 and life under Article 21 would be
              chilled.
            </p>

            <div className="p-4 bg-slate-50 border-l-4 border-slate-700 my-4 space-y-2">
              <h4 className="font-bold text-slate-900 uppercase text-xs tracking-wider">
                Key Analytical Takeaways for Mains Paper II & Paper IV:
              </h4>
              <ul className="list-disc pl-4 space-y-1 text-slate-700 text-xs">
                <li>
                  <strong>Informational Privacy:</strong> Right to control dissemination of one’s
                  personal credentials and bio-data.
                </li>
                <li>
                  <strong>Bodily Autonomy:</strong> Freedom from non-consensual state intrusions and
                  surveillance apparatus.
                </li>
                <li>
                  <strong>Proportionality Test:</strong> Legitimate state aim, legislative backing,
                  rational nexus, and least intrusive alternative.
                </li>
              </ul>
            </div>

            <p>
              Subsequent judicial review across diverse statutory architectures—including Aadhaar
              validation, wiretapping guidelines, and data protection enforcement—has rigorously
              applied this three-fold threshold.
            </p>
          </div>

          {/* Footer of the PDF page */}
          <div className="pt-10 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-400 font-mono">
            <span>NOTUTORR IAS VERIFIED REPOSITORY · UPSC CSE 2027</span>
            <span>Document Ref: UPSC-REP-{currentPage * 104}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
