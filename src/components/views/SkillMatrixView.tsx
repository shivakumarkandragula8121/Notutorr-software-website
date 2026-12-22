import React, { useEffect, useState } from 'react';
import { Menu, Plus, X, Loader2, CheckCircle2 } from 'lucide-react';
import type {
  LearningPath,
  PracticeSession,
  SkillItem,
  SkillReminder,
  SkillResource,
} from '../../types/skillsWorkspace';
import {
  generateSuggestedMilestones,
  skillsService,
  type ExploreSkillCatalogItem,
} from '../../services/skillsService';
import { SkillsSidebar, type SkillsNavSection } from './skills/SkillsSidebar';
import { SkillsOverviewView } from './skills/SkillsOverviewView';
import { MySkillsLibraryView } from './skills/MySkillsLibraryView';
import { ExploreSkillsView } from './skills/ExploreSkillsView';
import { SkillDetailWorkspace } from './skills/SkillDetailWorkspace';
import { DailyPracticeView } from './skills/DailyPracticeView';
import { LearningPathsView } from './skills/LearningPathsView';
import { MyResourcesView } from './skills/MyResourcesView';
import { SkillsAnalyticsView } from './skills/SkillsAnalyticsView';
import { CreateSkillWizardModal } from './skills/CreateSkillWizardModal';
import { SkillsRemindersModal } from './skills/SkillsRemindersModal';
import { DeleteConfirmModal } from './skills/DeleteConfirmModal';

