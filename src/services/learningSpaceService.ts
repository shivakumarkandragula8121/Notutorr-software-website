import { SubjectDetailedData, TopicItem, SubjectModule } from '../types/learningSpace';
import { getSubjectDetailedData } from '../data/learningTopicsData';

const STORAGE_PREFIX = 'notutorr_learning_space_';

export class LearningSpaceService {
  /**
   * Retrieves detailed subject data including top buttons, modules, and 10 topics.
   * If modified via admin panel in localStorage, uses persisted data.
   */
  static getSubjectData(
    subjectId: string,
    subjectName: string,
    paperCode: string,
    weightage: string,
    estimatedHours: number
  ): SubjectDetailedData {
    try {
      const stored = localStorage.getItem(`${STORAGE_PREFIX}${subjectId}`);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {
      // Fallback if local storage read fails
    }

    return getSubjectDetailedData(subjectId, subjectName, paperCode, weightage, estimatedHours);
  }

  /**
   * Admin Panel method to update subject metadata, button texts, or modules
   */
  static saveSubjectData(data: SubjectDetailedData): void {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${data.subjectId}`, JSON.stringify(data));
    } catch {
      console.warn('Unable to persist learning space data');
    }
  }

  /**
   * Admin Panel method to update a specific topic (video, notes, mcqs, etc.)
   */
  static updateTopic(
    subjectId: string,
    moduleId: string,
    updatedTopic: TopicItem
  ): void {
    try {
      const stored = localStorage.getItem(`${STORAGE_PREFIX}${subjectId}`);
      if (stored) {
        const data: SubjectDetailedData = JSON.parse(stored);
        const moduleIndex = data.modules.findIndex((m) => m.id === moduleId);
        if (moduleIndex !== -1) {
          const topicIndex = data.modules[moduleIndex].topics.findIndex(
            (t) => t.id === updatedTopic.id
          );
          if (topicIndex !== -1) {
            data.modules[moduleIndex].topics[topicIndex] = updatedTopic;
            this.saveSubjectData(data);
          }
        }
      }
    } catch {
      console.warn('Failed to update topic');
    }
  }

  /**
   * Records user test submission score
   */
  static recordQuizAttempt(
    topicId: string,
    score: number,
    totalMarks: number,
    correctCount: number,
    wrongCount: number
  ): void {
    try {
      const historyKey = `notutorr_quiz_history_${topicId}`;
      const history = {
        score,
        totalMarks,
        correctCount,
        wrongCount,
        attemptedAt: new Date().toISOString(),
      };
      localStorage.setItem(historyKey, JSON.stringify(history));
    } catch {
      // Ignore in private browsing
    }
  }
}
