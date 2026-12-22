import React, { useState } from 'react';
import { X, Bell, Plus, Trash2 } from 'lucide-react';
import type { SkillItem, SkillReminder } from '../../../types/skillsWorkspace';

interface SkillsRemindersModalProps {
  isOpen: boolean;
  onClose: () => void;
  reminders: SkillReminder[];
  skills: SkillItem[];
  userId: string;
  onSaveReminder: (rm: SkillReminder) => void;
  onDeleteReminder: (id: string) => void;
}

export const SkillsRemindersModal: React.FC<SkillsRemindersModalProps> = ({
  isOpen,
  onClose,
  reminders,
  skills,
  userId,
  onSaveReminder,
  onDeleteReminder,
}) => {
  const [title, setTitle] = useState('');
  const [skillId, setSkillId] = useState('');
  const [reminderType, setReminderType] = useState<SkillReminder['reminderType']>('practice');
  const [dueDate, setDueDate] = useState('');

  if (!isOpen) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSaveReminder({
      id: `rm-${Date.now()}`,
      userId,
      skillId: skillId || null,
      title: title.trim(),
      reminderType,
      dueDate: dueDate || undefined,
      isEnabled: true,
      isDismissed: false,
      createdAt: new Date().toISOString(),
    });
    setTitle('');
    setDueDate('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#101319] rounded-2xl border border-[#293A52] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#293A52] bg-[#141B26]">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#2DD4BF]" />
            <h3 className="text-sm font-bold text-[#F4F7FC]">Skill Reminders</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg text-[#A6B1C2] hover:text-[#F4F7FC] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          <form onSubmit={handleAdd} className="space-y-2.5 bg-[#141B26] border border-[#293A52] rounded-xl p-3.5">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Reminder title (e.g. 20m Public Speaking drill)..."
              className="w-full h-9 px-3 rounded-lg bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={skillId}
                onChange={(e) => setSkillId(e.target.value)}
                className="h-8 px-2 rounded-lg bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
              >
                <option value="">General</option>
                {skills.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.icon} {s.name}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="h-8 px-2 rounded-lg bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
              />
            </div>
            <div className="flex items-center justify-between pt-1">
              <select
                value={reminderType}
                onChange={(e) => setReminderType(e.target.value as SkillReminder['reminderType'])}
                className="h-8 px-2 rounded-lg bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
              >
                <option value="practice">Scheduled Practice</option>
                <option value="milestone">Milestone</option>
                <option value="task">Incomplete Task</option>
                <option value="target_date">Target Date</option>
              </select>
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-[#1677F8] text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          </form>

          {reminders.length === 0 ? (
            <p className="text-xs text-[#778397] text-center py-4">
              No reminders configured. Add optional reminders above.
            </p>
          ) : (
            <div className="space-y-2">
              {reminders.map((rm) => (
                <div
                  key={rm.id}
                  className="p-3 rounded-xl bg-[#141B26] border border-[#293A52] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#F4F7FC] truncate">{rm.title}</div>
                    <div className="text-[10px] text-[#A6B1C2]">
                      {rm.reminderType} {rm.dueDate ? `· ${rm.dueDate}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <input
                      type="checkbox"
                      checked={rm.isEnabled}
                      onChange={() =>
                        onSaveReminder({ ...rm, isEnabled: !rm.isEnabled, isDismissed: false })
                      }
                      className="cursor-pointer"
                      title="Enable / Disable"
                    />
                    <button
                      type="button"
                      onClick={() => onDeleteReminder(rm.id)}
                      className="text-[#A6B1C2] hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
