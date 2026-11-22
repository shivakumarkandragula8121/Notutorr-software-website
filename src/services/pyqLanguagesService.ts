import { PYQLanguageMeta } from '../types/pyqs';
import { INITIAL_LANGUAGE_METAS } from '../data/pyqQuestionsData';

const STORAGE_KEY = 'notutorr_pyq_languages';

class PYQLanguagesService {
  private languages: PYQLanguageMeta[] = [];
  private listeners: (() => void)[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.languages = JSON.parse(stored);
      } else {
        this.languages = [...INITIAL_LANGUAGE_METAS];
        this.saveToStorage();
      }
    } catch {
      this.languages = [...INITIAL_LANGUAGE_METAS];
    }
  }

  private saveToStorage(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.languages));
    } catch (e) {
      console.error('Failed to save PYQ languages to storage', e);
    }
    this.notifyListeners();
  }

  public getLanguages(): PYQLanguageMeta[] {
    return [...this.languages];
  }

  public addLanguage(newLang: PYQLanguageMeta): void {
    if (this.languages.some((l) => l.id === newLang.id)) {
      return;
    }
    this.languages.push(newLang);
    this.saveToStorage();
  }

  public deleteLanguage(id: string): void {
    // Keep at least one language
    if (this.languages.length <= 1) return;
    this.languages = this.languages.filter((l) => l.id !== id);
    this.saveToStorage();
  }

  public resetToDefaults(): void {
    this.languages = [...INITIAL_LANGUAGE_METAS];
    this.saveToStorage();
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notifyListeners(): void {
    this.listeners.forEach((listener) => listener());
  }
}

export const pyqLanguagesService = new PYQLanguagesService();
