import React from 'react';
import { BookOpen, Download, FileText, CheckCircle2, Sparkles, Layers } from 'lucide-react';
import { CurrentAffairsService } from '../../../services/currentAffairsService';

export const MonthlyCompendiumView: React.FC = () => {
  const compendiums = CurrentAffairsService.getMonthlyCompendiums();

  const handleDownload = (monthTitle: string) => {
    const textContent = `NOTUTORR IAS ACADEMY — ${monthTitle.toUpperCase()}\n\nComplete monthly compendium indexed by GS Paper I, II, III & IV with 100+ MCQs.\nDownloaded on ${new Date().toLocaleDateString()}.`;
    const element = document.createElement('a');
    const file = new Blob([textContent], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${monthTitle.replace(/\s+/g, '_')}_Compendium.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#DFE7F3] shadow-xs space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#F0F4FA] pb-5">
        <div>
          <div className="flex items-center gap-2 text-[#145BE8]">
            <BookOpen className="w-5 h-5" />
            <h2 className="text-xl sm:text-2xl font-black text-[#111B3A]">
              Monthly Current Affairs Compendiums
            </h2>
          </div>
          <p className="text-xs text-[#68758B] mt-1">
            Subject-wise classified monthly dossiers with thematic infographics, Prelims pointers, and Mains frameworks.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF5FF] text-[#145BE8] text-xs font-bold border border-blue-100">
          <Sparkles className="w-3.5 h-3.5 text-[#145BE8]" />
          <span>Curated by Ex-Civil Servants</span>
        </div>
      </div>

      {/* Compendiums Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {compendiums.map((item) => (
          <div
            key={item.id}
            className="p-6 rounded-2xl border border-[#DFE7F3] bg-gradient-to-br from-white to-[#F8FAFD] hover:border-[#145BE8]/60 hover:shadow-xs transition-all space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-[#145BE8] bg-[#EEF5FF] px-3 py-1 rounded-full">
                  {item.monthYear}
                </span>
                <span className="text-xs font-semibold text-gray-500">{item.fileSize} PDF</span>
              </div>

              <h3 className="text-base font-black text-[#111B3A]">{item.title}</h3>

              <p className="text-xs text-gray-600 leading-relaxed font-normal">
                {item.description}
              </p>

              <div className="flex items-center gap-4 text-xs font-bold text-[#111B3A] pt-1">
                <span>📚 {item.topicsCovered} Topics Covered</span>
                <span>🎯 {item.mcqsCount} Practice MCQs</span>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {item.subjects.map((sub) => (
                  <span
                    key={sub}
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-gray-100 text-gray-700"
                  >
                    {sub}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex items-center justify-end">
              <button
                type="button"
                onClick={() => handleDownload(item.title)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#145BE8] hover:bg-[#0F47B8] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Dossier</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
