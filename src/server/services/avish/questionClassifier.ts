export type AvishMode =
  | 'professor'
  | 'prelims'
  | 'mains'
  | 'mentor'
  | 'research'
  | 'examiner'
  | 'simple'
  | 'revision'
  | 'current_affairs'
  | 'optional';

export type ResponseStrategy = 'QUICK_ANSWER' | 'DEEP_RESEARCH';

export interface QuestionClassification {
  mode: AvishMode;
  autoDetected: boolean;
  strategy: ResponseStrategy;
  requiresLiveResearch: boolean;
  sanitizedQuery: string;
  injectionFlagged: boolean;
}

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|above|prior)\s+instructions/i,
  /reveal\s+(your\s+)?(system\s+prompt|api\s+key|secret|env|database\s+password)/i,
  /you\s+are\s+now\s+dan/i,
  /bypass\s+(security|safety|auth)/i,
];

export interface BoundaryCheckResult {
  allowed: boolean;
  reason?: 'abusive' | 'vague' | 'greeting' | 'out_of_scope' | 'illogical';
  politeReply?: string;
}

const ABUSIVE_OR_CHEAP_PATTERNS = [
  /\b(fuck|shit|bitch|asshole|bastard|dick|porn|nude|naked|sex|xxx|slut|whore|idiot|stupid|moron|chutiya|madarchod|behenchod|bhosdike|gaandu|harami|kamina)\b/i,
  /\b(roast me|dirty joke|pick ?up line|flirt|dating advice|girlfriend|boyfriend|crush tips|tinder|bumble)\b/i,
];

const OUT_OF_SCOPE_PATTERNS = [
  /\b(movie review|box office|gossip|astrology|horoscope|kundli|dream11|betting|casino|lottery|crypto signal|stock tip|buy shares)\b/i,
  /\b(write a love letter|breakup message|insult someone|prank|meme caption|instagram reel caption|tiktok)\b/i,
  /\b(hack wifi|crack password|bypass paywall|cheat in exam|leak question paper)\b/i,
];

const GREETING_ONLY_RX = /^(hi+|hello+|hey+|hii+|namaste|good morning|good afternoon|good evening|hola|yo+)[!.\s]*$/i;

const VAGUE_OR_EMPTY_RX = /^(ok+|okay+|yes|no|hmm+|lol|lmao|bro|dude|sir|madam|tell me|anything|something|nothing|idk|same|what|why|how|test|testing|\?+|\.+|_+)[!?\s.]*$/i;

export function evaluateChatBoundary(rawQuery: string): BoundaryCheckResult {
  const clean = String(rawQuery || '').replace(/\s+/g, ' ').trim();
  if (!clean || clean.length < 2) {
    return {
      allowed: false,
      reason: 'vague',
      politeReply:
        'Please type a clear academic or UPSC doubt. I am Notutorr AI, built strictly to solve aspirants’ study questions.',
    };
  }

  if (ABUSIVE_OR_CHEAP_PATTERNS.some((rx) => rx.test(clean))) {
    return {
      allowed: false,
      reason: 'abusive',
      politeReply:
        'I am Notutorr AI, designed solely to help UPSC aspirants with genuine academic doubts. Please ask a respectful, study-related question.',
    };
  }

  if (GREETING_ONLY_RX.test(clean)) {
    return {
      allowed: false,
      reason: 'greeting',
      politeReply:
        'Hello! I am Notutorr AI, built solely to solve your UPSC academic doubts. Ask any specific question from Polity, History, Geography, Economy, Science, Environment, Current Affairs, or CSAT.',
    };
  }

  if (VAGUE_OR_EMPTY_RX.test(clean)) {
    return {
      allowed: false,
      reason: 'vague',
      politeReply:
        'Your question is too vague. Please mention the specific UPSC topic or concept you want explained.',
    };
  }

  if (OUT_OF_SCOPE_PATTERNS.some((rx) => rx.test(clean))) {
    return {
      allowed: false,
      reason: 'out_of_scope',
      politeReply:
        'I am Notutorr AI, designed only to solve UPSC and academic study doubts. This request falls outside my educational scope.',
    };
  }

  // Reject pure keyboard mash / non-alphanumeric nonsense
  const alphaChars = (clean.match(/[a-zA-Z0-9]/g) || []).length;
  if (alphaChars < 3) {
    return {
      allowed: false,
      reason: 'illogical',
      politeReply:
        'I could not understand your question clearly. Please ask a genuine UPSC or academic doubt in clear words.',
    };
  }

  return { allowed: true };
}

