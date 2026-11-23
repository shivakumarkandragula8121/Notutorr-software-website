import React, { useState } from 'react';
import { X, ChevronDown, ChevronUp, Ticket, HelpCircle, LucideIcon } from 'lucide-react';
import { HelpCategoryItem } from '../../../types/helpDesk';

interface CategoryFaqModalProps {
  category: HelpCategoryItem | null;
  onClose: () => void;
  onRaiseTicketForCategory: (categoryId: HelpCategoryItem['id']) => void;
  CategoryIcon: LucideIcon;
}

export const CategoryFaqModal: React.FC<CategoryFaqModalProps> = ({
  category,
  onClose,
  onRaiseTicketForCategory,
  CategoryIcon,
}) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  if (!category) return null;

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${category.pastelBg}`}>
              <CategoryIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                {category.title} Solutions
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {category.description}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* FAQs List */}
        <div className="p-5 space-y-2.5 overflow-y-auto flex-1">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1">
            Frequently Asked Questions:
          </span>

          {category.faqs.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;

            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(idx)}
                  className="w-full p-3.5 text-left flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <span className="text-xs font-bold text-slate-800 leading-snug">
                    {faq.question}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-blue-600 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-3.5 pb-3.5 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-100 bg-slate-50/50">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Action Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
          <div className="text-[11px] text-slate-500 font-medium">
            Did not find your answer?
          </div>
          <button
            type="button"
            onClick={() => {
              onRaiseTicketForCategory(category.id);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95"
          >
            <Ticket className="w-3.5 h-3.5" />
            <span>Raise a Ticket for {category.title}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
