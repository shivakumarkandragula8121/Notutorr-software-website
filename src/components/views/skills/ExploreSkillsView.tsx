import React, { useMemo, useState } from 'react';
import { Search, Plus, Clock, Check, Sparkles } from 'lucide-react';
import {
  EXPLORE_SKILLS_CATALOG,
  type ExploreSkillCatalogItem,
} from '../../../services/skillsService';
import type { SkillItem } from '../../../types/skillsWorkspace';

interface ExploreSkillsViewProps {
  existingSkills: SkillItem[];
  onAddCatalogSkill: (item: ExploreSkillCatalogItem) => void;
  onCreateCustomSkill: (initialName?: string) => void;
}

const GROUP_META = [
  { id: 'ALL', label: 'All Categories' },
  { id: 'COMMUNICATION', label: 'Communication' },
  { id: 'INTELLECTUAL', label: 'Intellectual' },
  { id: 'DIGITAL', label: 'Digital' },
  { id: 'LEADERSHIP', label: 'Leadership' },
  { id: 'PERSONAL EFFECTIVENESS', label: 'Personal Effectiveness' },
  { id: 'CREATIVE', label: 'Creative' },
] as const;

export const ExploreSkillsView: React.FC<ExploreSkillsViewProps> = ({
  existingSkills,
  onAddCatalogSkill,
  onCreateCustomSkill,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeGroup, setActiveGroup] = useState<string>('ALL');

  const existingNames = useMemo(
    () => new Set(existingSkills.map((s) => s.name.trim().toLowerCase())),
    [existingSkills]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return EXPLORE_SKILLS_CATALOG.filter((item) => {
      if (activeGroup !== 'ALL' && item.group !== activeGroup) return false;
      if (q) {
        return (
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [searchQuery, activeGroup]);

  return (
    <div className="flex-1 overflow-y-auto bg-[#080C13] p-5 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header & Search */}
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#2DD4BF]">
                Curated Discovery
              </span>
              <h1 className="text-2xl font-bold text-[#F4F7FC] mt-0.5">Explore Skills</h1>
              <p className="text-xs text-[#A6B1C2] mt-0.5">
                Discover high-leverage capabilities or design your own custom skill path.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onCreateCustomSkill(searchQuery.trim() || undefined)}
              className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Create Custom Skill</span>
            </button>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[#778397] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="What would you like to learn today?"
              className="w-full h-11 pl-11 pr-4 rounded-xl bg-[#101319] border border-[#293A52] text-sm text-[#F4F7FC] placeholder-[#778397] focus:outline-hidden focus:border-[#1677F8]"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {GROUP_META.map((g) => (
              <button
                type="button"
                key={g.id}
                onClick={() => setActiveGroup(g.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border shrink-0 cursor-pointer ${
                  activeGroup === g.id
                    ? 'bg-[#1677F8] text-white border-[#1677F8]'
                    : 'bg-[#101319] text-[#A6B1C2] border-[#293A52] hover:text-[#F4F7FC]'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        {/* Catalog Grid */}
        {filtered.length === 0 ? (
          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-10 text-center space-y-3">
            <Sparkles className="w-8 h-8 text-[#3294FF] mx-auto" />
            <h3 className="text-base font-bold text-[#F4F7FC]">
              &ldquo;{searchQuery}&rdquo; isn&apos;t in the catalog yet
            </h3>
            <p className="text-xs text-[#A6B1C2]">
              You can create any custom skill tailored to your personal goals.
            </p>
            <button
              type="button"
              onClick={() => onCreateCustomSkill(searchQuery.trim())}
              className="px-4 py-2 rounded-xl bg-[#1677F8] text-xs font-bold text-white cursor-pointer"
            >
              + Create &ldquo;{searchQuery || 'Custom Skill'}&rdquo;
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((item) => {
              const alreadyAdded = existingNames.has(item.name.toLowerCase());
              return (
                <div
                  key={item.id}
                  className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#172235] border border-[#293A52] flex items-center justify-center text-lg shrink-0">
                          {item.icon}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-[#F4F7FC] truncate">
                            {item.name}
                          </h3>
                          <span className="text-[11px] text-[#3294FF] font-medium block truncate">
                            {item.category}
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-[#A6B1C2] leading-relaxed">{item.description}</p>

                    <div className="flex items-center justify-between text-[11px] text-[#778397]">
                      <span className="px-2 py-0.5 rounded-full bg-[#101319] border border-[#293A52] text-[#A6B1C2]">
                        {item.difficulty}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {item.estimatedDuration}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={alreadyAdded}
                    onClick={() => onAddCatalogSkill(item)}
                    className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      alreadyAdded
                        ? 'bg-[#172235] text-[#2DD4BF] border border-[#2DD4BF]/30 cursor-default'
                        : 'bg-[#1677F8] hover:bg-[#1365D6] text-white'
                    }`}
                  >
                    {alreadyAdded ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Added to My Skills</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add to My Skills</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
