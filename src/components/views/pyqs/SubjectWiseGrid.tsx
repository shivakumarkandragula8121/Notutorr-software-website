import React from 'react';
import {
  Scroll,
  Castle,
  Clock,
  Globe2,
  TrendingUp,
  Palette,
  Landmark,
  Users,
  Scale,
  Compass,
  Mountain,
  MapPin,
  Leaf,
  Flame,
  Cpu,
  Shield,
  HelpCircle,
  Check,
} from 'lucide-react';
import { PYQ_SUBJECTS_LIST, PYQSubjectInfo } from '../../../services/pyqService';

interface SubjectWiseGridProps {
  selectedSubject: string | 'all';
  onSelectSubject: (subjectName: string | 'all') => void;
}

export const SubjectWiseGrid: React.FC<SubjectWiseGridProps> = ({
  selectedSubject,
  onSelectSubject,
}) => {
  const renderSubjectIcon = (iconName: string, color: string) => {
    const props = { className: 'w-4 h-4 shrink-0', style: { color } };
    switch (iconName) {
      case 'Scroll':
        return <Scroll {...props} />;
      case 'Castle':
        return <Castle {...props} />;
      case 'Clock':
        return <Clock {...props} />;
      case 'Globe2':
        return <Globe2 {...props} />;
      case 'TrendingUp':
        return <TrendingUp {...props} />;
      case 'Palette':
        return <Palette {...props} />;
      case 'Landmark':
        return <Landmark {...props} />;
      case 'Users':
        return <Users {...props} />;
      case 'Scale':
        return <Scale {...props} />;
      case 'Compass':
        return <Compass {...props} />;
      case 'Mountain':
        return <Mountain {...props} />;
      case 'MapPin':
        return <MapPin {...props} />;
      case 'Leaf':
        return <Leaf {...props} />;
      case 'Flame':
        return <Flame {...props} />;
      case 'Cpu':
        return <Cpu {...props} />;
      case 'Shield':
        return <Shield {...props} />;
      default:
        return <HelpCircle {...props} />;
    }
  };

  return (
    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#DFE7F3] shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F0F4FA] pb-3">
        <div>
          <h2 className="text-base sm:text-lg font-black text-[#111B3A] tracking-tight">
            Subject-wise PYQs
          </h2>
          <p className="text-xs text-[#68758B] mt-0.5">
            Click on any syllabus discipline to filter previous year questions in the right panel.
          </p>
        </div>

        {selectedSubject !== 'all' && (
          <button
            type="button"
            onClick={() => onSelectSubject('all')}
            className="text-xs font-bold text-[#145BE8] hover:underline self-start sm:self-auto cursor-pointer flex items-center gap-1"
          >
            <span>Show All Subjects</span>
          </button>
        )}
      </div>

      {/* 17 Subject Cards Responsive Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
        {PYQ_SUBJECTS_LIST.map((subject: PYQSubjectInfo) => {
          const isSelected =
            selectedSubject.toLowerCase() === subject.name.toLowerCase();

          return (
            <button
              key={subject.id}
              type="button"
              onClick={() =>
                onSelectSubject(isSelected ? 'all' : subject.name)
              }
              className={`group p-3 rounded-xl border text-left transition-all duration-200 cursor-pointer flex items-center gap-2.5 shadow-2xs hover:shadow-xs hover:-translate-y-0.5 ${
                isSelected
                  ? 'border-[#145BE8] bg-[#EEF5FF] ring-2 ring-[#145BE8]/20'
                  : 'border-[#DFE7F3] bg-white hover:border-[#145BE8]/60 hover:bg-[#FAFBFD]'
              }`}
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
                style={{ backgroundColor: subject.bgLight }}
              >
                {renderSubjectIcon(subject.iconName, subject.color)}
              </div>

              <div className="flex-1 min-w-0">
                <span
                  className={`text-xs font-bold truncate block transition-colors leading-tight ${
                    isSelected
                      ? 'text-[#145BE8]'
                      : 'text-[#111B3A] group-hover:text-[#145BE8]'
                  }`}
                >
                  {subject.name}
                </span>
                <span className="text-[10px] text-[#68758B] block mt-0.5">
                  UPSC CSE Bank
                </span>
              </div>

              {isSelected && (
                <div className="w-4 h-4 rounded-full bg-[#145BE8] text-white flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5" />
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
