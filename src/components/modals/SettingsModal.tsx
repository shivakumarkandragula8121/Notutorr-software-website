import React, { useState } from 'react';
import { X, Check, Monitor, Sliders, Bell, BookOpen } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSavePreferences: (settings: any) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  onSavePreferences,
}) => {
  const [dailyTargetHours, setDailyTargetHours] = useState('7.0');
  const [examYear, setExamYear] = useState('2027');
  const [optionalSubject, setOptionalSubject] = useState('Geography');
  const [defaultEditorMode, setDefaultEditorMode] = useState<'notion' | 'word'>('notion');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [savedBanner, setSavedBanner] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSavePreferences({
      dailyTargetHours: parseFloat(dailyTargetHours),
      examYear,
      optionalSubject,
      defaultEditorMode,
      notificationsEnabled,
    });
    setSavedBanner(true);
    setTimeout(() => {
      setSavedBanner(false);
      onClose();
    }, 900);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-xl border border-[#E8EAF0] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 border-b border-[#E8EAF0] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#2563EB]" />
            <h3 className="text-sm font-bold text-[#202124]">
              Notutorr Workspace Settings
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-[#747B86] hover:text-[#202124] hover:bg-[#F7F8FA]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {savedBanner && (
          <div className="bg-emerald-50 text-emerald-800 text-xs px-4 py-2 border-b border-emerald-100 flex items-center gap-2">
            <Check className="w-4 h-4" />
            Workspace preferences saved successfully!
          </div>
        )}

        <form onSubmit={handleSave} className="p-5 space-y-4 text-xs">
          {/* Daily study target */}
          <div>
            <label className="block font-semibold text-[#202124] mb-1">
              Daily Target Study Hours
            </label>
            <input
              type="number"
              step="0.5"
              min="2"
              max="16"
              value={dailyTargetHours}
              onChange={(e) => setDailyTargetHours(e.target.value)}
              className="w-full p-2 border border-[#E8EAF0] rounded-lg text-xs bg-[#F7F8FA] focus:bg-white focus:border-[#2563EB] focus:outline-none"
            />
            <p className="text-[11px] text-[#747B86] mt-1">
              Used to calculate progress bars and daily study streak targets.
            </p>
          </div>

          {/* UPSC Exam Year & Optional */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-[#202124] mb-1">
                Target Exam Year
              </label>
              <select
                value={examYear}
                onChange={(e) => setExamYear(e.target.value)}
                className="w-full p-2 border border-[#E8EAF0] rounded-lg text-xs bg-[#F7F8FA] focus:bg-white focus:border-[#2563EB] focus:outline-none"
              >
                <option value="2026">UPSC CSE 2026</option>
                <option value="2027">UPSC CSE 2027</option>
                <option value="2028">UPSC CSE 2028</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#202124] mb-1">
                Optional Subject
              </label>
              <select
                value={optionalSubject}
                onChange={(e) => setOptionalSubject(e.target.value)}
                className="w-full p-2 border border-[#E8EAF0] rounded-lg text-xs bg-[#F7F8FA] focus:bg-white focus:border-[#2563EB] focus:outline-none"
              >
                <option value="Geography">Geography</option>
                <option value="PSIR">PSIR</option>
                <option value="Sociology">Sociology</option>
                <option value="History">History</option>
                <option value="Anthropology">Anthropology</option>
                <option value="Public Administration">Public Administration</option>
              </select>
            </div>
          </div>

          {/* Editor Preference */}
          <div>
            <label className="block font-semibold text-[#202124] mb-1">
              Default Notebook Editor Experience
            </label>
            <div className="grid grid-cols-2 gap-2 mt-1">
              <button
                type="button"
                onClick={() => setDefaultEditorMode('notion')}
                className={`p-2.5 rounded-lg border text-left transition-colors flex items-center gap-2 ${
                  defaultEditorMode === 'notion'
                    ? 'border-[#2563EB] bg-blue-50/50 text-[#2563EB] font-semibold'
                    : 'border-[#E8EAF0] bg-white text-[#202124]'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <div>
                  <div className="text-xs">Notion Block Mode</div>
                  <div className="text-[10px] text-[#747B86]">Slash commands & cards</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDefaultEditorMode('word')}
                className={`p-2.5 rounded-lg border text-left transition-colors flex items-center gap-2 ${
                  defaultEditorMode === 'word'
                    ? 'border-[#2563EB] bg-blue-50/50 text-[#2563EB] font-semibold'
                    : 'border-[#E8EAF0] bg-white text-[#202124]'
                }`}
              >
                <Monitor className="w-4 h-4" />
                <div>
                  <div className="text-xs">Word Document Mode</div>
                  <div className="text-[10px] text-[#747B86]">A4 pages & format ribbon</div>
                </div>
              </button>
            </div>
          </div>

          {/* Notifications toggle */}
          <div className="flex items-center justify-between p-3 rounded-lg border border-[#E8EAF0] bg-[#F7F8FA]">
            <div className="flex items-center gap-2.5">
              <Bell className="w-4 h-4 text-[#2563EB]" />
              <div>
                <span className="font-semibold text-[#202124]">Desktop Study Notifications</span>
                <p className="text-[11px] text-[#747B86]">
                  Receive alerts for test schedules, editorial drops, and Pomodoro breaks.
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={notificationsEnabled}
              onChange={(e) => setNotificationsEnabled(e.target.checked)}
              className="w-4 h-4 text-[#2563EB] rounded cursor-pointer"
            />
          </div>

          <div className="pt-3 border-t border-[#E8EAF0] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-[#747B86] hover:bg-[#F7F8FA] border border-[#E8EAF0]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-medium text-white bg-[#2563EB] hover:bg-blue-700 shadow-sm transition-colors"
            >
              Save Preferences
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
