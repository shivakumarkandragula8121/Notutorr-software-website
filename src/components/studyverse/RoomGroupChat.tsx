import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Send,
  Reply,
  Flag,
  VolumeX,
  Ban,
  Users,
  X,
  Loader2,
  ChevronUp,
  MessageSquare,
} from 'lucide-react';
import type { RoomChatMessage, RoomParticipantSummary } from '../../types/studyverse';
import { studyverseService } from '../../services/studyverseService';

const QUICK_REACTIONS = ['👍', '🔥', '👏', '🎯', '💡'];

interface RoomGroupChatProps {
  roomId: string;
  roomName: string;
  currentStudentId: string;
  canSend: boolean;
  mutedUserIds: string[];
  onMuteUser?: (targetStudentId: string, blockType: 'mute' | 'block') => void;
  onClose?: () => void;
  isModal?: boolean;
}

export const RoomGroupChat: React.FC<RoomGroupChatProps> = ({
  roomId,
  roomName,
  currentStudentId,
  canSend,
  mutedUserIds,
  onMuteUser,
  onClose,
  isModal = false,
}) => {
  const [messages, setMessages] = useState<RoomChatMessage[]>([]);
  const [participants, setParticipants] = useState<RoomParticipantSummary[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [sending, setSending] = useState(false);
  const [text, setText] = useState('');
  const [replyTarget, setReplyTarget] = useState<RoomChatMessage | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [reportTarget, setReportTarget] = useState<RoomChatMessage | null>(null);
  const [reportReason, setReportReason] = useState('Off-topic spam or distracting content');
  const [reportToast, setReportToast] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const isAtBottomRef = useRef(true);

  const loadInitial = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      await studyverseService.joinRoomChat(roomId);
      const [chatRes, partRes] = await Promise.all([
        studyverseService.getRoomChat(roomId, 40),
        studyverseService.getRoomParticipants(roomId),
      ]);
      setMessages(chatRes.messages || []);
      setHasMore(Boolean(chatRes.hasMore));
      setParticipants(partRes || []);
      setUnreadCount(0);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to load room group chat.');
    } finally {
      setLoading(false);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'auto' }), 50);
    }
  };

  useEffect(() => {
    loadInitial();
  }, [roomId]);

  useEffect(() => {
    const unsub = studyverseService.subscribeStream({
      roomId,
      onChatMessage: (msg) => {
        if (msg.roomId !== roomId) return;
        setMessages((prev) => {
          if (prev.some((m) => m.id === msg.id)) return prev;
          return [...prev, msg];
        });
        if (isAtBottomRef.current) {
          setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 30);
        } else {
          setUnreadCount((c) => c + 1);
        }
      },
      onChatReaction: ({ messageId, reactions }) => {
        setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, reactions } : m)));
      },
      onChatModerated: ({ messageId, action }) => {
        if (action === 'delete' && messageId) {
          setMessages((prev) => prev.filter((m) => m.id !== messageId));
        }
      },
    });
    return unsub;
  }, [roomId]);

  const handleLoadOlder = async () => {
    if (!hasMore || loadingOlder || messages.length === 0) return;
    setLoadingOlder(true);
    try {
      const oldest = messages[0].createdAt;
      const res = await studyverseService.getRoomChat(roomId, 40, oldest);
      setMessages((prev) => [...res.messages, ...prev]);
      setHasMore(Boolean(res.hasMore));
    } catch {
      // ignore
    } finally {
      setLoadingOlder(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = text.trim();
    if (!clean || sending || !canSend) return;
    setSending(true);
    setErrorMsg('');
    try {
      const created = await studyverseService.postRoomChat(roomId, clean, replyTarget?.id || null);
      setText('');
      setReplyTarget(null);
      setMessages((prev) => (prev.some((m) => m.id === created.id) ? prev : [...prev, created]));
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 30);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not send message.');
    } finally {
      setSending(false);
    }
  };

  const handleReact = async (messageId: string, emoji: string) => {
    try {
      const updated = await studyverseService.reactToMessage(messageId, emoji);
      setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, reactions: updated } : m)));
    } catch {
      // ignore
    }
  };

  const handleSubmitReport = async () => {
    if (!reportTarget) return;
    try {
      await studyverseService.reportMessage(roomId, reportTarget.id, reportReason);
      setReportTarget(null);
      setReportToast('Reported to StudyVerse moderators.');
      setTimeout(() => setReportToast(''), 3000);
    } catch {
      // ignore
    }
  };

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
    isAtBottomRef.current = nearBottom;
    if (nearBottom && unreadCount > 0) setUnreadCount(0);
  };

  const visibleMessages = messages.filter((m) => !mutedUserIds.includes(m.senderId));

  return (
    <div
      className={`bg-white border border-slate-200 flex flex-col overflow-hidden ${
        isModal ? 'rounded-2xl shadow-2xl w-full max-w-2xl h-[82vh]' : 'rounded-2xl shadow-sm h-[480px] lg:h-full'
      }`}
    >
      {/* Chat Header */}
      <div className="px-4 py-3 border-b border-slate-200 bg-gradient-to-r from-sky-50 via-white to-teal-50 flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-sky-600 shrink-0" />
            <h4 className="text-sm font-bold text-[#14234D] truncate">{roomName} — Group Chat</h4>
          </div>
          <p className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
            <Users className="w-3 h-3" /> {participants.length} online right now • Text-only (no mic/cam needed)
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#14234D]"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {reportToast && (
        <div className="px-4 py-1.5 bg-teal-50 border-b border-teal-100 text-xs font-semibold text-teal-800">
          {reportToast}
        </div>
      )}

      {/* Messages */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-slate-50/50"
      >
        {hasMore && (
          <div className="text-center">
            <button
              type="button"
              disabled={loadingOlder}
              onClick={handleLoadOlder}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-600 hover:text-[#14234D]"
            >
              <ChevronUp className="w-3.5 h-3.5" />
              {loadingOlder ? 'Loading...' : 'Load earlier messages'}
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-12 text-slate-500 gap-2 text-xs">
            <Loader2 className="w-4 h-4 animate-spin text-sky-600" /> Loading room discussion...
          </div>
        ) : visibleMessages.length === 0 ? (
          <div className="text-center py-12 text-slate-500 text-xs space-y-1">
            <p className="font-semibold text-[#14234D]">No messages in {roomName} yet</p>
            <p>Share your study goal for this block or ask peers a quick doubt.</p>
          </div>
        ) : (
          visibleMessages.map((msg) => {
            if (msg.messageType === 'join' || msg.messageType === 'leave' || msg.messageType === 'system') {
              return (
                <div key={msg.id} className="text-center">
                  <span className="inline-block px-3 py-1 rounded-full bg-sky-50 border border-sky-100 text-[11px] font-medium text-sky-700">
                    {msg.content}
                  </span>
                </div>
              );
            }

            const isMe = msg.senderId === currentStudentId;
            return (
              <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} group`}>
                <div className="flex items-center gap-1.5 mb-1 px-1">
                  <span className="text-[11px] font-bold text-[#14234D]">
                    {isMe ? 'You' : msg.senderName}
                  </span>
                  {msg.senderRole === 'admin' && (
                    <span className="px-1.5 py-0.2 rounded bg-teal-100 text-teal-800 text-[10px] font-bold">
                      MOD
                    </span>
                  )}
                  <span className="text-[10px] text-slate-400">
                    {new Date(msg.createdAt).toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                      timeZone: 'Asia/Kolkata',
                    })}
                  </span>
                </div>

                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed border ${
                    isMe
                      ? 'bg-gradient-to-br from-[#0284C7] to-[#0D9488] text-white border-transparent shadow-sm'
                      : 'bg-white text-[#14234D] border-slate-200/90 shadow-xs'
                  }`}
                >
                  {msg.replyPreview && (
                    <div
                      className={`mb-1.5 px-2 py-1 rounded-lg text-[11px] border-l-2 ${
                        isMe
                          ? 'bg-white/15 border-white/70 text-sky-50'
                          : 'bg-slate-50 border-sky-500 text-slate-600'
                      }`}
                    >
                      <span className="font-bold block">{msg.replyPreview.senderName}</span>
                      <span className="line-clamp-1">{msg.replyPreview.content}</span>
                    </div>
                  )}
                  <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                </div>

                {/* Reactions + Hover Tools */}
                <div className="flex flex-wrap items-center gap-1 mt-1 px-1">
                  {msg.reactions.map((r) => (
                    <button
                      key={r.emoji}
                      type="button"
                      onClick={() => handleReact(msg.id, r.emoji)}
                      className={`px-1.5 py-0.5 rounded-full text-[11px] border transition-colors ${
                        r.reactedByMe
                          ? 'bg-sky-50 border-sky-300 text-sky-800 font-semibold'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {r.emoji} {r.count}
                    </button>
                  ))}

                  <div className="opacity-75 group-hover:opacity-100 focus-within:opacity-100 flex items-center gap-0.5 transition-opacity">
                    {QUICK_REACTIONS.slice(0, 3).map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => handleReact(msg.id, em)}
                        className="p-1 text-xs rounded hover:bg-slate-100"
                        title={`React ${em}`}
                      >
                        {em}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setReplyTarget(msg)}
                      className="p-1 text-slate-400 hover:text-sky-600"
                      title="Reply"
                    >
                      <Reply className="w-3.5 h-3.5" />
                    </button>
                    {!isMe && (
                      <>
                        <button
                          type="button"
                          onClick={() => setReportTarget(msg)}
                          className="p-1 text-slate-400 hover:text-rose-600"
                          title="Report message"
                        >
                          <Flag className="w-3.5 h-3.5" />
                        </button>
                        {onMuteUser && (
                          <>
                            <button
                              type="button"
                              onClick={() => onMuteUser(msg.senderId, 'mute')}
                              className="p-1 text-slate-400 hover:text-amber-600"
                              title="Mute user"
                            >
                              <VolumeX className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onMuteUser(msg.senderId, 'block')}
                              className="p-1 text-slate-400 hover:text-rose-600"
                              title="Block user"
                            >
                              <Ban className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {unreadCount > 0 && (
        <button
          type="button"
          onClick={() => {
            bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
            setUnreadCount(0);
          }}
          className="mx-auto -mt-8 mb-2 z-10 px-3 py-1 rounded-full bg-sky-600 text-white text-xs font-bold shadow"
        >
          {unreadCount} unread message{unreadCount > 1 ? 's' : ''} ↓
        </button>
      )}

      {errorMsg && (
        <div className="px-3.5 py-1.5 bg-rose-50 border-t border-rose-100 text-xs text-rose-700 font-medium">
          {errorMsg}
        </div>
      )}

      {replyTarget && (
        <div className="px-3.5 py-1.5 bg-sky-50 border-t border-sky-100 flex items-center justify-between gap-2 text-xs">
          <div className="min-w-0 truncate text-sky-900">
            Replying to <strong>{replyTarget.senderName}</strong>: {replyTarget.content}
          </div>
          <button type="button" onClick={() => setReplyTarget(null)} className="text-sky-700 hover:text-sky-900">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Composer */}
      <form onSubmit={handleSend} className="p-3 border-t border-slate-200 bg-white flex items-center gap-2 shrink-0">
        <input
          type="text"
          value={text}
          disabled={!canSend || sending}
          onChange={(e) => setText(e.target.value)}
          maxLength={600}
          placeholder={
            canSend
              ? `Message ${roomName}... (study goals, doubts, updates)`
              : 'Upgrade or contact admin to unlock group chat'
          }
          className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm text-[#14234D] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:bg-white"
        />
        <button
          type="submit"
          disabled={!canSend || sending || !text.trim()}
          className="p-2.5 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0D9488] text-white disabled:opacity-40 hover:brightness-105 transition-all"
        >
          {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </form>

      {/* Report Modal */}
      {reportTarget &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            onClick={() => setReportTarget(null)}
            className="fixed inset-0 z-[130] bg-[#080F1D]/55 backdrop-blur-[3px] flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="keep-paper-white bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-sm w-full p-5 space-y-3 text-[#14234D]"
            >
              <h5 className="text-sm font-bold text-[#14234D]">Report Message</h5>
              <p className="text-xs text-slate-600 line-clamp-2 bg-slate-50 p-2 rounded-lg border border-slate-100">
                &ldquo;{reportTarget.content}&rdquo;
              </p>
              <input
                type="text"
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-[#14234D]"
                placeholder="Reason for reporting"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReportTarget(null)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSubmitReport}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold"
                >
                  Submit Report
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
