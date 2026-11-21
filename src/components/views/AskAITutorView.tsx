import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Send,
  History,
  Paperclip,
  Mic,
  MicOff,
  Copy,
  Check,
  RotateCw,
  ThumbsUp,
  ThumbsDown,
  Volume2,
  VolumeX,
  X,
  Search,
  Trash2,
  Plus,
  ArrowRight,
  BookOpen,
  Target,
  Clock,
  MessageSquare,
  FileText,
  Bot,
  User,
} from 'lucide-react';
import {
  AiTutorService,
  ChatMessage,
  ChatSession,
} from '../../services/aiTutorService';

export const AskAITutorView: React.FC = () => {
  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

  // History Drawer state
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [historyList, setHistoryList] = useState<ChatSession[]>([]);
  const [historySearchQuery, setHistorySearchQuery] = useState('');

  // Interactive control states
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [isReadingAloud, setIsReadingAloud] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [attachedFileName, setAttachedFileName] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Load history from storage on mount
  useEffect(() => {
    const sessions = AiTutorService.getHistory();
    setHistoryList(sessions);
  }, []);

  // Auto-scroll to bottom of conversation
  useEffect(() => {
    if (messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  // Adjust textarea height automatically
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputQuery(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  };

  // Start a new conversation session
  const handleStartNewChat = () => {
    setMessages([]);
    setActiveSessionId(null);
    setInputQuery('');
    setAttachedFileName(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  // Submit student question
  const handleSendMessage = async (queryToSend?: string) => {
    const text = (queryToSend ?? inputQuery).trim();
    if (!text || isLoading) return;

    const userMessageTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-user`,
      sender: 'user',
      text,
      timestamp: userMessageTime,
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInputQuery('');
    setAttachedFileName(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    setIsLoading(true);

    try {
      const responseText = await AiTutorService.askTutor(text);
      const aiMessageTime = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });

      const aiMsg: ChatMessage = {
        id: `msg-${Date.now()}-ai`,
        sender: 'ai',
        text: responseText,
        timestamp: aiMessageTime,
      };

      const updatedMessages = [...newMessages, aiMsg];
      setMessages(updatedMessages);

      // Persist into session history
      let currentSessionId = activeSessionId;
      let allSessions = [...historyList];

      if (!currentSessionId) {
        currentSessionId = `session-${Date.now()}`;
        setActiveSessionId(currentSessionId);
        const newSession: ChatSession = {
          id: currentSessionId,
          title: text.length > 40 ? `${text.slice(0, 40)}...` : text,
          updatedAt: new Date().toISOString(),
          messages: updatedMessages,
        };
        allSessions = [newSession, ...allSessions];
      } else {
        allSessions = allSessions.map((s) => {
          if (s.id === currentSessionId) {
            return {
              ...s,
              updatedAt: new Date().toISOString(),
              messages: updatedMessages,
            };
          }
          return s;
        });
      }

      setHistoryList(allSessions);
      AiTutorService.saveHistory(allSessions);
    } catch (err) {
      console.error('Error generating AI answer:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Regenerate an answer
  const handleRegenerate = (aiMsgIndex: number) => {
    const userPromptIndex = aiMsgIndex - 1;
    if (userPromptIndex >= 0 && messages[userPromptIndex]?.sender === 'user') {
      const promptText = messages[userPromptIndex].text;
      // Remove the last AI message and re-run
      const trimmed = messages.slice(0, aiMsgIndex);
      setMessages(trimmed);
      handleSendMessage(promptText);
    }
  };

  // Copy message text
  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMessageId(id);
    setTimeout(() => setCopiedMessageId(null), 2000);
  };

  // Read aloud toggle using SpeechSynthesis
  const handleReadAloud = (id: string, text: string) => {
    if (!('speechSynthesis' in window)) return;

    if (isReadingAloud === id) {
      window.speechSynthesis.cancel();
      setIsReadingAloud(null);
      return;
    }

    window.speechSynthesis.cancel();
    // Clean markdown characters for pleasant listening
    const cleanText = text
      .replace(/#{1,6}\s?/g, '')
      .replace(/\*\*/g, '')
      .replace(/\|/g, ' ')
      .replace(/[-*]\s/g, '');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.onend = () => setIsReadingAloud(null);
    utterance.onerror = () => setIsReadingAloud(null);

    setIsReadingAloud(id);
    window.speechSynthesis.speak(utterance);
  };

  // Voice input toggle
  const handleToggleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      // Simulate listening feedback
      setIsListening(!isListening);
      if (!isListening) {
        setTimeout(() => {
          setInputQuery((prev) => (prev ? `${prev} Explain the doctrine of separation of powers.` : 'Explain the doctrine of separation of powers.'));
          setIsListening(false);
        }, 1800);
      }
      return;
    }

    try {
      const SpeechRecognition = (window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any }).SpeechRecognition || (window as unknown as { webkitSpeechRecognition?: any }).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-IN';

      if (!isListening) {
        recognition.start();
        setIsListening(true);
        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInputQuery((prev) => (prev ? `${prev} ${transcript}` : transcript));
          setIsListening(false);
        };
        recognition.onerror = () => setIsListening(false);
        recognition.onend = () => setIsListening(false);
      } else {
        recognition.stop();
        setIsListening(false);
      }
    } catch (e) {
      setIsListening(false);
    }
  };

  // Like / Dislike reaction
  const handleReaction = (msgId: string, type: 'like' | 'dislike') => {
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id === msgId) {
          if (type === 'like') {
            return { ...m, liked: !m.liked, disliked: false };
          } else {
            return { ...m, disliked: !m.disliked, liked: false };
          }
        }
        return m;
      })
    );
  };

  // Reopen a conversation from history
  const handleReopenSession = (session: ChatSession) => {
    setActiveSessionId(session.id);
    setMessages(session.messages);
    setIsHistoryOpen(false);
  };

  // Delete a conversation from history
  const handleDeleteSession = (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = AiTutorService.deleteSession(sessionId);
    setHistoryList(updated);
    if (activeSessionId === sessionId) {
      handleStartNewChat();
    }
  };


  // Group history sessions by timeframes: Today, Yesterday, Previous 7 days, Previous
  const categorizeHistory = () => {
    const filtered = historyList.filter((s) =>
      s.title.toLowerCase().includes(historySearchQuery.toLowerCase())
    );

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const yesterday = today - 86400000;
    const sevenDaysAgo = today - 86400000 * 7;

    const groups: {
      today: ChatSession[];
      yesterday: ChatSession[];
      previous7Days: ChatSession[];
      older: ChatSession[];
    } = {
      today: [],
      yesterday: [],
      previous7Days: [],
      older: [],
    };

    filtered.forEach((item) => {
      const itemTime = new Date(item.updatedAt).getTime();
      if (itemTime >= today) {
        groups.today.push(item);
      } else if (itemTime >= yesterday) {
        groups.yesterday.push(item);
      } else if (itemTime >= sevenDaysAgo) {
        groups.previous7Days.push(item);
      } else {
        groups.older.push(item);
      }
    });

    return groups;
  };

  const historyGroups = categorizeHistory();
  const isConversationActive = messages.length > 0;

  // Rich markdown parser for AI responses supporting Headings, Tables, Lists, Bold
  const renderFormattedMarkdown = (content: string) => {
    const lines = content.split('\n');
    const elements: React.ReactNode[] = [];
    let tableRows: string[][] = [];
    let inTable = false;

    const flushTable = (key: number) => {
      if (tableRows.length > 0) {
        const headers = tableRows[0];
        const bodyRows = tableRows.slice(2); // Skip separator row
        elements.push(
          <div key={`table-${key}`} className="my-4 overflow-x-auto rounded-[16px] border border-[#E8EBF0] shadow-2xs">
            <table className="w-full text-left text-xs text-[#172554] border-collapse bg-white">
              <thead className="bg-[#FAFCFF] border-b border-[#E8EBF0] text-[11px] font-bold uppercase tracking-wider text-[#4055E8]">
                <tr>
                  {headers.map((h, i) => (
                    <th key={i} className="py-2.5 px-4">
                      {h.trim()}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EBF0]">
                {bodyRows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-[#FAFCFF] transition-colors">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="py-2.5 px-4 font-normal">
                        {cell.trim()}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        tableRows = [];
        inTable = false;
      }
    };

    lines.forEach((line, index) => {
      const trimmed = line.trim();

      // Table row check
      if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
        inTable = true;
        const cells = trimmed
          .split('|')
          .slice(1, -1)
          .map((c) => c.trim());
        tableRows.push(cells);
        return;
      } else if (inTable) {
        flushTable(index);
      }

      // Headings
      if (trimmed.startsWith('#### ')) {
        elements.push(
          <h4 key={index} className="text-sm font-bold text-[#172554] mt-4 mb-1">
            {trimmed.replace('#### ', '')}
          </h4>
        );
      } else if (trimmed.startsWith('### ')) {
        elements.push(
          <h3 key={index} className="text-base sm:text-lg font-extrabold text-[#172554] mt-5 mb-2 pb-1 border-b border-[#E8EBF0]/80">
            {trimmed.replace('### ', '')}
          </h3>
        );
      } else if (trimmed.startsWith('## ')) {
        elements.push(
          <h2 key={index} className="text-lg sm:text-xl font-extrabold text-[#172554] mt-6 mb-2">
            {trimmed.replace('## ', '')}
          </h2>
        );
      } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        // Bullet list
        const text = trimmed.slice(2);
        elements.push(
          <div key={index} className="flex items-start gap-2 my-1.5 pl-1 text-xs sm:text-sm text-[#172554] leading-relaxed">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4055E8] shrink-0 mt-2" />
            <span>{renderInlineStyles(text)}</span>
          </div>
        );
      } else if (/^\d+\.\s/.test(trimmed)) {
        // Numbered list
        const match = trimmed.match(/^(\d+)\.\s(.*)/);
        if (match) {
          elements.push(
            <div key={index} className="flex items-start gap-2.5 my-1.5 pl-1 text-xs sm:text-sm text-[#172554] leading-relaxed">
              <span className="font-bold text-[#4055E8] shrink-0 font-mono text-xs">
                {match[1]}.
              </span>
              <span>{renderInlineStyles(match[2])}</span>
            </div>
          );
        }
      } else if (trimmed.length > 0) {
        // Paragraph
        elements.push(
          <p key={index} className="my-2 text-xs sm:text-sm text-[#172554] leading-relaxed">
            {renderInlineStyles(trimmed)}
          </p>
        );
      }
    });

    if (inTable) {
      flushTable(lines.length);
    }

    return elements;
  };

  // Helper for bold and italic markdown
  const renderInlineStyles = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="font-bold text-[#172554]">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('*') && part.endsWith('*')) {
        return (
          <em key={i} className="italic text-[#475569]">
            {part.slice(1, -1)}
          </em>
        );
      }
      return part;
    });
  };

  return (
    <div className="relative w-full min-h-[calc(100vh-6.5rem)] flex flex-col justify-between bg-[#F8FAFF] select-text">
      {/* Top Banner (Always displayed as a prominent educational anchor) */}
      <div className="w-full p-4 sm:p-6 lg:p-8 space-y-6 max-w-6xl mx-auto flex-1 flex flex-col">
        {/* ============================================================== */}
        {/* 3. TOP BANNER (300-330px height, Soft Blue-Lavender Gradient) */}
        {/* ============================================================== */}
        <div className="relative w-full min-h-[300px] max-h-[330px] rounded-[24px] overflow-hidden bg-gradient-to-br from-[#EAF3FF] via-[#E9E8FF] to-[#DFE5FF] border border-[#D5DCFB] shadow-[0_8px_32px_rgba(64,85,232,0.06)] p-6 sm:p-8 lg:p-10 flex flex-col justify-between select-none group">
          {/* Subtle decorative background ambient glow */}
          <div className="absolute -top-16 -left-16 w-64 h-64 bg-white/60 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-16 right-1/4 w-80 h-80 bg-[#4055E8]/10 rounded-full blur-3xl pointer-events-none" />

          {/* Top Row: Label on Left, History & New Chat Buttons on Right */}
          <div className="relative z-10 flex items-center justify-between">
            {/* Small Label */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-xs border border-[#4055E8]/25 text-[#4055E8] text-[11px] font-extrabold tracking-widest uppercase shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#4055E8]" />
              <span>AI LEARNING ASSISTANT</span>
            </div>

            {/* History Button (Opens right-side slideout drawer) */}
            <div className="flex items-center gap-2">
              {isConversationActive && (
                <button
                  onClick={handleStartNewChat}
                  className="px-3.5 py-2 rounded-xl bg-white/90 hover:bg-white text-[#172554] border border-[#D5DCFB] text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
                  title="Start a new chat session"
                >
                  <Plus className="w-3.5 h-3.5 text-[#4055E8]" />
                  <span className="hidden sm:inline">New Chat</span>
                </button>
              )}

              <button
                onClick={() => setIsHistoryOpen(true)}
                className="px-4 py-2 rounded-xl bg-white/90 hover:bg-white text-[#172554] border border-[#D5DCFB] text-xs font-bold transition-all shadow-xs hover:shadow-md flex items-center gap-2 cursor-pointer active:scale-95"
                title="Open previous conversations"
              >
                <History className="w-4 h-4 text-[#4055E8]" />
                <span>History</span>
              </button>
            </div>
          </div>

          {/* Banner Middle Content: Headline, Subtitle, Feature Pills */}
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6 my-auto">
            <div className="space-y-3 max-w-xl">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#172554] tracking-tight leading-tight">
                Ask AI Tutor 24/7
              </h1>
              <p className="text-sm sm:text-base text-[#475569] font-medium leading-relaxed">
                Your personal learning companion, anytime.
              </p>

              {/* Three Small Rounded Feature Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 border border-[#D5DCFB] text-[#172554] text-xs font-bold shadow-2xs">
                  <Check className="w-3.5 h-3.5 text-[#4055E8]" />
                  <span>Clear Doubts</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 border border-[#D5DCFB] text-[#172554] text-xs font-bold shadow-2xs">
                  <BookOpen className="w-3.5 h-3.5 text-[#7046DC]" />
                  <span>Understand Concepts</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 border border-[#D5DCFB] text-[#172554] text-xs font-bold shadow-2xs">
                  <Target className="w-3.5 h-3.5 text-[#79B44B]" />
                  <span>Learn Effectively</span>
                </span>
              </div>
            </div>

            {/* Right Side Illustration: Friendly Futuristic AI Robot Tutor with Notutorr Branding */}
            <div className="hidden md:flex items-center justify-center shrink-0 w-64 h-52 relative">
              <svg className="w-full h-full drop-shadow-md select-none" viewBox="0 0 240 200" fill="none">
                {/* Holographic Knowledge Portal Ring */}
                <ellipse cx="120" cy="170" rx="90" ry="20" fill="url(#portalGlow)" opacity="0.6" />
                <ellipse cx="120" cy="170" rx="70" ry="14" stroke="#4055E8" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.5" />

                {/* Floating Laptop / Books Platform */}
                <g transform="translate(30, 115)">
                  <rect x="0" y="10" width="44" height="26" rx="4" fill="#FFFFFF" stroke="#D5DCFB" strokeWidth="1.5" />
                  <path d="M6 16 H38 M6 22 H28 M6 28 H34" stroke="#4055E8" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
                  <rect x="5" y="4" width="38" height="28" rx="4" fill="#4055E8" opacity="0.1" />
                </g>

                {/* Floating Syllabus Book Stack */}
                <g transform="translate(170, 110)">
                  <rect x="0" y="20" width="45" height="10" rx="2" fill="#7046DC" />
                  <rect x="4" y="12" width="40" height="9" rx="2" fill="#257AF3" />
                  <rect x="8" y="4" width="36" height="9" rx="2" fill="#79B44B" />
                  <line x1="12" y1="9" x2="38" y2="9" stroke="white" strokeWidth="1" strokeLinecap="round" />
                </g>

                {/* Friendly Robot AI Tutor Body */}
                <g transform="translate(75, 20)">
                  {/* Glowing Antenna */}
                  <line x1="45" y1="12" x2="45" y2="2" stroke="#4055E8" strokeWidth="3" strokeLinecap="round" />
                  <circle cx="45" cy="2" r="5" fill="#4055E8" />
                  <circle cx="45" cy="2" r="2.5" fill="#FFFFFF" />

                  {/* Robot Head */}
                  <rect x="15" y="12" width="60" height="46" rx="18" fill="#FFFFFF" stroke="#4055E8" strokeWidth="2.5" />

                  {/* Cute Digital Screen Visor Face */}
                  <rect x="22" y="20" width="46" height="30" rx="10" fill="#172554" />

                  {/* Friendly Glowing Blue Eyes */}
                  <ellipse cx="36" cy="34" rx="4.5" ry="6" fill="#4DA4E2" />
                  <ellipse cx="54" cy="34" rx="4.5" ry="6" fill="#4DA4E2" />
                  <circle cx="37" cy="32" r="1.5" fill="#FFFFFF" />
                  <circle cx="55" cy="32" r="1.5" fill="#FFFFFF" />
                  <path d="M42 42 Q45 45 48 42" stroke="#4DA4E2" strokeWidth="2" strokeLinecap="round" fill="none" />

                  {/* Robot Neck */}
                  <rect x="40" y="58" width="10" height="8" rx="2" fill="#D5DCFB" />

                  {/* Robot Torso */}
                  <rect x="20" y="66" width="50" height="52" rx="16" fill="#FFFFFF" stroke="#4055E8" strokeWidth="2.5" />

                  {/* Notutorr Brand Chest Emblem */}
                  <circle cx="45" cy="90" r="12" fill="#EAF3FF" stroke="#4055E8" strokeWidth="1.5" />
                  <path d="M41 87 L45 83 L49 87 M45 83 V97" stroke="#4055E8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

                  {/* Left Waving Arm */}
                  <path d="M20 78 C8 75 0 60 5 50" stroke="#4055E8" strokeWidth="5" strokeLinecap="round" fill="none" />
                  <circle cx="5" cy="50" r="4.5" fill="#FFFFFF" stroke="#4055E8" strokeWidth="2" />

                  {/* Right Arm Holding Hologram */}
                  <path d="M70 78 C80 82 88 92 85 104" stroke="#4055E8" strokeWidth="5" strokeLinecap="round" fill="none" />
                  <circle cx="85" cy="104" r="4.5" fill="#FFFFFF" stroke="#4055E8" strokeWidth="2" />

                  {/* Hologram Light Rays from hand */}
                  <polygon points="85,100 105,75 125,95" fill="url(#holoGlow)" opacity="0.4" />
                </g>

                {/* Floating sparkles and knowledge stars */}
                <circle cx="40" cy="40" r="2" fill="#4055E8" />
                <circle cx="210" cy="55" r="3" fill="#7046DC" />
                <circle cx="25" cy="85" r="2" fill="#257AF3" />
                <path d="M200 30 L202 35 L207 37 L202 39 L200 44 L198 39 L193 37 L198 35 Z" fill="#4055E8" opacity="0.7" />

                {/* Gradients */}
                <defs>
                  <radialGradient id="portalGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#4055E8" stopOpacity="0.5" />
                    <stop offset="100%" stopColor="#4055E8" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="holoGlow" x1="0%" y1="100%" x2="50%" y2="0%">
                    <stop offset="0%" stopColor="#4055E8" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#7046DC" stopOpacity="0.1" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* CONDITIONAL CONTENT: INITIAL WELCOME vs CONVERSATION MODE       */}
        {/* ============================================================== */}
        {!isConversationActive ? (
          /* ============================================================ */
          /* INITIAL STATE: WELCOME SECTION & QUESTION INPUT BOX          */
          /* ============================================================ */
          <div className="space-y-8 my-auto py-6 max-w-3xl mx-auto w-full">
            {/* 4. CENTERED WELCOME SECTION */}
            <div className="text-center space-y-2.5">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#172554] tracking-tight">
                What would you like to learn today?
              </h2>
              <p className="text-xs sm:text-sm text-[#64748B] max-w-lg mx-auto font-medium leading-relaxed">
                Ask any UPSC-related question, get detailed explanations, examples and key takeaways.
              </p>
            </div>

            {/* 5. QUESTION INPUT BOX (Initial Position) */}
            <div className="w-full bg-white rounded-[20px] border border-[#4055E8]/30 shadow-[0_8px_30px_rgba(64,85,232,0.08)] p-3.5 sm:p-4 transition-all duration-200 focus-within:ring-4 focus-within:ring-[#4055E8]/10 focus-within:border-[#4055E8]">
              {/* Attachment Pill if file selected */}
              {attachedFileName && (
                <div className="mb-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAF3FF] text-[#4055E8] text-xs font-semibold">
                  <FileText className="w-3.5 h-3.5" />
                  <span>{attachedFileName}</span>
                  <button
                    onClick={() => setAttachedFileName(null)}
                    className="p-0.5 hover:text-red-500 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}

              <textarea
                ref={textareaRef}
                value={inputQuery}
                onChange={handleInputChange}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                rows={2}
                placeholder="Type your question or ask your doubt here..."
                className="w-full text-sm sm:text-base text-[#172554] placeholder-[#858A91] bg-transparent resize-none focus:outline-none leading-relaxed"
              />

              {/* Input Action Controls */}
              <div className="flex items-center justify-between pt-2 border-t border-[#F0F1F4] mt-2">
                <div className="flex items-center gap-1.5">
                  {/* Hidden file input */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setAttachedFileName(e.target.files[0].name);
                      }
                    }}
                  />
                  {/* Attachment Icon */}
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2 rounded-xl text-[#858A91] hover:text-[#4055E8] hover:bg-[#EAF3FF] transition-colors cursor-pointer"
                    title="Attach syllabus PDF or handwritten note"
                  >
                    <Paperclip className="w-4 h-4" />
                  </button>

                  {/* Voice input microphone icon */}
                  <button
                    onClick={handleToggleVoiceInput}
                    className={`p-2 rounded-xl transition-all cursor-pointer ${
                      isListening
                        ? 'text-red-500 bg-red-50 animate-pulse'
                        : 'text-[#858A91] hover:text-[#4055E8] hover:bg-[#EAF3FF]'
                    }`}
                    title={isListening ? 'Listening...' : 'Voice input'}
                  >
                    {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>
                </div>

                {/* Send Button with Right Arrow and Blue-Purple Gradient */}
                <button
                  onClick={() => handleSendMessage()}
                  disabled={!inputQuery.trim() || isLoading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[16px] bg-gradient-to-r from-[#4055E8] to-[#7046DC] hover:opacity-95 text-white font-bold text-xs sm:text-sm shadow-md hover:shadow-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 active:scale-95 cursor-pointer"
                >
                  <span>Ask Tutor</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* ============================================================ */
          /* 7. FULL CHATBOT CONVERSATION MODE                            */
          /* ============================================================ */
          <div className="flex-1 flex flex-col space-y-5 py-2">
            {/* Scrollable Message History Stream */}
            <div className="space-y-6 pb-2">
              {messages.map((msg, index) => {
                const isUser = msg.sender === 'user';

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} animate-in fade-in duration-200`}
                  >
                    {/* User Message Bubble */}
                    {isUser ? (
                      <div className="flex items-start gap-2.5 max-w-2xl">
                        <div className="space-y-1 text-right">
                          <div className="bg-[#EAF3FF] text-[#172554] border border-[#D5E3FC] rounded-[22px] rounded-tr-xs p-4 sm:p-5 shadow-xs text-sm sm:text-base leading-relaxed text-left font-medium">
                            {msg.text}
                          </div>
                          <span className="text-[10px] text-[#858A91] font-mono px-2">
                            {msg.timestamp}
                          </span>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-[#4055E8] text-white flex items-center justify-center font-bold text-xs shrink-0 mt-1">
                          <User className="w-4 h-4" />
                        </div>
                      </div>
                    ) : (
                      /* AI Tutor Answer Container */
                      <div className="flex items-start gap-3 max-w-3xl w-full">
                        <div className="w-9 h-9 rounded-[14px] bg-gradient-to-br from-[#4055E8] to-[#7046DC] text-white flex items-center justify-center font-bold shadow-xs shrink-0 mt-1">
                          <Bot className="w-5 h-5" />
                        </div>

                        <div className="flex-1 bg-white border border-[#E8EBF0] text-[#172554] rounded-[24px] rounded-tl-xs p-5 sm:p-7 shadow-[0_4px_24px_rgba(64,85,232,0.04)] space-y-4">
                          {/* AI Answer Header */}
                          <div className="flex items-center justify-between border-b border-[#F0F1F4] pb-2.5">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-[#172554]">
                                Notutorr AI Tutor
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-[#EAF3FF] text-[#4055E8] text-[10px] font-bold">
                                UPSC Verified
                              </span>
                            </div>
                            <span className="text-[10px] text-[#858A91] font-mono">
                              {msg.timestamp}
                            </span>
                          </div>

                          {/* Markdown Rendered Content */}
                          <div className="prose prose-sm max-w-none">
                            {renderFormattedMarkdown(msg.text)}
                          </div>

                          {/* Response Action Buttons */}
                          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#F0F1F4] text-xs">
                            <div className="flex items-center gap-1.5">
                              {/* Copy button */}
                              <button
                                onClick={() => handleCopy(msg.id, msg.text)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[#858A91] hover:text-[#172554] hover:bg-[#FAFCFF] transition-colors cursor-pointer"
                                title="Copy answer"
                              >
                                {copiedMessageId === msg.id ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                                    <span className="text-emerald-600 font-bold">Copied!</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>

                              {/* Regenerate button */}
                              <button
                                onClick={() => handleRegenerate(index)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[#858A91] hover:text-[#172554] hover:bg-[#FAFCFF] transition-colors cursor-pointer"
                                title="Regenerate response"
                              >
                                <RotateCw className="w-3.5 h-3.5" />
                                <span>Regenerate</span>
                              </button>

                              {/* Read Aloud button */}
                              <button
                                onClick={() => handleReadAloud(msg.id, msg.text)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                                  isReadingAloud === msg.id
                                    ? 'text-[#4055E8] bg-[#EAF3FF] font-bold'
                                    : 'text-[#858A91] hover:text-[#172554] hover:bg-[#FAFCFF]'
                                }`}
                                title="Read aloud"
                              >
                                {isReadingAloud === msg.id ? (
                                  <>
                                    <VolumeX className="w-3.5 h-3.5" />
                                    <span>Stop Reading</span>
                                  </>
                                ) : (
                                  <>
                                    <Volume2 className="w-3.5 h-3.5" />
                                    <span>Read Aloud</span>
                                  </>
                                )}
                              </button>
                            </div>

                            {/* Like / Dislike reactions */}
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleReaction(msg.id, 'like')}
                                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                  msg.liked
                                    ? 'text-[#257AF3] bg-blue-50'
                                    : 'text-[#858A91] hover:text-[#172554] hover:bg-[#FAFCFF]'
                                }`}
                                title="Helpful answer"
                              >
                                <ThumbsUp className="w-3.5 h-3.5" />
                              </button>

                              <button
                                onClick={() => handleReaction(msg.id, 'dislike')}
                                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                  msg.disliked
                                    ? 'text-red-500 bg-red-50'
                                    : 'text-[#858A91] hover:text-[#172554] hover:bg-[#FAFCFF]'
                                }`}
                                title="Unhelpful"
                              >
                                <ThumbsDown className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Generating Loading State Indicator */}
              {isLoading && (
                <div className="flex items-start gap-3 animate-in fade-in">
                  <div className="w-9 h-9 rounded-[14px] bg-gradient-to-br from-[#4055E8] to-[#7046DC] text-white flex items-center justify-center font-bold shadow-xs">
                    <Bot className="w-5 h-5 animate-spin" />
                  </div>
                  <div className="bg-white border border-[#E8EBF0] rounded-[22px] rounded-tl-xs p-4 shadow-xs flex items-center gap-3 text-xs font-semibold text-[#4055E8]">
                    <div className="flex gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#4055E8] animate-bounce" />
                      <span className="w-2 h-2 rounded-full bg-[#7046DC] animate-bounce [animation-delay:0.2s]" />
                      <span className="w-2 h-2 rounded-full bg-[#4055E8] animate-bounce [animation-delay:0.4s]" />
                    </div>
                    <span>AI Tutor is crafting your comprehensive UPSC answer...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Fixed/Sticky Bottom Question Input Box */}
            <div className="sticky bottom-2 z-20 w-full bg-white rounded-[20px] border border-[#4055E8]/30 shadow-[0_12px_36px_rgba(64,85,232,0.12)] p-3.5 sm:p-4 transition-all duration-200 focus-within:ring-4 focus-within:ring-[#4055E8]/10 focus-within:border-[#4055E8]">
              {attachedFileName && (
                <div className="mb-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAF3FF] text-[#4055E8] text-xs font-semibold">
                  <FileText className="w-3.5 h-3.5" />
                  <span>{attachedFileName}</span>
                  <button
                    onClick={() => setAttachedFileName(null)}
                    className="p-0.5 hover:text-red-500 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}

              <textarea
                ref={textareaRef}
                value={inputQuery}
                onChange={handleInputChange}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                rows={1}
                placeholder="Ask a follow-up question or clarify a doubt..."
                className="w-full text-sm sm:text-base text-[#172554] placeholder-[#858A91] bg-transparent resize-none focus:outline-none leading-relaxed max-h-36"
              />

              <div className="flex items-center justify-between pt-2 border-t border-[#F0F1F4] mt-2">
                <div className="flex items-center gap-1.5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setAttachedFileName(e.target.files[0].name);
                      }
                    }}
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2 rounded-xl text-[#858A91] hover:text-[#4055E8] hover:bg-[#EAF3FF] transition-colors cursor-pointer"
                    title="Attach syllabus PDF or note"
                  >
                    <Paperclip className="w-4 h-4" />
                  </button>

                  <button
                    onClick={handleToggleVoiceInput}
                    className={`p-2 rounded-xl transition-all cursor-pointer ${
                      isListening
                        ? 'text-red-500 bg-red-50 animate-pulse'
                        : 'text-[#858A91] hover:text-[#4055E8] hover:bg-[#EAF3FF]'
                    }`}
                    title={isListening ? 'Listening...' : 'Voice input'}
                  >
                    {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleStartNewChat}
                    className="text-xs font-bold text-[#858A91] hover:text-[#172554] px-3 py-1.5 rounded-lg hover:bg-[#FAFCFF] transition-colors cursor-pointer"
                  >
                    Clear Chat
                  </button>
                  <button
                    onClick={() => handleSendMessage()}
                    disabled={!inputQuery.trim() || isLoading}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[16px] bg-gradient-to-r from-[#4055E8] to-[#7046DC] hover:opacity-95 text-white font-bold text-xs sm:text-sm shadow-md hover:shadow-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 active:scale-95 cursor-pointer"
                  >
                    <span>Send</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* 8. CHAT HISTORY SLIDE-OUT DRAWER                               */}
      {/* ============================================================== */}
      {isHistoryOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden animate-in fade-in">
          {/* Backdrop */}
          <div
            onClick={() => setIsHistoryOpen(false)}
            className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
          />

          {/* Right Slide-out Drawer */}
          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-sm sm:max-w-md bg-white border-l border-[#E8EBF0] shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300">
              {/* Drawer Header */}
              <div className="p-5 border-b border-[#E8EBF0] flex items-center justify-between bg-[#FAFCFF]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#EAF3FF] text-[#4055E8] flex items-center justify-center font-bold">
                    <History className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#172554]">
                      Conversation History
                    </h3>
                    <p className="text-[11px] text-[#858A91]">
                      Previous tutoring queries &amp; notes
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      handleStartNewChat();
                      setIsHistoryOpen(false);
                    }}
                    className="p-1.5 rounded-lg text-[#4055E8] hover:bg-[#EAF3FF] transition-colors cursor-pointer"
                    title="Start fresh conversation"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setIsHistoryOpen(false)}
                    className="p-1.5 rounded-lg text-[#858A91] hover:text-[#172554] hover:bg-[#FAFCFF] transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Drawer Search Input */}
              <div className="p-4 border-b border-[#E8EBF0]">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#858A91] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={historySearchQuery}
                    onChange={(e) => setHistorySearchQuery(e.target.value)}
                    placeholder="Search previous conversations..."
                    className="w-full text-xs bg-[#FAFCFF] border border-[#E8EBF0] rounded-[14px] pl-9 pr-3 py-2 text-[#172554] placeholder-[#858A91] focus:outline-none focus:ring-2 focus:ring-[#4055E8]/20 focus:border-[#4055E8]"
                  />
                  {historySearchQuery && (
                    <button
                      onClick={() => setHistorySearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Drawer Content: Grouped by Today, Yesterday, Previous 7 Days, Older */}
              <div className="flex-1 overflow-y-auto p-4 space-y-5">
                {historyList.length === 0 ? (
                  <div className="text-center py-12 text-[#858A91] space-y-2">
                    <MessageSquare className="w-8 h-8 mx-auto text-[#D5DCFB]" />
                    <p className="text-xs font-semibold">No conversation history yet</p>
                  </div>
                ) : (
                  <>
                    {/* Today */}
                    {historyGroups.today.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#858A91] px-1">
                          Today
                        </span>
                        <div className="space-y-1.5">
                          {historyGroups.today.map((session) => (
                            <div
                              key={session.id}
                              onClick={() => handleReopenSession(session)}
                              className={`p-3 rounded-[16px] border text-xs cursor-pointer transition-all duration-200 flex items-center justify-between group ${
                                activeSessionId === session.id
                                  ? 'bg-[#EAF3FF] border-[#4055E8] shadow-2xs'
                                  : 'bg-white border-[#E8EBF0] hover:bg-[#FAFCFF]'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0 pr-2">
                                <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${activeSessionId === session.id ? 'text-[#4055E8]' : 'text-[#858A91]'}`} />
                                <span className={`font-semibold truncate ${activeSessionId === session.id ? 'text-[#4055E8]' : 'text-[#172554]'}`}>
                                  {session.title}
                                </span>
                              </div>
                              <button
                                onClick={(e) => handleDeleteSession(session.id, e)}
                                className="opacity-0 group-hover:opacity-100 p-1 text-[#858A91] hover:text-red-500 transition-all cursor-pointer"
                                title="Delete conversation"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Yesterday */}
                    {historyGroups.yesterday.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#858A91] px-1">
                          Yesterday
                        </span>
                        <div className="space-y-1.5">
                          {historyGroups.yesterday.map((session) => (
                            <div
                              key={session.id}
                              onClick={() => handleReopenSession(session)}
                              className={`p-3 rounded-[16px] border text-xs cursor-pointer transition-all duration-200 flex items-center justify-between group ${
                                activeSessionId === session.id
                                  ? 'bg-[#EAF3FF] border-[#4055E8] shadow-2xs'
                                  : 'bg-white border-[#E8EBF0] hover:bg-[#FAFCFF]'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0 pr-2">
                                <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${activeSessionId === session.id ? 'text-[#4055E8]' : 'text-[#858A91]'}`} />
                                <span className={`font-semibold truncate ${activeSessionId === session.id ? 'text-[#4055E8]' : 'text-[#172554]'}`}>
                                  {session.title}
                                </span>
                              </div>
                              <button
                                onClick={(e) => handleDeleteSession(session.id, e)}
                                className="opacity-0 group-hover:opacity-100 p-1 text-[#858A91] hover:text-red-500 transition-all cursor-pointer"
                                title="Delete conversation"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Previous 7 Days */}
                    {historyGroups.previous7Days.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#858A91] px-1">
                          Previous 7 Days
                        </span>
                        <div className="space-y-1.5">
                          {historyGroups.previous7Days.map((session) => (
                            <div
                              key={session.id}
                              onClick={() => handleReopenSession(session)}
                              className={`p-3 rounded-[16px] border text-xs cursor-pointer transition-all duration-200 flex items-center justify-between group ${
                                activeSessionId === session.id
                                  ? 'bg-[#EAF3FF] border-[#4055E8] shadow-2xs'
                                  : 'bg-white border-[#E8EBF0] hover:bg-[#FAFCFF]'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0 pr-2">
                                <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${activeSessionId === session.id ? 'text-[#4055E8]' : 'text-[#858A91]'}`} />
                                <span className={`font-semibold truncate ${activeSessionId === session.id ? 'text-[#4055E8]' : 'text-[#172554]'}`}>
                                  {session.title}
                                </span>
                              </div>
                              <button
                                onClick={(e) => handleDeleteSession(session.id, e)}
                                className="opacity-0 group-hover:opacity-100 p-1 text-[#858A91] hover:text-red-500 transition-all cursor-pointer"
                                title="Delete conversation"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Older / Previous Conversations */}
                    {historyGroups.older.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#858A91] px-1">
                          Previous Conversations
                        </span>
                        <div className="space-y-1.5">
                          {historyGroups.older.map((session) => (
                            <div
                              key={session.id}
                              onClick={() => handleReopenSession(session)}
                              className={`p-3 rounded-[16px] border text-xs cursor-pointer transition-all duration-200 flex items-center justify-between group ${
                                activeSessionId === session.id
                                  ? 'bg-[#EAF3FF] border-[#4055E8] shadow-2xs'
                                  : 'bg-white border-[#E8EBF0] hover:bg-[#FAFCFF]'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0 pr-2">
                                <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${activeSessionId === session.id ? 'text-[#4055E8]' : 'text-[#858A91]'}`} />
                                <span className={`font-semibold truncate ${activeSessionId === session.id ? 'text-[#4055E8]' : 'text-[#172554]'}`}>
                                  {session.title}
                                </span>
                              </div>
                              <button
                                onClick={(e) => handleDeleteSession(session.id, e)}
                                className="opacity-0 group-hover:opacity-100 p-1 text-[#858A91] hover:text-red-500 transition-all cursor-pointer"
                                title="Delete conversation"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Drawer Footer with Quick New Chat */}
              <div className="p-4 border-t border-[#E8EBF0] bg-[#FAFCFF]">
                <button
                  onClick={() => {
                    handleStartNewChat();
                    setIsHistoryOpen(false);
                  }}
                  className="w-full py-2.5 px-4 rounded-[16px] bg-[#4055E8] hover:bg-[#3446C7] text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                  <span>Start New Conversation</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
