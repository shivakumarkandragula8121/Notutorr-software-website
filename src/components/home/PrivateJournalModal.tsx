import React, { useState, useEffect } from 'react';
import {
  X,
  Calendar,
  Lock,
  ChevronLeft,
  ChevronRight,
  Save,
  Check,
  History,
  FileText,
} from 'lucide-react';
import { JournalEntry } from '../../types';

interface PrivateJournalModalProps {
  isOpen: boolean;
  onClose: () => void;
  entries: Record<string, JournalEntry>;
  onSaveEntry: (date: string, entry: JournalEntry) => void;
}

export const PrivateJournalModal: React.FC<PrivateJournalModalProps> = ({
  isOpen,
  onClose,
  entries,
  onSaveEntry,
}) => {
  const getTodayStr = () => new Date().toISOString().split('T')[0];

  const [currentDate, setCurrentDate] = useState<string>(getTodayStr());
  const [showHistory, setShowHistory] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);

  // Sync state whenever selected date changes
  useEffect(() => {
    const existing = entries[currentDate];
    if (existing) {
      setTitle(existing.title || '');
      setContent(existing.content || '');
    } else {
      setTitle('');
      setContent('');
    }
  }, [currentDate, entries]);

  if (!isOpen) return null;

  const handleSave = () => {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    onSaveEntry(currentDate, {
      date: currentDate,
      title: title.trim() || `Daily Journal Entry (${currentDate})`,
      content: content.trim(),
      lastSavedAt: nowTime,
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 1200);
  };

  const handlePrevDay = () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() - 1);
    setCurrentDate(d.toISOString().split('T')[0]);
  };

  const handleNextDay = () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + 1);
    setCurrentDate(d.toISOString().split('T')[0]);
  };

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const historyDates = Object.keys(entries).sort().reverse();

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-2xs flex items-center justify-center p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#141B26] rounded-[16px] border border-[#293A52] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-[#293A52] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-950/40 border border-emerald-800/40 text-emerald-400">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-[#F4F7FC]">
                  Private Daily Journal
                </h3>
                <span className="text-[10px] text-emerald-400 bg-emerald-950/50 border border-emerald-800/40 px-2 py-0.5 rounded font-medium">
                  Confidential & Encrypted
                </span>
              </div>
              <p className="text-[11px] text-[#A6B1C2]">
                One private reflection entry per calendar date
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className={`p-1.5 rounded-lg border text-xs flex items-center gap-1.5 transition-colors ${
                showHistory ? 'bg-[#1677F8]/20 text-[#3294FF] border-[#1677F8]/40' : 'text-[#A6B1C2] border-[#293A52] hover:bg-[#172235]'
              }`}
              title="Historical entries"
            >
              <History className="w-3.5 h-3.5" />
              <span>Past Entries</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#172235] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Date Navigator Strip */}
        <div className="px-4 py-2.5 bg-[#101319] border-b border-[#293A52] flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrevDay}
              className="p-1.5 rounded-lg hover:bg-[#172235] text-[#A6B1C2] hover:text-[#F4F7FC] transition-colors"
              title="Previous Day"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <input
              type="date"
              value={currentDate}
              onChange={(e) => setCurrentDate(e.target.value)}
              className="px-2.5 py-1 bg-[#172235] border border-[#293A52] rounded-lg font-medium text-[#F4F7FC] text-xs focus:outline-none focus:border-[#1677F8]"
            />

            <button
              onClick={handleNextDay}
              className="p-1.5 rounded-lg hover:bg-[#172235] text-[#A6B1C2] hover:text-[#F4F7FC] transition-colors"
              title="Next Day"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {currentDate === getTodayStr() && (
              <span className="text-[10px] text-[#3294FF] font-semibold bg-[#1677F8]/20 border border-[#1677F8]/30 px-2 py-0.5 rounded">
                Today
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {savedBanner && (
              <span className="text-xs text-emerald-400 flex items-center gap-1 font-medium animate-in fade-in">
                <Check className="w-3.5 h-3.5" />
                Autosaved
              </span>
            )}

            <button
              onClick={handleSave}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#1677F8] hover:bg-[#3294FF] flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              Save Entry
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 flex overflow-hidden">
          {/* History Sidebar Drawer if open */}
          {showHistory && (
            <div className="w-56 border-r border-[#293A52] bg-[#101319] p-3 overflow-y-auto shrink-0 space-y-1.5 custom-scrollbar">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#778397] px-1 mb-2">
                Saved Journal Dates
              </div>
              {historyDates.length === 0 ? (
                <div className="text-xs text-[#778397] p-2">No past entries yet.</div>
              ) : (
                historyDates.map((date) => (
                  <button
                    key={date}
                    onClick={() => {
                      setCurrentDate(date);
                      setShowHistory(false);
                    }}
                    className={`w-full text-left p-2 rounded-lg text-xs transition-colors ${
                      currentDate === date
                        ? 'bg-[#172235] border border-[#1677F8] text-[#3294FF] font-bold shadow-sm'
                        : 'text-[#A6B1C2] hover:bg-[#172235] border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 shrink-0 text-[#778397]" />
                      <span className="font-mono text-[11px] truncate">{date}</span>
                    </div>
                    <div className="text-[10px] text-[#778397] truncate mt-0.5">
                      {entries[date]?.title || 'Journal Entry'}
                    </div>
                  </button>
                ))
              )}
            </div>
          )}

          {/* Editor Area */}
          <div className="flex-1 p-6 overflow-y-auto flex flex-col space-y-3 custom-scrollbar">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Entry headline (e.g. Daily Reflection & Strategy Shift)..."
              className="w-full text-lg font-bold text-[#F4F7FC] bg-transparent focus:outline-none border-b border-[#293A52] pb-2 placeholder:text-[#778397]"
            />

            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What went well today? What concepts were challenging? How did you manage focus and distractions?..."
              className="flex-1 w-full min-h-[300px] text-xs sm:text-sm text-[#F4F7FC] bg-transparent focus:outline-none resize-none leading-relaxed font-sans placeholder:text-[#778397]"
            />
          </div>
        </div>

        {/* Status Ribbon */}
        <div className="px-4 py-2.5 bg-[#101319] border-t border-[#293A52] flex items-center justify-between text-xs text-[#A6B1C2]">
          <span>Words: <strong className="font-mono text-[#F4F7FC]">{wordCount}</strong></span>
          <span>Date: <strong className="font-mono text-[#F4F7FC]">{currentDate}</strong></span>
          <span>Last Saved: <strong className="text-[#F4F7FC]">{entries[currentDate]?.lastSavedAt || 'Not saved yet'}</strong></span>
        </div>
      </div>
    </div>
  );
};
