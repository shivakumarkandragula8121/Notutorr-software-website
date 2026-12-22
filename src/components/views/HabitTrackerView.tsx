import React, { useEffect, useMemo, useState } from 'react';
import { Menu, Plus, X, Loader2, CheckCircle2 } from 'lucide-react';
import type {
  HabitCategoryItem,
  HabitLog,
  HabitRecord,
  HabitSettings,
} from '../../types/habitsWorkspace';
import {
  DEFAULT_HABIT_CATEGORIES,
  getLocalDateStr,
  habitsService,
  type HabitLibraryTemplate,
} from '../../services/habitsService';
import { HabitsSidebar, type HabitsNavSection } from './habits/HabitsSidebar';
import { HabitsOverviewView } from './habits/HabitsOverviewView';
import { MyHabitsView } from './habits/MyHabitsView';
import { HabitCalendarView } from './habits/HabitCalendarView';
import { HabitDetailWorkspace } from './habits/HabitDetailWorkspace';
import { HabitAnalyticsView } from './habits/HabitAnalyticsView';
import { HabitLibraryView } from './habits/HabitLibraryView';
import { HabitSettingsView } from './habits/HabitSettingsView';
import { CreateHabitWizardModal } from './habits/CreateHabitWizardModal';
import { DeleteConfirmModal } from './skills/DeleteConfirmModal';

interface HabitTrackerViewProps {
  onSyncWithHome?: (habitsSummary: any[]) => void;
}

