import React from 'react';
import {
  FileText,
  Layers,
  Target,
  Calendar,
  BookOpen,
  Download,
} from 'lucide-react';

export type CurrentAffairsTab =
  | 'analysis'
  | 'concepts'
  | 'practice'
  | 'previous'
  | 'compendium'
  | 'download';

interface CurrentAffairsTabsBarProps {
  activeTab: CurrentAffairsTab;
  onChangeTab: (tab: CurrentAffairsTab) => void;
}

export const CurrentAffairsTabsBar: React.FC<CurrentAffairsTabsBarProps> = ({
  activeTab,
  onChangeTab,
}) => {
  const tabs: { id: CurrentAffairsTab; label: string; icon: React.ReactNode }[] = [
    { id: 'analysis', label: "Today's Analysis", icon: <FileText className="w-4 h-4" /> },
    { id: 'concepts', label: 'Key Concepts', icon: <Layers className="w-4 h-4" /> },
    { id: 'practice', label: 'Practice MCQs', icon: <Target className="w-4 h-4" /> },
    { id: 'previous', label: 'Previous Days', icon: <Calendar className="w-4 h-4" /> },
    { id: 'compendium', label: 'Monthly Compendium', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'download', label: 'Download', icon: <Download className="w-4 h-4" /> },
  ];

  return (
    <div className="w-full overflow-x-auto pb-1 scrollbar-none">
      <div className="flex items-center gap-2.5 min-w-max p-1 bg-[#FAFBFD] rounded-2xl border border-[#DFE7F3]">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-150 cursor-pointer ${
                isActive
                  ? 'bg-[#145BE8] text-white shadow-xs shadow-[#145BE8]/25 scale-102'
                  : 'bg-white text-[#111B3A] border border-[#DFE7F3] hover:border-[#145BE8]/50 hover:bg-[#F0F5FF]'
              }`}
            >
              <span className={isActive ? 'text-white' : 'text-[#145BE8]'}>
                {tab.icon}
              </span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
