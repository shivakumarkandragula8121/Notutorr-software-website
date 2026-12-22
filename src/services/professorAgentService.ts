import { apiClient } from './apiClient';
import type {
  ProfessorGenerateRequest,
  ProfessorNotePackage,
  ProfessorNoteStatus,
  ProfessorWorkspacePayload,
  ProfessorWorkspaceSettings,
} from '../types/professorAgent';

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
}

class ProfessorAgentService {
  async fetchWorkspace(): Promise<ProfessorWorkspacePayload> {
    const res = await apiClient.get<ApiEnvelope<ProfessorWorkspacePayload>>('/agents/professor/workspace');
    return res.data;
  }

  async saveSettings(patch: Partial<ProfessorWorkspaceSettings>): Promise<ProfessorWorkspaceSettings> {
    const res = await apiClient.put<ApiEnvelope<ProfessorWorkspaceSettings>>('/agents/professor/settings', patch);
    return res.data;
  }

  async generateNotes(
    payload: ProfessorGenerateRequest,
  ): Promise<{ note: ProfessorNotePackage; taskId: string; duration: string }> {
    const res = await apiClient.post<ApiEnvelope<{ note: ProfessorNotePackage; taskId: string; duration: string }>>(
      '/agents/professor/generate',
      payload,
    );
    return res.data;
  }

  async refineNote(noteId: string, instruction: string): Promise<ProfessorNotePackage> {
    const res = await apiClient.post<ApiEnvelope<ProfessorNotePackage>>(
      `/agents/professor/notes/${encodeURIComponent(noteId)}/refine`,
      { instruction },
    );
    return res.data;
  }

  async updateApproval(
    noteId: string,
    status: ProfessorNoteStatus,
    feedback = '',
  ): Promise<ProfessorNotePackage> {
    const res = await apiClient.post<ApiEnvelope<ProfessorNotePackage>>(
      `/agents/professor/notes/${encodeURIComponent(noteId)}/approval`,
      { status, feedback },
    );
    return res.data;
  }

  async publishToLearningSpace(
    noteId: string,
    target: {
      targetType: 'study_material' | 'revision_note';
      subjectId: string;
      moduleId: string;
      chapterId: string;
      publishImmediately?: boolean;
    },
  ): Promise<{ note: ProfessorNotePackage; resourceId: string }> {
    const res = await apiClient.post<ApiEnvelope<{ note: ProfessorNotePackage; resourceId: string }>>(
      `/agents/professor/notes/${encodeURIComponent(noteId)}/publish-learning-space`,
      target,
    );
    return res.data;
  }

  async deleteNote(noteId: string): Promise<void> {
    await apiClient.delete(`/agents/professor/notes/${encodeURIComponent(noteId)}`);
  }

  async fetchLearningSpaceHierarchy(): Promise<{
    subjects: Array<{ id: string; name: string }>;
    modules: Array<{ id: string; subjectId: string; name: string }>;
    chapters: Array<{ id: string; moduleId: string; name: string }>;
  }> {
    const res = await apiClient.get<ApiEnvelope<any>>('/learning-space-cms/hierarchy');
    const raw = res.data || {};
    return {
      subjects: (raw.subjects || []).map((s: any) => ({
        id: String(s.id),
        name: String(s.name || s.title || s.id),
      })),
      modules: (raw.modules || []).map((m: any) => ({
        id: String(m.id),
        subjectId: String(m.subjectId || m.subject_id || ''),
        name: String(m.name || m.title || m.id),
      })),
      chapters: (raw.chapters || []).map((c: any) => ({
        id: String(c.id),
        moduleId: String(c.moduleId || c.module_id || ''),
        name: String(c.name || c.title || c.id),
      })),
    };
  }
}

export const professorAgentService = new ProfessorAgentService();