export const HabitTrackerView: React.FC<HabitTrackerViewProps> = ({ onSyncWithHome }) => {
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState('aspirant-current');
  const [habits, setHabits] = useState<HabitRecord[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [customCategories, setCustomCategories] = useState<HabitCategoryItem[]>([]);
  const [settings, setSettings] = useState<HabitSettings>({
    userId: 'aspirant-current',
    dailyRemindersEnabled: true,
    notificationsEnabled: true,
    weekStart: 'monday',
    defaultView: 'overview',
    showRestDays: true,
  });

  const [activeSection, setActiveSection] = useState<HabitsNavSection>('overview');
  const [selectedDateStr, setSelectedDateStr] = useState<string>(() => getLocalDateStr());
  const [detailHabitId, setDetailHabitId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<HabitRecord | null>(null);
  const [templatePreset, setTemplatePreset] = useState<HabitLibraryTemplate | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({ isOpen: false, title: '', message: '', onConfirm: () => {} });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage((c) => (c === msg ? null : c)), 2500);
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      const data = await habitsService.bootstrap();
      if (!mounted) return;
      setUserId(data.userId || 'aspirant-current');
      setHabits(data.habits);
      setLogs(data.logs);
      setCustomCategories(data.categories);
      setSettings(data.settings);
      if (data.settings.defaultView === 'my-habits') setActiveSection('my-habits');
      else if (data.settings.defaultView === 'calendar') setActiveSection('calendar');
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (loading) return;
    habitsService.saveLocalCache({
      userId,
      habits,
      logs,
      categories: customCategories,
      settings,
    });
    if (onSyncWithHome) {
      const today = getLocalDateStr();
      onSyncWithHome(
        habits
          .filter((h) => h.status === 'active')
          .map((h) => {
            const log = logs.find((l) => l.habitId === h.id && l.logDate === today);
            return {
              id: h.id,
              name: h.name,
              completed: log?.status === 'completed',
            };
          })
      );
    }
  }, [userId, habits, logs, customCategories, settings, loading, onSyncWithHome]);

  const allCategories = useMemo(() => {
    const set = new Set(DEFAULT_HABIT_CATEGORIES);
    for (const c of customCategories) set.add(c.name);
    for (const h of habits) set.add(h.category);
    return Array.from(set);
  }, [customCategories, habits]);

  // =========================================================================
  // HANDLERS
  // =========================================================================
  const handleSaveHabit = async (habit: HabitRecord) => {
    const prevHabits = habits;
    const exists = habits.some((h) => h.id === habit.id);
    setHabits((prev) =>
      exists ? prev.map((h) => (h.id === habit.id ? habit : h)) : [habit, ...prev]
    );
    const ok = await habitsService.saveHabit(habit);
    if (!ok && navigator.onLine) {
      setHabits(prevHabits);
      showToast('Could not save habit');
      return;
    }
    showToast(exists ? 'Habit updated' : 'Habit created');
  };

  const handleToggleComplete = async (habit: HabitRecord, dateStr: string) => {
    const existing = logs.find((l) => l.habitId === habit.id && l.logDate === dateStr);
    const prevLogs = logs;

    if (existing && existing.status === 'completed') {
      setLogs((prev) => prev.filter((l) => !(l.habitId === habit.id && l.logDate === dateStr)));
      const ok = await habitsService.removeLog(habit.id, dateStr);
      if (!ok && navigator.onLine) setLogs(prevLogs);
      return;
    }

    const now = new Date().toISOString();
    const nextLog: HabitLog = {
      id: existing?.id || `hl-${Date.now()}`,
      habitId: habit.id,
      userId,
      logDate: dateStr,
      status: 'completed',
      targetValueSnapshot: habit.targetValue,
      actualValue: habit.targetValue,
      completionPercentage: 100,
      notes: existing?.notes || '',
      completedAt: now,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    setLogs((prev) => [
      nextLog,
      ...prev.filter((l) => !(l.habitId === habit.id && l.logDate === dateStr)),
    ]);
    await habitsService.upsertLog(nextLog);
    showToast(`${habit.name} completed`);
  };

  const handleRecordPartial = async (
    habit: HabitRecord,
    dateStr: string,
    actualValue: number
  ) => {
    const existing = logs.find((l) => l.habitId === habit.id && l.logDate === dateStr);
    const target = Math.max(1, habit.targetValue);
    const pct = Math.min(100, Math.round((actualValue / target) * 100));
    const status = pct >= 100 ? 'completed' : 'partial';
    const now = new Date().toISOString();
    const nextLog: HabitLog = {
      id: existing?.id || `hl-${Date.now()}`,
      habitId: habit.id,
      userId,
      logDate: dateStr,
      status,
      targetValueSnapshot: target,
      actualValue,
      completionPercentage: pct,
      notes: existing?.notes || '',
      completedAt: status === 'completed' ? now : undefined,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    setLogs((prev) => [
      nextLog,
      ...prev.filter((l) => !(l.habitId === habit.id && l.logDate === dateStr)),
    ]);
    await habitsService.upsertLog(nextLog);
    showToast(`Logged ${actualValue} ${habit.targetUnit} (${pct}%)`);
  };

  const handleSkipHabit = async (habit: HabitRecord, dateStr: string) => {
    const existing = logs.find((l) => l.habitId === habit.id && l.logDate === dateStr);
    const now = new Date().toISOString();
    const nextLog: HabitLog = {
      id: existing?.id || `hl-${Date.now()}`,
      habitId: habit.id,
      userId,
      logDate: dateStr,
      status: 'skipped',
      targetValueSnapshot: habit.targetValue,
      actualValue: 0,
      completionPercentage: 0,
      notes: existing?.notes || '',
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    setLogs((prev) => [
      nextLog,
      ...prev.filter((l) => !(l.habitId === habit.id && l.logDate === dateStr)),
    ]);
    await habitsService.upsertLog(nextLog);
    showToast(`${habit.name} skipped for ${dateStr}`);
  };

  const handleTogglePause = async (habitId: string) => {
    const target = habits.find((h) => h.id === habitId);
    if (!target) return;
    const nextStatus = target.status === 'paused' ? 'active' : 'paused';
    const updated = { ...target, status: nextStatus, updatedAt: new Date().toISOString() } as HabitRecord;
    setHabits((prev) => prev.map((h) => (h.id === habitId ? updated : h)));
    await habitsService.saveHabit(updated);
    showToast(nextStatus === 'paused' ? 'Habit paused' : 'Habit resumed');
  };

  const handleArchiveHabit = async (habitId: string) => {
    const target = habits.find((h) => h.id === habitId);
    if (!target) return;
    const nextStatus = target.status === 'archived' ? 'active' : 'archived';
    const updated = { ...target, status: nextStatus, updatedAt: new Date().toISOString() } as HabitRecord;
    setHabits((prev) => prev.map((h) => (h.id === habitId ? updated : h)));
    if (detailHabitId === habitId && nextStatus === 'archived') setDetailHabitId(null);
    await habitsService.saveHabit(updated);
    showToast(nextStatus === 'archived' ? 'Habit archived (history preserved)' : 'Habit restored');
  };

  const handleDeleteHabit = (habitId: string) => {
    setConfirmState({
      isOpen: true,
      title: 'Delete Habit?',
      message: 'This will permanently delete this habit and its logs.',
      onConfirm: async () => {
        setHabits((prev) => prev.filter((h) => h.id !== habitId));
        setLogs((prev) => prev.filter((l) => l.habitId !== habitId));
        if (detailHabitId === habitId) setDetailHabitId(null);
        await habitsService.deleteHabit(habitId);
        showToast('Habit deleted');
      },
    });
  };

  const handleCreateCategory = async (name: string) => {
    const item: HabitCategoryItem = {
      id: `hc-${Date.now()}`,
      userId,
      name,
      icon: '📌',
    };
    setCustomCategories((prev) => [...prev, item]);
    await habitsService.createCategory(item);
  };

  const handleSaveSettings = async (next: HabitSettings) => {
    setSettings(next);
    await habitsService.saveSettings(next);
    showToast('Settings saved');
  };

  const handleExportData = () => {
    const blob = new Blob(
      [JSON.stringify({ exportedAt: new Date().toISOString(), habits, logs, settings }, null, 2)],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `notutorr-habits-backup-${getLocalDateStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-transparent text-[#A6B1C2] gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-[#2DD4BF]" />
        <span className="text-xs font-semibold">Loading Habit Tracker...</span>
      </div>
    );
  }

  const detailHabit = detailHabitId ? habits.find((h) => h.id === detailHabitId) || null : null;
  const activeCount = habits.filter((h) => h.status === 'active').length;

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
        <span className="text-sm font-bold text-[#F4F7FC]">Notutorr Habits</span>
        <button
          type="button"
          onClick={() => {
            setEditingHabit(null);
            setTemplatePreset(null);
            setIsWizardOpen(true);
          }}
          className="p-2 rounded-xl bg-[#1677F8] text-white"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex h-full shrink-0">
        <HabitsSidebar
          activeSection={activeSection}
          onSelectSection={(sec) => {
            setDetailHabitId(null);
            setActiveSection(sec);
          }}
          onCreateHabit={() => {
            setEditingHabit(null);
            setTemplatePreset(null);
            setIsWizardOpen(true);
          }}
          activeCount={activeCount}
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
            <HabitsSidebar
              activeSection={activeSection}
              onSelectSection={(sec) => {
                setDetailHabitId(null);
                setActiveSection(sec);
                setMobileMenuOpen(false);
              }}
              onCreateHabit={() => {
                setEditingHabit(null);
                setTemplatePreset(null);
                setIsWizardOpen(true);
                setMobileMenuOpen(false);
              }}
              activeCount={activeCount}
            />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {detailHabit ? (
          <HabitDetailWorkspace
            habit={detailHabit}
            logs={logs}
            onBack={() => setDetailHabitId(null)}
            onEditHabit={() => {
              setEditingHabit(detailHabit);
              setTemplatePreset(null);
              setIsWizardOpen(true);
            }}
            onUpdateHabit={handleSaveHabit}
            onTogglePause={() => handleTogglePause(detailHabit.id)}
            onArchiveHabit={() => handleArchiveHabit(detailHabit.id)}
            onDeleteHabit={() => handleDeleteHabit(detailHabit.id)}
          />
        ) : (
          <>
            {activeSection === 'overview' && (
              <HabitsOverviewView
                habits={habits}
                logs={logs}
                selectedDateStr={selectedDateStr}
                onSelectDateStr={setSelectedDateStr}
                onCreateHabit={() => {
                  setEditingHabit(null);
                  setTemplatePreset(null);
                  setIsWizardOpen(true);
                }}
                onExploreLibrary={() => setActiveSection('library')}
                onOpenCalendar={() => setActiveSection('calendar')}
                onToggleComplete={handleToggleComplete}
                onRecordPartial={handleRecordPartial}
                onSkipHabit={handleSkipHabit}
                onEditHabit={(h) => {
                  setEditingHabit(h);
                  setTemplatePreset(null);
                  setIsWizardOpen(true);
                }}
                onViewDetails={(id) => setDetailHabitId(id)}
                onPauseHabit={handleTogglePause}
                onArchiveHabit={handleArchiveHabit}
                onDeleteHabit={handleDeleteHabit}
              />
            )}

            {activeSection === 'my-habits' && (
              <MyHabitsView
                habits={habits}
                logs={logs}
                categories={allCategories}
                onCreateHabit={() => {
                  setEditingHabit(null);
                  setTemplatePreset(null);
                  setIsWizardOpen(true);
                }}
                onOpenHabit={(id) => setDetailHabitId(id)}
                onEditHabit={(h) => {
                  setEditingHabit(h);
                  setTemplatePreset(null);
                  setIsWizardOpen(true);
                }}
                onTogglePause={handleTogglePause}
                onArchiveHabit={handleArchiveHabit}
                onDeleteHabit={handleDeleteHabit}
              />
            )}

            {activeSection === 'calendar' && (
              <HabitCalendarView
                habits={habits}
                logs={logs}
                selectedDateStr={selectedDateStr}
                onSelectDateStr={setSelectedDateStr}
                onOpenHabit={(id) => setDetailHabitId(id)}
              />
            )}

            {activeSection === 'analytics' && (
              <HabitAnalyticsView habits={habits} logs={logs} />
            )}

            {activeSection === 'library' && (
              <HabitLibraryView
                onSelectTemplate={(tpl) => {
                  setEditingHabit(null);
                  setTemplatePreset(tpl);
                  setIsWizardOpen(true);
                }}
              />
            )}

            {activeSection === 'settings' && (
              <HabitSettingsView
                settings={settings}
                onSaveSettings={handleSaveSettings}
                onExportData={handleExportData}
              />
            )}
          </>
        )}
      </div>

      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-[#172235] border border-[#1677F8] text-xs font-bold text-[#F4F7FC] shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#2DD4BF]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Creation / Edit Wizard */}
      <CreateHabitWizardModal
        isOpen={isWizardOpen}
        onClose={() => {
          setIsWizardOpen(false);
          setEditingHabit(null);
          setTemplatePreset(null);
        }}
        userId={userId}
        categories={allCategories}
        onCreateCategory={handleCreateCategory}
        editingHabit={editingHabit}
        templatePreset={templatePreset}
        onSaveHabit={handleSaveHabit}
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
