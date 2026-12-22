import React, { useRef, useState } from 'react';
import { NodeViewWrapper, NodeViewProps } from '@tiptap/react';
import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  Trash2,
  ArrowUp,
  ArrowDown,
  RefreshCw,
} from 'lucide-react';
import { notebookSystemService } from '../../services/notebookSystemService';

export const NotebookImageNodeView: React.FC<NodeViewProps> = ({
  node,
  updateAttributes,
  deleteNode,
  selected,
  editor,
  getPos,
}) => {
  const { src, alt, caption = '', width = 75, align = 'center' } = node.attrs;
  const [replacing, setReplacing] = useState(false);
  const replaceInputRef = useRef<HTMLInputElement>(null);

  const alignClass =
    align === 'left'
      ? 'mr-auto'
      : align === 'right'
      ? 'ml-auto'
      : 'mx-auto';

  const handleReplaceFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReplacing(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const up = await notebookSystemService.uploadFile(
          file.name,
          String(reader.result || ''),
          file.type
        );
        updateAttributes({
          src: up.fileUrl,
          alt: up.fileName,
        });
      } catch (err: any) {
        window.dispatchEvent(new CustomEvent('notutorr:nb-quota-error', { detail: err }));
      } finally {
        setReplacing(false);
        e.target.value = '';
      }
    };
    reader.readAsDataURL(file);
  };

  const moveBlock = (direction: 'up' | 'down') => {
    const pos = typeof getPos === 'function' ? getPos() : null;
    if (pos === null || pos === undefined) return;
    const { state, view } = editor;
    const doc = state.doc;
    const $pos = doc.resolve(pos);
    const index = $pos.index($pos.depth);
    const parent = $pos.parent;

    if (direction === 'up' && index <= 0) return;
    if (direction === 'down' && index >= parent.childCount - 1) return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const currentNode = parent.child(index);
    const swapNode = parent.child(targetIndex);

    const startOffset = pos;
    let tr = state.tr;
    if (direction === 'up') {
      const swapStart = startOffset - swapNode.nodeSize;
      tr = tr.delete(startOffset, startOffset + currentNode.nodeSize);
      tr = tr.insert(swapStart, currentNode);
    } else {
      const afterSwap = startOffset + currentNode.nodeSize + swapNode.nodeSize;
      tr = tr.insert(afterSwap, currentNode);
      tr = tr.delete(startOffset, startOffset + currentNode.nodeSize);
    }
    view.dispatch(tr);
  };

  return (
    <NodeViewWrapper
      as="figure"
      className={`my-4 block ${alignClass} transition-all`}
      style={{ width: `${Math.min(100, Math.max(20, Number(width) || 75))}%`, maxWidth: '100%' }}
      data-drag-handle
    >
      <input
        ref={replaceInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={handleReplaceFile}
      />

      <div
        className={`relative rounded-xl overflow-hidden border transition-all bg-[#0B1320] ${
          selected ? 'border-[#3294FF] ring-2 ring-[#3294FF]/30' : 'border-[#22324A]'
        }`}
      >
        <img
          src={src}
          alt={alt || caption || 'Notebook image'}
          className="w-full h-auto block select-none"
          draggable={false}
        />

        {/* Inline Controls When Selected */}
        {selected && (
          <div
            contentEditable={false}
            className="px-2.5 py-2 bg-[#141B26]/95 border-t border-[#293A52] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#F4F7FC]"
          >
            {/* Size Presets */}
            <div className="flex items-center gap-1">
              {[25, 50, 75, 100].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => updateAttributes({ width: pct })}
                  className={`px-1.5 py-0.5 rounded font-semibold cursor-pointer ${
                    Number(width) === pct ? 'bg-[#1677F8] text-white' : 'bg-[#172235] text-[#A6B1C2] hover:text-white'
                  }`}
                >
                  {pct}%
                </button>
              ))}
            </div>

            {/* Alignment */}
            <div className="flex items-center gap-0.5 bg-[#0B1320] rounded-lg p-0.5 border border-[#22324A]">
              {[
                { id: 'left', icon: AlignLeft, label: 'Align Left' },
                { id: 'center', icon: AlignCenter, label: 'Align Center' },
                { id: 'right', icon: AlignRight, label: 'Align Right' },
              ].map((a) => {
                const Icon = a.icon;
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => updateAttributes({ align: a.id })}
                    title={a.label}
                    className={`p-1 rounded cursor-pointer ${
                      align === a.id ? 'bg-[#1677F8] text-white' : 'text-[#A6B1C2] hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </button>
                );
              })}
            </div>

            {/* Move / Replace / Delete */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => moveBlock('up')}
                title="Move Image Up"
                className="p-1 rounded bg-[#172235] hover:bg-[#1B293D] text-[#A6B1C2] hover:text-white cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => moveBlock('down')}
                title="Move Image Down"
                className="p-1 rounded bg-[#172235] hover:bg-[#1B293D] text-[#A6B1C2] hover:text-white cursor-pointer"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={replacing}
                onClick={() => replaceInputRef.current?.click()}
                title="Replace Image"
                className="px-2 py-1 rounded bg-[#172235] hover:bg-[#1B293D] text-[#3294FF] flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${replacing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Replace</span>
              </button>
              <button
                type="button"
                onClick={() => deleteNode()}
                title="Remove Image"
                className="p-1 rounded bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Caption input anchored below image */}
      <div contentEditable={false} className="mt-1.5">
        <input
          type="text"
          value={caption || ''}
          onChange={(e) => updateAttributes({ caption: e.target.value })}
          placeholder="Add an image caption (optional)..."
          className="w-full bg-transparent text-center text-[11px] text-[#A6B1C2] placeholder-[#778397]/60 outline-none focus:text-[#F4F7FC] py-0.5"
        />
      </div>
    </NodeViewWrapper>
  );
};
