import React, { useState } from 'react';
import { Layers, Search, BookOpen, ArrowRight, Sparkles } from 'lucide-react';
import {
  CurrentAffairsService,
  KeyConceptItem,
} from '../../../services/currentAffairsService';

interface KeyConceptsViewProps {
  onSelectArticle: (articleId: string) => void;
}

export const KeyConceptsView: React.FC<KeyConceptsViewProps> = ({
  onSelectArticle,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const concepts = CurrentAffairsService.getKeyConcepts();

  const filteredConcepts = concepts.filter((c) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      c.term.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      c.definition.toLowerCase().includes(q)
    );
  });

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#DFE7F3] shadow-xs space-y-6 animate-in fade-in duration-200">
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#F0F4FA] pb-5">
        <div>
          <div className="flex items-center gap-2 text-[#7C3AED]">
            <Layers className="w-5 h-5" />
            <h2 className="text-xl sm:text-2xl font-black text-[#111B3A]">
              Essential UPSC Key Concepts
            </h2>
          </div>
          <p className="text-xs text-[#68758B] mt-1">
            Fundamental terminology, legal doctrines, and scientific mechanisms appearing in recent headlines.
          </p>
        </div>

        <div className="relative min-w-[260px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search concepts or terms..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-[#F8FAFD] border border-[#DFE7F3] rounded-xl focus:outline-hidden focus:border-[#7C3AED]"
          />
        </div>
      </div>

      {/* Concepts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredConcepts.map((item: KeyConceptItem) => (
          <div
            key={item.id}
            className="p-5 rounded-2xl border border-[#DFE7F3] bg-gradient-to-br from-white to-[#FAF8FF] hover:border-[#7C3AED]/50 hover:shadow-xs transition-all space-y-3 flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-purple-50 text-[#7C3AED] border border-purple-100">
                  {item.category}
                </span>
                <span className="text-[10px] font-bold text-gray-400">Concept #{item.id.replace('kc-', '')}</span>
              </div>

              <h3 className="text-base font-black text-[#111B3A]">{item.term}</h3>

              <p className="text-xs text-gray-700 leading-relaxed font-normal">
                {item.definition}
              </p>

              <div className="p-3 rounded-xl bg-purple-50/60 border border-purple-100 text-[11px] text-purple-950 space-y-1">
                <span className="font-extrabold block text-[#7C3AED]">UPSC Examination Relevance:</span>
                <p className="leading-relaxed">{item.upscRelevance}</p>
              </div>
            </div>

            <div className="pt-2 border-t border-purple-50 flex items-center justify-between">
              <span className="text-[10px] text-gray-500 truncate max-w-[200px]">
                In News: {item.relatedHeadline}
              </span>

              <button
                type="button"
                onClick={() => onSelectArticle(item.relatedArticleId)}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#7C3AED] hover:text-[#5B21B6] transition-colors cursor-pointer"
              >
                <span>Read Story</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
