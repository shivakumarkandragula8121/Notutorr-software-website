import { NotebookBlock, BlockType } from '../types/notebook';

export async function parseDocumentToBlocks(file: File, pageId: string): Promise<NotebookBlock[]> {
  const fileName = file.name.toLowerCase();

  // If text or markdown file
  if (fileName.endsWith('.txt') || fileName.endsWith('.md')) {
    const text = await file.text();
    return parseTextToBlocks(text, pageId);
  }

  // If DOCX or PDF or other file
  // Read text or metadata and create starting blocks
  const text = await file.text().catch(() => '');
  if (text && text.length > 20) {
    return parseTextToBlocks(text, pageId);
  }

  // Fallback for binary DOCX/PDF
  const url = URL.createObjectURL(file);
  const isPdf = fileName.endsWith('.pdf');

  return [
    {
      id: `blk-${Date.now()}-1`,
      pageId,
      type: 'heading_1',
      content: file.name.replace(/\.[^/.]+$/, ''),
      properties: { level: 1 },
      position: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: `blk-${Date.now()}-2`,
      pageId,
      type: isPdf ? 'pdf_embed' : 'file',
      content: file.name,
      properties: {
        fileName: file.name,
        fileSize: file.size,
        fileUrl: url,
        pdfUrl: isPdf ? url : undefined,
      },
      position: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: `blk-${Date.now()}-3`,
      pageId,
      type: 'paragraph',
      content: 'Imported learning resource attached to your UPSC workspace.',
      position: 2,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];
}

export function parseTextToBlocks(rawText: string, pageId: string): NotebookBlock[] {
  const lines = rawText.split('\n');
  const blocks: NotebookBlock[] = [];
  let currentPos = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    let type: BlockType = 'paragraph';
    let content = line;
    let properties: Record<string, any> | undefined = undefined;

    if (line.startsWith('# ')) {
      type = 'heading_1';
      content = line.replace('# ', '').trim();
      properties = { level: 1 };
    } else if (line.startsWith('## ')) {
      type = 'heading_2';
      content = line.replace('## ', '').trim();
      properties = { level: 2 };
    } else if (line.startsWith('### ')) {
      type = 'heading_3';
      content = line.replace('### ', '').trim();
      properties = { level: 3 };
    } else if (line.startsWith('- [ ] ') || line.startsWith('* [ ] ')) {
      type = 'todo_list';
      content = line.replace(/^[-*] \[[ xX]\] /, '').trim();
      properties = { checked: false };
    } else if (line.startsWith('- [x] ') || line.startsWith('* [x] ')) {
      type = 'todo_list';
      content = line.replace(/^[-*] \[[ xX]\] /, '').trim();
      properties = { checked: true };
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      type = 'bullet_list';
      content = line.replace(/^[-*] /, '').trim();
    } else if (/^\d+\.\s/.test(line)) {
      type = 'numbered_list';
      content = line.replace(/^\d+\.\s/, '').trim();
    } else if (line.startsWith('> ')) {
      type = 'quote';
      content = line.replace(/^>\s*/, '').trim();
    } else if (line === '---' || line === '***') {
      type = 'divider';
      content = '';
    }

    blocks.push({
      id: `blk-${Date.now()}-${currentPos}-${Math.random().toString(36).substring(2, 5)}`,
      pageId,
      type,
      content,
      properties,
      position: currentPos++,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }

  if (blocks.length === 0) {
    blocks.push({
      id: `blk-${Date.now()}-default`,
      pageId,
      type: 'paragraph',
      content: '',
      position: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }

  return blocks;
}
