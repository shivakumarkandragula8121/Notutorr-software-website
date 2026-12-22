import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Send,
  Sparkles,
  MessageCircle,
  Bookmark,
  Plus,
  Trash2,
  Copy,
  Check,
  PanelLeft,
  ArrowLeft,
  X,
  AlertCircle,
  Square,
} from 'lucide-react';
import {
  AiTutorService,
  type ChatMessage,
  type ChatSession,
  type SavedMentorAnswer,
} from '../../services/aiTutorService';
import { AI_CONFIG_UPDATED_EVENT } from '../../services/aiManagementApi';
import { NOTUTORR_LOGO, NOTUTORR_LOGO_FALLBACK } from '../../assets';
import type { AiRuntimeConfig } from '../../types/aiManagement';
import type { TopicImageItem } from '../../types/knowledgeEngine';

type MentorSidebarSection = 'mentor' | 'conversations' | 'saved';

const DEFAULT_RUNTIME_CONFIG: AiRuntimeConfig = {
  pageSettings: {
    id: 'default',
    pageTitle: 'Notutorr Mentor',
    subtitle: 'YOUR UPSC PREPARATION ASSISTANT',
    inputPlaceholder: 'Ask your UPSC question...',
    welcomeHeading: 'Notutorr Mentor',
    welcomeDescription: 'YOUR UPSC PREPARATION ASSISTANT',
    isEnabled: true,
    showNewChatButton: true,
    conversationHistoryEnabled: true,
    showCopyButton: true,
    appearanceSettings: {
      primaryAccentColor: '#2563EB',
      messageStyle: 'modern',
      inputVisible: true,
      copyButtonVisible: true,
      historyVisible: true,
    },
    updatedAt: '',
  },
  serviceControls: {
    aiServiceEnabled: true,
    streamingEnabled: true,
    conversationHistoryEnabled: true,
    followUpEnabled: true,
    copyResponseEnabled: true,
    maintenanceMessage:
      'Notutorr Mentor is currently undergoing scheduled academic updates. Please check back shortly.',
    serviceUnavailableMessage:
      'Notutorr Mentor is temporarily unavailable for your current access tier.',
  },
  usageStatus: {
    plan: 'Free',
    planEnabled: true,
    dailyLimit: 15,
    monthlyLimit: 200,
    usedToday: 0,
    usedThisMonth: 0,
    maxInputLength: 2000,
    allowed: true,
  },
  modelStatus: {
    provider: 'gemini',
    modelName: 'gemini-3.5-flash-lite',
    geminiConfigured: true,
    streamingEnabled: true,
    status: 'operational',
  },
};

