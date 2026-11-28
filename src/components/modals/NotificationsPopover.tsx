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
        className="fixed inset-0 z-50 flex items-start justify-end p-4 pt-16 sm:pr-8 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
        onClick={onClose}
      >
        <div
          className="w-full max-w-md bg-[#172235] rounded-[16px] border border-[#293A52] shadow-2xl overflow-hidden flex flex-col max-h-[620px] animate-in slide-in-from-top-2 duration-150 text-[#F4F7FC]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-3.5 border-b border-[#293A52] flex items-center justify-between bg-[#141B26] shrink-0">
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-bold text-[#F4F7FC]">Notifications</h4>
              {unreadNotificationsCount > 0 && (
                <span className="text-[10px] font-bold text-white bg-[#1677F8] px-2 py-0.5 rounded-full shadow-xs">
                  {unreadNotificationsCount} new
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              {unreadNotificationsCount > 0 && (
                <button
                  onClick={onMarkAllAsRead}
                  className="text-[11px] text-[#3294FF] hover:underline flex items-center gap-1 mr-1 font-medium cursor-pointer"
                  title="Mark all as read"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark read
                </button>
              )}
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-[#778397] hover:text-[#F4F7FC] hover:bg-[#1B293D]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* WhatsApp-style Status Updates Section */}
          <div className="p-3.5 bg-[#141B26] border-b border-[#293A52] shrink-0">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-1.5">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#008C95] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#008C95]"></span>
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#A6B1C2]">
                  Status Broadcasts
                </span>
                {unviewedStatusCount > 0 && (
                  <span className="text-[10px] font-semibold text-[#00C4D0] bg-[#12282B] border border-[#008C95]/40 px-1.5 py-0.2 rounded-full">
                    {unviewedStatusCount} new
                  </span>
                )}
              </div>
              <button
                onClick={() => setShowAdminStatusForm(!showAdminStatusForm)}
                className="text-[10px] font-semibold text-[#3294FF] hover:underline flex items-center gap-1 cursor-pointer"
                title="Admin Status Control"
              >
                <Plus className="w-3 h-3" />
                {showAdminStatusForm ? 'Close Admin' : 'Admin Post'}
              </button>
            </div>

            {/* Admin Status Form Drawer */}
            {showAdminStatusForm && (
              <form onSubmit={handleCreateStatus} className="mb-3 p-3 bg-[#172235] rounded-xl border border-[#293A52] shadow-sm space-y-2">
                <div className="text-[11px] font-bold text-[#F4F7FC]">Publish New Student Status</div>
                <input
                  type="text"
                  placeholder="Status Title (e.g., CSAT Key Formula Alert)"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded-[8px] bg-[#141B26] border border-[#293A52] text-[#F4F7FC] placeholder:text-[#778397] focus:outline-none focus:border-[#1677F8]"
                  required
                />
                <textarea
                  placeholder="Status Content & Guidance..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  rows={2}
                  className="w-full px-2.5 py-1.5 text-xs rounded-[8px] bg-[#141B26] border border-[#293A52] text-[#F4F7FC] placeholder:text-[#778397] focus:outline-none focus:border-[#1677F8] resize-none"
                />
                <div className="flex items-center gap-2">
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className="px-2 py-1 text-xs rounded-[8px] border border-[#293A52] bg-[#141B26] text-[#F4F7FC]"
                  >
                    <option value="image">Image Status</option>
                    <option value="video">Video Status</option>
                    <option value="text">Text Status</option>
                  </select>
                  <button
                    type="submit"
                    className="flex-1 py-1 text-xs font-semibold text-white bg-[#1677F8] hover:bg-[#3294FF] rounded-[8px] transition-colors"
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
                    <div
                      className={`relative p-0.5 rounded-full transition-transform group-hover:scale-105 ${
                        isUnread
                          ? 'ring-2 ring-[#008C95] bg-gradient-to-tr from-[#1677F8] to-[#008C95]'
                          : 'ring-1 ring-[#293A52]'
                      }`}
                    >
                      <div className="w-11 h-11 rounded-full overflow-hidden bg-[#141B26] p-0.5">
                        <img
                          src={status.avatarUrl}
                          alt={status.author}
                          className="w-full h-full rounded-full object-cover"
                        />
                      </div>
                      <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#101319] border border-[#293A52] text-white flex items-center justify-center text-[9px]">
                        {status.type === 'video' ? '▶' : status.type === 'image' ? '📷' : '💬'}
                      </span>
                    </div>
                    <span className="text-[10px] text-[#A6B1C2] group-hover:text-[#F4F7FC] font-medium max-w-[58px] truncate text-center">
                      {status.author.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Categorized Notifications List */}
          <div className="flex-1 overflow-y-auto divide-y divide-[#293A52] bg-[#172235]">
            {notifications.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#778397]">
                All caught up! No new notifications.
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => onNotificationClick(notif)}
                  className={`p-3.5 text-left hover:bg-[#1B293D] cursor-pointer transition-colors flex items-start gap-3 ${
                    !notif.read ? 'bg-[#141B26]/60' : ''
                  }`}
                >
                  <div className="p-2 rounded-[10px] bg-[#141B26] border border-[#293A52] shrink-0 mt-0.5">
                    {getCategoryIcon(notif.category)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <p
                        className={`text-xs ${
                          !notif.read ? 'font-bold text-[#F4F7FC]' : 'font-medium text-[#A6B1C2]'
                        }`}
                      >
                        {notif.title}
                      </p>
                      {!notif.read && (
                        <span className="w-2 h-2 rounded-full bg-[#1677F8] shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#778397] mt-0.5 leading-snug line-clamp-2">
                      {notif.message}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 text-[10px] text-[#778397]">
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
