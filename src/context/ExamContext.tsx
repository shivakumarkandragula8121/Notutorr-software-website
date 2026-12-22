import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  CombinedExamPair,
  EXAM_WORKSPACES,
  ExamId,
  ExamPreferences,
  ExamWorkspaceMeta,
  PreparationMode,
  normalizeExamId,
  resolveExamPreferencesFromTarget,
} from '../types/examination';
import { apiClient } from '../services/apiClient';
import {
  EXAM_CATALOG_UPDATED_EVENT,
  ManagedExam,
  fetchPublicExamCatalog,
  getCachedEnabledExamsSync,
  getCachedExamCatalogSync,
  toExamWorkspaceMeta,
} from '../services/examCatalogService';

const EXAM_STORAGE_KEY = 'notutorr_exam_context_v1';

const DEFAULT_PREFS: ExamPreferences = {
  activeExam: 'UPSC_CSE',
  prepMode: 'single',
  enrolledExams: ['UPSC_CSE'],
};

function loadInitialPreferences(): ExamPreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = localStorage.getItem(EXAM_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.activeExam) {
        const activeExam = normalizeExamId(parsed.activeExam);
        return {
          activeExam,
          prepMode: 'single',
          enrolledExams: [activeExam],
        };
      }
    }
    const profileRaw = localStorage.getItem('notutorr_user_profile');
    if (profileRaw) {
      const profile = JSON.parse(profileRaw);
      if (profile?.targetExam) {
        return resolveExamPreferencesFromTarget(profile.targetExam);
      }
    }
  } catch {
    // ignore invalid local storage
  }
  return DEFAULT_PREFS;
}

interface ExamContextValue {
  activeExam: ExamId;
  activeMeta: ExamWorkspaceMeta;
  availableExams: ManagedExam[];
  allCatalogExams: ManagedExam[];
  prepMode: PreparationMode;
  combinedPair?: CombinedExamPair;
  secondaryExam?: ExamId;
  enrolledExams: ExamId[];
  isSwitchingExam: boolean;
  switchExam: (examId: ExamId, keepCombinedIfApplicable?: boolean) => void;
  setCombinedMode: (pair: CombinedExamPair, focusExam?: ExamId) => void;
  exitCombinedMode: (focusExam?: ExamId) => void;
  toggleWorkspaceEnrollment: (examId: ExamId) => void;
  syncFromServerPreferences: (prefs?: Partial<ExamPreferences> | null, targetExam?: string) => void;
  refreshExamCatalog: () => Promise<void>;
}

const ExamContext = createContext<ExamContextValue | null>(null);

