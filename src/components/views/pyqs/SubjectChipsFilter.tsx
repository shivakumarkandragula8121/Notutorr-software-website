import React from 'react';
import {
  Layers,
  Scroll,
  Palette,
  TrendingUp,
  Leaf,
  Mountain,
  Landmark,
  Compass,
  Clock,
  Cpu,
  Users,
  HelpCircle,
  Check,
} from 'lucide-react';

interface SubjectChipsFilterProps {
  selectedSubject: string;
  onSelectSubject: (subject: string) => void;
  subjectCounts: Record<string, number>;
  totalQuestions: number;
}

export const SubjectChipsFilter: React.FC<SubjectChipsFilterProps> = ({
  selectedSubject,
  onSelectSubject,
  subjectCounts,
  totalQuestions,
}) => {
  const chipSubjects = [
    { name: 'All Subjects', count: totalQuestions, icon: <Layers className="w-3.5 h-3.5" /> },
    { name: 'Indian Polity', count: subjectCounts['Indian Polity'] || 0, icon: <Landmark className="w-3.5 h-3.5" /> },
    { name: 'Economy', count: subjectCounts['Economy'] || 0, icon: <TrendingUp className="w-3.5 h-3.5" /> },
    { name: 'Environment and Ecology', count: subjectCounts['Environment and Ecology'] || 0, icon: <Leaf className="w-3.5 h-3.5" /> },
    { name: 'Geography', count: subjectCounts['Geography'] || 0, icon: <Mountain className="w-3.5 h-3.5" /> },
    { name: 'Science and Technology', count: subjectCounts['Science and Technology'] || 0, icon: <Cpu className="w-3.5 h-3.5" /> },
    { name: 'Modern History', count: subjectCounts['Modern History'] || 0, icon: <Clock className="w-3.5 h-3.5" /> },
    { name: 'Ancient History', count: subjectCounts['Ancient History'] || 0, icon: <Scroll className="w-3.5 h-3.5" /> },
    { name: 'Art and Culture', count: subjectCounts['Art and Culture'] || 0, icon: <Palette className="w-3.5 h-3.5" /> },
    { name: 'International Relations', count: subjectCounts['International Relations'] || 0, icon: <Compass className="w-3.5 h-3.5" /> },
    { name: 'Social Issues and Schemes', count: subjectCounts['Social Issues and Schemes'] || 0, icon: <Users className="w-3.5 h-3.5" /> },
    { name: 'Other', count: subjectCounts['Other'] || 0, icon: <HelpCircle className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#DFE7F3] shadow-xs space-y-3.5">
      <div className="flex items-center justify-between border-b border-[#F0F4FA] pb-3">
        <div>
          <h2 className="text-base sm:text-lg font-black text-[#111B3A] tracking-tight">
            PYQs with Detailed Answers
          </h2>
          <p className="text-xs text-[#68758B] mt-0.5">
            Filter questions by subject or browse the complete question bank.
          </p>
        </div>
      </div>

      {/* Multiple Rows of Rounded Rectangular Chips */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        {chipSubjects.map((chip) => {
          const isSelected = selectedSubject.toLowerCase() === chip.name.toLowerCase();

          return (
            <button
              key={chip.name}
              type="button"
              onClick={() => onSelectSubject(chip.name)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer shadow-2xs hover:shadow-xs ${
                isSelected
                  ? 'bg-[#EEF5FF] text-[#145BE8] border-2 border-[#145BE8] shadow-xs scale-102'
                  : 'bg-white text-[#111B3A] border border-[#DFE7F3] hover:border-[#145BE8]/60 hover:bg-[#FAFBFD]'
              }`}
            >
              <span className={isSelected ? 'text-[#145BE8]' : 'text-[#68758B]'}>
                {chip.icon}
              </span>
              <span>{chip.name}</span>
              <span
                className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md ${
                  isSelected
                    ? 'bg-[#145BE8] text-white'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                {chip.count}
              </span>
              {isSelected && <Check className="w-3.5 h-3.5 text-[#145BE8] shrink-0" />}
            </button>
          );
        })}
      </div>
    </div>
  );
};
