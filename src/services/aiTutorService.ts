import { apiClient, ApiError, getApiBase, STUDENT_TOKEN_KEY } from './apiClient';
import type { AiRuntimeConfig } from '../types/aiManagement';
import type { TopicImageItem } from '../types/knowledgeEngine';

export type AvishMode =
  | 'auto'
  | 'professor'
  | 'prelims'
  | 'mains'
  | 'examiner'
  | 'mentor'
  | 'research'
  | 'current_affairs'
  | 'simple'
  | 'revision'
  | 'optional';

export interface ResearchCitation {
  title: string;
  url: string;
  domain: string;
  approved: boolean;
  publishedAt?: string;
}

export interface AvishMeta {
  mode: Exclude<AvishMode, 'auto'>;
  autoDetected: boolean;
  strategy: 'QUICK_ANSWER' | 'DEEP_RESEARCH';
  requiresLiveResearch: boolean;
  syllabus?: {
    paper: string;
    subject: string;
    syllabusVersion: string;
  };
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  liked?: boolean;
  disliked?: boolean;
  mode?: string;
  paper?: string;
  strategy?: 'QUICK_ANSWER' | 'DEEP_RESEARCH';
  citations?: ResearchCitation[];
  images?: TopicImageItem[];
  attachmentName?: string;
  attachmentPreviewUrl?: string;
}

export interface ChatAttachment {
  mimeType: string;
  base64Data: string;
  fileName: string;
}

export interface ChatSession {
  id: string;
  title: string;
  category?: string;
  updatedAt: string; // ISO date string
  messages: ChatMessage[];
}

export interface SavedMentorAnswer {
  id: string;
  sessionId: string;
  sessionTitle: string;
  question: string;
  answer: string;
  paper?: string;
  savedAt: string;
}

const STORAGE_KEY = 'notutorr_ai_tutor_history_v2';
const SAVED_ANSWERS_KEY = 'notutorr_mentor_saved_answers_v1';

