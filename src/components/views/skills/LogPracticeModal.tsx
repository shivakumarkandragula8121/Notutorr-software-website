import React, { useState, useEffect } from 'react';
import { X, Clock } from 'lucide-react';
import { PracticeSession } from '../../../types/skillMatrix';

interface LogPracticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (sessionData: Partial<PracticeSession>) => void;
  editingSession?: PracticeSession | null;
  skillName: string;
}

const COMMON_DURATIONS = [
  { label: '30m', mins: 30 },
  { label: '45m', mins: 45 },
  { label: '1 hr', mins: 60 },
  { label: '1.5 hrs', mins: 90 },
  { label: '2 hrs', mins: 120 },
  { label: '3 hrs', mins: 180 },
];

export const LogPracticeModal: React.FC<LogPracticeModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingSession,
  skillName,
}) => {
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [durationMinutes, setDurationMinutes] = useState<number | ''>(60);
  const [activity, setActivity] = useState('');
  const [whatILearned, setWhatILearned] = useState('');
  const [personalObservations, setPersonalObservations] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingSession) {
      setDate(editingSession.date);
      setDurationMinutes(editingSession.durationMinutes);
      setActivity(editingSession.activity);
      setWhatILearned(editingSession.whatILearned || '');
      setPersonalObservations(editingSession.personalObservations || '');
      setNotes(editingSession.notes || '');
    } else {
      setDate(new Date().toISOString().split('T')[0]);
      setDurationMinutes(60);
      setActivity('');
      setWhatILearned('');
      setPersonalObservations('');
      setNotes('');
    }
    setError('');
  }, [editingSession, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activity.trim()) {
      setError('Activity title is required.');
      return;
    }
    if (!durationMinutes || Number(durationMinutes) <= 0) {
      setError('Please enter a valid duration in minutes.');
      return;
    }

    onSave({
      date,
      durationMinutes: Number(durationMinutes),
      activity: activity.trim(),
      whatILearned: whatILearned.trim() || undefined,
      personalObservations: personalObservations.trim() || undefined,
      notes: notes.trim() || undefined,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden my-8 transform transition-all animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {editingSession ? 'Edit Practice Session' : 'Log Practice Session'}
              </h3>
              <p className="text-[11px] text-slate-500 truncate max-w-[300px]">
                {skillName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-2.5 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
              {error}
            </div>
          )}

          {/* Date and Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Practice Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Duration (Minutes) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                step="5"
                required
                value={durationMinutes}
                onChange={(e) =>
                  setDurationMinutes(e.target.value === '' ? '' : Number(e.target.value))
                }
                placeholder="e.g. 60"
                className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800"
              />
            </div>
          </div>

          {/* Quick preset chips */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] text-slate-400 font-medium">Quick select:</span>
            {COMMON_DURATIONS.map((dur) => (
              <button
                type="button"
                key={dur.mins}
                onClick={() => setDurationMinutes(dur.mins)}
                className={`px-2 py-1 text-[11px] font-semibold rounded-lg border transition-colors cursor-pointer ${
                  durationMinutes === dur.mins
                    ? 'bg-blue-50 border-blue-300 text-blue-700'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {dur.label}
              </button>
            ))}
          </div>

          {/* Activity */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Activity / Focus <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={activity}
              onChange={(e) => {
                setActivity(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Speed revision of Article 200 Governor powers precedents"
              className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800"
              autoFocus
            />
          </div>

          {/* What I Learned */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              What I Learned <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <textarea
              rows={2}
              value={whatILearned}
              onChange={(e) => setWhatILearned(e.target.value)}
              placeholder="Key concepts, breakthroughs, or takeaways from this session..."
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800 placeholder-slate-400"
            />
          </div>

          {/* Personal Observations */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Personal Observations &amp; Difficulties <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <textarea
              rows={2}
              value={personalObservations}
              onChange={(e) => setPersonalObservations(e.target.value)}
              placeholder="What went well? Where did I get stuck?"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800 placeholder-slate-400"
            />
          </div>

          {/* General Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Additional Notes <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Follow-ups or page numbers for revision..."
              className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              {editingSession ? 'Save Changes' : 'Log Practice'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