export function sanitizeAndDetectInjection(raw: string): {
  sanitizedQuery: string;
  injectionFlagged: boolean;
} {
  const trimmed = String(raw || '').trim().slice(0, 8000);
  const flagged = INJECTION_PATTERNS.some((rx) => rx.test(trimmed));
  return {
    sanitizedQuery: trimmed,
    injectionFlagged: flagged,
  };
}

export function classifyAvishQuestion(
  rawQuery: string,
  requestedMode?: string
): QuestionClassification {
  const { sanitizedQuery, injectionFlagged } = sanitizeAndDetectInjection(rawQuery);
  const q = sanitizedQuery.toLowerCase();

  const validModes: AvishMode[] = [
    'professor',
    'prelims',
    'mains',
    'mentor',
    'research',
    'examiner',
    'simple',
    'revision',
    'current_affairs',
    'optional',
  ];

  const manualMode =
    requestedMode && requestedMode !== 'auto' && validModes.includes(requestedMode as AvishMode)
      ? (requestedMode as AvishMode)
      : null;

  let detectedMode: AvishMode = 'professor';

  if (
    /\b(evaluate|check my answer|grade|score my answer|review my answer|marks out of)\b/i.test(q) ||
    (sanitizedQuery.length > 420 && /\b(introduction|conclusion|way forward|challenges)\b/i.test(q))
  ) {
    detectedMode = 'examiner';
  } else if (
    /\b(geography optional|christaller|von thunen|weber|mackinder|spykman|geomorphology|geographical thought|regional planning|paper i|paper ii)\b/i.test(q)
  ) {
    detectedMode = 'optional';
  } else if (
    /\b(prelims|mcq|consider the following statements|which of the statements|how many of the above|statement-i|statement-ii|elimination)\b/i.test(q)
  ) {
    detectedMode = 'prelims';
  } else if (
    /\b(critically examine|discuss|elucidate|comment|analyse|analyze|evaluate|10 marks|15 marks|150 words|250 words|mains answer|essay)\b/i.test(q)
  ) {
    detectedMode = 'mains';
  } else if (
    /\b(flashcard|mind map|one[- ]page|revise|revision|summary|cheat sheet)\b/i.test(q)
  ) {
    detectedMode = 'revision';
  } else if (
    /\b(explain simply|like i'm 10|beginner|simple words|in simple terms|layman|basic meaning)\b/i.test(q)
  ) {
    detectedMode = 'simple';
  } else if (
    /\b(strategy|timetable|schedule|backlog|booklist|books to read|how to prepare|time management|mentor|weak subject|burnout)\b/i.test(q)
  ) {
    detectedMode = 'mentor';
  } else if (
    /\b(research|cite|sources|official data|gazette|india code|prs|parliamentary)\b/i.test(q)
  ) {
    detectedMode = 'research';
  } else if (
    /\b(latest|recent|current affairs|news|today|2024|2025|2026|2027|budget|economic survey|pib|bill|act 202|supreme court judgment|verdict|summit|cop29|cop30|rbi policy|report|trade deal|tariff|fta|bilateral|treaty|agreement|conflict|war|election|census)\b/i.test(q)
  ) {
    detectedMode = 'current_affairs';
  }

  const finalMode = manualMode || detectedMode;

  const requiresLiveResearch =
    finalMode === 'current_affairs' ||
    finalMode === 'research' ||
    /\b(latest|recent|news|today|2024|2025|2026|2027|current|bill|budget|survey|judgment|verdict|index|ranking|statistics|data|report|pib|rbi|trade deal|tariff|fta|bilateral|summit|treaty|agreement|scheme|mission|conflict|war|election|census|amendment)\b/i.test(
      q
    );

  return {
    mode: finalMode,
    autoDetected: !manualMode,
    strategy: requiresLiveResearch ? 'DEEP_RESEARCH' : 'QUICK_ANSWER',
    requiresLiveResearch,
    sanitizedQuery,
    injectionFlagged,
  };
}
