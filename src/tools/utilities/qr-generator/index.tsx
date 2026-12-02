import { useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import QRCode from 'qrcode';
import DOMPurify from 'dompurify';
import type { ToolProps } from '@/registry/types';
import { downloadBlob, downloadText } from '@/lib/handoff';
import { Button, Card, CopyButton } from '@/components/ui/primitives';

type QrMode = 'text' | 'wifi' | 'vcard';

export default function QrGeneratorTool({ initialPreset }: ToolProps) {
  const [mode, setMode] = useState<QrMode>((initialPreset?.mode as QrMode) ?? 'text');
  const [text, setText] = useState('https://example.com');
  const [ssid, setSsid] = useState('');
  const [wifiPass, setWifiPass] = useState('');
  const [wifiEnc, setWifiEnc] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [vcName, setVcName] = useState('');
  const [vcPhone, setVcPhone] = useState('');
  const [vcEmail, setVcEmail] = useState('');
  const [fg, setFg] = useState('#0f172a');
  const [bg, setBg] = useState('#ffffff');
  const [ecLevel, setEcLevel] = useState<'L' | 'M' | 'Q' | 'H'>('M');
  const [svgMarkup, setSvgMarkup] = useState('');

  const payload = useMemo(() => {
    if (mode === 'text') return text;
    if (mode === 'wifi') {
      const esc = (s: string) => s.replace(/([\\;,:"])/g, '\\$1');
      return `WIFI:T:${wifiEnc};S:${esc(ssid)};P:${esc(wifiPass)};;`;
    }
    return [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${vcName}`,
      vcPhone ? `TEL:${vcPhone}` : '',
      vcEmail ? `EMAIL:${vcEmail}` : '',
      'END:VCARD',
    ]
      .filter(Boolean)
      .join('\n');
  }, [mode, text, ssid, wifiPass, wifiEnc, vcName, vcPhone, vcEmail]);

  useEffect(() => {
    if (!payload.trim()) {
      setSvgMarkup('');
      return;
    }
    let cancelled = false;
    void QRCode.toString(payload, {
      type: 'svg',
      errorCorrectionLevel: ecLevel,
      margin: 2,
      color: { dark: fg, light: bg },
    })
      .then((svg) => {
        if (!cancelled) setSvgMarkup(DOMPurify.sanitize(svg, { USE_PROFILES: { svg: true } }));
      })
      .catch(() => {
        if (!cancelled) setSvgMarkup('');
      });
    return () => {
      cancelled = true;
    };
  }, [payload, fg, bg, ecLevel]);

  const downloadPng = async () => {
    if (!payload.trim()) return;
    const canvas = document.createElement('canvas');
    await QRCode.toCanvas(canvas, payload, {
      width: 1024,
      margin: 2,
      errorCorrectionLevel: ecLevel,
      color: { dark: fg, light: bg },
    });
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, 'qrcode.png');
    }, 'image/png');
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
      <Card className="p-4 space-y-4">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'text', label: 'URL / Text' },
            { id: 'wifi', label: 'Wi-Fi' },
            { id: 'vcard', label: 'vCard Contact' },
          ].map((m) => (
            <Button
              key={m.id}
              size="sm"
              variant={mode === m.id ? 'primary' : 'secondary'}
              onClick={() => setMode(m.id as QrMode)}
            >
              {m.label}
            </Button>
          ))}
        </div>

        {mode === 'text' && (
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            placeholder="Enter URL or text…"
            className="w-full rounded-lg border border-border bg-bg p-3 font-mono text-xs text-fg"
          />
        )}

        {mode === 'wifi' && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-xs">
              <span className="font-medium text-muted">Network Name (SSID)</span>
              <input
                value={ssid}
                onChange={(e) => setSsid(e.target.value)}
                className="h-9 w-full rounded-lg border border-border bg-bg px-3 text-sm text-fg"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-medium text-muted">Security</span>
              <select
                value={wifiEnc}
                onChange={(e) => setWifiEnc(e.target.value as 'WPA' | 'WEP' | 'nopass')}
                className="h-9 w-full rounded-lg border border-border bg-bg px-2.5 text-sm text-fg"
              >
                <option value="WPA">WPA / WPA2 / WPA3</option>
                <option value="WEP">WEP</option>
                <option value="nopass">Open (No Password)</option>
              </select>
            </label>
            <label className="space-y-1 text-xs sm:col-span-2">
              <span className="font-medium text-muted">Password (stays local in this tab)</span>
              <input
                type="password"
                value={wifiPass}
                onChange={(e) => setWifiPass(e.target.value)}
                className="h-9 w-full rounded-lg border border-border bg-bg px-3 text-sm text-fg"
              />
            </label>
          </div>
        )}

        {mode === 'vcard' && (
          <div className="grid gap-3">
            <input
              value={vcName}
              onChange={(e) => setVcName(e.target.value)}
              placeholder="Full name"
              className="h-9 rounded-lg border border-border bg-bg px-3 text-sm text-fg"
            />
            <input
              value={vcPhone}
              onChange={(e) => setVcPhone(e.target.value)}
              placeholder="Phone number"
              className="h-9 rounded-lg border border-border bg-bg px-3 text-sm text-fg"
            />
            <input
              value={vcEmail}
              onChange={(e) => setVcEmail(e.target.value)}
              placeholder="Email address"
              className="h-9 rounded-lg border border-border bg-bg px-3 text-sm text-fg"
            />
          </div>
        )}

        <div className="grid grid-cols-3 gap-3 text-xs">
          <label className="space-y-1">
            <span className="font-medium text-muted">Foreground</span>
            <input
              type="color"
              value={fg}
              onChange={(e) => setFg(e.target.value)}
              className="h-9 w-full rounded border border-border bg-bg p-1"
            />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Background</span>
            <input
              type="color"
              value={bg}
              onChange={(e) => setBg(e.target.value)}
              className="h-9 w-full rounded border border-border bg-bg p-1"
            />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-muted">Error Correction</span>
            <select
              value={ecLevel}
              onChange={(e) => setEcLevel(e.target.value as 'L' | 'M' | 'Q' | 'H')}
              className="h-9 w-full rounded-lg border border-border bg-bg px-2 text-sm text-fg"
            >
              <option value="L">L (7%)</option>
              <option value="M">M (15%)</option>
              <option value="Q">Q (25%)</option>
              <option value="H">H (30%)</option>
            </select>
          </label>
        </div>
      </Card>

      <Card className="flex flex-col items-center justify-center gap-4 p-6">
        {svgMarkup ? (
          <div
            className="size-64 overflow-hidden rounded-xl border border-border shadow-xs [&>svg]:size-full"
            dangerouslySetInnerHTML={{ __html: svgMarkup }}
          />
        ) : (
          <div className="flex size-64 items-center justify-center rounded-xl border border-dashed border-border text-xs text-muted">
            Enter content to generate QR
          </div>
        )}
        <div className="flex flex-wrap justify-center gap-2">
          <Button variant="primary" disabled={!svgMarkup} onClick={() => void downloadPng()}>
            <Download className="size-4" />
            PNG (1024px)
          </Button>
          <Button
            disabled={!svgMarkup}
            onClick={() => downloadText(svgMarkup, 'qrcode.svg', 'image/svg+xml')}
          >
            <Download className="size-4" />
            SVG
          </Button>
          <CopyButton text={svgMarkup} label="Copy SVG" />
        </div>
      </Card>
    </div>
  );
}
