import { useEffect, useRef, useState } from 'react';
import { Circle, Download, Square } from 'lucide-react';
import type { ToolProps } from '@/registry/types';
import { downloadBlob, formatBytes } from '@/lib/handoff';
import { Button, Card } from '@/components/ui/primitives';

type RecMode = 'screen' | 'webcam' | 'voice';

export default function RecorderTool({ initialPreset }: ToolProps) {
  const [mode, setMode] = useState<RecMode>((initialPreset?.mode as RecMode) ?? 'screen');
  const [recording, setRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const liveVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<number | null>(null);

  const cleanupStream = () => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (liveVideoRef.current) liveVideoRef.current.srcObject = null;
  };

  useEffect(() => {
    return () => {
      cleanupStream();
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    };
  }, [recordedUrl]);

  const startRecording = async () => {
    setError(null);
    setRecordedBlob(null);
    try {
      let stream: MediaStream;
      if (mode === 'screen') {
        stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      } else if (mode === 'webcam') {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      } else {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }
      streamRef.current = stream;
      if (liveVideoRef.current && mode !== 'voice') {
        liveVideoRef.current.srcObject = stream;
        void liveVideoRef.current.play();
      }

      const mime =
        mode === 'voice'
          ? MediaRecorder.isTypeSupported('audio/webm')
            ? 'audio/webm'
            : ''
          : MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
            ? 'video/webm;codecs=vp9'
            : 'video/webm';

      const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      recRef.current = recorder;
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: mime || (mode === 'voice' ? 'audio/webm' : 'video/webm') });
        setRecordedBlob(blob);
        setRecordedUrl((old) => {
          if (old) URL.revokeObjectURL(old);
          return URL.createObjectURL(blob);
        });
        cleanupStream();
        setRecording(false);
      };

      stream.getTracks()[0]?.addEventListener('ended', () => {
        if (recorder.state !== 'inactive') recorder.stop();
      });

      recorder.start(250);
      setElapsedSec(0);
      setRecording(true);
      timerRef.current = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Recording permission denied or unavailable.');
      cleanupStream();
    }
  };

  const stopRecording = () => {
    if (recRef.current && recRef.current.state !== 'inactive') {
      recRef.current.stop();
    }
  };

  const mmss = `${String(Math.floor(elapsedSec / 60)).padStart(2, '0')}:${String(elapsedSec % 60).padStart(2, '0')}`;

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-4 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'screen', label: 'Screen Recorder' },
            { id: 'webcam', label: 'Webcam Video' },
            { id: 'voice', label: 'Voice / Mic' },
          ].map((m) => (
            <Button
              key={m.id}
              size="sm"
              disabled={recording}
              variant={mode === m.id ? 'primary' : 'secondary'}
              onClick={() => setMode(m.id as RecMode)}
            >
              {m.label}
            </Button>
          ))}

          <div className="ml-auto flex items-center gap-3">
            {recording && (
              <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-danger">
                <span className="size-2 rounded-full bg-danger animate-pulse" />
                REC {mmss}
              </span>
            )}
            {recording ? (
              <Button variant="danger" size="sm" onClick={stopRecording}>
                <Square className="size-3.5" />
                Stop Recording
              </Button>
            ) : (
              <Button variant="primary" size="sm" onClick={() => void startRecording()}>
                <Circle className="size-3.5 fill-current" />
                Start Recording
              </Button>
            )}
          </div>
        </div>

        {error && <div className="text-danger">{error}</div>}

        {mode !== 'voice' && recording && (
          <video ref={liveVideoRef} muted playsInline className="mx-auto max-h-80 w-full rounded-lg bg-black" />
        )}

        {recordedUrl && recordedBlob && (
          <div className="space-y-3 border-t border-border pt-4">
            {mode === 'voice' ? (
              <audio src={recordedUrl} controls className="w-full" />
            ) : (
              <video src={recordedUrl} controls className="mx-auto max-h-80 w-full rounded-lg bg-black" />
            )}
            <Button
              variant="primary"
              onClick={() =>
                downloadBlob(recordedBlob, `${mode}-recording-${Date.now()}.webm`)
              }
            >
              <Download className="size-4" />
              Download Recording ({formatBytes(recordedBlob.size)})
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
