import React, { useState } from 'react';
import { AdminDiscussionRoom } from '../../../types/admin';
import { adminService } from '../../../services/adminService';
import {
  MessageSquare,
  Plus,
  Pin,
  Lock,
  Unlock,
  Users,
  Shield,
  Check,
  X,
} from 'lucide-react';

export const OfficersSpaceAdminPage: React.FC = () => {
  const [rooms, setRooms] = useState<AdminDiscussionRoom[]>(() => adminService.getConfig().discussionRooms);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('⚖️');
  const [pinnedNotice, setPinnedNotice] = useState('');
  const [requiredPlan, setRequiredPlan] = useState<'Free' | 'Basic' | 'Pro' | 'Premium'>('Premium');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newRoom: AdminDiscussionRoom = {
      id: `room-${Date.now()}`,
      name: name.trim(),
      description: description.trim(),
      icon: icon || '💬',
      pinnedNotice: pinnedNotice.trim() || undefined,
      requiredPlan,
      totalPosts: 0,
      isLocked: false,
    };

    const config = adminService.getConfig();
    config.discussionRooms.push(newRoom);
    adminService.saveConfig(config);

    setRooms(config.discussionRooms);
    setIsAddModalOpen(false);
    showToast(`Discussion room "${newRoom.name}" created!`);

    setName('');
    setDescription('');
    setPinnedNotice('');
  };

  const handleToggleLock = (roomId: string) => {
    const config = adminService.getConfig();
    const target = config.discussionRooms.find((r) => r.id === roomId);
    if (target) {
      target.isLocked = !target.isLocked;
      adminService.saveConfig(config);
      setRooms([...config.discussionRooms]);
      showToast(`Room ${target.isLocked ? 'locked' : 'unlocked'}`);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl">💬</span>
            <h1 className="text-xl font-bold text-[#0F172A] tracking-tight">Officers Space (Group Discussions)</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Manage India’s most elite peer discussion cadre, pin official mentor guidelines, and moderate discussion channels.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Create Discussion Room</span>
        </button>
      </div>

      {/* Rooms Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {rooms.map((room) => (
          <div
            key={room.id}
            className="p-5 bg-white border border-slate-200 rounded-2xl shadow-2xs space-y-3 flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-2xl p-1.5 bg-slate-100 rounded-xl">{room.icon}</span>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">{room.name}</h3>
                    <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.2 rounded-full border border-amber-200">
                      {room.requiredPlan} Plan Exclusive
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleLock(room.id)}
                  className={`p-1.5 rounded-lg border text-xs cursor-pointer ${
                    room.isLocked
                      ? 'border-red-200 bg-red-50 text-red-600'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                  title={room.isLocked ? 'Unlock Room' : 'Lock Room'}
                >
                  {room.isLocked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                </button>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">{room.description}</p>

              {room.pinnedNotice && (
                <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/80 flex items-start gap-2 text-xs text-amber-900">
                  <Pin className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-[11px] leading-snug">{room.pinnedNotice}</p>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
              <span>{room.totalPosts} total active messages</span>
              <span className={room.isLocked ? 'text-red-500 font-semibold' : 'text-emerald-600 font-semibold'}>
                {room.isLocked ? 'Locked' : 'Open for Discussions'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Add Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-[#FAFBFD]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-sm text-slate-800">Create Discussion Channel</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateRoom} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Room Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. GS-3 Agriculture & Economy Strategy"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Room Icon</label>
                  <input
                    type="text"
                    value={icon}
                    onChange={(e) => setIcon(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none text-center text-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Required Plan</label>
                  <select
                    value={requiredPlan}
                    onChange={(e) => setRequiredPlan(e.target.value as AdminDiscussionRoom['requiredPlan'])}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none bg-white cursor-pointer"
                  >
                    <option value="Premium">Premium Plan Only</option>
                    <option value="Pro">Pro & Above</option>
                    <option value="Basic">Basic & Above</option>
                    <option value="Free">Open to All</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Room Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Topic themes, answer writing format..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Pinned Mentor Guidance / Rule</label>
                <textarea
                  rows={2}
                  value={pinnedNotice}
                  onChange={(e) => setPinnedNotice(e.target.value)}
                  placeholder="e.g. Post questions with full analytical arguments..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB]"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-semibold shadow-xs"
                >
                  Create Room
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-slate-900 text-white text-xs px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 z-50 animate-in fade-in slide-in-from-bottom-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