// Built-in curated UPSC responses as instantaneous intelligent fallback
const CURATED_UPSC_KNOWLEDGE: Record<string, string> = {
  'polity': `### Fundamental Rights in the Indian Constitution (Articles 12 to 35)

Fundamental Rights, enshrined in **Part III** of the Constitution, are hailed as the *Magna Carta of India*. They ensure political democracy, protect individual liberty, and prevent authoritarian rule.

#### 1. Six Categorical Freedoms
| Category | Articles | Scope & Constitutional Significance |
| :--- | :--- | :--- |
| **Right to Equality** | Art. 14–18 | Equality before law, prohibition of discrimination, abolition of untouchability & titles. |
| **Right to Freedom** | Art. 19–22 | 6 democratic freedoms (speech, assembly, movement, etc.), protection in respect of conviction, right to life (Art. 21). |
| **Right against Exploitation** | Art. 23–24 | Prohibition of human trafficking, forced labour (*begar*), and child employment in hazardous industries. |
| **Freedom of Religion** | Art. 25–28 | Conscience, practice, propagation, tax exemption for religious promotions. |
| **Cultural & Educational** | Art. 29–30 | Protection of minority language, script, culture, and right to establish educational institutions. |
| **Constitutional Remedies** | Art. 32 | *Heart and Soul of the Constitution* (Dr. B.R. Ambedkar)—Supreme Court's power to issue Writs (*Habeas Corpus, Mandamus, Prohibition, Certiorari, Quo-Warranto*). |

#### 2. Salient Characteristics for UPSC
- **Not Absolute but Qualified:** Reasonable restrictions under Art. 19(2) based on sovereignty, security, public order, and morality.
- **Justiciable & Directly Enforceable:** Aggrieved citizens can move directly to the Supreme Court under Article 32 without prior High Court exhaustion.
- **Defended by Basic Structure:** Landmark judgments (*Kesavananda Bharati 1973, Minerva Mills 1980*) affirm that fundamental rights and DPSPs operate in tandem.

**Mains Takeaway:** While Directive Principles (Part IV) set social and economic goals, Fundamental Rights provide the constitutional armor to prevent state encroachment.`,

  'economy': `### Fiscal Deficit: Concept, Dynamics & Macroeconomic Implications

In public finance, **Fiscal Deficit** represents the excess of the government's total expenditure over its total non-debt receipts (revenue receipts + capital recovery of loans).

#### 1. Formula & Key Definition
$$\\text{Fiscal Deficit} = \\text{Total Budget Expenditure} - (\\text{Revenue Receipts} + \\text{Non-Debt Capital Receipts})$$
*Simply put, Fiscal Deficit is the total borrowings required by the Central Government during a financial year.*

#### 2. Key Components
- **Revenue Deficit (RD):** Gap in operational running costs ($RD = \\text{Revenue Expenditure} - \\text{Revenue Receipts}$).
- **Primary Deficit (PD):** Real fiscal stance excluding past interest liabilities:
  $$\\text{Primary Deficit} = \\text{Fiscal Deficit} - \\text{Interest Payments}$$

#### 3. Macroeconomic Implications for India
- **Positive Aspects:** Productive capital expenditure (e.g. National Infrastructure Pipeline, PM GatiShakti) stimulates the multiplier effect and crowding-in of private investments.
- **Negative Risks:** Excessive deficit fuels demand-pull inflation, depreciates the Indian Rupee, and leads to sovereign debt servicing pressures.
- **FRBM Target:** The FRBM Act committee (N.K. Singh panel) recommended a glide path targeting central fiscal deficit of **4.5% of GDP by FY26**.

**UPSC Prelims Hint:** Fiscal deficit is always financed through domestic market borrowing (dated securities, treasury bills) and external assistance.`,

  'environment': `### El Niño, La Niña & ENSO (El Niño-Southern Oscillation)

**ENSO** refers to periodic fluctuations in sea surface temperatures (SST) and atmospheric pressure across the equatorial Pacific Ocean, dramatically influencing the global climate and the Indian Summer Monsoon (ISMR).

#### 1. Comparative Analysis
| Characteristic | El Niño ("Warm Phase") | La Niña ("Cool Phase") |
| :--- | :--- | :--- |
| **SST Anomaly** | Warm pool shifts eastward towards Peruvian coast | Cold upwelling intensifies along South America; warm pool pools around Indo-Pacific |
| **Trade Winds** | Weakened or reversed easterly trade winds | Exceptionally strong easterly trade winds |
| **Walker Circulation** | Weakened, descending limb moves towards Western Pacific | Robust, powerful convection over maritime continent & India |
| **Indian Monsoon Effect** | Historically correlated with droughts (e.g. 2002, 2009, 2014, 2015) | Strongly correlated with surplus, heavy rainfall and active flood spells |

#### 2. The Indian Ocean Dipole (IOD) Modifier
Even during an El Niño year, a **Positive Indian Ocean Dipole (+IOD)** (warmer western Indian Ocean near Arabian Sea) can compensate for El Niño's drying effect, as observed in 1997 and 2019.

**Key Exam Takeaway:** Not all El Niño years cause droughts, but the probability of deficit rainfall spikes to over 60%.`,

  'geography': `### Mechanism of the Indian Monsoon (South-West Monsoon)

The Indian Monsoon is one of the most complex meteorological systems in the world, transitioning from thermal heating theories to dynamic jet-stream dynamics.

#### 1. Foundational Drivers
1. **Differential Heating:** Immense summer heating of the Indian subcontinent relative to the slower warming Indian Ocean creates an intense thermal low over North-West India (Thar Desert).
2. **Shift of the ITCZ:** In summer, the Inter-Tropical Convergence Zone (Monsoon Trough) migrates northward to the Ganga Plains ($20^\\circ–25^\\circ\\text{N}$).
3. **Tibetan Plateau Heating:** Acts as a high-altitude thermal engine; rising hot air diverges aloft, feeding the Tropical Easterly Jet (TEJ).
4. **Somali Jet & Mascarene High:** Intense high pressure near Madagascar pumps moist south-easterly trade winds, which deflect to south-westerlies upon crossing the Equator (Coriolis effect).
5. **Sub-Tropical Westerly Jet (STWJ):** Its withdrawal from the south of Himalayas in late May triggers the abrupt "burst of monsoon" over Kerala.

#### 2. Two Primary Monsoon Branches
- **Arabian Sea Branch:** Hits Western Ghats causing heavy orographic rainfall (>250 cm on windward side, rainshadow on leeward Deccan).
- **Bay of Bengal Branch:** Deflected westward along the Himalayan arc and Arakan Yoma, bringing widespread rain to Gangetic plains.`,

  'current affairs': `### Digital Personal Data Protection (DPDP) Act & Tech Governance

The **Digital Personal Data Protection Act (DPDP), 2023** establishes India's comprehensive statutory framework for processing digital personal data, aligning citizen privacy rights (*K.S. Puttaswamy judgment*) with legitimate national development.

#### 1. Core Principles
- **Data Principal Rights:** Right to access information, right to correction/erasure, right of grievance redressal, and right to nominate.
- **Data Fiduciary Obligations:** Requirement of explicit, affirmative, and unambiguous consent; strict purpose limitation.
- **Significant Data Fiduciaries (SDF):** Entities handling large volumes of sensitive data must appoint an Indian resident Data Protection Officer (DPO) and conduct periodic Data Protection Impact Assessments (DPIA).
- **Data Protection Board of India (DPBI):** Quasi-judicial authority handling inquiries and penalties of up to ₹250 crore for significant breaches.

#### 2. Critical UPSC Mains Analysis
- **Strengths:** Simple, principle-based drafting; recognition of cross-border data flows via whitelist model.
- **Criticisms:** Broad exemptions under Section 17 for government agencies under grounds of sovereignty and state security without legislative oversight.`,
};

