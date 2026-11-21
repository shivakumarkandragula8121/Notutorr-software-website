import React from 'react';
import { CheckSquare, FileText } from 'lucide-react';
import { ExamStage } from '../../../services/pyqService';

interface PrelimsMainsToggleProps {
  activeStage: ExamStage;
  onChangeStage: (stage: ExamStage) => void;
}

export const PrelimsMainsToggle: React.FC<PrelimsMainsToggleProps> = ({
  activeStage,
  onChangeStage,
}) => {
  return (
    <div className="flex items-center justify-center gap-3 pt-1 pb-2">
      <button
        type="button"
        onClick={() => onChangeStage('PRELIMS')}
        className={`inline-flex items-center gap-2 px-7 py-2.5 rounded-full text-xs sm:text-sm font-extrabold uppercase tracking-wider transition-all duration-200 cursor-pointer shadow-xs ${
          activeStage === 'PRELIMS'
            ? 'bg-[#145BE8] text-white shadow-md shadow-[#145BE8]/25 scale-105'
            : 'bg-white text-[#145BE8] border-2 border-[#145BE8] hover:bg-[#EEF5FF]'
        }`}
      >
        <CheckSquare className="w-4 h-4" />
        <span>PRELIMS</span>
      </button>

      <button
        type="button"
        onClick={() => onChangeStage('MAINS')}
        className={`inline-flex items-center gap-2 px-7 py-2.5 rounded-full text-xs sm:text-sm font-extrabold uppercase tracking-wider transition-all duration-200 cursor-pointer shadow-xs ${
          activeStage === 'MAINS'
            ? 'bg-[#145BE8] text-white shadow-md shadow-[#145BE8]/25 scale-105'
            : 'bg-white text-[#145BE8] border-2 border-[#145BE8] hover:bg-[#EEF5FF]'
        }`}
      >
        <FileText className="w-4 h-4" />
        <span>MAINS</span>
      </button>
    </div>
  );
};