export const ExamProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [prefs, setPrefs] = useState<ExamPreferences>(() => loadInitialPreferences());
  const [availableExams, setAvailableExams] = useState<ManagedExam[]>(() => getCachedEnabledExamsSync());
  const [allCatalogExams, setAllCatalogExams] = useState<ManagedExam[]>(() => getCachedExamCatalogSync());
  const [isSwitchingExam, setIsSwitchingExam] = useState(false);
  const switchTimerRef = useRef<number | null>(null);

  const refreshExamCatalog = useCallback(async () => {
    const res = await fetchPublicExamCatalog();
    setAvailableExams(res.enabledExams);
    setAllCatalogExams(res.allExams);
  }, []);

  useEffect(() => {
    refreshExamCatalog().catch(() => {});
    const onCatalogUpdated = () => {
      setAvailableExams(getCachedEnabledExamsSync());
      setAllCatalogExams(getCachedExamCatalogSync());
    };
    const onAdminUpdated = () => {
      refreshExamCatalog().catch(() => {});
    };
    window.addEventListener(EXAM_CATALOG_UPDATED_EVENT, onCatalogUpdated);
    window.addEventListener('notutorr:admin_updated', onAdminUpdated);
    return () => {
      window.removeEventListener(EXAM_CATALOG_UPDATED_EVENT, onCatalogUpdated);
      window.removeEventListener('notutorr:admin_updated', onAdminUpdated);
    };
  }, [refreshExamCatalog]);

  const persistAndBroadcast = useCallback((next: ExamPreferences, syncBackend = true) => {
    const withTimestamp = { ...next, updatedAt: new Date().toISOString() };
    setPrefs(withTimestamp);
    try {
      localStorage.setItem(EXAM_STORAGE_KEY, JSON.stringify(withTimestamp));
      window.dispatchEvent(new CustomEvent('notutorr:exam_changed', { detail: withTimestamp }));
    } catch {
      // ignore storage errors
    }
    if (syncBackend && typeof window !== 'undefined' && localStorage.getItem('notutorr_student_token')) {
      apiClient.put('/student/exam-preferences', withTimestamp).catch(() => {});
    }
  }, []);

  const triggerSubtleTransition = useCallback(() => {
    setIsSwitchingExam(true);
    if (switchTimerRef.current) window.clearTimeout(switchTimerRef.current);
    switchTimerRef.current = window.setTimeout(() => setIsSwitchingExam(false), 280);
  }, []);

  useEffect(() => {
    return () => {
      if (switchTimerRef.current) window.clearTimeout(switchTimerRef.current);
    };
  }, []);

  const switchExam = useCallback(
    (examId: ExamId, _keepCombinedIfApplicable = false) => {
      const normalized = normalizeExamId(examId);
      triggerSubtleTransition();
      setPrefs(() => {
        const next: ExamPreferences = {
          activeExam: normalized,
          prepMode: 'single',
          enrolledExams: [normalized],
        };
        const withTs = { ...next, updatedAt: new Date().toISOString() };
        try {
          localStorage.setItem(EXAM_STORAGE_KEY, JSON.stringify(withTs));
          window.dispatchEvent(new CustomEvent('notutorr:exam_changed', { detail: withTs }));
        } catch {}
        if (typeof window !== 'undefined' && localStorage.getItem('notutorr_student_token')) {
          apiClient.put('/student/exam-preferences', withTs).catch(() => {});
        }
        return withTs;
      });
    },
    [triggerSubtleTransition]
  );

  const setCombinedMode = useCallback(
    (_pair: CombinedExamPair, focusExam?: ExamId) => {
      switchExam(focusExam || prefs.activeExam);
    },
    [prefs.activeExam, switchExam]
  );

  const exitCombinedMode = useCallback(
    (focusExam?: ExamId) => {
      switchExam(focusExam || prefs.activeExam);
    },
    [prefs.activeExam, switchExam]
  );

  const toggleWorkspaceEnrollment = useCallback(
    (examId: ExamId) => {
      const normalized = normalizeExamId(examId);
      setPrefs((prev) => {
        const has = prev.enrolledExams.includes(normalized);
        if (has && prev.enrolledExams.length <= 1) return prev;
        let nextEnrolled = has
          ? prev.enrolledExams.filter((id) => id !== normalized)
          : [...prev.enrolledExams, normalized];
        let nextActive = prev.activeExam;
        if (has && prev.activeExam === normalized) {
          nextActive = nextEnrolled[0] || 'UPSC_CSE';
        }
        const next: ExamPreferences = {
          ...prev,
          activeExam: nextActive,
          enrolledExams: nextEnrolled,
        };
        const withTs = { ...next, updatedAt: new Date().toISOString() };
        try {
          localStorage.setItem(EXAM_STORAGE_KEY, JSON.stringify(withTs));
          window.dispatchEvent(new CustomEvent('notutorr:exam_changed', { detail: withTs }));
        } catch {}
        if (typeof window !== 'undefined' && localStorage.getItem('notutorr_student_token')) {
          apiClient.put('/student/exam-preferences', withTs).catch(() => {});
        }
        return withTs;
      });
    },
    []
  );

  const syncFromServerPreferences = useCallback(
    (serverPrefs?: Partial<ExamPreferences> | null, targetExam?: string) => {
      try {
        if (serverPrefs && serverPrefs.activeExam) {
          const activeExam = normalizeExamId(serverPrefs.activeExam);
          persistAndBroadcast(
            {
              activeExam,
              prepMode: 'single',
              enrolledExams: [activeExam],
            },
            false
          );
          return;
        }
        if (targetExam && targetExam.trim()) {
          persistAndBroadcast(resolveExamPreferencesFromTarget(targetExam), false);
        }
      } catch {
        // ignore
      }
    },
    [persistAndBroadcast]
  );

  const matchedCatalogRecord = allCatalogExams.find(
    (e) => e.id === prefs.activeExam || e.code.toUpperCase() === String(prefs.activeExam).toUpperCase()
  );
  const resolvedMeta: ExamWorkspaceMeta = matchedCatalogRecord
    ? toExamWorkspaceMeta(matchedCatalogRecord)
    : EXAM_WORKSPACES[prefs.activeExam] || {
        id: prefs.activeExam,
        code: String(prefs.activeExam),
        name: String(prefs.activeExam).replace(/_/g, ' '),
        shortLabel: String(prefs.activeExam).replace(/_/g, ' '),
        headerBadge: String(prefs.activeExam).replace(/_/g, ' '),
        stateName: 'India',
        supportsOptional: false,
        tagline: 'Preliminary & Mains Preparation Workspace',
        accentHex: '#1677F8',
      };

  const value: ExamContextValue = {
    activeExam: prefs.activeExam,
    activeMeta: resolvedMeta,
    availableExams,
    allCatalogExams,
    prepMode: prefs.prepMode,
    combinedPair: prefs.combinedPair,
    secondaryExam: prefs.secondaryExam,
    enrolledExams: prefs.enrolledExams,
    isSwitchingExam,
    switchExam,
    setCombinedMode,
    exitCombinedMode,
    toggleWorkspaceEnrollment,
    syncFromServerPreferences,
    refreshExamCatalog,
  };

  return <ExamContext.Provider value={value}>{children}</ExamContext.Provider>;
};

export function useExam(): ExamContextValue {
  const ctx = useContext(ExamContext);
  if (!ctx) {
    return {
      activeExam: 'UPSC_CSE',
      activeMeta: EXAM_WORKSPACES.UPSC_CSE,
      availableExams: getCachedEnabledExamsSync(),
      allCatalogExams: getCachedExamCatalogSync(),
      prepMode: 'single',
      enrolledExams: ['UPSC_CSE'],
      isSwitchingExam: false,
      switchExam: () => {},
      setCombinedMode: () => {},
      exitCombinedMode: () => {},
      toggleWorkspaceEnrollment: () => {},
      syncFromServerPreferences: () => {},
      refreshExamCatalog: async () => {},
    };
  }
  return ctx;
}
