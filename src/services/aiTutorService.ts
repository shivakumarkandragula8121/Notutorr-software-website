import { GoogleGenAI } from '@google/genai';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  liked?: boolean;
  disliked?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  category?: string;
  updatedAt: string; // ISO date string
  messages: ChatMessage[];
}

const STORAGE_KEY = 'notutorr_ai_tutor_history_v2';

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
  private static genAI: GoogleGenAI | null = null;

  private static getClient(): GoogleGenAI | null {
    if (this.genAI) return this.genAI;
    const apiKey = typeof process !== 'undefined' ? process.env?.GEMINI_API_KEY : '';
    if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
      try {
        this.genAI = new GoogleGenAI({ apiKey });
        return this.genAI;
      } catch (err) {
        console.warn('Could not initialize GoogleGenAI client:', err);
      }
    }
    return null;
  }

  /**
   * Generates a detailed, UPSC-syllabus oriented response for the student question.
   */
  static async askTutor(question: string): Promise<string> {
    const qLower = question.toLowerCase();

    // Try Gemini API first if available
    const client = this.getClient();
    if (client) {
      try {
        const systemPrompt = `You are the premier AI Tutor and Academic Mentor for UPSC Civil Services Examination (IAS/IPS/IFS). 
Answer the aspirant's query with rigorous academic depth, precision, and UPSC examination orientation.
Structure your answer clearly using:
- Crisp Introduction & Core Definition
- Detailed Headings & Subheadings (Markdown format)
- Bullet points and concise numbered steps
- Comparative markdown tables when explaining mechanisms, pros/cons, or statutory provisions
- Important constitutional articles, judicial precedents, economic data, or committee recommendations
- Concluding "UPSC Mains / Prelims Takeaway"

Maintain an inspiring, encouraging, and authoritative tone suited for India's top civil services examination.`;

        const response = await client.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: `${systemPrompt}\n\nAspirant's Question: "${question}"`,
        });

        if (response && response.text) {
          return response.text;
        }
      } catch (err) {
        console.warn('Gemini API call failed, falling back to curated academic knowledge engine:', err);
      }
    }

    // Intelligent Fallback matching
    await new Promise((r) => setTimeout(r, 600)); // Natural cadence

    if (qLower.includes('fundamental right') || qLower.includes('polity') || qLower.includes('article')) {
      return CURATED_UPSC_KNOWLEDGE['polity'];
    }
    if (qLower.includes('fiscal deficit') || qLower.includes('economy') || qLower.includes('budget') || qLower.includes('inflation')) {
      return CURATED_UPSC_KNOWLEDGE['economy'];
    }
    if (qLower.includes('el nino') || qLower.includes('la nina') || qLower.includes('enso') || qLower.includes('environment')) {
      return CURATED_UPSC_KNOWLEDGE['environment'];
    }
    if (qLower.includes('monsoon') || qLower.includes('geography') || qLower.includes('climate') || qLower.includes('rain')) {
      return CURATED_UPSC_KNOWLEDGE['geography'];
    }
    if (qLower.includes('policy') || qLower.includes('current affairs') || qLower.includes('dpdp') || qLower.includes('scheme')) {
      return CURATED_UPSC_KNOWLEDGE['current affairs'];
    }

    // Comprehensive standard response template
    return `### Notutorr UPSC Mentor Analysis: ${question.trim()}

#### 1. Conceptual Framework & Definition
This topic occupies a vital position in the UPSC Civil Services Examination General Studies curriculum. To construct an articulate answer, aspirants must anchor their analysis in constitutional provisions, official statutory frameworks, and peer-reviewed government publications.

#### 2. Key Pillars of Analysis
- **Core Mechanism / Mandate:** Understanding the underlying cause-and-effect relationship or legal mandate.
- **Institutional Context:** Role of nodal ministries (e.g. Ministry of Finance, Home Affairs, or MoEFCC) and constitutional bodies.
- **Empirical Evidence & Contemporary Relevance:** Citing NITI Aayog policy indices, Economic Survey insights, or High-Level Committee reports (such as 2nd ARC or Law Commission recommendations).

#### 3. Standard Answer Writing Structure for Mains
1. **Introduction (15–20 words):** Define key terms or quote recent legislative or global developments.
2. **Body (80–100 words):** Present balanced arguments using sub-headings, flowchart points, and case studies.
3. **Way Forward & Conclusion (25–30 words):** Forward-looking, solutions-oriented synthesis aligned with Constitutional values and the SDGs.

*Would you like to practice 3 high-yield Prelims MCQs or evaluate a 150-word model Mains answer on this concept?*`;
  }

  /**
   * Retrieves all chat sessions from localStorage
   */
  static getHistory(): ChatSession[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.warn('Failed to parse chat history', e);
    }
    // Return initial pre-seeded history
    const initialHistory = this.getInitialHistory();
    this.saveHistory(initialHistory);
    return initialHistory;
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
