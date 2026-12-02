import { useState } from 'react';
import { Button, Card } from '@/components/ui/primitives';

const ZONES = [
  { id: 'UTC', label: 'UTC (Coordinated Universal)' },
  { id: 'America/Los_Angeles', label: 'Los Angeles (PT)' },
  { id: 'America/Denver', label: 'Denver (MT)' },
  { id: 'America/Chicago', label: 'Chicago (CT)' },
  { id: 'America/New_York', label: 'New York (ET)' },
  { id: 'Europe/London', label: 'London (GMT/BST)' },
  { id: 'Europe/Berlin', label: 'Berlin / Paris (CET)' },
  { id: 'Asia/Dubai', label: 'Dubai (GST)' },
  { id: 'Asia/Kolkata', label: 'India (IST)' },
  { id: 'Asia/Singapore', label: 'Singapore (SGT)' },
  { id: 'Asia/Tokyo', label: 'Tokyo (JST)' },
  { id: 'Australia/Sydney', label: 'Sydney (AEST)' },
];

function toLocalInput(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function TimezoneConverterTool() {
  const [localStr, setLocalStr] = useState(() => toLocalInput(new Date()));
  const moment = new Date(localStr);
  const valid = !Number.isNaN(moment.getTime());

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-end gap-3 p-4 text-xs">
        <label className="space-y-1">
          <span className="font-medium text-muted">Local Date &amp; Time</span>
          <input
            type="datetime-local"
            value={localStr}
            onChange={(e) => setLocalStr(e.target.value)}
            className="h-9 rounded-lg border border-border bg-bg px-3 font-mono text-sm text-fg"
          />
        </label>
        <Button size="sm" variant="primary" className="h-9" onClick={() => setLocalStr(toLocalInput(new Date()))}>
          Now
        </Button>
      </Card>

      {valid && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ZONES.map((z) => {
            const timeStr = new Intl.DateTimeFormat('en-US', {
              timeZone: z.id,
              hour: '2-digit',
              minute: '2-digit',
              hour12: true,
            }).format(moment);
            const dateStr = new Intl.DateTimeFormat('en-US', {
              timeZone: z.id,
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              timeZoneName: 'short',
            }).format(moment);
            return (
              <Card key={z.id} className="p-3.5 flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-fg">{z.label}</div>
                  <div className="text-xs text-muted">{dateStr}</div>
                </div>
                <div className="font-mono text-base font-bold text-accent">{timeStr}</div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
