import { apiClient, getApiBase, STUDENT_TOKEN_KEY } from './apiClient';

export interface ExaminerFilePayload {
  fileName: string;
  mimeType: string;
  base64Data: string;
}

export interface ExaminerEvaluationRecord {
  id: string;
  studentId: string;
  questionText: string;
  paperName: string;
  maxMarks: number;
  wordLimit: number;
  status: string;
  rubricVersion: string;
  jobProgress: number;
  errorMessage: string;
  createdAt: string;
}

class ExaminerService {
  async createEvaluation(params: {
    questionText?: string;
    paperName?: string;
    maxMarks?: number;
    submissionHash?: string;
  }) {
    return apiClient.post<{ success: boolean; duplicate?: boolean; evaluation: ExaminerEvaluationRecord }>(
      '/examiner/evaluations',
      params
    );
  }

  async uploadFiles(evaluationId: string, files: ExaminerFilePayload[], textAnswer?: string) {
    return apiClient.post<{ success: boolean; evaluation: ExaminerEvaluationRecord; pages: any[] }>(
      `/examiner/evaluations/${encodeURIComponent(evaluationId)}/upload`,
      { files, textAnswer }
    );
  }

  async processOcr(evaluationId: string) {
    return apiClient.post<{
      success: boolean;
      extracted: {
        detectedQuestion: string;
        extractedText: string;
        wordCount: number;
        ocrConfidence: number;
        needsConfirmation: boolean;
      };
    }>(`/examiner/evaluations/${encodeURIComponent(evaluationId)}/process`, {});
  }

  async startEvaluation(
    evaluationId: string,
    payload: {
      extractedText?: string;
      questionText?: string;
      paperName?: string;
      maxMarks?: number;
    }
  ) {
    return apiClient.post<{ success: boolean; evaluationId: string; status: string }>(
      `/examiner/evaluations/${encodeURIComponent(evaluationId)}/start`,
      payload
    );
  }

  async getStatus(evaluationId: string) {
    return apiClient.get<{
      success: boolean;
      id: string;
      status: string;
      jobProgress: number;
      errorMessage: string;
    }>(`/examiner/evaluations/${encodeURIComponent(evaluationId)}/status`);
  }

  async getResult(evaluationId: string) {
    return apiClient.get<{
      success: boolean;
      evaluation: ExaminerEvaluationRecord;
      extracted: any;
      score: any;
      corrections: any[];
      report: { reportJson: any; pdfStoragePath: string } | null;
      feedback: any[];
    }>(`/examiner/evaluations/${encodeURIComponent(evaluationId)}/result`);
  }

  async getMarkSheetPreview(evaluationId: string) {
    return apiClient.get<{ success: boolean; markSheet: any }>(
      `/examiner/evaluations/${encodeURIComponent(evaluationId)}/mark-sheet`
    );
  }

  async submitFeedback(evaluationId: string, rating: number, remarks: string) {
    return apiClient.post<{ success: boolean }>(`/examiner/evaluations/${encodeURIComponent(evaluationId)}/feedback`, {
      rating,
      remarks,
    });
  }

  async getHistory() {
    return apiClient.get<{ success: boolean; items: any[] }>('/examiner/history');
  }

  async downloadPdf(evaluationId: string, regenerate = false): Promise<void> {
    const token = typeof window !== 'undefined' ? window.localStorage.getItem(STUDENT_TOKEN_KEY) : null;
    const url = `${getApiBase()}/examiner/evaluations/${encodeURIComponent(evaluationId)}/pdf${
      regenerate ? '?regenerate=true' : ''
    }`;
    const res = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    if (!res.ok) {
      throw new Error(`Mark Sheet download failed (${res.status})`);
    }
    const blob = await res.blob();
    const objUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objUrl;
    a.download = 'Notutorr_Mains_Mark_Sheet.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(objUrl);
  }
}

export const examinerService = new ExaminerService();
