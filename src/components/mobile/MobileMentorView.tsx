import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Search,
  Send,
  History,
  User,
  Plus,
  Trash2,
  X,
  Copy,
  Check,
  Bookmark,
  AlertCircle,
  FileText,
  Loader2,
} from 'lucide-react';
import {
  AiTutorService,
  type ChatMessage,
  type ChatSession,
  type SavedMentorAnswer,
} from '../../services/aiTutorService';
import type { AiRuntimeConfig } from '../../types/aiManagement';
import type { AspirantProfile, NavigationModuleId } from '../../types';
import { NOTUTORR_LOGO, NOTUTORR_LOGO_FALLBACK } from '../../assets';
import { hapticNotify, hapticTap } from '../../utils/mobileNative';

interface MobileMentorViewProps {
  profile: AspirantProfile;
  onSelectModule: (id: NavigationModuleId) => void;
  onOpenProfile: () => void;
  onKeyboardVisibilityChange?: (visible: boolean) => void;
}

function renderSimpleMarkdown(text: string): React.ReactNode {
  const lines = String(text || '').split('\n');
  return lines.map((rawLine, idx) => {
    const line = rawLine.trimEnd();
    if (!line.trim()) {
      return <div key={idx} className="h-2" />;
    }
    if (line.startsWith('### ')) {
      return (
        <h3 key={idx} className="text-[15.5px] font-bold text-[#17264A] mt-2 mb-1">
          {line.slice(4)}
        </h3>
      );
    }
    if (line.startsWith('#### ')) {
      return (
        <h4 key={idx} className="text-[14px] font-bold text-[#3567FF] mt-2 mb-0.5">
          {line.slice(5)}
        </h4>
      );
    }
    const isBullet = line.trim().startsWith('- ') || line.trim().startsWith('* ');
    const cleanLine = isBullet ? line.trim().slice(2) : line;
    const parts = cleanLine.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, pIdx) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return (
          <strong key={pIdx} className="font-semibold text-[#17264A]">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
        return (
          <code
            key={pIdx}
            className="rounded bg-[#EEF2FF] px-1.5 py-0.5 font-mono text-[12px] text-[#3567FF]"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return <React.Fragment key={pIdx}>{part}</React.Fragment>;
    });

    if (isBullet) {
      return (
        <div key={idx} className="flex items-start gap-2 pl-1 my-0.5">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3567FF]" />
          <p className="text-[14px] leading-relaxed text-[#243252]">{parts}</p>
        </div>
      );
    }
    return (
      <p key={idx} className="text-[14px] leading-relaxed text-[#243252] my-0.5">
        {parts}
      </p>
    );
  });
}

