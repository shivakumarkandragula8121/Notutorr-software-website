import { NotebookBlock, BlockType } from '../types/notebook';

export async function parseDocumentToBlocks(file: File, pageId: string): Promise<NotebookBlock[]> {
  const fileName = file.name.toLowerCase();
  const fileExt = fileName.split('.').pop() || '';

  // 1. Images (JPG, PNG, WEBP, GIF, SVG)
  if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg'].includes(fileExt)) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        resolve([
          {
            id: `blk-${Date.now()}-img`,
            pageId,
            type: 'image',
            content: '',
            properties: {
              imageUrl: dataUrl,
              imageCaption: file.name,
              imageAlign: 'center',
              imageWidth: 100,
            },
            position: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: `blk-${Date.now()}-desc`,
            pageId,
            type: 'paragraph',
            content: `Imported image: ${file.name} (${Math.round(file.size / 1024)} KB)`,
            position: 1,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ]);
      };
      reader.onerror = () => {
        resolve([
          {
            id: `blk-${Date.now()}-err`,
            pageId,
            type: 'paragraph',
            content: `Failed to load image ${file.name}`,
            position: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ]);
      };
      reader.readAsDataURL(file);
    });
  }

  // 2. Text or Markdown files
  if (['txt', 'md', 'markdown', 'csv'].includes(fileExt)) {
    const text = await file.text();
    return parseTextToBlocks(text, pageId);
  }

  // 3. PDF Files
  if (fileExt === 'pdf') {
    const url = URL.createObjectURL(file);
    return [
      {
        id: `blk-${Date.now()}-h1`,
        pageId,
        type: 'heading_1',
        content: file.name.replace(/\.[^/.]+$/, ''),
        properties: { level: 1 },
        position: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: `blk-${Date.now()}-pdf`,
        pageId,
        type: 'pdf_embed',
        content: file.name,
        properties: {
          fileName: file.name,
          fileSize: file.size,
          fileUrl: url,
          pdfUrl: url,
        },
        position: 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: `blk-${Date.now()}-p`,
        pageId,
        type: 'paragraph',
        content: `PDF Document (${(file.size / (1024 * 1024)).toFixed(2)} MB). Use the embedded viewer above or download to view in your preferred application.`,
        position: 2,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];
  }

  // 4. Word Documents (.docx)
  if (fileExt === 'docx' || fileExt === 'doc') {
    // Attempt basic text extraction if readable, otherwise provide docx_preview block
    let extractedText = '';
    try {
      const raw = await file.text();
      // Remove xml tags if standard docx zip xml stream was read
      const clean = raw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      if (clean.length > 50) {
        extractedText = clean;
      }
    } catch (e) {
      // binary
    }

    const url = URL.createObjectURL(file);
    if (extractedText && extractedText.length > 100) {
      return parseTextToBlocks(extractedText.slice(0, 10000), pageId);
    }

    return [
      {
        id: `blk-${Date.now()}-h1`,
        pageId,
        type: 'heading_1',
        content: file.name.replace(/\.[^/.]+$/, ''),
        properties: { level: 1 },
        position: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: `blk-${Date.now()}-docx`,
        pageId,
        type: 'docx_preview',
        content: file.name,
        properties: {
          fileName: file.name,
          fileSize: file.size,
          fileUrl: url,
        },
        position: 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: `blk-${Date.now()}-p`,
        pageId,
        type: 'paragraph',
        content: `Imported Word Document (${(file.size / 1024).toFixed(1)} KB). Ready for editing in Notutorr Open Canvas.`,
        position: 2,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];
  }

  // 5. Fallback for generic file attachment
  const url = URL.createObjectURL(file);
  return [
    {
      id: `blk-${Date.now()}-h1`,
      pageId,
      type: 'heading_1',
      content: file.name.replace(/\.[^/.]+$/, ''),
      properties: { level: 1 },
      position: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: `blk-${Date.now()}-file`,
      pageId,
      type: 'file',
      content: file.name,
      properties: {
        fileName: file.name,
        fileSize: file.size,
        fileUrl: url,
      },
      position: 1,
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
    } else if (line.startsWith('```')) {
      type = 'code';
      const lang = line.replace('```', '').trim();
      let codeContent = '';
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeContent += lines[i] + '\n';
        i++;
      }
      content = codeContent.trim();
      properties = { language: lang || 'typescript' };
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
