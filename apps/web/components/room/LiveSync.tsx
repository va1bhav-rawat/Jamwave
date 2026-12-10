'use client';

import { TIMING } from '@jamwave/shared';
import { Zap } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { errorMessage, jam } from '@/lib/jamClient';
import { selectIsHost, useRoomStore } from '@/lib/store';
import { cn } from '@/lib/utils';

/**
 * Live sync in the room header: its state for everyone, the on/off switch for the host, and
 * (behind the label) this device's own audio delay.
 */
export function LiveSyncControl() {
  const on = useRoomStore((s) => s.snapshot?.settings.liveSync ?? true);
  const isHost = useRoomStore(selectIsHost);
  const audioDelayMs = useRoomStore((s) => s.audioDelayMs);
  const setAudioDelay = useRoomStore((s) => s.setAudioDelay);

  const toggle = (checked: boolean) =>
    jam.updateSettings({ liveSync: checked }).catch((error) => toast.error(errorMessage(error)));

  return (
    <div
      className={cn(
        'flex h-9 items-center gap-1.5 rounded-full border pl-1 pr-1.5',
        on ? 'border-accent/50 bg-accent/10' : 'border-border',
      )}
    >
      <Dialog>
        <DialogTrigger asChild>
          <button
            type="button"
            aria-label="About live sync"
            className="flex h-7 items-center gap-1.5 rounded-full px-2 text-xs font-medium hover:bg-surface-hover"
          >
            <Zap className={cn('h-3.5 w-3.5', on ? 'fill-current text-accent' : 'text-fg-muted')} />
            <span className="hidden sm:inline">Live sync</span>
          </button>
        </DialogTrigger>
        <DialogContent
          title="Live sync"
          description="Every device presses play at the same instant, instead of starting late and catching up."
        >
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-fg-muted">
            <li>A new song starts for everyone about a second and a half after it is picked.</li>
            <li>Resuming and seeking take about half a second.</li>
            <li>A device that is not loaded in time starts late and catches up on its own.</li>
            <li>
              {isHost
                ? 'Turn it off and songs start at once, as they did before.'
                : 'The host can turn it off; songs then start at once, as they did before.'}
            </li>
          </ul>
          <div className="mt-5 rounded-xl border border-border p-4">
            <label htmlFor="audio-delay" className="flex items-center justify-between text-sm">
              <span className="font-medium">This device&rsquo;s audio delay</span>
              <span className="font-mono text-xs tabular-nums text-fg-muted">
                {audioDelayMs} ms
              </span>
            </label>
            <input
              id="audio-delay"
              type="range"
              className="slider mt-3"
              min={0}
              max={TIMING.AUDIO_DELAY_MAX_MS}
              step={10}
              value={audioDelayMs}
              style={{
                ['--value' as string]: `${(audioDelayMs / TIMING.AUDIO_DELAY_MAX_MS) * 100}%`,
              }}
              onChange={(e) => setAudioDelay(Number(e.target.value))}
            />
            <p className="mt-2 text-xs text-fg-muted">
              Bluetooth speakers and headphones play a little late. If this device sounds behind the
              others, raise this until it lines up. It is remembered on this device only.
            </p>
          </div>
        </DialogContent>
      </Dialog>
      <Switch
        checked={on}
        disabled={!isHost}
        onCheckedChange={toggle}
        aria-label="Live sync"
        title={isHost ? 'Live sync on or off for everyone' : 'Only the host can change live sync'}
        className="scale-90"
      />
    </div>
  );
}

/** Shown over the video while this player waits for (or missed) a scheduled start. No timer. */
export function LiveSyncLoader({ late, title }: { late: boolean; title?: string }) {
  return (
    <div
      role="status"
      className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-black/75 px-6 text-center backdrop-blur-sm animate-fade-in"
    >
      <span className="flex h-12 items-center gap-1.5" aria-hidden>
        {[0.45, 0.7, 1, 0.8, 0.55, 0.9, 0.6].map((height, i) => (
          <span
            key={i}
            className="gradient-bg w-1.5 origin-center animate-eq rounded-full"
            style={{ height: `${height * 100}%`, animationDelay: `${i * 0.11}s` }}
          />
        ))}
      </span>
      <span className="text-sm font-semibold text-white">
        {late ? 'Catching up…' : 'Syncing everyone…'}
      </span>
      {title ? <span className="max-w-xs truncate text-xs text-white/70">{title}</span> : null}
    </div>
  );
}
