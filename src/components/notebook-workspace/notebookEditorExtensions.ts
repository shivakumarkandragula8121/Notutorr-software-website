import { Extension } from '@tiptap/core';
import Image from '@tiptap/extension-image';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { NotebookImageNodeView } from './NotebookImageNodeView';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    textAlign: {
      setTextAlign: (alignment: 'left' | 'center' | 'right' | 'justify') => ReturnType;
      unsetTextAlign: () => ReturnType;
    };
  }
}

export const TextAlignExtension = Extension.create({
  name: 'textAlign',

  addOptions() {
    return {
      types: ['heading', 'paragraph'],
      alignments: ['left', 'center', 'right', 'justify'],
      defaultAlignment: 'left',
    };
  },

  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          textAlign: {
            default: this.options.defaultAlignment,
            parseHTML: (element) => element.style.textAlign || this.options.defaultAlignment,
            renderHTML: (attributes) => {
              if (!attributes.textAlign || attributes.textAlign === 'left') {
                return {};
              }
              return { style: `text-align: ${attributes.textAlign}` };
            },
          },
        },
      },
    ];
  },

  addCommands() {
    return {
      setTextAlign:
        (alignment) =>
        ({ commands }) => {
          return this.options.types.every((type: string) =>
            commands.updateAttributes(type, { textAlign: alignment })
          );
        },
      unsetTextAlign:
        () =>
        ({ commands }) => {
          return this.options.types.every((type: string) =>
            commands.resetAttributes(type, 'textAlign')
          );
        },
    };
  },
});

export const NotebookImageExtension = Image.extend({
  draggable: true,

  addAttributes() {
    return {
      ...this.parent?.(),
      caption: {
        default: '',
        parseHTML: (element) => element.getAttribute('data-caption') || '',
        renderHTML: (attrs) => (attrs.caption ? { 'data-caption': attrs.caption } : {}),
      },
      width: {
        default: 75,
        parseHTML: (element) => Number(element.getAttribute('data-width') || 75),
        renderHTML: (attrs) => ({ 'data-width': String(attrs.width || 75) }),
      },
      align: {
        default: 'center',
        parseHTML: (element) => element.getAttribute('data-align') || 'center',
        renderHTML: (attrs) => ({ 'data-align': String(attrs.align || 'center') }),
      },
    };
  },

  addNodeView() {
    return ReactNodeViewRenderer(NotebookImageNodeView);
  },
});

export const createNotebookKeyboardExtension = (callbacks: {
  onOpenLink: () => void;
  onSaveNow: () => void;
}) =>
  Extension.create({
    name: 'notebookShortcuts',
    addKeyboardShortcuts() {
      return {
        'Mod-y': () => this.editor.commands.redo(),
        'Mod-Shift-z': () => this.editor.commands.redo(),
        'Mod-k': () => {
          callbacks.onOpenLink();
          return true;
        },
        'Mod-s': () => {
          callbacks.onSaveNow();
          return true;
        },
      };
    },
  });
