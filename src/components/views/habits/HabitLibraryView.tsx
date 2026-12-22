import React, { useMemo, useState } from 'react';
import { Search, Plus } from 'lucide-react';
import {
  HABIT_LIBRARY_TEMPLATES,
  type HabitLibraryTemplate,
} from '../../../services/habitsService';

interface HabitLibraryViewProps {
  onSelectTemplate: (template: HabitLibraryTemplate) => void;
}

const LIB_CATS = [
  'All',
  'Study & Learning',
  'Health & Fitness',
  'Mindfulness',
  'Productivity',
  'Personal Growth',
];

export const HabitLibraryView: React.FC<HabitLibraryViewProps> = ({ onSelectTemplate }) => {
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('All');

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return HABIT_LIBRARY_TEMPLATES.filter((t) => {
      if (cat !== 'All' && t.category !== cat) return false;
      if (q) {
        return (
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [search, cat]);

  return (
    <div className="flex-1 overflow-y-auto bg-[#080C13] p-5 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2DD4BF]">
              Recommended Templates
            </span>
            <h1 className="text-2xl font-bold text-[#F4F7FC] mt-0.5">Habit Library</h1>
            <p className="text-xs text-[#A6B1C2] mt-0.5">
              Choose any template below to open an editable creation form tailored to your schedule.
            </p>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[#778397] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search recommended habits..."
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {LIB_CATS.map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setCat(c)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border shrink-0 cursor-pointer ${
                  cat === c
                    ? 'bg-[#1677F8] text-white border-[#1677F8]'
                    : 'bg-[#101319] text-[#A6B1C2] border-[#293A52]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((tpl) => (
            <div
              key={tpl.id}
              className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{tpl.icon}</span>
                  <div>
                    <h3 className="text-sm font-bold text-[#F4F7FC]">{tpl.name}</h3>
                    <span className="text-[11px] text-[#3294FF]">{tpl.category}</span>
                  </div>
                </div>
                <p className="text-xs text-[#A6B1C2] leading-relaxed">{tpl.description}</p>
                <div className="flex items-center justify-between text-[11px] text-[#778397]">
                  <span className="capitalize">{tpl.frequency}</span>
                  <span>
                    {tpl.targetType === 'completion'
                      ? 'Once daily'
                      : `${tpl.targetValue} ${tpl.targetUnit}`}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectTemplate(tpl)}
                className="w-full py-2 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add to My Habits</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