function renderInlineMarkdown(text: string): React.ReactNode {
  const noLinks = String(text || '')
    .replace(/\[([^\]]+)\]\(https?:\/\/[^)]+\)/gi, '$1')
    .replace(/https?:\/\/[^\s)>\]]+/gi, '');
  const parts = noLinks.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#0B1C3E]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2 && !part.startsWith('**')) {
      return (
        <em key={idx} className="italic text-[#334155]">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] font-mono text-[12px]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderChatMarkdown(md: string): React.ReactNode {
  const lines = String(md || '').split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trimEnd();

    if (!line.trim()) {
      i++;
      continue;
    }

    if (line.trim().startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push(
        <pre
          key={`code-${i}`}
          className="my-2.5 p-3 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-xs font-mono text-[#0F172A] overflow-x-auto"
        >
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    if (line.trim().startsWith('|') && i + 1 < lines.length && lines[i + 1].includes('---')) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i].trim());
        i++;
      }
      const parseRow = (row: string) =>
        row
          .split('|')
          .slice(1, -1)
          .map((c) => c.trim());
      const headers = parseRow(tableLines[0]);
      const rows = tableLines.slice(2).map(parseRow);
      blocks.push(
        <div key={`tbl-${i}`} className="my-3 overflow-x-auto rounded-xl border border-[#DBEAFE]">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead className="bg-[#EFF6FF] text-[#0B1C3E]">
              <tr>
                {headers.map((h, hIdx) => (
                  <th key={hIdx} className="px-3 py-2 font-semibold border-b border-[#DBEAFE]">
                    {renderInlineMarkdown(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] bg-white">
              {rows.map((r, rIdx) => (
                <tr key={rIdx}>
                  {r.map((cell, cIdx) => (
                    <td key={cIdx} className="px-3 py-2 text-[#1E293B] align-top">
                      {renderInlineMarkdown(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const cls =
        level <= 2
          ? 'text-[15.5px] font-bold text-[#0B1C3E] mt-3 mb-1.5'
          : 'text-[14.5px] font-semibold text-[#1E3A8A] mt-2.5 mb-1';
      blocks.push(
        <h4 key={`h-${i}`} className={cls}>
          {renderInlineMarkdown(headingMatch[2])}
        </h4>
      );
      i++;
      continue;
    }

    if (/^[-*•]\s+/.test(line.trim())) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-2 space-y-1.5 pl-4 list-disc text-[14.5px] text-[#1E293B]">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInlineMarkdown(item)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    if (/^\d+\.\s+/.test(line.trim())) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="my-2 space-y-1.5 pl-5 list-decimal text-[14.5px] text-[#1E293B]">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInlineMarkdown(item)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    blocks.push(
      <p key={`p-${i}`} className="my-1.5 text-[14.5px] leading-[1.68] text-[#1E293B]">
        {renderInlineMarkdown(line)}
      </p>
    );
    i++;
  }

  return <div className="space-y-0.5">{blocks}</div>;
}

const MentorBackgroundWaves: React.FC = () => (
  <div
    className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    aria-hidden="true"
    style={{
      background:
        'linear-gradient(135deg, #D8ECFF 0%, #EEF6FF 38%, #FFFFFF 64%, #DCEEFF 100%)',
    }}
  >
    {/* Subtle Ambient Cyan Glows */}
    <div
      className="absolute -top-24 -left-24 w-[480px] h-[480px] rounded-full opacity-40 blur-3xl"
      style={{
        background: 'radial-gradient(circle, rgba(56,189,248,0.45) 0%, rgba(191,219,254,0.18) 60%, transparent 100%)',
      }}
    />
    <div
      className="absolute -bottom-32 -right-20 w-[540px] h-[540px] rounded-full opacity-40 blur-3xl"
      style={{
        background: 'radial-gradient(circle, rgba(37,99,235,0.22) 0%, rgba(56,189,248,0.25) 55%, transparent 100%)',
      }}
    />

    {/* Upper Flowing Abstract Ribbon Waves (~40% visual intensity) */}
    <svg
      viewBox="0 0 1440 520"
      preserveAspectRatio="none"
      className="absolute top-0 inset-x-0 w-full h-[55%] opacity-40"
    >
      <defs>
        <linearGradient id="mentorTopWaveA" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.65" />
          <stop offset="50%" stopColor="#BAE6FD" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="mentorTopWaveB" x1="15%" y1="100%" x2="85%" y2="0%">
          <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.15" />
          <stop offset="50%" stopColor="#7DD3FC" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#EFF6FF" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <path
        d="M0,0 L1440,0 L1440,120 C1220,30 980,260 640,210 C320,162 180,360 0,310 Z"
        fill="url(#mentorTopWaveA)"
      />
      <path
        d="M0,315 C220,375 440,165 760,215 C1060,262 1260,95 1440,145"
        fill="none"
        stroke="url(#mentorTopWaveB)"
        strokeWidth="2.5"
      />
      <path
        d="M0,210 C260,115 510,275 840,140 C1080,45 1280,10 1440,55"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.7"
        strokeWidth="2"
      />
    </svg>

    {/* Lower Layered Soft Cyan-Blue Flowing Waves (~40% visual intensity) */}
    <svg
      viewBox="0 0 1440 420"
      preserveAspectRatio="none"
      className="absolute bottom-0 inset-x-0 w-full h-[46%] min-h-[220px] opacity-40"
    >
      <defs>
        <linearGradient id="mentorBottomWaveA" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.7" />
          <stop offset="50%" stopColor="#93C5FD" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#60A5FA" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id="mentorBottomWaveB" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.35" />
          <stop offset="60%" stopColor="#38BDF8" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#93C5FD" stopOpacity="0.65" />
        </linearGradient>
      </defs>
      <path
        d="M0,210 C280,110 560,290 910,205 C1150,148 1310,60 1440,95 L1440,420 L0,420 Z"
        fill="url(#mentorBottomWaveA)"
      />
      <path
        d="M0,290 C320,205 640,355 1010,255 C1210,200 1345,145 1440,175 L1440,420 L0,420 Z"
        fill="url(#mentorBottomWaveB)"
      />
      <path
        d="M0,210 C280,110 560,290 910,205 C1150,148 1310,60 1440,95"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.75"
        strokeWidth="2.5"
      />
      <path
        d="M0,285 C320,205 640,355 1010,255 C1210,200 1345,145 1440,175"
        fill="none"
        stroke="#7DD3FC"
        strokeOpacity="0.65"
        strokeWidth="1.8"
      />
    </svg>
  </div>
);

interface AskAITutorViewProps {
  previewConfig?: AiRuntimeConfig;
}

export const AskAITutorView: React.FC<AskAITutorViewProps> = ({ previewConfig }) => {
  const [runtimeConfig, setRuntimeConfig] = useState<AiRuntimeConfig>(
    () => previewConfig || DEFAULT_RUNTIME_CONFIG
  );
  const [sessions, setSessions] = useState<ChatSession[]>(() => AiTutorService.getHistory());
  const [savedAnswers, setSavedAnswers] = useState<SavedMentorAnswer[]>(() =>
    AiTutorService.getSavedAnswers()
  );
  const [activeNav, setActiveNav] = useState<MentorSidebarSection>('mentor');
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');
  const [historyFilter, setHistoryFilter] = useState('');

  const [isSending, setIsSending] = useState(false);
  const [streamingMsgId, setStreamingMsgId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<TopicImageItem | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const heroInputRef = useRef<HTMLInputElement>(null);
  const chatInputRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const pageCfg = previewConfig?.pageSettings || runtimeConfig.pageSettings;
  const svcCfg = previewConfig?.serviceControls || runtimeConfig.serviceControls;

  const historyEnabled =
    pageCfg.conversationHistoryEnabled &&
    pageCfg.appearanceSettings.historyVisible !== false &&
    svcCfg.conversationHistoryEnabled;
  const showCopy =
    pageCfg.showCopyButton &&
    pageCfg.appearanceSettings.copyButtonVisible !== false &&
    svcCfg.copyResponseEnabled;
  const inputVisible = pageCfg.appearanceSettings.inputVisible !== false;

  // Preserve custom admin copy while upgrading legacy default Notutorr AI placeholders/titles
  const rawPlaceholder = pageCfg.inputPlaceholder || '';
  const displayPlaceholder =
    !rawPlaceholder ||
    rawPlaceholder === 'Ask anything about UPSC...' ||
    rawPlaceholder.startsWith('Search any topic, concept')
      ? 'Ask your UPSC question...'
      : rawPlaceholder;

  useEffect(() => {
    if (previewConfig) {
      setRuntimeConfig(previewConfig);
      return;
    }
    let active = true;
    const load = () => {
      AiTutorService.getRuntimeConfig().then((cfg) => {
        if (active && cfg) setRuntimeConfig(cfg);
      });
      AiTutorService.fetchServerSessions().then((serverSessions) => {
        if (!active || !serverSessions) return;
        setSessions((prev) => {
          const byId = new Map<string, ChatSession>();
          for (const s of [...serverSessions, ...prev]) {
            if (!byId.has(s.id)) byId.set(s.id, s);
          }
          const merged = Array.from(byId.values()).sort(
            (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
          );
          AiTutorService.saveHistory(merged);
          return merged;
        });
      });
    };
    load();
    window.addEventListener(AI_CONFIG_UPDATED_EVENT, load);
    return () => {
      active = false;
      window.removeEventListener(AI_CONFIG_UPDATED_EVENT, load);
    };
  }, [previewConfig]);

  const activeSession = sessions.find((s) => s.id === activeSessionId) || null;
  const activeMessages = activeSession?.messages || [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages.length, isSending]);

  useEffect(() => {
    const el = chatInputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [inputText]);

  const upsertSessionState = (updatedSession: ChatSession, syncServer = false) => {
    setSessions((prev) => {
      const filtered = prev.filter((s) => s.id !== updatedSession.id);
      const next = [updatedSession, ...filtered];
      AiTutorService.saveHistory(next);
      return next;
    });
    if (syncServer) {
      AiTutorService.saveServerSession(updatedSession);
    }
  };

  const handleSend = async () => {
    const clean = inputText.trim();
    if (!clean || isSending || previewConfig) return;

    setErrorMsg(null);
    setActiveNav('mentor');
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const sessionId = activeSession?.id || `chat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const priorMessages = activeSession?.messages || [];

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: clean,
      timestamp: nowTime,
    };

    const aiMsgId = `a-${Date.now() + 1}`;
    const placeholderAiMsg: ChatMessage = {
      id: aiMsgId,
      sender: 'ai',
      text: '',
      timestamp: nowTime,
    };

    const sessionTitle =
      activeSession?.title || (clean.length > 48 ? `${clean.slice(0, 48).trim()}...` : clean);

    const draftSession: ChatSession = {
      id: sessionId,
      title: sessionTitle,
      category: activeSession?.category || 'General Studies',
      updatedAt: new Date().toISOString(),
      messages: [...priorMessages, userMsg, placeholderAiMsg],
    };

    setActiveSessionId(sessionId);
    upsertSessionState(draftSession, false);
    setInputText('');
    setIsSending(true);
    setStreamingMsgId(aiMsgId);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    let latestText = '';
    let latestImages: TopicImageItem[] = [];

    try {
      const result = await AiTutorService.streamAskTutor(
        clean,
        'auto',
        priorMessages,
        {
          onChunk: (accumulated) => {
            latestText = accumulated;
            upsertSessionState(
              {
                ...draftSession,
                updatedAt: new Date().toISOString(),
                messages: [
                  ...priorMessages,
                  userMsg,
                  { ...placeholderAiMsg, text: accumulated, images: latestImages },
                ],
              },
              false
            );
          },
          onImages: (imgs) => {
            latestImages = imgs;
            upsertSessionState(
              {
                ...draftSession,
                updatedAt: new Date().toISOString(),
                messages: [
                  ...priorMessages,
                  userMsg,
                  { ...placeholderAiMsg, text: latestText, images: imgs },
                ],
              },
              false
            );
          },
        },
        sessionId,
        { signal: controller.signal }
      );

      const finalAiMsg: ChatMessage = {
        ...placeholderAiMsg,
        text: result.text || latestText || 'Unable to generate an answer.',
        citations: result.citations || [],
        images: (result.images && result.images.length > 0 ? result.images : latestImages) || [],
        paper: result.meta?.syllabus?.paper,
      };

      upsertSessionState(
        {
          ...draftSession,
          category: result.meta?.syllabus?.subject || draftSession.category,
          updatedAt: new Date().toISOString(),
          messages: [...priorMessages, userMsg, finalAiMsg],
        },
        true
      );
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        if (latestText.trim()) {
          upsertSessionState(
            {
              ...draftSession,
              updatedAt: new Date().toISOString(),
              messages: [
                ...priorMessages,
                userMsg,
                { ...placeholderAiMsg, text: latestText, images: latestImages },
              ],
            },
            true
          );
        } else {
          upsertSessionState(
            {
              ...draftSession,
              messages: [...priorMessages, userMsg],
            },
            false
          );
        }
      } else {
        setErrorMsg(err?.message || 'Unable to reach Notutorr Mentor right now.');
        upsertSessionState(
          {
            ...draftSession,
            messages: [
              ...priorMessages,
              userMsg,
              {
                ...placeholderAiMsg,
                text: `Sorry, I couldn't answer that right now: ${err?.message || 'Please try again.'}`,
              },
            ],
          },
          false
        );
      }
    } finally {
      setIsSending(false);
      setStreamingMsgId(null);
    }
  };

  const handleStop = () => {
    abortRef.current?.abort();
    setIsSending(false);
    setStreamingMsgId(null);
  };

  const handleReturnMentorHome = () => {
    abortRef.current?.abort();
    setIsSending(false);
    setStreamingMsgId(null);
    setActiveSessionId(null);
    setActiveNav('mentor');
    setErrorMsg(null);
    setSidebarOpen(false);
    setTimeout(() => heroInputRef.current?.focus(), 60);
  };

  const handleDeleteSession = (id: string) => {
    const next = AiTutorService.deleteSession(id);
    setSessions(next);
    AiTutorService.deleteServerSession(id);
    if (activeSessionId === id) {
      setActiveSessionId(null);
    }
    setConfirmDeleteId(null);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // ignore clipboard block
    }
  };

  const handleToggleSaveAnswer = (aiMsg: ChatMessage, msgIndex: number) => {
    const isAlreadySaved = savedAnswers.some((item) => item.id === aiMsg.id);
    if (isAlreadySaved) {
      setSavedAnswers(AiTutorService.removeSavedAnswer(aiMsg.id));
      return;
    }
    let relatedQuestion = activeSession?.title || 'UPSC Question';
    for (let j = msgIndex - 1; j >= 0; j--) {
      if (activeMessages[j]?.sender === 'user') {
        relatedQuestion = activeMessages[j].text;
        break;
      }
    }
    const updated = AiTutorService.saveAnswer({
      id: aiMsg.id,
      sessionId: activeSession?.id || '',
      sessionTitle: activeSession?.title || relatedQuestion,
      question: relatedQuestion,
      answer: aiMsg.text,
      paper: aiMsg.paper,
    });
    setSavedAnswers(updated);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!pageCfg.isEnabled || !svcCfg.aiServiceEnabled) {
    return (
      <div className="min-h-[calc(100vh-3.5rem)] w-full flex items-center justify-center p-6 relative overflow-hidden">
        <MentorBackgroundWaves />
        <div className="relative z-10 max-w-lg w-full bg-white/95 border border-[#DBEAFE] rounded-2xl p-8 text-center space-y-3 shadow-xl">
          <AlertCircle className="w-8 h-8 text-[#2563EB] mx-auto" />
          <h1 className="text-2xl font-bold tracking-tight text-[#0B1C3E]">Notutorr Mentor</h1>
          <p className="text-sm text-[#475569] leading-relaxed">{svcCfg.maintenanceMessage}</p>
        </div>
      </div>
    );
  }

  const filteredSessions = sessions.filter((s) =>
    !historyFilter.trim()
      ? true
      : s.title.toLowerCase().includes(historyFilter.trim().toLowerCase())
  );

  const navItems: Array<{
    id: MentorSidebarSection;
    label: string;
    icon: React.FC<{ className?: string; strokeWidth?: number }>;
  }> = [
    { id: 'mentor', label: 'Mentor', icon: Sparkles },
    ...(historyEnabled ? [{ id: 'conversations' as const, label: 'Conversations', icon: MessageCircle }] : []),
    { id: 'saved', label: 'Saved Answers', icon: Bookmark },
  ];

  return (
    <div className="h-[calc(100vh-3.5rem)] w-full flex overflow-hidden relative font-sans">
      {/* Responsive Backdrop for Mobile/Tablet Sidebar Drawer */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-[#030A1D]/60 backdrop-blur-[2px] z-30 lg:hidden"
        />
      )}

      {/* A. LEFT SIDEBAR — Fixed Dark Navy Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } fixed lg:static inset-y-0 left-0 z-40 w-60 xl:w-64 flex flex-col justify-between transition-transform duration-200 shrink-0 border-r border-[#122850]/80 select-none`}
        style={{
          background: 'linear-gradient(180deg, #07193B 0%, #041029 55%, #030A1C 100%)',
        }}
      >
        <div className="p-4 space-y-6">
          {/* Sidebar Branding Header */}
          <div className="flex items-center justify-between px-1 pt-1">
            <button
              type="button"
              onClick={handleReturnMentorHome}
              className="flex items-center gap-2.5 text-left group"
            >
              <img
                src={NOTUTORR_LOGO}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = NOTUTORR_LOGO_FALLBACK;
                }}
                alt="Notutorr"
                className="w-10 h-10 object-contain drop-shadow-[0_4px_10px_rgba(37,99,235,0.35)]"
              />
              <div className="flex flex-col leading-none">
                <span className="text-[17px] font-extrabold tracking-tight text-white">
                  Notutorr<sup className="text-[9px] font-semibold text-white/75 ml-0.5">®</sup>
                </span>
                <span
                  className="mt-1 inline-block px-2.5 py-0.5 rounded-md text-[12px] font-bold italic text-white w-fit shadow-[0_3px_10px_rgba(245,158,11,0.4)]"
                  style={{
                    background: 'linear-gradient(135deg, #F59E0B 0%, #EA580C 100%)',
                  }}
                >
                  Mentor
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 lg:hidden"
              aria-label="Close Mentor menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Three Navigation Links: Mentor, Conversations, Saved Answers */}
          <nav className="space-y-1.5" aria-label="Notutorr Mentor Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'mentor') {
                      if (activeNav !== 'mentor') {
                        setActiveNav('mentor');
                      } else if (activeSession && !isSending) {
                        setActiveSessionId(null);
                      }
                    } else {
                      setActiveNav(item.id);
                    }
                    setSidebarOpen(false);
                  }}
                  style={
                    isActive
                      ? {
                          background: 'linear-gradient(90deg, #2563EB 0%, #0EA5E9 100%)',
                        }
                      : undefined
                  }
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] font-medium transition-all duration-150 ${
                    isActive
                      ? 'text-white font-semibold shadow-[0_6px_18px_-4px_rgba(14,165,233,0.55)]'
                      : 'text-[#CBD5E1] hover:text-white hover:bg-[#0D2148]/80'
                  }`}
                >
                  <Icon className="w-[17px] h-[17px] shrink-0" strokeWidth={1.85} />
                  <span className="truncate">{item.label}</span>
                  {item.id === 'saved' && savedAnswers.length > 0 && (
                    <span className="ml-auto text-[11px] font-semibold px-1.5 py-0.5 rounded-full bg-white/15 text-white/90">
                      {savedAnswers.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Subtle Bottom Academic Status Label (keeps sidebar clean & anchored) */}
        <div className="p-4 border-t border-[#122850]/60 text-[11px] text-[#7D95BA]">
          <p className="font-medium text-[#94A3B8]">Notutorr Mentor</p>
          <p className="text-[10.5px] text-[#64748B] mt-0.5">UPSC Preparation Assistant</p>
        </div>
      </aside>

      {/* B. MAIN WORKSPACE — Approved Light-Blue & Subtle Abstract Wave Design */}
      <main className="keep-paper-white flex-1 flex flex-col min-w-0 relative overflow-hidden text-[#0F172A]">
        <MentorBackgroundWaves />

        {/* Mobile / Tablet Compact Trigger Row (shown on Hero/List screens below lg) */}
        {(!activeSession || activeNav !== 'mentor') && (
          <div className="relative z-10 px-4 pt-3 flex items-center justify-between lg:hidden shrink-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/85 backdrop-blur-md border border-[#BFDBFE] text-[#0B1C3E] text-xs font-semibold shadow-xs"
              aria-label="Open Mentor menu"
            >
              <PanelLeft className="w-4 h-4 text-[#2563EB]" />
              <span>Menu</span>
            </button>
          </div>
        )}

        {/* VIEW 1: CONVERSATIONS DIRECTORY */}
        {activeNav === 'conversations' ? (
          <div className="relative z-10 flex-1 overflow-y-auto px-4 sm:px-8 py-6">
            <div className="max-w-3xl mx-auto space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#0B1C3E] tracking-tight">
                    Conversations
                  </h2>
                  <p className="text-xs sm:text-sm text-[#475569] mt-0.5">
                    Resume any previous UPSC Mentor discussion or begin a fresh question.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleReturnMentorHome}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white shadow-md transition-transform active:scale-95 w-fit"
                  style={{
                    background: 'linear-gradient(135deg, #2563EB 0%, #0EA5E9 100%)',
                  }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  New Question
                </button>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={historyFilter}
                  onChange={(e) => setHistoryFilter(e.target.value)}
                  placeholder="Search conversations..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white/95 border border-[#BFDBFE] text-sm text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:border-[#2563EB] shadow-xs"
                />
              </div>

              {filteredSessions.length === 0 ? (
                <div className="bg-white/90 border border-[#DBEAFE] rounded-2xl p-10 text-center space-y-3 shadow-xs">
                  <MessageCircle className="w-8 h-8 text-[#60A5FA] mx-auto" />
                  <p className="text-sm font-semibold text-[#0B1C3E]">No conversations yet</p>
                  <p className="text-xs text-[#64748B]">
                    Ask your first UPSC question from the Mentor screen to begin.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredSessions.map((s) => (
                    <div
                      key={s.id}
                      className="group flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-white/92 hover:bg-white border border-[#DBEAFE] hover:border-[#93C5FD] shadow-xs transition-all"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setActiveSessionId(s.id);
                          setActiveNav('mentor');
                          setErrorMsg(null);
                        }}
                        className="flex-1 flex items-center gap-3 text-left min-w-0"
                      >
                        <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                          <MessageCircle className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#0B1C3E] truncate">{s.title}</p>
                          <p className="text-[11.5px] text-[#64748B] mt-0.5">
                            {s.messages.length} messages ·{' '}
                            {new Date(s.updatedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </button>

                      {confirmDeleteId === s.id ? (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleDeleteSession(s.id)}
                            className="px-2.5 py-1 rounded-lg bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 text-xs font-semibold"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 text-xs text-[#64748B] hover:text-[#0F172A]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(s.id)}
                          className="p-2 rounded-lg text-[#94A3B8] hover:text-red-500 hover:bg-red-50 transition-colors shrink-0"
                          title="Delete conversation"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : activeNav === 'saved' ? (
          /* VIEW 2: SAVED ANSWERS LIBRARY */
          <div className="relative z-10 flex-1 overflow-y-auto px-4 sm:px-8 py-6">
            <div className="max-w-3xl mx-auto space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#0B1C3E] tracking-tight">
                    Saved Answers
                  </h2>
                  <p className="text-xs sm:text-sm text-[#475569] mt-0.5">
                    Bookmarked UPSC Mentor explanations for quick revision.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleReturnMentorHome}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-[#0B1C3E] bg-white border border-[#BFDBFE] hover:border-[#2563EB] shadow-xs w-fit"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#2563EB]" />
                  Back to Mentor
                </button>
              </div>

              {savedAnswers.length === 0 ? (
                <div className="bg-white/90 border border-[#DBEAFE] rounded-2xl p-10 text-center space-y-3 shadow-xs">
                  <Bookmark className="w-8 h-8 text-[#60A5FA] mx-auto" />
                  <p className="text-sm font-semibold text-[#0B1C3E]">No saved answers yet</p>
                  <p className="text-xs text-[#64748B]">
                    Click the Save icon on any Mentor response during a conversation to bookmark it here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {savedAnswers.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-white/95 border border-[#DBEAFE] p-5 shadow-xs space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="text-[15px] font-bold text-[#0B1C3E] leading-snug">
                            {item.question}
                          </h3>
                          <p className="text-[11px] text-[#64748B] mt-1">
                            Saved {new Date(item.savedAt).toLocaleDateString()}
                            {item.paper ? ` · ${item.paper}` : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleCopy(item.id, item.answer)}
                            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#2563EB] hover:bg-[#EFF6FF]"
                            title="Copy answer"
                          >
                            {copiedId === item.id ? (
                              <Check className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setSavedAnswers(AiTutorService.removeSavedAnswer(item.id))}
                            className="p-1.5 rounded-lg text-[#64748B] hover:text-red-500 hover:bg-red-50"
                            title="Remove from Saved Answers"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-[#E2E8F0]">
                        {renderChatMarkdown(item.answer)}
                      </div>

                      {item.sessionId && sessions.some((s) => s.id === item.sessionId) && (
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveSessionId(item.sessionId);
                              setActiveNav('mentor');
                            }}
                            className="text-xs font-semibold text-[#2563EB] hover:underline"
                          >
                            Open full conversation →
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : !activeSession ? (
          /* VIEW 3: MENTOR HERO LANDING PAGE (Matches Approved Light-Blue Reference) */
          <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 sm:px-8 pb-10">
            <div className="w-full max-w-[680px] flex flex-col items-center text-center -mt-6 sm:-mt-8">
              {/* Central Branding Block: Existing Owl Logo | Notutorr® + Mentor Pill */}
              <div className="flex items-center justify-center gap-4 sm:gap-5 mb-4">
                <img
                  src={NOTUTORR_LOGO}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = NOTUTORR_LOGO_FALLBACK;
                  }}
                  alt="Notutorr Mentor"
                  className="w-16 h-16 sm:w-20 sm:h-20 object-contain drop-shadow-[0_10px_22px_rgba(37,99,235,0.18)] select-none"
                />

                <div className="h-12 sm:h-16 w-[1.5px] bg-[#0B1C3E]/25 shrink-0" />

                <div className="flex flex-col items-start text-left">
                  <span className="text-[30px] sm:text-[42px] font-extrabold tracking-tight text-[#0B1C3E] leading-none">
                    Notutorr
                    <sup className="text-[12px] sm:text-[15px] font-semibold text-[#334155] ml-0.5 align-super">
                      ®
                    </sup>
                  </span>
                  <span
                    className="mt-1.5 inline-flex items-center justify-center px-4 sm:px-5 py-1 rounded-xl text-[20px] sm:text-[26px] font-extrabold italic text-white leading-none shadow-[0_8px_20px_-6px_rgba(234,88,12,0.5)]"
                    style={{
                      background: 'linear-gradient(135deg, #F59E0B 0%, #F97316 100%)',
                    }}
                  >
                    Mentor
                  </span>
                </div>
              </div>

              {/* Tagline */}
              <p className="text-[11px] sm:text-[13.5px] font-semibold tracking-[0.26em] text-[#0F172A] uppercase select-none">
                YOUR <span className="text-[#F59E0B] font-extrabold">UPSC</span> PREPARATION ASSISTANT
              </p>

              {/* Subtle Cyan Horizon Light Flare under Tagline */}
              <div
                className="w-64 sm:w-96 h-[2px] mt-3.5 mb-8 sm:mb-9 rounded-full"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(56,189,248,0) 0%, rgba(56,189,248,0.45) 35%, rgba(14,165,233,0.95) 50%, rgba(56,189,248,0.45) 65%, rgba(56,189,248,0) 100%)',
                  boxShadow: '0 0 14px rgba(56,189,248,0.55)',
                }}
              />

              {/* Central Search Bar — Strictly Search Icon + Input + Blue Send Pill */}
              {inputVisible && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSend();
                  }}
                  className="w-full rounded-full bg-white border border-[#BFDBFE] pl-5 sm:pl-6 pr-2 py-2 flex items-center gap-3 shadow-[0_14px_38px_-10px_rgba(37,99,235,0.20),0_4px_14px_-4px_rgba(14,165,233,0.12)] focus-within:border-[#38BDF8] focus-within:shadow-[0_18px_44px_-8px_rgba(37,99,235,0.28),0_0_0_4px_rgba(56,189,248,0.14)] transition-all duration-200"
                >
                  <Search
                    className="w-5 h-5 sm:w-[22px] sm:h-[22px] text-[#334155] shrink-0"
                    strokeWidth={1.9}
                  />
                  <input
                    ref={heroInputRef}
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={displayPlaceholder}
                    disabled={Boolean(previewConfig)}
                    maxLength={runtimeConfig.usageStatus?.maxInputLength || 2000}
                    className="flex-1 min-w-0 bg-transparent text-[#0F172A] placeholder:text-[#64748B] text-[15px] sm:text-[17px] font-normal py-2 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!inputText.trim() || Boolean(previewConfig)}
                    aria-label="Send UPSC question"
                    style={{
                      background: 'linear-gradient(135deg, #2563EB 0%, #0EA5E9 100%)',
                    }}
                    className="h-10 sm:h-11 px-5 sm:px-6 rounded-full flex items-center justify-center text-white shadow-[0_6px_18px_-4px_rgba(37,99,235,0.55)] hover:brightness-110 active:scale-95 disabled:opacity-75 transition-all shrink-0 cursor-pointer"
                  >
                    <Send className="w-[18px] h-[18px] fill-current" strokeWidth={1.8} />
                  </button>
                </form>
              )}

              {errorMsg && (
                <div className="mt-4 max-w-xl mx-auto px-4 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                  {errorMsg}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* VIEW 4: ACTIVE CONVERSATION THREAD */
          <>
            <header className="relative z-10 h-13 px-4 sm:px-6 border-b border-[#DBEAFE] bg-white/80 backdrop-blur-md flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  className="p-1.5 rounded-lg text-[#475569] hover:text-[#0B1C3E] hover:bg-[#EFF6FF] lg:hidden"
                  aria-label="Open Mentor menu"
                >
                  <PanelLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleReturnMentorHome}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#1E3A8A] bg-[#EFF6FF] hover:bg-[#DBEAFE] transition-colors shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Mentor Home</span>
                </button>
                <span className="text-sm font-bold text-[#0B1C3E] truncate">
                  {activeSession.title}
                </span>
              </div>

              {pageCfg.showNewChatButton && (
                <button
                  type="button"
                  onClick={handleReturnMentorHome}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-white shadow-xs hover:brightness-110 transition-all shrink-0"
                  style={{
                    background: 'linear-gradient(135deg, #2563EB 0%, #0EA5E9 100%)',
                  }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Question</span>
                </button>
              )}
            </header>

            <div className="relative z-10 flex-1 overflow-y-auto px-4 sm:px-6 py-6">
              <div className="max-w-3xl mx-auto space-y-6">
                {activeMessages.map((msg, msgIdx) => {
                  if (msg.sender === 'user') {
                    return (
                      <div key={msg.id} className="flex justify-end">
                        <div
                          className="max-w-[84%] sm:max-w-[75%] rounded-2xl rounded-tr-sm px-4 py-3 text-[14.5px] leading-relaxed text-white shadow-[0_6px_18px_-6px_rgba(37,99,235,0.45)]"
                          style={{
                            background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                          }}
                        >
                          <p className="whitespace-pre-wrap">{msg.text}</p>
                        </div>
                      </div>
                    );
                  }

                  const isCurrentlyStreaming = isSending && streamingMsgId === msg.id;
                  const isSaved = savedAnswers.some((item) => item.id === msg.id);

                  return (
                    <div key={msg.id} className="flex justify-start">
                      <div className="w-full max-w-[94%] space-y-2">
                        <div className="rounded-2xl rounded-tl-sm bg-white/95 border border-[#DBEAFE] px-5 py-4 shadow-[0_6px_22px_-10px_rgba(15,23,42,0.12)]">
                          {isCurrentlyStreaming && !msg.text ? (
                            <div className="inline-flex items-center gap-2 py-1 text-xs font-medium text-[#475569]">
                              <span className="w-2 h-2 rounded-full bg-[#2563EB] animate-bounce" />
                              <span className="w-2 h-2 rounded-full bg-[#0EA5E9] animate-bounce [animation-delay:120ms]" />
                              <span className="w-2 h-2 rounded-full bg-[#2563EB] animate-bounce [animation-delay:240ms]" />
                              <span className="ml-1">Notutorr Mentor is preparing your answer...</span>
                            </div>
                          ) : (
                            <div>{renderChatMarkdown(msg.text)}</div>
                          )}

                          {msg.images && msg.images.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 mt-3 border-t border-[#E2E8F0]">
                              {msg.images.map((img) => (
                                <div
                                  key={img.id}
                                  className="rounded-xl bg-[#F8FAFC] border border-[#DBEAFE] overflow-hidden"
                                >
                                  <button
                                    type="button"
                                    onClick={() => setLightboxImage(img)}
                                    className="w-full block bg-white"
                                  >
                                    <img
                                      src={img.thumbnailUrl || img.url}
                                      alt={img.caption}
                                      className="w-full h-44 object-contain p-1.5"
                                      loading="lazy"
                                    />
                                  </button>
                                  <div className="px-3 py-2 border-t border-[#E2E8F0]">
                                    <p className="text-xs text-[#334155] line-clamp-2">
                                      {img.caption}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {msg.text && !isCurrentlyStreaming && (
                          <div className="flex items-center gap-2 pl-1">
                            {showCopy && (
                              <button
                                type="button"
                                onClick={() => handleCopy(msg.id, msg.text)}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11.5px] font-medium text-[#475569] hover:text-[#0B1C3E] hover:bg-white/80 transition-colors"
                              >
                                {copiedId === msg.id ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                                    <span>Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleToggleSaveAnswer(msg, msgIdx)}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11.5px] font-medium transition-colors ${
                                isSaved
                                  ? 'text-[#2563EB] bg-[#EFF6FF] font-semibold'
                                  : 'text-[#475569] hover:text-[#0B1C3E] hover:bg-white/80'
                              }`}
                            >
                              <Bookmark
                                className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#2563EB]' : ''}`}
                              />
                              <span>{isSaved ? 'Saved' : 'Save Answer'}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {errorMsg && (
              <div className="relative z-10 px-4 pb-2">
                <div className="max-w-3xl mx-auto px-3.5 py-2 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center justify-between">
                  <span>{errorMsg}</span>
                  <button
                    type="button"
                    onClick={() => setErrorMsg(null)}
                    className="ml-3 hover:text-red-900"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {inputVisible && (
              <div className="relative z-10 px-4 sm:px-6 py-3.5 border-t border-[#DBEAFE]/90 bg-white/75 backdrop-blur-md">
                <div className="max-w-3xl mx-auto rounded-full bg-white border border-[#BFDBFE] pl-4 pr-1.5 py-1.5 flex items-center gap-2.5 shadow-[0_8px_24px_-8px_rgba(37,99,235,0.18)] focus-within:border-[#38BDF8] transition-all">
                  <Search className="w-4 h-4 text-[#475569] shrink-0" />
                  <textarea
                    ref={chatInputRef}
                    rows={1}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={displayPlaceholder}
                    disabled={Boolean(previewConfig)}
                    className="flex-1 bg-transparent text-[#0F172A] placeholder:text-[#64748B] text-[15px] leading-relaxed resize-none focus:outline-none py-1 max-h-36"
                  />
                  {isSending ? (
                    <button
                      type="button"
                      onClick={handleStop}
                      title="Stop generating"
                      className="h-9 px-4 rounded-full bg-[#0B1C3E] text-white flex items-center justify-center hover:bg-[#162C5B] transition-colors shrink-0"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSend}
                      disabled={!inputText.trim() || Boolean(previewConfig)}
                      aria-label="Send follow-up question"
                      style={{
                        background: 'linear-gradient(135deg, #2563EB 0%, #0EA5E9 100%)',
                      }}
                      className="h-9 px-5 rounded-full flex items-center justify-center text-white shadow-sm hover:brightness-110 disabled:opacity-70 transition-all shrink-0"
                    >
                      <Send className="w-4 h-4 fill-current" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Lightbox for requested diagram/map images */}
      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-3xl w-full bg-white border border-[#DBEAFE] rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#E2E8F0]">
              <span className="text-xs font-semibold text-[#0B1C3E] truncate">
                {lightboxImage.caption}
              </span>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="p-1 rounded-lg text-[#64748B] hover:text-[#0F172A]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-[#F8FAFC] p-4 flex items-center justify-center">
              <img
                src={lightboxImage.url}
                alt={lightboxImage.caption}
                className="max-h-[70vh] object-contain"
              />
            </div>
            <div className="px-4 py-2.5 border-t border-[#E2E8F0] text-xs text-[#64748B]">
              <span>{lightboxImage.attribution}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
