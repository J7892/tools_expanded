import { useEffect, useRef, useState } from 'react';
import { Camera, Square } from 'lucide-react';
import jsQR from 'jsqr';
import type { ToolProps } from '@/registry/types';
import { loadImageElement } from '@/lib/image';
import { Button, Card, CopyButton, FileDropzone } from '@/components/ui/primitives';

export default function QrScannerTool({ initialFiles }: ToolProps) {
  const [decoded, setDecoded] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [camActive, setCamActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);

  const stopCamera = () => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCamActive(false);
  };

  useEffect(() => () => stopCamera(), []);

  const decodeFile = async (file: File) => {
    setError(null);
    setDecoded(null);
    try {
      const img = await loadImageElement(file);
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext('2d', { willReadFrequently: true })!;
      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, c.width, c.height);
      const result = jsQR(imgData.data, imgData.width, imgData.height);
      if (result?.data) setDecoded(result.data);
      else setError('No QR code detected in that image.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to decode image.');
    }
  };

  useEffect(() => {
    if (initialFiles?.[0]) void decodeFile(initialFiles[0]);
  }, []);

  const startCamera = async () => {
    setError(null);
    setDecoded(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      setCamActive(true);
      setTimeout(() => {
        const vid = videoRef.current;
        if (!vid) return;
        vid.srcObject = stream;
        void vid.play();
        const scratch = document.createElement('canvas');
        const tick = () => {
          if (!streamRef.current || !vid) return;
          if (vid.readyState >= 2 && vid.videoWidth > 0) {
            scratch.width = vid.videoWidth;
            scratch.height = vid.videoHeight;
            const ctx = scratch.getContext('2d', { willReadFrequently: true })!;
            ctx.drawImage(vid, 0, 0);
            const imgData = ctx.getImageData(0, 0, scratch.width, scratch.height);
            const res = jsQR(imgData.data, imgData.width, imgData.height);
            if (res?.data) {
              setDecoded(res.data);
              stopCamera();
              return;
            }
          }
          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      }, 50);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Camera permission denied or unavailable.');
      stopCamera();
    }
  };

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-4">
        <FileDropzone
          accept="image/*"
          compact
          onFiles={(f) => void decodeFile(f[0])}
          label="Drop an image containing a QR code (or use your camera)"
        />
        <div className="flex flex-wrap gap-2">
          {camActive ? (
            <Button variant="danger" size="sm" onClick={stopCamera}>
              <Square className="size-3.5" />
              Stop Camera
            </Button>
          ) : (
            <Button variant="primary" size="sm" onClick={() => void startCamera()}>
              <Camera className="size-3.5" />
              Scan with Webcam
            </Button>
          )}
        </div>
        {camActive && <video ref={videoRef} playsInline muted className="mx-auto max-h-72 rounded-lg bg-black" />}
        {error && <div className="text-xs text-danger">{error}</div>}
      </Card>

      {decoded !== null && (
        <Card className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-success">
              Decoded QR Payload
            </span>
            <CopyButton text={decoded} />
          </div>
          <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-lg bg-surface-2/60 p-3 font-mono text-xs text-fg">
            {decoded}
          </pre>
        </Card>
      )}
    </div>
  );
}
