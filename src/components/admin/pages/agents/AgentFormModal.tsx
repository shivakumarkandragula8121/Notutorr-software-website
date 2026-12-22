import React, { useEffect, useState } from 'react';
import {
  Bot,
  BrainCircuit,
  ClipboardCheck,
  Compass,
  FileText,
  GraduationCap,
  Loader2,
  Newspaper,
  Plus,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  AgentConfiguration,
  AgentDevelopmentStatus,
  AgentIconKey,
  AgentPermission,
  AgentPermissionType,
  AgentResourceOption,
  NotutorrAgent,
} from '../../../../types/agents';

export const ICON_CHOICES: Array<{ key: AgentIconKey; label: string; Icon: React.ComponentType<any> }> = [
  { key: 'newspaper', label: 'Newspaper', Icon: Newspaper },
  { key: 'clipboard-check', label: 'Clipboard Check', Icon: ClipboardCheck },
  { key: 'file-text', label: 'File Text', Icon: FileText },
  { key: 'graduation-cap', label: 'Graduation Cap', Icon: GraduationCap },
  { key: 'shield-check', label: 'Shield Check', Icon: ShieldCheck },
  { key: 'bot', label: 'AI Robot', Icon: Bot },
  { key: 'brain-circuit', label: 'Neural Core', Icon: BrainCircuit },
  { key: 'compass', label: 'Navigator', Icon: Compass },
  { key: 'sparkles', label: 'Intelligence', Icon: Sparkles },
];

export function renderAgentIcon(key: AgentIconKey, className = 'w-5 h-5') {
  const found = ICON_CHOICES.find((c) => c.key === key) || ICON_CHOICES[5];
  const Icon = found.Icon;
  return <Icon className={className} />;
}

interface AgentFormModalProps {
  isOpen: boolean;
  editingAgent: NotutorrAgent | null;
  editingConfig: AgentConfiguration | null;
  existingPermissions: AgentPermission[];
  resourcesCatalog: AgentResourceOption[];
  saving: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    name: string;
    description: string;
    category: string;
    icon: AgentIconKey;
    purpose: string;
    responsibilities: string[];
    capabilities: string[];
    developmentStatus: AgentDevelopmentStatus;
    initialPermissions: Array<{ resource: string; permissionType: AgentPermissionType; approvalRequired: boolean }>;
  }) => Promise<void>;
}

