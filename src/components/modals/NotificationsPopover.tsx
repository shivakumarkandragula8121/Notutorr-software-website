import React, { useState } from 'react';
import {
  X,
  CheckCheck,
  BookOpen,
  AlertCircle,
  Calendar,
  Flame,
  Plus,
  Radio,
  Image,
  Video,
  FileText,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { NotificationItem, StatusUpdate } from '../../types';
import { StatusViewerModal } from './StatusViewerModal';

interface NotificationsPopoverProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  onMarkAllAsRead: () => void;
  onNotificationClick: (notif: NotificationItem) => void;
  statusUpdates: StatusUpdate[];
  onMarkStatusAsViewed: (id: string) => void;
  onAddStatusUpdate: (newStatus: Omit<StatusUpdate, 'id' | 'likesCount' | 'viewed'>) => void;
}

export const NotificationsPopover: React.FC<NotificationsPopoverProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkAllAsRead,
  onNotificationClick,
  statusUpdates,
  onMarkStatusAsViewed,
  onAddStatusUpdate,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'announcements' | 'updates'>('all');
  const [selectedStatusIndex, setSelectedStatusIndex] = useState<number | null>(null);
  const [showAdminStatusForm, setShowAdminStatusForm] = useState(false);

  // Admin status creation form state
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newAuthor, setNewAuthor] = useState('Notutorr Academic Council');
  const [newType, setNewType] = useState<'image' | 'video' | 'text'>('image');
  const [newMediaUrl, setNewMediaUrl] = useState('');

  if (!isOpen) return null;

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;
  const unviewedStatusCount = statusUpdates.filter((s) => !s.viewed).length;

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'evaluation':
        return <BookOpen className="w-4 h-4 text-emerald-600" />;
      case 'test':
        return <Calendar className="w-4 h-4 text-[#2563EB]" />;
      case 'mentor':
        return <Flame className="w-4 h-4 text-amber-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-[#2563EB]" />;
    }
  };

  const handleCreateStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    onAddStatusUpdate({
      author: newAuthor,
      authorRole: 'Official Update',
      avatarUrl: '/assets/images/logo.jpg',
      timestamp: 'Just now',
      type: newType,
      title: newTitle,
      content: newContent || 'Official UPSC preparation status update.',
      mediaUrl:
        newMediaUrl ||
        (newType === 'image'
          ? 'https://images.unsplash.com/photo-1507842229451-7f01be7fe7ab?q=80&w=900&auto=format&fit=crop'
          : undefined),
    });

    setNewTitle('');
    setNewContent('');
    setNewMediaUrl('');
    setShowAdminStatusForm(false);
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-start justify-end p-4 pt-16 sm:pr-8 bg-black/15 backdrop-blur-2xs animate-in fade-in duration-150"
        onClick={onClose}
      >
        <div
          className="w-full max-w-md bg-white rounded-2xl border border-[#E8EAF0] shadow-2xl overflow-hidden flex flex-col max-h-[620px] animate-in slide-in-from-top-2 duration-150"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-3.5 border-b border-[#E8EAF0] flex items-center justify-between bg-white shrink-0">
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-bold text-[#202124]">Notifications</h4>
              {unreadNotificationsCount > 0 && (
                <span className="text-[10px] font-bold text-white bg-[#2563EB] px-2 py-0.5 rounded-full shadow-2xs">
                  {unreadNotificationsCount} new
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              {unreadNotificationsCount > 0 && (
                <button
                  onClick={onMarkAllAsRead}
                  className="text-[11px] text-[#2563EB] hover:underline flex items-center gap-1 mr-1 font-medium"
                  title="Mark all as read"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark read
                </button>
              )}
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-[#747B86] hover:text-[#202124] hover:bg-[#F7F8FA]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* WhatsApp-style Status Updates Section */}
          <div className="p-3.5 bg-[#F8FAFC] border-b border-[#E8EAF0] shrink-0">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-1.5">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#202124]">
                  WhatsApp Status Updates
                </span>
                {unviewedStatusCount > 0 && (
                  <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded-full">
                    {unviewedStatusCount} new
                  </span>
                )}
              </div>
              <button
                onClick={() => setShowAdminStatusForm(!showAdminStatusForm)}
                className="text-[10px] font-semibold text-[#2563EB] hover:underline flex items-center gap-1"
                title="Admin Status Control"
              >
                <Plus className="w-3 h-3" />
                {showAdminStatusForm ? 'Close Admin' : 'Admin Post'}
              </button>
            </div>

            {/* Admin Status Form Drawer */}
            {showAdminStatusForm && (
              <form onSubmit={handleCreateStatus} className="mb-3 p-3 bg-white rounded-xl border border-blue-200 shadow-2xs space-y-2">
                <div className="text-[11px] font-bold text-[#202124]">Publish New Student Status</div>
                <input
                  type="text"
                  placeholder="Status Title (e.g., CSAT Key Formula Alert)"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[#E8EAF0] focus:outline-none focus:border-[#2563EB]"
                  required
                />
                <textarea
                  placeholder="Status Content & Guidance..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  rows={2}
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[#E8EAF0] focus:outline-none focus:border-[#2563EB] resize-none"
                />
                <div className="flex items-center gap-2">
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className="px-2 py-1 text-xs rounded-lg border border-[#E8EAF0] bg-white text-[#202124]"
                  >
                    <option value="image">Image Status</option>
                    <option value="video">Video Status</option>
                    <option value="text">Text Status</option>
                  </select>
                  <button
                    type="submit"
                    className="flex-1 py-1 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-lg transition-colors"
                  >
                    Publish to Aspirants
                  </button>
                </div>
              </form>
            )}

            {/* Status Avatar Story Carousel */}
            <div className="flex items-center gap-3 overflow-x-auto pb-1.5 pt-0.5 scrollbar-thin">
              {statusUpdates.map((status, index) => {
                const isUnread = !status.viewed;
                return (
                  <button
                    key={status.id}
                    onClick={() => setSelectedStatusIndex(index)}
                    className="flex flex-col items-center gap-1 shrink-0 group cursor-pointer focus:outline-none"
                    title={`View ${status.author}'s status: ${status.title}`}
                  >
                    {/* Ring Container: vibrant WhatsApp/Instagram circular ring if new, grey if viewed */}
                    <div
                      className={`relative p-0.5 rounded-full transition-transform group-hover:scale-105 ${
                        isUnread
                          ? 'ring-2 ring-offset-2 ring-emerald-500 bg-gradient-to-tr from-emerald-500 via-teal-500 to-blue-500'
                          : 'ring-1 ring-offset-1 ring-[#D1D5DB]'
                      }`}
                    >
                      <div className="w-11 h-11 rounded-full overflow-hidden bg-white p-0.5">
                        <img
                          src={status.avatarUrl}
                          alt={status.author}
                          className="w-full h-full rounded-full object-cover"
                        />
                      </div>
                      {/* Media badge */}
                      <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-slate-900 text-white flex items-center justify-center text-[9px] shadow-xs">
                        {status.type === 'video' ? '▶' : status.type === 'image' ? '📷' : '💬'}
                      </span>
                    </div>
                    <span className="text-[10px] text-[#202124] font-medium max-w-[58px] truncate text-center">
                      {status.author.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Categorized Notifications List */}
          <div className="flex-1 overflow-y-auto divide-y divide-[#E8EAF0]">
            {notifications.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#747B86]">
                All caught up! No new notifications.
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => onNotificationClick(notif)}
                  className={`p-3.5 text-left hover:bg-[#F7F8FA] cursor-pointer transition-colors flex items-start gap-3 ${
                    !notif.read ? 'bg-blue-50/25' : ''
                  }`}
                >
                  <div className="p-2 rounded-xl bg-[#F7F8FA] border border-[#E8EAF0] shrink-0 mt-0.5">
                    {getCategoryIcon(notif.category)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <p
                        className={`text-xs ${
                          !notif.read ? 'font-bold text-[#202124]' : 'font-medium text-[#202124]'
                        }`}
                      >
                        {notif.title}
                      </p>
                      {!notif.read && (
                        <span className="w-2 h-2 rounded-full bg-[#2563EB] shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#747B86] mt-0.5 leading-snug line-clamp-2">
                      {notif.message}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 text-[10px] text-[#A0A6B2]">
                      <span>{notif.timestamp}</span>
                      <span>·</span>
                      <span className="capitalize">{notif.category}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Full WhatsApp-style Status Viewer Modal */}
      {selectedStatusIndex !== null && (
        <StatusViewerModal
          isOpen={selectedStatusIndex !== null}
          onClose={() => setSelectedStatusIndex(null)}
          statusList={statusUpdates}
          initialIndex={selectedStatusIndex}
          onMarkAsViewed={onMarkStatusAsViewed}
        />
      )}
    </>
  );
};
