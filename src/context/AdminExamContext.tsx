import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ExamScope, EXAM_WORKSPACES, ExamId } from '../types/examination';
import {
  EXAM_CATALOG_UPDATED_EVENT,
  ManagedExam,
  fetchPublicExamCatalog,
  getCachedExamCatalogSync,
} from '../services/examCatalogService';

export type AdminExamScope = ExamScope;

interface AdminExamContextValue {
  adminExam: AdminExamScope;
  setAdminExam: (scope: AdminExamScope) => void;
  adminExamLabel: string;
  adminExamShortLabel: string;
  isStateGroupExam: boolean;
  activeExamIdOrUpsc: ExamId;
}

const STORAGE_KEY = 'notutorr_admin_exam_scope_v1';

const SCOPE_LABELS: Record<string, { label: string; shortLabel: string }> = {
  UPSC_CSE: { label: 'UPSC Civil Services', shortLabel: 'UPSC' },
  APPSC_GROUP_1: { label: 'APPSC Group I', shortLabel: 'APPSC' },
  TGPSC_GROUP_1: { label: 'TGPSC Group I', shortLabel: 'TGPSC' },
  SHARED: { label: 'Shared (All Exams)', shortLabel: 'Shared' },
};

const readStoredAdminExam = (): AdminExamScope => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw && raw.trim().length > 0) {
      return raw as AdminExamScope;
    }
  } catch {
    // ignore storage errors
  }
  return 'UPSC_CSE';
};

const AdminExamContext = createContext<AdminExamContextValue>({
  adminExam: 'UPSC_CSE',
  setAdminExam: () => {},
  adminExamLabel: 'UPSC Civil Services',
  adminExamShortLabel: 'UPSC',
  isStateGroupExam: false,
  activeExamIdOrUpsc: 'UPSC_CSE',
});

export const AdminExamProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [adminExam, setAdminExamState] = useState<AdminExamScope>(readStoredAdminExam);
  const [catalog, setCatalog] = useState<ManagedExam[]>(() => getCachedExamCatalogSync());

  useEffect(() => {
    fetchPublicExamCatalog().then(({ allExams }) => setCatalog(allExams)).catch(() => {});
    const onUpdated = () => setCatalog(getCachedExamCatalogSync());
    window.addEventListener(EXAM_CATALOG_UPDATED_EVENT, onUpdated);
    return () => window.removeEventListener(EXAM_CATALOG_UPDATED_EVENT, onUpdated);
  }, []);

  const setAdminExam = useCallback((scope: AdminExamScope) => {
    setAdminExamState(scope);
    try {
      window.localStorage.setItem(STORAGE_KEY, scope);
    } catch {
      // ignore storage errors
    }
  }, []);

  const matched = catalog.find((e) => e.id === adminExam);
  const meta = SCOPE_LABELS[adminExam];
  const activeExamIdOrUpsc: ExamId =
    adminExam === 'SHARED' ? 'UPSC_CSE' : adminExam;

  return (
    <AdminExamContext.Provider
      value={{
        adminExam,
        setAdminExam,
        adminExamLabel:
          adminExam === 'SHARED'
            ? SCOPE_LABELS.SHARED.label
            : matched?.name || EXAM_WORKSPACES[adminExam]?.name || meta?.label || String(adminExam),
        adminExamShortLabel:
          adminExam === 'SHARED'
            ? SCOPE_LABELS.SHARED.shortLabel
            : matched?.code || meta?.shortLabel || String(adminExam),
        isStateGroupExam: adminExam !== 'UPSC_CSE' && adminExam !== 'SHARED',
        activeExamIdOrUpsc,
      }}
    >
      {children}
    </AdminExamContext.Provider>
  );
};

export const useAdminExam = () => useContext(AdminExamContext);