export const SkillMatrixView: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState('aspirant-current');
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [practiceSessions, setPracticeSessions] = useState<PracticeSession[]>([]);
  const [resources, setResources] = useState<SkillResource[]>([]);
  const [learningPaths, setLearningPaths] = useState<LearningPath[]>([]);
  const [reminders, setReminders] = useState<SkillReminder[]>([]);

  const [activeSection, setActiveSection] = useState<SkillsNavSection>('overview');
  const [activeSkillId, setActiveSkillId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<SkillItem | null>(null);
  const [wizardInitialName, setWizardInitialName] = useState<string | undefined>(undefined);
  const [isRemindersOpen, setIsRemindersOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({ isOpen: false, title: '', message: '', onConfirm: () => {} });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage((cur) => (cur === msg ? null : cur)), 2500);
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      const data = await skillsService.bootstrap();
      if (!mounted) return;
      setUserId(data.userId || 'aspirant-current');
      setSkills(data.skills);
      setPracticeSessions(data.practiceSessions);
      setResources(data.resources);
      setLearningPaths(data.learningPaths);
      setReminders(data.reminders);
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (loading) return;
    skillsService.saveLocalCache({
      userId,
      skills,
      practiceSessions,
      resources,
      learningPaths,
      reminders,
    });
  }, [userId, skills, practiceSessions, resources, learningPaths, reminders, loading]);

  // =========================================================================
  // HANDLERS
  // =========================================================================
  const handleSaveSkill = async (skill: SkillItem) => {
    const exists = skills.some((s) => s.id === skill.id);
    setSkills((prev) =>
      exists ? prev.map((s) => (s.id === skill.id ? skill : s)) : [skill, ...prev]
    );
    await skillsService.saveSkill(skill);
    showToast(exists ? 'Skill updated' : skill.isDraft ? 'Draft saved' : 'Skill created');
  };

  const handleAddCatalogSkill = async (item: ExploreSkillCatalogItem) => {
    const now = new Date().toISOString();
    const skillId = `sk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const milestones = generateSuggestedMilestones(skillId, item.name, item.category);
    const newSkill: SkillItem = {
      id: skillId,
      userId,
      name: item.name,
      description: item.description,
      category: item.category,
      icon: item.icon,
      whyLearn: '',
      currentLevel: 'Beginner',
      targetLevel: item.difficulty === 'Beginner' ? 'Intermediate' : 'Advanced',
      weeklyHours: 4,
      dailyMinutes: 30,
      learningObjective: item.description,
      status: 'not_started',
      progressPercent: 0,
      totalPracticeMinutes: 0,
      isArchived: false,
      isDraft: false,
      milestones,
      createdAt: now,
      updatedAt: now,
    };
    setSkills((prev) => [newSkill, ...prev]);
    await skillsService.saveSkill(newSkill);
    showToast(`${item.name} added to My Skills`);
  };

  const handleDuplicateSkill = async (skill: SkillItem) => {
    const now = new Date().toISOString();
    const newId = `sk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const copy: SkillItem = {
      ...skill,
      id: newId,
      name: `${skill.name} (Copy)`,
      progressPercent: 0,
      totalPracticeMinutes: 0,
      status: 'not_started',
      milestones: skill.milestones.map((m, i) => {
        const mId = `sm-${Date.now()}-${i}`;
        return {
          ...m,
          id: mId,
          skillId: newId,
          isCompleted: false,
          tasks: m.tasks.map((t, j) => ({
            ...t,
            id: `st-${Date.now()}-${i}-${j}`,
            milestoneId: mId,
            skillId: newId,
            isCompleted: false,
          })),
        };
      }),
      createdAt: now,
      updatedAt: now,
    };
    setSkills((prev) => [copy, ...prev]);
    await skillsService.saveSkill(copy);
    showToast('Skill duplicated');
  };

  const handleArchiveSkill = async (skillId: string) => {
    const target = skills.find((s) => s.id === skillId);
    if (!target) return;
    const updated = { ...target, isArchived: !target.isArchived, updatedAt: new Date().toISOString() };
    setSkills((prev) => prev.map((s) => (s.id === skillId ? updated : s)));
    await skillsService.saveSkill(updated);
    showToast(updated.isArchived ? 'Skill archived' : 'Skill restored');
  };

  const handleDeleteSkill = (skillId: string) => {
    setConfirmState({
      isOpen: true,
      title: 'Delete Skill?',
      message: 'This will permanently delete this skill, its milestones, and its practice history.',
      onConfirm: async () => {
        setSkills((prev) => prev.filter((s) => s.id !== skillId));
        setPracticeSessions((prev) => prev.filter((p) => p.skillId !== skillId));
        if (activeSkillId === skillId) setActiveSkillId(null);
        await skillsService.deleteSkill(skillId);
        showToast('Skill deleted');
      },
    });
  };

  const handleLogPractice = async (session: PracticeSession) => {
    setPracticeSessions((prev) => [session, ...prev]);
    setSkills((prev) =>
      prev.map((s) => {
        if (s.id !== session.skillId) return s;
        return {
          ...s,
          totalPracticeMinutes: s.totalPracticeMinutes + session.durationMinutes,
          lastPracticedAt: session.createdAt,
          status: s.status === 'not_started' ? 'in_progress' : s.status,
          updatedAt: new Date().toISOString(),
        };
      })
    );
    await skillsService.logPractice(session);
    showToast('Practice session logged');
  };

  const handleSaveResource = async (res: SkillResource) => {
    setResources((prev) => [res, ...prev.filter((r) => r.id !== res.id)]);
    await skillsService.saveResource(res);
    showToast('Resource saved');
  };

  const handleDeleteResource = (resId: string) => {
    setConfirmState({
      isOpen: true,
      title: 'Remove Resource?',
      message: 'Are you sure you want to remove this resource?',
      onConfirm: async () => {
        setResources((prev) => prev.filter((r) => r.id !== resId));
        await skillsService.deleteResource(resId);
        showToast('Resource removed');
      },
    });
  };

  const handleSavePath = async (lp: LearningPath) => {
    const exists = learningPaths.some((p) => p.id === lp.id);
    setLearningPaths((prev) =>
      exists ? prev.map((p) => (p.id === lp.id ? lp : p)) : [lp, ...prev]
    );
    await skillsService.saveLearningPath(lp);
    showToast(exists ? 'Learning path updated' : 'Learning path created');
  };

  const handleDeletePath = (pathId: string) => {
    setConfirmState({
      isOpen: true,
      title: 'Delete Learning Path?',
      message: 'This removes the roadmap grouping (your individual skills remain intact).',
      onConfirm: async () => {
        setLearningPaths((prev) => prev.filter((p) => p.id !== pathId));
        await skillsService.deleteLearningPath(pathId);
        showToast('Learning path deleted');
      },
    });
  };

  const handleSaveReminder = async (rm: SkillReminder) => {
    const exists = reminders.some((r) => r.id === rm.id);
    setReminders((prev) =>
      exists ? prev.map((r) => (r.id === rm.id ? rm : r)) : [rm, ...prev]
    );
    await skillsService.saveReminder(rm);
  };

  const handleDeleteReminder = async (id: string) => {
    setReminders((prev) => prev.filter((r) => r.id !== id));
    await skillsService.deleteReminder(id);
  };

  const handleDismissReminder = async (id: string) => {
    const target = reminders.find((r) => r.id === id);
    if (!target) return;
    const updated = { ...target, isDismissed: true };
    setReminders((prev) => prev.map((r) => (r.id === id ? updated : r)));
    await skillsService.saveReminder(updated);
  };

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-transparent text-[#A6B1C2] gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-[#3294FF]" />
        <span className="text-xs font-semibold">Loading Skill Development Workspace...</span>
      </div>
    );
  }

  const activeSkill = activeSkillId ? skills.find((s) => s.id === activeSkillId) || null : null;
  const activeReminderCount = reminders.filter((r) => r.isEnabled && !r.isDismissed).length;

  return (
    <div className="w-full h-full flex flex-col md:flex-row overflow-hidden bg-transparent text-[#F4F7FC] relative">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 border-b border-[#293A52] bg-[#101319] shrink-0">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="p-2 rounded-xl bg-[#141B26] border border-[#293A52] text-[#F4F7FC]"
        >
          <Menu className="w-4 h-4" />
        </button>
        <span className="text-sm font-bold text-[#F4F7FC]">Skill Workspace</span>
        <button
          type="button"
          onClick={() => {
            setEditingSkill(null);
            setWizardInitialName(undefined);
            setIsWizardOpen(true);
          }}
          className="p-2 rounded-xl bg-[#1677F8] text-white"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex h-full shrink-0">
        <SkillsSidebar
          activeSection={activeSection}
          onSelectSection={(sec) => {
            setActiveSkillId(null);
            setActiveSection(sec);
          }}
          onCreateSkill={() => {
            setEditingSkill(null);
            setWizardInitialName(undefined);
            setIsWizardOpen(true);
          }}
          activeReminderCount={activeReminderCount}
          onOpenReminders={() => setIsRemindersOpen(true)}
        />
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden bg-black/60 backdrop-blur-xs flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="relative h-full" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-3 right-3 z-10 w-7 h-7 rounded-lg bg-[#141B26] text-[#A6B1C2] flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
            <SkillsSidebar
              activeSection={activeSection}
              onSelectSection={(sec) => {
                setActiveSkillId(null);
                setActiveSection(sec);
                setMobileMenuOpen(false);
              }}
              onCreateSkill={() => {
                setEditingSkill(null);
                setWizardInitialName(undefined);
                setIsWizardOpen(true);
                setMobileMenuOpen(false);
              }}
              activeReminderCount={activeReminderCount}
              onOpenReminders={() => {
                setIsRemindersOpen(true);
                setMobileMenuOpen(false);
              }}
            />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {activeSkill ? (
          <SkillDetailWorkspace
            skill={activeSkill}
            practiceSessions={practiceSessions}
            resources={resources}
            onBack={() => setActiveSkillId(null)}
            onEditSkill={() => {
              setEditingSkill(activeSkill);
              setIsWizardOpen(true);
            }}
            onUpdateSkill={handleSaveSkill}
            onLogPractice={handleLogPractice}
            onSaveResource={handleSaveResource}
            onDeleteResource={handleDeleteResource}
          />
        ) : (
          <>
            {activeSection === 'overview' && (
              <SkillsOverviewView
                skills={skills}
                practiceSessions={practiceSessions}
                reminders={reminders}
                onCreateSkill={() => {
                  setEditingSkill(null);
                  setWizardInitialName(undefined);
                  setIsWizardOpen(true);
                }}
                onExploreSkills={() => setActiveSection('explore')}
                onOpenSkill={(id) => setActiveSkillId(id)}
                onGoToMySkills={() => setActiveSection('my-skills')}
                onGoToPractice={() => setActiveSection('practice')}
                onDismissReminder={handleDismissReminder}
              />
            )}

            {activeSection === 'my-skills' && (
              <MySkillsLibraryView
                skills={skills}
                onCreateSkill={() => {
                  setEditingSkill(null);
                  setWizardInitialName(undefined);
                  setIsWizardOpen(true);
                }}
                onOpenSkill={(id) => setActiveSkillId(id)}
                onEditSkill={(sk) => {
                  setEditingSkill(sk);
                  setIsWizardOpen(true);
                }}
                onDuplicateSkill={handleDuplicateSkill}
                onArchiveSkill={handleArchiveSkill}
                onDeleteSkill={handleDeleteSkill}
              />
            )}

            {activeSection === 'explore' && (
              <ExploreSkillsView
                existingSkills={skills}
                onAddCatalogSkill={handleAddCatalogSkill}
                onCreateCustomSkill={(initialName) => {
                  setEditingSkill(null);
                  setWizardInitialName(initialName);
                  setIsWizardOpen(true);
                }}
              />
            )}

            {activeSection === 'paths' && (
              <LearningPathsView
                paths={learningPaths}
                skills={skills}
                userId={userId}
                onSavePath={handleSavePath}
                onDeletePath={handleDeletePath}
                onOpenSkill={(id) => setActiveSkillId(id)}
              />
            )}

            {activeSection === 'practice' && (
              <DailyPracticeView
                skills={skills}
                practiceSessions={practiceSessions}
                userId={userId}
                onLogPractice={handleLogPractice}
              />
            )}

            {activeSection === 'resources' && (
              <MyResourcesView
                resources={resources}
                skills={skills}
                userId={userId}
                onSaveResource={handleSaveResource}
                onDeleteResource={handleDeleteResource}
              />
            )}

            {activeSection === 'analytics' && (
              <SkillsAnalyticsView
                skills={skills}
                practiceSessions={practiceSessions}
              />
            )}
          </>
        )}
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-[#172235] border border-[#1677F8] text-xs font-bold text-[#F4F7FC] shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#2DD4BF]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Modals */}
      <CreateSkillWizardModal
        isOpen={isWizardOpen}
        onClose={() => {
          setIsWizardOpen(false);
          setEditingSkill(null);
          setWizardInitialName(undefined);
        }}
        userId={userId}
        editingSkill={editingSkill}
        initialName={wizardInitialName}
        onSaveSkill={handleSaveSkill}
      />

      <SkillsRemindersModal
        isOpen={isRemindersOpen}
        onClose={() => setIsRemindersOpen(false)}
        reminders={reminders}
        skills={skills}
        userId={userId}
        onSaveReminder={handleSaveReminder}
        onDeleteReminder={handleDeleteReminder}
      />

      <DeleteConfirmModal
        isOpen={confirmState.isOpen}
        onClose={() => setConfirmState((s) => ({ ...s, isOpen: false }))}
        onConfirm={confirmState.onConfirm}
        title={confirmState.title}
        message={confirmState.message}
      />
    </div>
  );
};
