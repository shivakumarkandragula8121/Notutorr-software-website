import React from 'react';
import {
  Bell,
  MessageSquare,
  UserPlus,
  ShieldCheck,
  Scale,
  Check,
  X,
} from 'lucide-react';
import {
  DiscussionNotification,
  DiscussionService,
} from '../../../services/discussionService';

interface DiscussionNotificationsPopoverProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: DiscussionNotification[];
  onNotificationClick: (notif: DiscussionNotification) => void;
  onMarkAllRead: () => void;
}

export const DiscussionNotificationsPopover: React.FC<DiscussionNotificationsPopoverProps> = ({
  isOpen,
  onClose,
  notifications,
  onNotificationClick,
  onMarkAllRead,
}) => {
  if (!isOpen) return null;

  const getIcon = (type: DiscussionNotification['type']) => {
    switch (type) {
      case 'reply':
      case 'nested_reply':
        return <MessageSquare className="w-4 h-4 text-[#257AF3]" />;
      case 'follow':
        return <UserPlus className="w-4 h-4 text-[#7046DC]" />;
      case 'moderation_notice':
      case 'case_update':
      case 'appeal_decision':
        return <Scale className="w-4 h-4 text-amber-500" />;
      default:
        return <Bell className="w-4 h-4 text-[#257AF3]" />;
    }
  };

  return (
    <div className="absolute right-0 top-12 w-80 sm:w-96 bg-white rounded-2xl border border-[#E8EBF0] shadow-2xl z-40 overflow-hidden animate-in fade-in zoom-in-95">
      {/* Header */}
      <div className="p-4 border-b border-[#E8EBF0] bg-[#FAFCFF] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#257AF3]" />
          <h4 className="text-xs font-extrabold text-[#191919]">
            Discussion Notifications
          </h4>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onMarkAllRead}
            className="text-[11px] font-bold text-[#257AF3] hover:underline cursor-pointer"
          >
            Mark all read
          </button>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-[#858A91] hover:text-[#191919] hover:bg-slate-100"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* List */}
      <div className="max-h-80 overflow-y-auto divide-y divide-[#E8EBF0]">
        {notifications.length === 0 ? (
          <div className="p-6 text-center text-xs text-[#858A91]">
            No notifications yet
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => {
                onNotificationClick(notif);
                onClose();
              }}
              className={`p-3.5 hover:bg-[#FAFCFF] transition-colors cursor-pointer flex items-start gap-3 ${
                !notif.read ? 'bg-[#E7EFFC]/25' : ''
              }`}
            >
              <div className="w-8 h-8 rounded-xl bg-[#FAFCFF] border border-[#E8EBF0] flex items-center justify-center shrink-0 mt-0.5">
                {getIcon(notif.type)}
              </div>

              <div className="flex-1 space-y-0.5">
                <div className="flex items-center justify-between">
                  <h5 className="text-xs font-bold text-[#191919]">{notif.title}</h5>
                  <span className="text-[10px] text-[#858A91]">{notif.timestamp}</span>
                </div>
                <p className="text-[11px] text-[#475569] leading-snug">{notif.message}</p>
              </div>

              {!notif.read && (
                <span className="w-2 h-2 rounded-full bg-[#257AF3] shrink-0 mt-2" />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
