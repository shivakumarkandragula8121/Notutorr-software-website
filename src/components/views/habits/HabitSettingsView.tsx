import React from 'react';
import { Download } from 'lucide-react';
import type { HabitSettings } from '../../../types/habitsWorkspace';

interface HabitSettingsViewProps {
  settings: HabitSettings;
  onSaveSettings: (next: HabitSettings) => void;
  onExportData: () => void;
}

export const HabitSettingsView: React.FC<HabitSettingsViewProps> = ({
  settings,
  onSaveSettings,
  onExportData,
}) => {
  return (
    <div className="flex-1 overflow-y-auto bg-[#080C13] p-5 sm:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#2DD4BF]">
            Preferences
          </span>
          <h1 className="text-2xl font-bold text-[#F4F7FC] mt-0.5">Habit Settings</h1>
          <p className="text-xs text-[#A6B1C2] mt-0.5">
            Customize reminders, calendar preferences, and export your personal habit archive.
          </p>
        </div>

        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-[#F4F7FC]">Daily Reminders</div>
              <div className="text-[11px] text-[#A6B1C2]">
                Enable gentle daily check-in reminders for scheduled habits.
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.dailyRemindersEnabled}
              onChange={(e) =>
                onSaveSettings({ ...settings, dailyRemindersEnabled: e.target.checked })
              }
              className="w-4 h-4 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#293A52]">
            <div>
              <div className="text-xs font-bold text-[#F4F7FC]">Show Scheduled Rest Days</div>
              <div className="text-[11px] text-[#A6B1C2]">
                Display rest days distinctly on weekly and monthly calendars.
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.showRestDays}
              onChange={(e) => onSaveSettings({ ...settings, showRestDays: e.target.checked })}
              className="w-4 h-4 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#293A52]">
            <div>
              <div className="text-xs font-bold text-[#F4F7FC]">Week Starts On</div>
            </div>
            <select
              value={settings.weekStart}
              onChange={(e) =>
                onSaveSettings({
                  ...settings,
                  weekStart: e.target.value as 'monday' | 'sunday',
                })
              }
              className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
            >
              <option value="monday">Monday</option>
              <option value="sunday">Sunday</option>
            </select>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#293A52]">
            <div>
              <div className="text-xs font-bold text-[#F4F7FC]">Default Habit View</div>
            </div>
            <select
              value={settings.defaultView}
              onChange={(e) =>
                onSaveSettings({
                  ...settings,
                  defaultView: e.target.value as HabitSettings['defaultView'],
                })
              }
              className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
            >
              <option value="overview">Overview</option>
              <option value="my-habits">My Habits</option>
              <option value="calendar">Habit Calendar</option>
            </select>
          </div>
        </div>

        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-xs font-bold text-[#F4F7FC]">Export Habit History</h3>
            <p className="text-[11px] text-[#A6B1C2] mt-0.5">
              Download all your habits and completion logs as JSON.
            </p>
          </div>
          <button
            type="button"
            onClick={onExportData}
            className="px-4 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-xs font-bold text-[#3294FF] flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>
    </div>
  );
};