export class AiTutorService {
  static async getRuntimeConfig(): Promise<AiRuntimeConfig | null> {
    try {
      const res = await apiClient.get<{ success: boolean; config?: AiRuntimeConfig }>(
        '/ai-tutor/runtime-config'
      );
      return res?.config || null;
    } catch {
      return null;
    }
  }

  /**
   * Generates a detailed, UPSC-syllabus oriented response via backend Gemini API (if configured)
   * or the built-in curated UPSC academic mentor engine.
   */
  static async askTutor(
    question: string,
    mode: string = 'auto',
    history: ChatMessage[] = [],
    sessionId?: string,
    attachment?: ChatAttachment | null
  ): Promise<{
    text: string;
    engine: 'gemini-live' | 'curated-mentor';
    meta?: AvishMeta;
    citations?: ResearchCitation[];
    images?: TopicImageItem[];
  }> {
    const qLower = question.toLowerCase();

    // Try backend Notutorr AI endpoint first
    try {
      const res = await apiClient.post<{
        success: boolean;
        mode?: 'gemini-live' | 'curated-mentor';
        answer?: string | null;
        classification?: any;
        syllabus?: any;
        citations?: ResearchCitation[];
        images?: TopicImageItem[];
      }>('/ai-tutor/ask', {
        question,
        mode,
        history,
        sessionId,
        ...(attachment ? { attachment } : {}),
      });
      if (res?.answer) {
        return {
          text: res.answer,
          engine: res.mode || 'gemini-live',
          meta: res.classification
            ? {
                mode: res.classification.mode,
                autoDetected: res.classification.autoDetected,
                strategy: res.classification.strategy,
                requiresLiveResearch: res.classification.requiresLiveResearch,
                syllabus: res.syllabus,
              }
            : undefined,
          citations: res.citations || [],
          images: res.images || [],
        };
      }
    } catch (err: any) {
      if (
        err instanceof ApiError &&
        (err.data?.maintenance || err.data?.quotaBlocked || err.data?.followUpBlocked || err.status === 429 || err.status === 503 || err.status === 403 || err.status === 400)
      ) {
        throw new Error(err.message || 'Request cannot be processed right now.');
      }
      throw new Error(
        err?.message || 'Notutorr Mentor could not reach the server right now. Please try again in a moment.'
      );
    }

    throw new Error('Notutorr Mentor did not return an answer. Please try again.');
  }

