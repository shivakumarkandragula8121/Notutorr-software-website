import React, { useState } from 'react';
import {
  Radio,
  Users,
  MessageSquare,
  Send,
  Star,
  X,
  ChevronRight,
  Shield,
  Sparkles,
} from 'lucide-react';
import {
  LiveChatRoom,
  LiveChatMessage,
  OfficerAvatarAccount,
} from '../../../types/officersSpace';
import { AVATAR_PRESETS } from '../../../data/officersSpaceData';

interface OfficersLiveChatsPanelProps {
  rooms: LiveChatRoom[];
  currentAvatar: OfficerAvatarAccount;
  onSendMessage: (roomId: string, message: LiveChatMessage) => void;
  onAwardMessageStar: (roomId: string, messageId: string) => void;
}

export const OfficersLiveChatsPanel: React.FC<OfficersLiveChatsPanelProps> = ({
  rooms,
  currentAvatar,
  onSendMessage,
  onAwardMessageStar,
}) => {
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');

  const activeRoom = rooms.find((r) => r.id === activeRoomId);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoomId || !chatInput.trim()) return;

    const newMsg: LiveChatMessage = {
      id: 'msg_' + Date.now(),
      senderName: currentAvatar.avatarName,
      senderUserId: currentAvatar.avatarUserId,
      senderAvatarPic: currentAvatar.avatarPic,
      senderCadre: currentAvatar.cadre,
      text: chatInput.trim(),
      timestamp: new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      stars: 0,
    };

    onSendMessage(activeRoomId, newMsg);
    setChatInput('');
  };

  return (
    <aside className="w-full lg:w-80 shrink-0 flex flex-col gap-3 select-none h-full overflow-hidden">
      {/* 1. TOP LIVE CHATS HEADER */}
      <div className="flex-1 rounded-3xl p-4 bg-white border border-[#E8E5DF] shadow-[0_4px_16px_-4px_rgba(100,116,139,0.06),inset_0_2px_4px_rgba(255,255,255,0.95)] flex flex-col overflow-hidden">
        <div className="shrink-0 flex items-center justify-between pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
            <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
              Top Live Debates & Chats
            </h3>
          </div>
          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60">
            Live Now
          </span>
        </div>

        <p className="shrink-0 text-[11px] text-slate-500 font-medium mt-1.5 mb-2 leading-snug">
          Select any live discussion row to join the real-time academic debate with fellow aspirants.
        </p>

        {/* ROWS OF LIVE CHATS (Internal Scroll) */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-2">
          {rooms.map((room) => (
            <div
              key={room.id}
              onClick={() => setActiveRoomId(room.id)}
              className={`p-3 rounded-2xl border transition-all cursor-pointer group flex flex-col justify-between ${
                activeRoomId === room.id
                  ? 'bg-amber-50/70 border-amber-400 shadow-sm'
                  : 'bg-slate-50/70 border-slate-200/80 hover:bg-white hover:border-slate-300 hover:shadow-xs'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-bold text-amber-700 bg-amber-100/60 px-1.5 py-0.2 rounded font-mono">
                    {room.category}
                  </span>
                  <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-600">
                    <Users className="w-3 h-3" />
                    <span>{room.activeParticipantsCount} Live</span>
                  </div>
                </div>

                <h4 className="text-xs font-bold text-slate-900 mt-1.5 line-clamp-1 group-hover:text-amber-800 transition-colors">
                  {room.title}
                </h4>

                <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5 font-medium">
                  {room.topic}
                </p>
              </div>

              <div className="mt-2.5 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[10px]">
                <span className="text-slate-400 font-medium">Moderated by {room.moderator}</span>
                <span className="text-amber-600 font-bold group-hover:translate-x-0.5 transition-transform flex items-center">
                  Join Chat <ChevronRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. OFFICER INTEGRITY BADGE IN RIGHT PANEL */}
      <div className="shrink-0 rounded-2xl p-3 bg-slate-900 text-white shadow-md relative overflow-hidden">
        <div className="flex items-center gap-1.5 mb-1">
          <Shield className="w-3.5 h-3.5 text-amber-400" />
          <h4 className="text-[11px] font-bold text-white uppercase tracking-wider">
            Dignified Civil Discourse
          </h4>
        </div>
        <p className="text-[10px] text-slate-300 leading-relaxed font-medium">
          Officers Space operates on strict equality and mutual respect. Misinformation or abusive conduct triggers automatic review.
        </p>
      </div>

      {/* 3. INTERACTIVE LIVE CHAT DRAWER / MODAL */}
      {activeRoom && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex justify-end animate-in fade-in duration-150">
          <div className="w-full max-w-lg h-full bg-white shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-200">
            {/* Drawer Header */}
            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                    {activeRoom.category} · {activeRoom.activeParticipantsCount} Officers
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white mt-0.5 line-clamp-1">
                  {activeRoom.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveRoomId(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Room Topic Pinned Banner */}
            <div className="px-5 py-2.5 bg-amber-50/80 border-b border-amber-200/80 text-[11px] text-amber-950 font-medium">
              <strong>Discussion Focus:</strong> {activeRoom.topic}
            </div>

            {/* Live Messages List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FBFBFA]">
              {activeRoom.messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
                  <MessageSquare className="w-8 h-8 mb-2 opacity-50" />
                  <p className="text-xs font-semibold">No live messages yet.</p>
                  <p className="text-[11px] mt-0.5">Be the first officer to share an intellectual insight!</p>
                </div>
              ) : (
                activeRoom.messages.map((m) => {
                  const mPreset =
                    AVATAR_PRESETS.find((p) => p.id === m.senderAvatarPic) || AVATAR_PRESETS[0];
                  const isMe = m.senderUserId === currentAvatar.avatarUserId;

                  return (
                    <div
                      key={m.id}
                      className={`p-3 rounded-2xl border text-xs max-w-[88%] ${
                        isMe
                          ? 'ml-auto bg-amber-50/80 border-amber-300 text-slate-900 shadow-2xs'
                          : 'bg-white border-slate-200/80 text-slate-800 shadow-2xs'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm">{mPreset.symbol}</span>
                          <span className="font-extrabold text-slate-900">{m.senderName}</span>
                          <span className="text-[10px] text-slate-400 font-mono font-medium">
                            {m.senderUserId}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400">{m.timestamp}</span>
                      </div>

                      <p className="text-xs text-slate-700 leading-relaxed font-medium pl-1 whitespace-pre-wrap">
                        {m.text}
                      </p>

                      <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between text-[10px]">
                        <span className="text-[10px] text-amber-700 font-semibold">{m.senderCadre}</span>
                        <button
                          type="button"
                          onClick={() => onAwardMessageStar(activeRoom.id, m.id)}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-50 hover:bg-amber-50 text-slate-600 hover:text-amber-700 font-bold transition-colors"
                        >
                          <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                          <span>{m.stars} Stars</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Text-Only Live Chat Composer (No images permitted) */}
            <form
              onSubmit={handleSend}
              className="p-4 bg-white border-t border-slate-200 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between text-[10px] text-slate-400 font-medium px-1">
                <span>Text only · Strict Officer Integrity Protocol</span>
                <span className="text-amber-600 font-semibold">Image sharing permanently disabled</span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Contribute to this discussion in dignified prose..."
                  className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500/40 bg-slate-50 focus:bg-white font-medium"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim()}
                  className="px-4 py-2 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs disabled:opacity-50 active:scale-95 flex items-center gap-1.5"
                >
                  <span>Send</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </aside>
  );
};