export const AgentFormModal: React.FC<AgentFormModalProps> = ({
  isOpen,
  editingAgent,
  editingConfig,
  existingPermissions,
  resourcesCatalog,
  saving,
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Content & Research');
  const [icon, setIcon] = useState<AgentIconKey>('bot');
  const [purpose, setPurpose] = useState('');
  const [responsibilitiesText, setResponsibilitiesText] = useState('');
  const [capabilitiesText, setCapabilitiesText] = useState('');
  const [devStatus, setDevStatus] = useState<AgentDevelopmentStatus>('Not Built');
  const [permDraft, setPermDraft] = useState<Record<string, AgentPermissionType | 'None'>>({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingAgent) {
      setName(editingAgent.name);
      setDescription(editingAgent.description);
      setCategory(editingAgent.category);
      setIcon(editingAgent.icon);
      setPurpose(editingAgent.purpose);
      setDevStatus(editingAgent.developmentStatus);
      setResponsibilitiesText((editingConfig?.responsibilities || []).join('\n'));
      setCapabilitiesText((editingConfig?.capabilities || []).join('\n'));

      const map: Record<string, AgentPermissionType | 'None'> = {};
      for (const r of resourcesCatalog) {
        const match = existingPermissions.find((p) => p.agentId === editingAgent.id && p.resource === r.key);
        map[r.key] = match ? match.permissionType : 'None';
      }
      setPermDraft(map);
    } else {
      setName('');
      setDescription('');
      setCategory('Content & Research');
      setIcon('bot');
      setPurpose('');
      setResponsibilitiesText('');
      setCapabilitiesText('');
      setDevStatus('Not Built');
      const map: Record<string, AgentPermissionType | 'None'> = {};
      for (const r of resourcesCatalog) {
        map[r.key] = r.sensitive ? 'Restricted' : 'Read';
      }
      setPermDraft(map);
    }
  }, [isOpen, editingAgent, editingConfig, existingPermissions, resourcesCatalog]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const responsibilities = responsibilitiesText
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    const capabilities = capabilitiesText
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);

    const initialPermissions = Object.entries(permDraft)
      .filter(([, perm]) => perm !== 'None')
      .map(([resource, permissionType]) => ({
        resource,
        permissionType: permissionType as AgentPermissionType,
        approvalRequired: permissionType !== 'Read',
      }));

    await onSubmit({
      name,
      description,
      category,
      icon,
      purpose,
      responsibilities,
      capabilities,
      developmentStatus: devStatus,
      initialPermissions,
    });
  };

  return (
    <div
      className="fixed inset-0 z-110 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
      onClick={() => !saving && onClose()}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#141B26] border border-[#293A52] text-[#F4F7FC] shadow-2xl"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1F2C3F] sticky top-0 bg-[#141B26] z-10">
          <div>
            <h3 className="text-base font-extrabold font-figtree">
              {editingAgent ? `Edit Agent — ${editingAgent.name}` : 'Add New AI Agent'}
            </h3>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              New agents initialize safely as Inactive until explicitly configured and activated.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#94A3B8] hover:text-white hover:bg-[#172235]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-[#CBD5E1] mb-1">Agent Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. PYQ Verification Agent"
                className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] focus:border-[#1677F8] text-sm text-white outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-[#CBD5E1] mb-1">Agent Category</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Academic Curriculum"
                className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] focus:border-[#1677F8] text-sm text-white outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-[#CBD5E1] mb-1">Agent Icon</label>
              <div className="flex flex-wrap gap-1.5">
                {ICON_CHOICES.map(({ key, label, Icon }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setIcon(key)}
                    title={label}
                    className={`p-2 rounded-xl border transition ${
                      icon === key
                        ? 'bg-[#1677F8] border-[#3294FF] text-white'
                        : 'bg-[#0B111C] border-[#293A52] text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-bold text-[#CBD5E1] mb-1">Development Status</label>
              <select
                value={devStatus}
                onChange={(e) => setDevStatus(e.target.value as AgentDevelopmentStatus)}
                className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] focus:border-[#1677F8] text-sm text-white outline-none"
              >
                <option value="Not Built">Not Built</option>
                <option value="Under Development">Under Development</option>
                <option value="Ready for Testing">Ready for Testing</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#CBD5E1] mb-1">Agent Purpose *</label>
            <input
              type="text"
              required
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="Concise operational mandate for this agent..."
              className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] focus:border-[#1677F8] text-sm text-white outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-[#CBD5E1] mb-1">Agent Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Overview of how this agent assists the Notutorr ecosystem..."
              className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] focus:border-[#1677F8] text-sm text-white outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-[#CBD5E1] mb-1">
                Responsibilities (one per line)
              </label>
              <textarea
                rows={4}
                value={responsibilitiesText}
                onChange={(e) => setResponsibilitiesText(e.target.value)}
                placeholder={'Audit daily questions\nTag UPSC GS papers\nPrepare draft review queue'}
                className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] focus:border-[#1677F8] text-xs text-white outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-[#CBD5E1] mb-1">
                Capabilities (one per line)
              </label>
              <textarea
                rows={4}
                value={capabilitiesText}
                onChange={(e) => setCapabilitiesText(e.target.value)}
                placeholder={'Syllabus tagging\nStructured report formatting'}
                className="w-full px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] focus:border-[#1677F8] text-xs text-white outline-none"
              />
            </div>
          </div>

          {!editingAgent && (
            <div className="rounded-xl border border-[#1F2C3F] bg-[#101319] p-4 space-y-2.5">
              <div className="font-bold text-[#38BDF8]">Required Resource Permissions (Baseline)</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {resourcesCatalog.map((res) => (
                  <div
                    key={res.key}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#141B26] border border-[#1F2C3F]"
                  >
                    <span className="truncate font-semibold text-[#CBD5E1]">{res.label}</span>
                    <select
                      value={permDraft[res.key] || 'Restricted'}
                      onChange={(e) =>
                        setPermDraft((p) => ({
                          ...p,
                          [res.key]: e.target.value as AgentPermissionType | 'None',
                        }))
                      }
                      className="px-2 py-1 rounded bg-[#0B111C] border border-[#293A52] text-[11px] text-white"
                    >
                      <option value="None">None</option>
                      <option value="Read">Read</option>
                      <option value="Create">Create</option>
                      <option value="Write">Write</option>
                      <option value="Update">Update</option>
                      <option value="Delete">Delete</option>
                      <option value="Restricted">Restricted</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 px-6 py-4 border-t border-[#1F2C3F] bg-[#101319]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[#293A52] text-xs font-bold text-[#CBD5E1] hover:bg-[#172235]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
            {editingAgent ? 'Save Agent Changes' : 'Register Agent'}
          </button>
        </div>
      </form>
    </div>
  );
};