  static async streamAskTutor(
    question: string,
    mode: AvishMode,
    history: ChatMessage[],
    callbacks: {
      onMeta?: (meta: AvishMeta) => void;
      onProgress?: (stage: string) => void;
      onChunk?: (text: string) => void;
      onImages?: (images: TopicImageItem[]) => void;
    },
    sessionId?: string,
    options?: {
      signal?: AbortSignal;
      attachment?: ChatAttachment | null;
    }
  ): Promise<{
    text: string;
    engine: 'gemini-live' | 'curated-mentor';
    meta?: AvishMeta;
    citations?: ResearchCitation[];
    images?: TopicImageItem[];
  }> {
    try {
      const token =
        typeof window !== 'undefined' ? window.localStorage.getItem(STUDENT_TOKEN_KEY) : null;
      const res = await fetch(`${getApiBase()}/ai-tutor/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        signal: options?.signal,
        body: JSON.stringify({
          question,
          mode,
          history,
          sessionId,
          ...(options?.attachment ? { attachment: options.attachment } : {}),
        }),
      });

      if (!res.ok) {
        let errJson: any = null;
        try {
          errJson = await res.json();
        } catch {
          // ignore
        }
        if (
          errJson?.maintenance ||
          errJson?.quotaBlocked ||
          errJson?.followUpBlocked ||
          res.status === 429 ||
          res.status === 503 ||
          res.status === 403 ||
          res.status === 400
        ) {
          throw new Error(errJson?.message || 'Unable to process AI request.');
        }
        return this.askTutor(question, mode, history, sessionId, options?.attachment);
      }

      if (!res.body) {
        return this.askTutor(question, mode, history, sessionId, options?.attachment);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let accumulated = '';
      let meta: AvishMeta | undefined;
      let citations: ResearchCitation[] = [];
      let images: TopicImageItem[] = [];
      let engine: 'gemini-live' | 'curated-mentor' = 'gemini-live';
      let sawNullDone = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const ev of events) {
          const line = ev
            .split('\n')
            .find((l) => l.startsWith('data: '));
          if (!line) continue;
          try {
            const data = JSON.parse(line.slice(6));
            if (data.type === 'meta') {
              meta = {
                mode: data.mode,
                autoDetected: Boolean(data.autoDetected),
                strategy: data.strategy || 'QUICK_ANSWER',
                requiresLiveResearch: Boolean(data.requiresLiveResearch),
                syllabus: data.syllabus,
              };
              callbacks.onMeta?.(meta);
            } else if (data.type === 'progress' && data.stage) {
              callbacks.onProgress?.(data.stage);
            } else if (data.type === 'chunk' && data.text) {
              accumulated += data.text;
              callbacks.onChunk?.(accumulated);
            } else if (data.type === 'images' && Array.isArray(data.images)) {
              images = data.images;
              callbacks.onImages?.(images);
            } else if (data.type === 'done') {
              if (data.engine) engine = data.engine;
              if (Array.isArray(data.citations)) citations = data.citations;
              if (Array.isArray(data.images) && data.images.length > 0) images = data.images;
              if (data.answer === null && !accumulated) {
                sawNullDone = true;
              }
            } else if (data.type === 'error') {
              throw new Error(data.message || 'Notutorr AI streaming failed.');
            }
          } catch (innerErr: any) {
            if (innerErr?.message && innerErr.message.includes('Notutorr AI')) {
              throw innerErr;
            }
            // Ignore malformed SSE chunk
          }
        }
      }

      if (sawNullDone || !accumulated.trim()) {
        const fallback = await this.askTutor(question, mode, history, sessionId, options?.attachment);
        return { ...fallback, meta: meta || fallback.meta };
      }

      return { text: accumulated, engine, meta, citations, images };
    } catch (err: any) {
      if (err?.name === 'AbortError') throw err;
      if (err?.message && !String(err.message).includes('Failed to fetch')) {
        throw err;
      }
      return this.askTutor(question, mode, history, sessionId, options?.attachment);
    }
  }

  static async ocrMainsAnswer(attachment: {
    mimeType: string;
    base64Data: string;
    fileName: string;
  }): Promise<{ success: boolean; extractedText: string; wordCount: number }> {
    return apiClient.post('/ai-tutor/ocr-answer', attachment);
  }

  static async evaluateMainsAnswer(
    questionOrParams:
      | string
      | {
          question: string;
          studentAnswer: string;
          maxMarks?: number;
          wordLimit?: number;
          paperType?: string;
          attachment?: { mimeType: string; base64Data: string; fileName: string } | null;
        },
    studentAnswer?: string,
    maxMarks = 15
  ): Promise<{
    evaluation: string;
    syllabus?: any;
    mode?: string;
    wordCount?: number | null;
    wordLimit?: number;
    maxMarks?: number;
  }> {
    const payload =
      typeof questionOrParams === 'string'
        ? { question: questionOrParams, studentAnswer: studentAnswer || '', maxMarks }
        : questionOrParams;
    return apiClient.post('/ai-tutor/evaluate', payload);
  }

  static async generateRevisionPack(
    topic: string
  ): Promise<{ revisionPack: string | null; syllabus?: any; mode?: string }> {
    return apiClient.post('/ai-tutor/revision', { topic });
  }

  /**
   * Retrieves all chat sessions from localStorage
   */
  static getHistory(): ChatSession[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.warn('Failed to parse chat history', e);
    }
    return [];
  }

  /**
   * Saves sessions into localStorage
   */
  static saveHistory(sessions: ChatSession[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    } catch (e) {
      console.warn('Failed to save chat history', e);
    }
  }

  /**
   * Deletes a session by ID
   */
  static deleteSession(sessionId: string): ChatSession[] {
    const list = this.getHistory().filter((s) => s.id !== sessionId);
    this.saveHistory(list);
    return list;
  }

  static async fetchServerSessions(): Promise<ChatSession[] | null> {
    try {
      const res = await apiClient.get<{ success: boolean; sessions?: ChatSession[] }>(
        '/ai-tutor/sessions'
      );
      if (res?.success && Array.isArray(res.sessions)) {
        return res.sessions;
      }
    } catch {
      // fall back silently to localStorage
    }
    return null;
  }

  static async saveServerSession(session: ChatSession): Promise<void> {
    try {
      await apiClient.post('/ai-tutor/sessions', {
        id: session.id,
        title: session.title,
        category: session.category || 'General Studies',
        messages: session.messages,
      });
    } catch {
      // localStorage already persisted synchronously
    }
  }

  static async deleteServerSession(sessionId: string): Promise<void> {
    try {
      await apiClient.delete(`/ai-tutor/sessions/${encodeURIComponent(sessionId)}`);
    } catch {
      // ignore if offline
    }
  }

  static getSavedAnswers(): SavedMentorAnswer[] {
    try {
      const raw = localStorage.getItem(SAVED_ANSWERS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore malformed saved list
    }
    return [];
  }

  static saveAnswer(item: Omit<SavedMentorAnswer, 'savedAt'>): SavedMentorAnswer[] {
    const existing = this.getSavedAnswers().filter((a) => a.id !== item.id);
    const next: SavedMentorAnswer[] = [
      { ...item, savedAt: new Date().toISOString() },
      ...existing,
    ];
    try {
      localStorage.setItem(SAVED_ANSWERS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
    return next;
  }

  static removeSavedAnswer(answerId: string): SavedMentorAnswer[] {
    const next = this.getSavedAnswers().filter((a) => a.id !== answerId);
    try {
      localStorage.setItem(SAVED_ANSWERS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    return next;
  }

  /**
   * Initial seed history across Today, Yesterday, Previous 7 days
   */
  private static getInitialHistory(): ChatSession[] {
    const now = new Date();

    const todayDate = new Date(now).toISOString();

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const yesterdayDate = yesterday.toISOString();

    const fiveDaysAgo = new Date(now);
    fiveDaysAgo.setDate(now.getDate() - 4);
    const fiveDaysAgoDate = fiveDaysAgo.toISOString();

    return [
      {
        id: 'session-today-monsoon',
        title: 'Monsoon Mechanism in India',
        category: 'Geography',
        updatedAt: todayDate,
        messages: [
          {
            id: 'm1',
            sender: 'user',
            text: 'Monsoon mechanism in India.',
            timestamp: '10:15 AM',
          },
          {
            id: 'm2',
            sender: 'ai',
            text: CURATED_UPSC_KNOWLEDGE['geography'],
            timestamp: '10:15 AM',
          },
        ],
      },
      {
        id: 'session-yesterday-rights',
        title: 'Fundamental Rights & Article 32 Writs',
        category: 'Polity',
        updatedAt: yesterdayDate,
        messages: [
          {
            id: 'm3',
            sender: 'user',
            text: 'Explain Fundamental Rights and Article 32 Writs.',
            timestamp: '03:40 PM',
          },
          {
            id: 'm4',
            sender: 'ai',
            text: CURATED_UPSC_KNOWLEDGE['polity'],
            timestamp: '03:41 PM',
          },
        ],
      },
      {
        id: 'session-week-deficit',
        title: 'Fiscal Deficit & FRBM Targets',
        category: 'Economy',
        updatedAt: fiveDaysAgoDate,
        messages: [
          {
            id: 'm5',
            sender: 'user',
            text: 'What is fiscal deficit and how is it financed?',
            timestamp: '07:20 PM',
          },
          {
            id: 'm6',
            sender: 'ai',
            text: CURATED_UPSC_KNOWLEDGE['economy'],
            timestamp: '07:21 PM',
          },
        ],
      },
    ];
  }
}
