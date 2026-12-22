import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  QrCode,
  Download,
  Copy,
  Check,
  ExternalLink,
  Printer,
  Sparkles,
  FileCode2,
  Image as ImageIcon,
} from 'lucide-react';

type ColorStyleId = 'classic' | 'navy' | 'inverse';

const COLOR_STYLES: Record<
  ColorStyleId,
  { label: string; dark: string; light: string; cardBg: string; cardText: string; border: string }
> = {
  classic: {
    label: 'Print Black & White',
    dark: '#000000',
    light: '#FFFFFF',
    cardBg: '#FFFFFF',
    cardText: '#0B1728',
    border: '#CBD5E1',
  },
  navy: {
    label: 'Notutorr Navy on White',
    dark: '#061329',
    light: '#FFFFFF',
    cardBg: '#FFFFFF',
    cardText: '#061329',
    border: '#CBD5E1',
  },
  inverse: {
    label: 'White on Deep Navy',
    dark: '#FFFFFF',
    light: '#061329',
    cardBg: '#061329',
    cardText: '#F5F8FF',
    border: '#1E3A5F',
  },
};

export const VisitingCardQrGenerator: React.FC = () => {
  const defaultOrigin =
    typeof window !== 'undefined' && window.location.origin.startsWith('http')
      ? window.location.origin
      : 'https://www.notutorr.com';
  const productionOrigin = defaultOrigin.includes('localhost') || defaultOrigin.includes('127.0.0.1')
    ? 'https://www.notutorr.com'
    : defaultOrigin;

  const [targetUrl, setTargetUrl] = useState<string>(`${productionOrigin}/register`);
  const [errorLevel, setErrorLevel] = useState<'M' | 'Q' | 'H'>('H');
  const [colorStyle, setColorStyle] = useState<ColorStyleId>('classic');
  const [cardLabel, setCardLabel] = useState<string>('Scan to Create Student Account');
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [pngPreviewUrl, setPngPreviewUrl] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const activeTheme = COLOR_STYLES[colorStyle];

  useEffect(() => {
    let cancelled = false;
    const cleanUrl = targetUrl.trim() || `${productionOrigin}/register`;
    const generate = async () => {
      try {
        const [svg, dataUrl] = await Promise.all([
          QRCode.toString(cleanUrl, {
            type: 'svg',
            errorCorrectionLevel: errorLevel,
            margin: 2,
            width: 512,
            color: { dark: activeTheme.dark, light: activeTheme.light },
          }),
          QRCode.toDataURL(cleanUrl, {
            errorCorrectionLevel: errorLevel,
            margin: 2,
            width: 2048,
            color: { dark: activeTheme.dark, light: activeTheme.light },
          }),
        ]);
        if (!cancelled) {
          setSvgMarkup(svg);
          setPngPreviewUrl(dataUrl);
        }
      } catch (err) {
        console.error('QR generation failed:', err);
      }
    };
    generate();
    return () => {
      cancelled = true;
    };
  }, [targetUrl, errorLevel, colorStyle, activeTheme.dark, activeTheme.light, productionOrigin]);

  const handleCopyUrl = () => {
    navigator.clipboard?.writeText(targetUrl.trim()).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'notutorr-student-register-qr.svg';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const handleDownloadPng2048 = () => {
    if (!pngPreviewUrl) return;
    const a = document.createElement('a');
    a.href = pngPreviewUrl;
    a.download = 'notutorr-student-register-qr-2048px.png';
    a.click();
  };

  const handleDownloadBrandedSticker = async () => {
    const cleanUrl = targetUrl.trim() || `${productionOrigin}/register`;
    const qrCanvas = document.createElement('canvas');
    await QRCode.toCanvas(qrCanvas, cleanUrl, {
      errorCorrectionLevel: errorLevel,
      margin: 2,
      width: 920,
      color: { dark: activeTheme.dark, light: activeTheme.light },
    });

    const width = 1200;
    const height = 1480;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    ctx.fillStyle = activeTheme.cardBg;
    ctx.fillRect(0, 0, width, height);

    // Subtle outer border
    ctx.strokeStyle = activeTheme.border;
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, width - 36, height - 36);

    // Header brand text
    ctx.fillStyle = activeTheme.cardText;
    ctx.font = 'bold 58px Inter, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NOTUTORR', width / 2, 118);

    ctx.fillStyle = colorStyle === 'inverse' ? '#38BDF8' : '#1677F8';
    ctx.font = '600 28px Inter, Arial, sans-serif';
    ctx.fillText('UPSC CSE STUDY SPACE · CREATE STUDENT ACCOUNT', width / 2, 168);

    // QR Code centered
    ctx.drawImage(qrCanvas, (width - 920) / 2, 230, 920, 920);

    // CTA caption
    ctx.fillStyle = activeTheme.cardText;
    ctx.font = 'bold 44px Inter, Arial, sans-serif';
    ctx.fillText(cardLabel.trim() || 'Scan to Create Student Account', width / 2, 1245);

    ctx.fillStyle = colorStyle === 'inverse' ? '#94A3B8' : '#475569';
    ctx.font = '500 30px monospace';
    ctx.fillText(cleanUrl.replace(/^https?:\/\//i, ''), width / 2, 1315);

    const outUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = outUrl;
    a.download = 'notutorr-visiting-card-qr-sticker.png';
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-[#141B26] border border-[#1F2C3F] grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Controls */}
        <div className="lg:col-span-7 space-y-5">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1677F8]/15 text-[#38BDF8] text-xs font-semibold mb-2">
              <Printer className="w-3.5 h-3.5" />
              Visiting Card Print Studio
            </div>
            <h2 className="text-lg font-bold font-figtree text-[#F4F7FC]">
              Student Registration QR Code
            </h2>
            <p className="text-xs text-[#A6B1C2] mt-1">
              Scanning this QR code opens Notutorr Web App directly on the{' '}
              <strong className="text-white">Create Account (Register)</strong> screen so students can sign up in seconds.
            </p>
          </div>

          {/* Preset Links */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#A6B1C2]">
              Quick Destination Presets
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { label: 'Short Link (/register)', url: `${productionOrigin}/register` },
                { label: 'App Register (?action=register)', url: `${productionOrigin}/app?action=register` },
                { label: 'Visiting Card Tag (?ref=card)', url: `${productionOrigin}/register?ref=card` },
              ].map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => setTargetUrl(preset.url)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    targetUrl === preset.url
                      ? 'bg-[#1677F8] text-white border-[#1677F8]'
                      : 'bg-[#101319] text-[#A6B1C2] border-[#1F2C3F] hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Target URL Input */}
          <div>
            <label className="block text-xs font-semibold text-[#A6B1C2] mb-1.5">
              QR Target URL
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] focus:border-[#1677F8] text-xs text-[#F4F7FC] font-mono outline-none"
              />
              <button
                type="button"
                onClick={handleCopyUrl}
                className="px-3.5 py-2 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#1F2C3F] text-xs font-semibold text-[#F4F7FC] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <a
                href={targetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#1F2C3F] text-xs font-semibold text-[#38BDF8] flex items-center justify-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Test</span>
              </a>
            </div>
          </div>

          {/* Print Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1.5">
                Print Contrast Style
              </label>
              <select
                value={colorStyle}
                onChange={(e) => setColorStyle(e.target.value as ColorStyleId)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] text-xs text-[#F4F7FC] outline-none"
              >
                {Object.entries(COLOR_STYLES).map(([id, s]) => (
                  <option key={id} value={id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A6B1C2] mb-1.5">
                Error Correction (Small Print Safety)
              </label>
              <select
                value={errorLevel}
                onChange={(e) => setErrorLevel(e.target.value as 'M' | 'Q' | 'H')}
                className="w-full px-3 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] text-xs text-[#F4F7FC] outline-none"
              >
                <option value="H">High (30% — Best for small visiting cards)</option>
                <option value="Q">Quartile (25%)</option>
                <option value="M">Medium (15%)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A6B1C2] mb-1.5">
              Visiting Card Sticker Caption
            </label>
            <input
              type="text"
              value={cardLabel}
              onChange={(e) => setCardLabel(e.target.value)}
              placeholder="Scan to Create Student Account"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#101319] border border-[#1F2C3F] focus:border-[#1677F8] text-xs text-[#F4F7FC] outline-none"
            />
          </div>

          {/* Download Actions */}
          <div className="pt-2 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleDownloadSvg}
              disabled={!svgMarkup}
              className="px-4 py-2.5 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-[#1677F8]/20 cursor-pointer disabled:opacity-50"
            >
              <FileCode2 className="w-4 h-4" />
              <span>Download Vector SVG (Print Shop)</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPng2048}
              disabled={!pngPreviewUrl}
              className="px-4 py-2.5 rounded-xl bg-[#172235] hover:bg-[#1B293D] border border-[#1F2C3F] text-[#F4F7FC] text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <ImageIcon className="w-4 h-4 text-[#38BDF8]" />
              <span>Download 2048px PNG</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadBrandedSticker}
              disabled={!pngPreviewUrl}
              className="px-4 py-2.5 rounded-xl bg-[#008C95] hover:bg-[#00A3AE] text-white text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>Download Branded Card Sticker PNG</span>
            </button>
          </div>
        </div>

        {/* Right: Print Preview */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center p-6 rounded-2xl bg-[#101319] border border-[#1F2C3F]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8] mb-3 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#38BDF8]" />
            Visiting Card Print Preview
          </div>

          <div
            className="w-full max-w-[290px] rounded-2xl p-5 shadow-2xl border flex flex-col items-center text-center transition-colors"
            style={{
              backgroundColor: activeTheme.cardBg,
              color: activeTheme.cardText,
              borderColor: activeTheme.border,
            }}
          >
            <div className="text-sm font-extrabold tracking-tight">NOTUTORR</div>
            <div
              className="text-[10px] font-bold uppercase tracking-wider mt-0.5 mb-3"
              style={{ color: colorStyle === 'inverse' ? '#38BDF8' : '#1677F8' }}
            >
              UPSC Study Space
            </div>

            {pngPreviewUrl ? (
              <img
                src={pngPreviewUrl}
                alt="Notutorr Student Account QR Code"
                className="w-48 h-48 rounded-lg object-contain"
              />
            ) : (
              <div className="w-48 h-48 rounded-lg bg-slate-200 animate-pulse flex items-center justify-center">
                <QrCode className="w-8 h-8 text-slate-400" />
              </div>
            )}

            <div className="mt-3 text-xs font-bold leading-snug">
              {cardLabel || 'Scan to Create Student Account'}
            </div>
            <div
              className="mt-1 text-[10px] font-mono break-all"
              style={{ color: colorStyle === 'inverse' ? '#94A3B8' : '#475569' }}
            >
              {targetUrl.replace(/^https?:\/\//i, '')}
            </div>
          </div>

          <p className="text-[11px] text-[#778397] text-center mt-4 max-w-xs leading-relaxed">
            Recommended minimum print size on visiting cards: <strong>18 mm × 18 mm</strong> (0.7 in × 0.7 in) using the Vector SVG or 2048px PNG.
          </p>
        </div>
      </div>
    </div>
  );
};
