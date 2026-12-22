/**
 * Shared conversion & sanitization helpers for website subscription plan features
 * between AdminRichTextEditor HTML and PricingSection feature cards.
 */

export function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function sanitizeFeatureHtml(rawHtml: string): string {
  if (!rawHtml) return '';
  return String(rawHtml)
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript\s*:/gi, '')
    // Strip white/light background colors pasted from external editors so dark UI stays legible
    .replace(/background(?:-color)?\s*:\s*[^;"']+;?/gi, '');
}

export function featuresListToHtml(features: string[]): string {
  if (!Array.isArray(features) || features.length === 0) return '<ul><li></li></ul>';
  const items = features
    .map((line) => String(line || '').trim())
    .filter(Boolean)
    .map((line) => {
      const dashIdx = line.indexOf(' – ');
      if (dashIdx > -1) {
        const title = escapeHtml(line.slice(0, dashIdx));
        const desc = escapeHtml(line.slice(dashIdx));
        return `<li><strong>${title}</strong>${desc}</li>`;
      }
      return `<li>${escapeHtml(line)}</li>`;
    });
  return `<ul>${items.join('')}</ul>`;
}

export function htmlToFeatureItems(html: string): string[] {
  const cleaned = sanitizeFeatureHtml(html || '').trim();
  if (!cleaned) return [];

  if (typeof window !== 'undefined' && typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(cleaned, 'text/html');
    const blocks = Array.from(doc.body.querySelectorAll('li, p, div, h1, h2, h3, h4'));
    // Keep only leaf block elements so parent wrappers don't duplicate child <li>/<p> items
    const leafBlocks = blocks.filter(
      (el) => !Array.from(el.children).some((c) => ['LI', 'P', 'DIV', 'UL', 'OL'].includes(c.tagName)),
    );
    if (leafBlocks.length > 0) {
      return leafBlocks
        .map((el) => sanitizeFeatureHtml(el.innerHTML).trim())
        .filter((itemHtml) => itemHtml.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim().length > 0);
    }

    const fallbackHtml = sanitizeFeatureHtml(doc.body.innerHTML);
    return fallbackHtml
      .split(/<br\s*\/?>/i)
      .map((part) => part.trim())
      .filter((part) => part.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim().length > 0);
  }

  return cleaned
    .replace(/<\/(?:li|p|div|h[1-6])>/gi, '\n')
    .replace(/<(?:li|p|div|h[1-6]|br)[^>]*>/gi, '\n')
    .split('\n')
    .map((s) => s.trim())
    .filter((s) => s.replace(/<[^>]+>/g, '').trim().length > 0);
}

export function htmlToPlainFeatures(html: string): string[] {
  return htmlToFeatureItems(html)
    .map((itemHtml) => {
      if (typeof window !== 'undefined' && typeof DOMParser !== 'undefined') {
        const doc = new DOMParser().parseFromString(itemHtml, 'text/html');
        return (doc.body.textContent || '').replace(/\u00a0/g, ' ').trim();
      }
      return itemHtml.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
    })
    .filter(Boolean);
}

export function plainTextLinesToHtml(rawText: string): string {
  const lines = String(rawText || '')
    .split(/\r?\n/)
    .map((l) => l.replace(/^[•\-*✓✔\s]+/, '').trim())
    .filter(Boolean);
  return featuresListToHtml(lines);
}
