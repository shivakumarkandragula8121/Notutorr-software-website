import React, { useState } from 'react';
import { Bell, CalendarCheck2, CheckCircle2, Clock, X } from 'lucide-react';
import { PlanReminderSettings } from '../../../../types/myPlan';

interface ActivationModalProps {
  isOpen: boolean;
  planName: string;
  onClose: () => void;
  onConfirmActivate: (reminders: PlanReminderSettings) => void;
}

export const ActivationModal: React.FC<ActivationModalProps> = ({
  isOpen,
  planName,
  onClose,
  onConfirmActivate,
}) => {
  const [enableReminders, setEnableReminders] = useState(true);
  const [reminderTime, setReminderTime] = useState('07:00');
  const [desktopNotification, setDesktopNotification] = useState(true);
  const [inAppBanner, setInAppBanner] = useState(true);
  const [soundAlert, setSoundAlert] = useState(false);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#141B26] rounded-2xl border border-[#293A52] shadow-2xl overflow-hidden text-[#F4F7FC]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-[#293A52] flex items-center justify-between bg-[#101319]/60">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#1677F8]/15 text-[#3294FF] flex items-center justify-center">
              <CalendarCheck2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#F4F7FC]">Activate Study Schedule</h3>
              <p className="text-[11px] text-[#A6B1C2] truncate max-w-[260px]">{planName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#778397] hover:text-[#F4F7FC] hover:bg-[#172235] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <p className="text-sm font-semibold text-[#F4F7FC] leading-relaxed">
            Would you like to add this plan to your Notutorr schedule?
          </p>

          {/* Daily Reminders Toggle (Separate from Activation) */}
          <div className="p-4 rounded-2xl bg-[#172235] border border-[#293A52] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Bell className="w-4 h-4 text-[#3294FF]" />
                <div>
                  <div className="text-xs font-bold text-[#F4F7FC]">Enable Daily Reminders</div>
                  <div className="text-[11px] text-[#A6B1C2]">Optional daily study prompt</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEnableReminders(!enableReminders)}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                  enableReminders ? 'bg-[#1677F8]' : 'bg-[#101319] border border-[#293A52]'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    enableReminders ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {enableReminders && (
              <div className="space-y-3 pt-3 border-t border-[#293A52]">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#A6B1C2] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#3294FF]" />
                    <span>Reminder Time</span>
                  </label>
                  <input
                    type="time"
                    value={reminderTime}
                    onChange={(e) => setReminderTime(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-[#101319] border border-[#293A52] text-xs font-semibold text-[#F4F7FC]"
                  />
                </div>

                <div className="space-y-2">
                  <span className="text-[11px] font-semibold text-[#778397] block">
                    Notification Preferences
                  </span>
                  <label className="flex items-center justify-between text-xs text-[#A6B1C2] cursor-pointer">
                    <span>Desktop Notification</span>
                    <input
                      type="checkbox"
                      checked={desktopNotification}
                      onChange={(e) => setDesktopNotification(e.target.checked)}
                      className="accent-[#1677F8]"
                    />
                  </label>
                  <label className="flex items-center justify-between text-xs text-[#A6B1C2] cursor-pointer">
                    <span>In-App Study Banner</span>
                    <input
                      type="checkbox"
                      checked={inAppBanner}
                      onChange={(e) => setInAppBanner(e.target.checked)}
                      className="accent-[#1677F8]"
                    />
                  </label>
                  <label className="flex items-center justify-between text-xs text-[#A6B1C2] cursor-pointer">
                    <span>Chime Sound Alert</span>
                    <input
                      type="checkbox"
                      checked={soundAlert}
                      onChange={(e) => setSoundAlert(e.target.checked)}
                      className="accent-[#1677F8]"
                    />
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="p-5 border-t border-[#293A52] bg-[#101319]/60 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-xs font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
          >
            Back to Preview
          </button>
          <button
            type="button"
            onClick={() =>
              onConfirmActivate({
                enabled: enableReminders,
                time: reminderTime,
                desktopNotification,
                inAppBanner,
                soundAlert,
              })
            }
            className="px-5 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Activate My Plan</span>
          </button>
        </div>
      </div>
    </div>
  );
};
