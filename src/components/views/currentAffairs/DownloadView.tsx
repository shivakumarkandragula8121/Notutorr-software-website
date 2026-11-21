import React, { useState } from 'react';
import { Download, FileText, CheckCircle2, Sparkles, Printer } from 'lucide-react';
import { CurrentAffairsService } from '../../../services/currentAffairsService';

interface DownloadViewProps {
  currentDate: string;
}

export const DownloadView: React.FC<DownloadViewProps> = ({ currentDate }) => {
  const [downloadFormat, setDownloadFormat] = useState<'daily' | 'weekly' | 'concepts'>('daily');
  const [downloaded, setDownloaded] = useState<boolean>(false);

  const handleDownloadFile = () => {
    let content = CurrentAffairsService.generateDownloadDigest(currentDate);
    if (downloadFormat === 'concepts') {
      const concepts = CurrentAffairsService.getKeyConcepts();
      content = `NOTUTORR IAS ACADEMY — ESSENTIAL UPSC KEY CONCEPTS COMPILATION\n\n`;
      concepts.forEach((c, idx) => {
        content += `${idx + 1}. ${c.term} (${c.category})\n`;
        content += `Definition: ${c.definition}\n`;
        content += `UPSC Relevance: ${c.upscRelevance}\n\n`;
      });
    }

    const element = document.createElement('a');
    const file = new Blob([content], { type: 'text/plain;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = `Notutorr_Current_Affairs_${downloadFormat}_${currentDate}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);

    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#DFE7F3] shadow-xs space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#F0F4FA] pb-5">
        <div>
          <div className="flex items-center gap-2 text-[#145BE8]">
            <Download className="w-5 h-5" />
            <h2 className="text-xl sm:text-2xl font-black text-[#111B3A]">
              Download Current Affairs Dossier
            </h2>
          </div>
          <p className="text-xs text-[#68758B] mt-1">
            Export print-friendly summaries, daily editorial takeaways, and key concept notes.
          </p>
        </div>
      </div>

      {downloaded && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Dossier downloaded successfully! Check your downloads folder.</span>
        </div>
      )}

      {/* Options Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            id: 'daily' as const,
            title: "Today's Daily Digest",
            desc: `Complete editorial breakdown and key highlights for ${currentDate}.`,
            icon: <FileText className="w-5 h-5 text-blue-600" />,
          },
          {
            id: 'weekly' as const,
            title: 'Weekly Revision Digest',
            desc: 'Consolidated summary of top high-yield news stories across the week.',
            icon: <Sparkles className="w-5 h-5 text-purple-600" />,
          },
          {
            id: 'concepts' as const,
            title: 'Key Concepts & Definitions',
            desc: 'Quick revision glossary of all recurring scientific and legal concepts.',
            icon: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
          },
        ].map((opt) => (
          <div
            key={opt.id}
            onClick={() => setDownloadFormat(opt.id)}
            className={`p-5 rounded-2xl border-2 transition-all cursor-pointer space-y-2.5 ${
              downloadFormat === opt.id
                ? 'border-[#145BE8] bg-[#EEF5FF] shadow-xs'
                : 'border-gray-200 bg-white hover:border-[#145BE8]/40'
            }`}
          >
            <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center shadow-2xs">
              {opt.icon}
            </div>
            <h3 className="text-sm font-bold text-[#111B3A]">{opt.title}</h3>
            <p className="text-xs text-[#68758B] leading-relaxed font-normal">{opt.desc}</p>
          </div>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="p-6 rounded-2xl bg-[#F8FAFD] border border-[#DFE7F3] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-black text-[#111B3A]">
            Ready to export selected dossier
          </h4>
          <p className="text-xs text-[#68758B] mt-0.5">
            Formatted with UPSC syllabus tags, summary, and practice questions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-bold text-gray-700 transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print View</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadFile}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#145BE8] hover:bg-[#0F47B8] text-white text-xs font-bold shadow-xs hover:shadow-md transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Document</span>
          </button>
        </div>
      </div>
    </div>
  );
};
