import React, { useState } from 'react';
import { CoursePaper, CourseSubject } from '../../types/courses';
import { CourseStorageService } from '../../services/courseStorage';
import { CourseHomepage } from './CourseHomepage';
import { SubjectDetailPage } from './SubjectDetailPage';
import { LessonClassroom } from './LessonClassroom';
import { AdminCourseManager } from './AdminCourseManager';
import { Sparkles, ShieldCheck, X } from 'lucide-react';

interface CoursesModuleProps {
  initialCourseId?: string;
  userTier?: 'basic' | 'pro' | 'elite';
  onUpgradePlan?: () => void;
}

export const CoursesModule: React.FC<CoursesModuleProps> = ({
  initialCourseId,
  userTier = 'basic',
  onUpgradePlan,
}) => {
  // Navigation Level State
  // Default to 'classroom' (Level 3) to immediately display the 5-Section Digital Classroom Workspace
  const [currentLevel, setCurrentLevel] = useState<'home' | 'subject' | 'classroom'>('classroom');

  const [selectedPaperId, setSelectedPaperId] = useState<string>('paper-gs2');
  const [selectedSubject, setSelectedSubject] = useState<CourseSubject | null>(() => {
    return CourseStorageService.getSubjects()[0] || null;
  });
  const [selectedLessonId, setSelectedLessonId] = useState<string>('lesson-pol-101');

  // Admin Panel Modal
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  // Upgrade Modal State
  const [upgradeFeaturePrompt, setUpgradeFeaturePrompt] = useState<string | null>(null);

  // Handle Paper selection from Level 1
  const handleSelectPaper = (paperId: string) => {
    setSelectedPaperId(paperId);
    const subs = CourseStorageService.getSubjectsByPaper(paperId);
    if (subs.length > 0) {
      setSelectedSubject(subs[0]);
      setCurrentLevel('subject');
    } else {
      setCurrentLevel('classroom');
    }
  };

  // Handle Subject selection from Level 1
  const handleSelectSubject = (subject: CourseSubject) => {
    setSelectedPaperId(subject.paperId);
    setSelectedSubject(subject);
    setCurrentLevel('subject');
  };

  // Open Classroom directly (Level 3)
  const handleOpenClassroom = (paperId?: string, subjectId?: string, lessonId?: string) => {
    if (paperId) setSelectedPaperId(paperId);
    if (subjectId) {
      const s = CourseStorageService.getSubjectById(subjectId);
      if (s) setSelectedSubject(s);
    }
    if (lessonId) setSelectedLessonId(lessonId);
    setCurrentLevel('classroom');
  };

  return (
    <div className="w-full space-y-6">
      {/* LEVEL 1: COURSES HOMEPAGE */}
      {currentLevel === 'home' && (
        <CourseHomepage
          onSelectPaper={handleSelectPaper}
          onSelectSubject={handleSelectSubject}
          onOpenClassroom={handleOpenClassroom}
          onOpenAdminManager={() => setIsAdminOpen(true)}
        />
      )}

      {/* LEVEL 2: DEDICATED SUBJECT PAGE */}
      {currentLevel === 'subject' && selectedSubject && (
        <SubjectDetailPage
          subject={selectedSubject}
          onBack={() => setCurrentLevel('home')}
          onSelectLesson={(lessonId) => {
            setSelectedLessonId(lessonId);
            setCurrentLevel('classroom');
          }}
        />
      )}

      {/* LEVEL 3: 5-SECTION VIDEO LEARNING WORKSPACE */}
      {currentLevel === 'classroom' && (
        <LessonClassroom
          initialPaperId={selectedPaperId}
          initialSubjectId={selectedSubject?.id || 'subj-gs2-polity'}
          initialLessonId={selectedLessonId}
          userTier={userTier}
          onBackToCourseHome={() => setCurrentLevel('home')}
          onOpenAdminManager={() => setIsAdminOpen(true)}
          onRequireUpgrade={(featureName) => setUpgradeFeaturePrompt(featureName)}
        />
      )}

      {/* DYNAMIC ADMIN COURSE MANAGEMENT PANEL */}
      <AdminCourseManager
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        onRefreshData={() => {
          // Force rerender by re-fetching subject if needed
          if (selectedSubject) {
            const updated = CourseStorageService.getSubjectById(selectedSubject.id);
            if (updated) setSelectedSubject(updated);
          }
        }}
      />

      {/* UPGRADE PROMPT MODAL FOR BASIC TIER */}
      {upgradeFeaturePrompt && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none">
          <div className="bg-white rounded-2xl border border-[#E8EAF0] p-6 max-w-md w-full space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </span>
                <span className="text-xs font-bold text-[#2563EB] uppercase tracking-wide">
                  Pro Feature Restricted
                </span>
              </div>
              <button
                onClick={() => setUpgradeFeaturePrompt(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-[#202124] hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h3 className="text-base font-bold text-[#202124]">
              {upgradeFeaturePrompt}
            </h3>

            <p className="text-xs text-[#5F6368] leading-relaxed">
              Your active subscription (<strong>Basic Plan</strong>) permits online reading and watching lectures. Offline PDF handouts, text clipboard copying, and Mains evaluation require <strong>Pro</strong> or <strong>Elite</strong> membership.
            </p>

            <div className="bg-[#F8F9FA] p-3 rounded-xl border border-[#E8EAF0] space-y-1.5 text-xs">
              <div className="font-semibold text-[#202124] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Included with Pro Membership:
              </div>
              <ul className="text-[11px] text-[#5F6368] space-y-1 pl-5 list-disc">
                <li>High-resolution printable PDF lecture handouts</li>
                <li>Full clipboard copy and personal notes integration</li>
                <li>Unlimited Mains answer evaluation with model answer metrics</li>
                <li>Priority mentor query clearance within 2 hours</li>
              </ul>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setUpgradeFeaturePrompt(null)}
                className="px-3 py-1.5 rounded-lg border border-[#E8EAF0] text-xs font-semibold text-[#5F6368] hover:bg-slate-50"
              >
                Maybe Later
              </button>
              <button
                onClick={() => {
                  setUpgradeFeaturePrompt(null);
                  if (onUpgradePlan) onUpgradePlan();
                }}
                className="px-4 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 shadow-2xs"
              >
                Upgrade to Pro
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
