import React, { useMemo, useState } from 'react';
import { Search, FolderOpen, ExternalLink, Trash2, Plus } from 'lucide-react';
import type {
  SkillItem,
  SkillResource,
  SkillResourceType,
} from '../../../types/skillsWorkspace';

interface MyResourcesViewProps {
  resources: SkillResource[];
  skills: SkillItem[];
  userId: string;
  onSaveResource: (res: SkillResource) => void;
  onDeleteResource: (resId: string) => void;
}

export const MyResourcesView: React.FC<MyResourcesViewProps> = ({
  resources,
  skills,
  userId,
  onSaveResource,
  onDeleteResource,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [skillFilter, setSkillFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [folderFilter, setFolderFilter] = useState('all');

  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [skillId, setSkillId] = useState<string>('');
  const [resourceType, setResourceType] = useState<SkillResourceType>('link');
  const [url, setUrl] = useState('');
  const [folderName, setFolderName] = useState('General');
  const [tagsInput, setTagsInput] = useState('');

  const folders = useMemo(
    () => Array.from(new Set(resources.map((r) => r.folderName || 'General'))).sort(),
    [resources]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return resources.filter((r) => {
      if (skillFilter !== 'all' && r.skillId !== skillFilter) return false;
      if (typeFilter !== 'all' && r.resourceType !== typeFilter) return false;
      if (folderFilter !== 'all' && r.folderName !== folderFilter) return false;
      if (q) {
        return (
          r.title.toLowerCase().includes(q) ||
          r.tags.some((t) => t.toLowerCase().includes(q)) ||
          r.notes.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [resources, searchQuery, skillFilter, typeFilter, folderFilter]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSaveResource({
      id: `sr-${Date.now()}`,
      skillId: skillId || null,
      userId,
      title: title.trim(),
      resourceType,
      url: url.trim(),
      folderName: folderName.trim() || 'General',
      tags: tagsInput
        .split(',')
        .map((t) => t.trim().replace(/^#/, ''))
        .filter(Boolean),
      notes: '',
      createdAt: new Date().toISOString(),
    });
    setTitle('');
    setUrl('');
    setTagsInput('');
    setShowAdd(false);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#080C13] p-5 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2DD4BF]">
              Resource Library
            </span>
            <h1 className="text-2xl font-bold text-[#F4F7FC] mt-0.5">My Resources</h1>
            <p className="text-xs text-[#A6B1C2] mt-0.5">
              Organize links, videos, PDFs, books, and notes across all your skills.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add Resource</span>
          </button>
        </div>

        {showAdd && (
          <form
            onSubmit={handleAdd}
            className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Resource title..."
                className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
              />
              <select
                value={skillId}
                onChange={(e) => setSkillId(e.target.value)}
                className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
              >
                <option value="">General (All Skills)</option>
                {skills.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.icon} {s.name}
                  </option>
                ))}
              </select>
              <select
                value={resourceType}
                onChange={(e) => setResourceType(e.target.value as SkillResourceType)}
                className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
              >
                <option value="link">Website Link</option>
                <option value="youtube">YouTube Video</option>
                <option value="pdf">PDF</option>
                <option value="book">Book</option>
                <option value="document">Document</option>
                <option value="note">Personal Note</option>
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="URL (https://...)"
                className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
              />
              <input
                type="text"
                value={folderName}
                onChange={(e) => setFolderName(e.target.value)}
                placeholder="Folder name"
                className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
              />
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="Tags (comma-separated)"
                className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-3 py-1.5 text-xs text-[#A6B1C2] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-[#1677F8] text-xs font-bold text-white cursor-pointer"
              >
                Save Resource
              </button>
            </div>
          </form>
        )}

        {/* Filters */}
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[#778397] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search resources..."
              className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
            />
          </div>
          <select
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
            className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
          >
            <option value="all">All Skills</option>
            {skills.map((s) => (
              <option key={s.id} value={s.id}>
                {s.icon} {s.name}
              </option>
            ))}
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
          >
            <option value="all">All Types</option>
            <option value="youtube">YouTube</option>
            <option value="link">Website Link</option>
            <option value="pdf">PDF</option>
            <option value="book">Book</option>
            <option value="document">Document</option>
            <option value="note">Note</option>
          </select>
          <select
            value={folderFilter}
            onChange={(e) => setFolderFilter(e.target.value)}
            className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
          >
            <option value="all">All Folders</option>
            {folders.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-12 text-center space-y-2">
            <FolderOpen className="w-9 h-9 text-[#3294FF] mx-auto" />
            <h3 className="text-base font-bold text-[#F4F7FC]">No resources saved yet</h3>
            <p className="text-xs text-[#A6B1C2]">
              Save curated videos, articles, PDFs, and personal notes for quick access.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((r) => {
              const sk = skills.find((s) => s.id === r.skillId);
              return (
                <div
                  key={r.id}
                  className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase text-[#2DD4BF]">
                      <span>
                        {r.resourceType} · {r.folderName}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteResource(r.id)}
                        className="text-[#778397] hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <h3 className="text-sm font-bold text-[#F4F7FC]">{r.title}</h3>
                    {sk && (
                      <div className="text-[11px] text-[#A6B1C2]">
                        {sk.icon} {sk.name}
                      </div>
                    )}
                    {r.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {r.tags.map((t) => (
                          <span
                            key={t}
                            className="text-[10px] px-2 py-0.5 rounded-full bg-[#1677F8]/15 text-[#3294FF]"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  {r.url && (
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-[#3294FF] hover:underline inline-flex items-center gap-1"
                    >
                      <span>Open Resource</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
