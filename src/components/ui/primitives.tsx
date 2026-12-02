import type { ButtonHTMLAttributes, CSSProperties, DragEvent, ReactNode } from 'react';
import { useRef, useState } from 'react';
import { Check, Copy, Upload } from 'lucide-react';

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
}

export function Button({
  variant = 'secondary',
  size = 'md',
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
        size === 'sm' ? 'h-8 px-2.5 text-xs' : 'h-9 px-3.5 text-sm',
        variant === 'primary' && 'bg-accent text-accent-fg hover:bg-accent/90 shadow-xs',
        variant === 'secondary' &&
          'border border-border bg-surface text-fg hover:bg-surface-2 hover:border-border-strong',
        variant === 'ghost' && 'text-muted hover:bg-surface-2 hover:text-fg',
        variant === 'danger' &&
          'border border-danger/30 bg-danger/10 text-danger hover:bg-danger/20',
        className
      )}
      {...props}
    />
  );
}

export function Card({
  children,
  className,
  style,
}: {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      style={style}
      className={cn(
        'rounded-xl border border-border bg-surface shadow-[0_1px_2px_rgba(15,23,42,0.03)]',
        className
      )}
    >
      {children}
    </div>
  );
}

export function CopyButton({
  text,
  label = 'Copy',
  className,
}: {
  text: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Fallback for restricted clipboard contexts
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <Button variant="secondary" size="sm" onClick={handleCopy} className={className} disabled={!text}>
      {copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
      {copied ? 'Copied' : label}
    </Button>
  );
}

export function FileDropzone({
  accept,
  multiple = false,
  onFiles,
  label = 'Drop files here or click to browse',
  sublabel = 'Processed 100% locally in your browser',
  compact = false,
}: {
  accept?: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  label?: string;
  sublabel?: string;
  compact?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const list = Array.from(e.dataTransfer.files);
    if (list.length > 0) onFiles(multiple ? list : [list[0]]);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={cn(
        'group flex flex-col items-center justify-center rounded-xl border border-dashed text-center transition-all cursor-pointer select-none',
        compact ? 'px-4 py-5' : 'px-6 py-10',
        dragging
          ? 'border-accent bg-accent/5 ring-2 ring-accent/20'
          : 'border-border-strong bg-surface hover:border-accent/60 hover:bg-surface-2/50'
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          const list = Array.from(e.target.files ?? []);
          if (list.length > 0) onFiles(multiple ? list : [list[0]]);
          e.target.value = '';
        }}
      />
      <div className="mb-2.5 flex size-10 items-center justify-center rounded-lg bg-surface-2 text-muted transition-colors group-hover:bg-accent/10 group-hover:text-accent">
        <Upload className="size-5" />
      </div>
      <p className="text-sm font-medium text-fg">{label}</p>
      <p className="mt-1 text-xs text-muted">{sublabel}</p>
    </div>
  );
}

export function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string | number;
  sub?: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-surface px-3.5 py-2.5">
      <div className="text-[11px] font-medium uppercase tracking-wider text-muted">{label}</div>
      <div className="mt-0.5 font-mono text-lg font-semibold text-fg">{value}</div>
      {sub && <div className="mt-0.5 text-[11px] text-muted">{sub}</div>}
    </div>
  );
}