export const MobileMentorView: React.FC<MobileMentorViewProps> = ({
  profile,
  onSelectModule,
  onOpenProfile,
  onKeyboardVisibilityChange,
}) => {
  const [sessions, setSessions] = useState<ChatSession[]>(() => AiTutorService.getHistory());
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [runtimeConfig, setRuntimeConfig] = useState<AiRuntimeConfig | null>(null);

  const [savedAnswers, setSavedAnswers] = useState<SavedMentorAnswer[]>(() =>
    AiTutorService.getSavedAnswers()
  );
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const activeSession = sessions.find((s) => s.id === activeSessionId) || null;
  const messages = activeSession?.messages || [];

  // Load runtime config & server sessions on mount
  useEffect(() => {
    let mounted = true;
    AiTutorService.getRuntimeConfig().then((cfg) => {
      if (mounted && cfg) setRuntimeConfig(cfg);
    });
    AiTutorService.fetchServerSessions().then((serverList) => {
      if (mounted && serverList && serverList.length > 0) {
        setSessions(serverList);
        AiTutorService.saveHistory(serverList);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Scroll to bottom when messages update
  useEffect(() => {
    if (messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, isSending]);

  // Keyboard-aware layout detection via visualViewport
  useEffect(() => {
    if (typeof window === 'undefined' || !window.visualViewport) return;
    const baseHeight = window.innerHeight;
    const handleResize = () => {
      const vv = window.visualViewport;
      if (!vv) return;
      const keyboardUp = baseHeight - vv.height > 140;
      setIsKeyboardOpen(keyboardUp);
      onKeyboardVisibilityChange?.(keyboardUp);
    };
    window.visualViewport.addEventListener('resize', handleResize);
    return () => {
      window.visualViewport?.removeEventListener('resize', handleResize);
      onKeyboardVisibilityChange?.(false);
    };
  }, [onKeyboardVisibilityChange]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSending) return;

    if (runtimeConfig && !runtimeConfig.serviceControls.aiServiceEnabled) {
      setErrorMsg(runtimeConfig.serviceControls.maintenanceMessage);
      return;
    }
    if (runtimeConfig && !runtimeConfig.usageStatus.allowed) {
      setErrorMsg(runtimeConfig.serviceControls.serviceUnavailableMessage);
      return;
    }

    setErrorMsg(null);
    hapticTap('light');

    const questionText = trimmed;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: questionText,
      timestamp: nowTime,
    };

    const currentSessionId = activeSessionId || `session-${Date.now()}`;
    const existing = sessions.find((s) => s.id === currentSessionId);
    const updatedSession: ChatSession = existing
      ? {
          ...existing,
          updatedAt: new Date().toISOString(),
          messages: [...existing.messages, userMsg],
        }
      : {
          id: currentSessionId,
          title: questionText.slice(0, 48),
          category: 'Notutorr Mentor',
          updatedAt: new Date().toISOString(),
          messages: [userMsg],
        };

    const nextSessions = [
      updatedSession,
      ...sessions.filter((s) => s.id !== currentSessionId),
    ];
    setSessions(nextSessions);
    setActiveSessionId(currentSessionId);
    AiTutorService.saveHistory(nextSessions);

    setInput('');
    setIsSending(true);

    try {
      const response = await AiTutorService.askTutor(
        questionText,
        'auto',
        updatedSession.messages.slice(-8),
        currentSessionId
      );

      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        sender: 'ai',
        text: response.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        mode: response.meta?.mode,
        paper: response.meta?.syllabus?.paper,
        citations: response.citations,
        images: response.images,
      };

      const completedSession: ChatSession = {
        ...updatedSession,
        updatedAt: new Date().toISOString(),
        messages: [...updatedSession.messages, aiMsg],
      };

      setSessions((prev) => {
        const merged = [
          completedSession,
          ...prev.filter((s) => s.id !== currentSessionId),
        ];
        AiTutorService.saveHistory(merged);
        return merged;
      });
      AiTutorService.saveServerSession(completedSession);
      hapticNotify('success');
    } catch (err: any) {
      hapticNotify('error');
      setErrorMsg(err?.message || 'Unable to generate response. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    hapticTap('light');
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    hapticTap('medium');
    const next = AiTutorService.deleteSession(id);
    AiTutorService.deleteServerSession(id);
    setSessions(next);
    if (activeSessionId === id) {
      setActiveSessionId(null);
    }
  };

  return (
    <div className="relative flex flex-col h-full min-h-[100dvh] w-full bg-[#F8F9FF] text-[#17264A] overflow-hidden">
      {/* SUBTLE FLOWING GRADIENT WAVES NEAR LOWER SCREEN (Lightweight SVG) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 390 260"
        preserveAspectRatio="none"
        className="pointer-events-none fixed bottom-0 left-0 right-0 z-0 h-[240px] w-full opacity-90"
      >
        <defs>
          <linearGradient id="mentorWaveA" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3567FF" stopOpacity="0.10" />
            <stop offset="50%" stopColor="#7956F5" stopOpacity="0.11" />
            <stop offset="100%" stopColor="#28B9D0" stopOpacity="0.08" />
          </linearGradient>
          <linearGradient id="mentorWaveB" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#7956F5" stopOpacity="0.13" />
            <stop offset="100%" stopColor="#3567FF" stopOpacity="0.07" />
          </linearGradient>
        </defs>
        <path
          d="M0,120 C95,60 190,175 300,115 C345,90 370,80 390,95 L390,260 L0,260 Z"
          fill="url(#mentorWaveA)"
        />
        <path
          d="M0,170 C115,115 215,215 390,145 L390,260 L0,260 Z"
          fill="url(#mentorWaveB)"
        />
      </svg>

      {/* CLEAN COMPACT HEADER */}
      <header className="pt-safe relative z-20 shrink-0 bg-[#F8F9FF]/90 backdrop-blur-xl border-b border-[#E9ECF5]/70">
        <div className="flex h-14 items-center justify-between px-4">
          {/* Left: Notutorr Logo + "Notutorr Mentor" */}
          <button
            type="button"
            onClick={() => {
              hapticTap('light');
              setActiveSessionId(null);
            }}
            className="sprint-press flex items-center gap-2.5 min-w-0"
          >
            <img
              src={NOTUTORR_LOGO}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = NOTUTORR_LOGO_FALLBACK;
              }}
              alt="Notutorr"
              className="h-8 w-8 rounded-xl object-contain bg-white p-0.5 border border-[#E9ECF5] shadow-xs"
            />
            <span className="sprint-heading text-[17px] font-extrabold tracking-tight truncate">
              <span className="text-[#17264A]">Notutorr </span>
              <span className="text-[#3567FF]">Mentor</span>
            </span>
          </button>

          {/* Right: Chat History + User Profile */}
          <div className="flex items-center gap-2">
            {activeSession && (
              <button
                type="button"
                onClick={() => {
                  hapticTap('light');
                  setActiveSessionId(null);
                }}
                aria-label="New chat"
                className="sprint-press flex h-9 w-9 items-center justify-center rounded-full bg-white border border-[#E9ECF5] text-[#3567FF] shadow-xs"
              >
                <Plus className="h-4.5 w-4.5" strokeWidth={2} />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                hapticTap('light');
                setIsHistoryOpen(true);
              }}
              aria-label="Chat History"
              className="sprint-press flex h-9 w-9 items-center justify-center rounded-full bg-white border border-[#E9ECF5] text-[#17264A] shadow-xs"
            >
              <History className="h-4.5 w-4.5" strokeWidth={1.8} />
            </button>
            <button
              type="button"
              onClick={() => {
                hapticTap('light');
                onOpenProfile();
              }}
              aria-label="Profile"
              className="sprint-press flex h-9 w-9 items-center justify-center rounded-full bg-white border border-[#E9ECF5] text-[#17264A] overflow-hidden shadow-xs"
            >
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = 'none';
                  }}
                  alt={profile.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-4.5 w-4.5" strokeWidth={1.8} />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* MAIN SCROLLABLE CONTENT */}
      <div
        className={`relative z-10 flex-1 overflow-y-auto overflow-x-hidden mobile-scroll px-5 ${
          isKeyboardOpen ? 'pb-24' : 'pb-44'
        }`}
      >
        {messages.length === 0 ? (
          /* CLEAN NOTUTORR MENTOR MOBILE HERO */
          <div className="mx-auto flex max-w-md flex-col items-center justify-center pt-16 text-center">
            <div className="flex items-center justify-center gap-3.5 mb-3.5">
              <img
                src={NOTUTORR_LOGO}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = NOTUTORR_LOGO_FALLBACK;
                }}
                alt="Notutorr Mentor"
                className="h-14 w-14 object-contain"
              />
              <div className="h-11 w-[1.5px] bg-[#17264A]/20" />
              <div className="flex flex-col items-start text-left">
                <span className="text-[26px] font-extrabold tracking-tight text-[#0B1C3E] leading-none">
                  Notutorr<sup className="text-[11px] font-semibold text-[#334155] ml-0.5">®</sup>
                </span>
                <span
                  className="mt-1 inline-block px-3.5 py-0.5 rounded-lg text-[16px] font-extrabold italic text-white leading-tight shadow-sm"
                  style={{
                    background: 'linear-gradient(135deg, #F59E0B 0%, #F97316 100%)',
                  }}
                >
                  Mentor
                </span>
              </div>
            </div>
            <p className="text-[11px] font-semibold tracking-[0.22em] text-[#0F172A] uppercase">
              YOUR <span className="text-[#F59E0B] font-extrabold">UPSC</span> PREPARATION ASSISTANT
            </p>
            <div
              className="w-56 h-[2px] mt-3 rounded-full"
              style={{
                background:
                  'linear-gradient(90deg, rgba(56,189,248,0) 0%, rgba(56,189,248,0.5) 35%, rgba(14,165,233,0.95) 50%, rgba(56,189,248,0.5) 65%, rgba(56,189,248,0) 100%)',
              }}
            />
          </div>
        ) : (
          /* ACTIVE CONVERSATION THREAD */
          <div className="mx-auto max-w-md space-y-4 pt-4">
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-[20px] px-4 py-3 ${
                      isUser
                        ? 'mobile-keep-white bg-gradient-to-br from-[#3567FF] to-[#527DFF] text-white shadow-[0_6px_18px_-6px_rgba(53,103,255,0.45)]'
                        : 'bg-white border border-[#E9ECF5] text-[#17264A] shadow-[0_4px_16px_-6px_rgba(23,38,74,0.08)]'
                    }`}
                  >
                    {msg.attachmentPreviewUrl && (
                      <img
                        src={msg.attachmentPreviewUrl}
                        alt={msg.attachmentName || 'Attachment'}
                        className="mb-2 max-h-44 rounded-xl object-cover"
                      />
                    )}
                    {msg.attachmentName && !msg.attachmentPreviewUrl && (
                      <div className="mb-2 inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-1 text-[11.5px] font-semibold">
                        <FileText className="h-3.5 w-3.5" />
                        <span className="truncate max-w-[180px]">{msg.attachmentName}</span>
                      </div>
                    )}
                    {isUser ? (
                      <p className="text-[14.5px] leading-relaxed text-white">{msg.text}</p>
                    ) : (
                      <div>{renderSimpleMarkdown(msg.text)}</div>
                    )}
                  </div>

                  {!isUser && (
                    <div className="mt-1.5 flex items-center gap-3 px-1">
                      <span className="text-[10.5px] font-medium text-[#77819A]">
                        {msg.timestamp}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.id, msg.text)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#77819A]"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="h-3 w-3 text-[#28B9D0]" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" /> Copy
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const exists = savedAnswers.some((s) => s.id === msg.id);
                          if (exists) {
                            setSavedAnswers(AiTutorService.removeSavedAnswer(msg.id));
                          } else {
                            setSavedAnswers(
                              AiTutorService.saveAnswer({
                                id: msg.id,
                                sessionId: activeSession?.id || '',
                                sessionTitle: activeSession?.title || 'UPSC Question',
                                question: activeSession?.title || 'UPSC Question',
                                answer: msg.text,
                                paper: msg.paper,
                              })
                            );
                          }
                          hapticTap('light');
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3567FF]"
                      >
                        <Bookmark
                          className={`h-3 w-3 ${
                            savedAnswers.some((s) => s.id === msg.id) ? 'fill-[#3567FF]' : ''
                          }`}
                        />
                        {savedAnswers.some((s) => s.id === msg.id) ? 'Saved' : 'Save'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            {isSending && (
              <div className="flex items-center gap-2.5 rounded-[18px] bg-white border border-[#E9ECF5] px-4 py-3 w-fit shadow-xs">
                <Loader2 className="h-4 w-4 animate-spin text-[#3567FF]" />
                <span className="text-[13px] font-medium text-[#77819A]">
                  Notutorr Mentor is thinking...
                </span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* FLOATING PILL-SHAPED AI QUESTION COMPOSER */}
      <div
        className={`fixed left-0 right-0 z-30 px-4 transition-all duration-200 ${
          isKeyboardOpen ? 'bottom-3' : 'bottom-[90px] pb-safe'
        }`}
      >
        <div className="mx-auto max-w-md space-y-2">
          {errorMsg && (
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2 text-[12px] font-semibold text-[#B91C1C] shadow-xs">
              <span className="flex items-center gap-1.5 min-w-0">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{errorMsg}</span>
              </span>
              <button type="button" onClick={() => setErrorMsg(null)}>
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 rounded-full border border-[#BFDBFE] bg-white/95 backdrop-blur-xl pl-4 pr-1.5 py-1.5 shadow-[0_12px_32px_-8px_rgba(37,99,235,0.2)] focus-within:border-[#38BDF8] focus-within:ring-4 focus-within:ring-[#38BDF8]/15 transition-all"
          >
            <Search className="h-4.5 w-4.5 shrink-0 text-[#475569]" strokeWidth={1.9} />

            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask your UPSC question..."
              maxLength={runtimeConfig?.usageStatus.maxInputLength || 2000}
              className="flex-1 min-w-0 !bg-transparent !border-0 py-2 text-[14.5px] font-normal text-[#0F172A] placeholder:text-[#64748B] focus:outline-none"
            />

            <button
              type="submit"
              disabled={isSending || !input.trim()}
              aria-label="Send question"
              style={{
                background: 'linear-gradient(135deg, #2563EB 0%, #0EA5E9 100%)',
              }}
              className="mobile-keep-white sprint-press flex h-9 px-4 shrink-0 items-center justify-center rounded-full text-white shadow-[0_4px_12px_rgba(37,99,235,0.4)] disabled:opacity-55"
            >
              {isSending ? (
                <Loader2 className="h-4 w-4 animate-spin text-white" />
              ) : (
                <Send className="h-4 w-4 fill-current text-white" strokeWidth={1.9} />
              )}
            </button>
          </form>
        </div>
      </div>

      {/* CHAT HISTORY DRAWER */}
      <AnimatePresence>
        {isHistoryOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsHistoryOpen(false)}
              className="fixed inset-0 z-50 bg-[#17264A]/35 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="pt-safe pb-safe fixed inset-y-0 right-0 z-50 w-[84vw] max-w-[340px] flex flex-col bg-[#F8F9FF] shadow-2xl"
            >
              <div className="flex items-center justify-between px-4 py-3.5 bg-white border-b border-[#E9ECF5]">
                <h2 className="sprint-heading text-[16px] font-extrabold text-[#17264A]">
                  Chat History
                </h2>
                <button
                  type="button"
                  onClick={() => setIsHistoryOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F3F5FC] text-[#77819A]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-3">
                <button
                  type="button"
                  onClick={() => {
                    hapticTap('light');
                    setActiveSessionId(null);
                    setIsHistoryOpen(false);
                  }}
                  className="mobile-keep-white sprint-press flex w-full items-center justify-center gap-2 rounded-2xl bg-[#3567FF] py-3 text-[13.5px] font-bold text-white shadow-sm"
                >
                  <Plus className="h-4 w-4" />
                  New Conversation
                </button>
              </div>

              <div className="flex-1 overflow-y-auto mobile-scroll px-3 pb-6 space-y-2">
                {sessions.length === 0 ? (
                  <p className="py-10 text-center text-[13px] text-[#77819A]">
                    No saved conversations yet.
                  </p>
                ) : (
                  sessions.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        hapticTap('light');
                        setActiveSessionId(s.id);
                        setIsHistoryOpen(false);
                      }}
                      className={`sprint-press flex w-full items-center justify-between gap-2 rounded-2xl border px-3.5 py-3 text-left ${
                        activeSessionId === s.id
                          ? 'border-[#3567FF]/40 bg-[#EEF3FF]'
                          : 'border-[#E9ECF5] bg-white'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-[13.5px] font-bold text-[#17264A] truncate">
                          {s.title}
                        </p>
                        <p className="text-[11px] text-[#77819A] mt-0.5">
                          {s.messages.length} messages
                        </p>
                      </div>
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => handleDeleteSession(s.id, e)}
                        className="p-1.5 text-[#77819A] hover:text-[#EF4444]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </span>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
