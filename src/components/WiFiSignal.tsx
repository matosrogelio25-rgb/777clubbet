import { useEffect, useState, useRef } from 'react';

// ── WiFi Signal Indicator ─────────────────────────────────────────────────────
// Measures real connection quality using:
//   1. navigator.onLine for offline detection
//   2. navigator.connection (Network Information API) for effectiveType
//   3. Periodic latency probes to /api/health for live RTT measurement
//
// Signal levels:
//   strong  — latency < 150ms or effectiveType '4g'   → green, 4 bars
//   medium  — latency 150–400ms or effectiveType '3g'  → yellow, 3 bars
//   weak    — latency 400–1000ms or effectiveType '2g' → white, 2 bars
//   offline — no connection or latency > 1000ms        → grey, 1 bar + text

type SignalLevel = 'strong' | 'medium' | 'weak' | 'offline';

interface SignalState {
  level: SignalLevel;
  latency: number | null;
}

function getEffectiveType(): string | null {
  const conn = (navigator as { connection?: { effectiveType?: string } }).connection;
  return conn?.effectiveType ?? null;
}

function levelFromLatency(ms: number): SignalLevel {
  if (ms < 150)  return 'strong';
  if (ms < 400)  return 'medium';
  if (ms < 1000) return 'weak';
  return 'offline';
}

function levelFromEffectiveType(et: string): SignalLevel {
  if (et === '4g')   return 'strong';
  if (et === '3g')   return 'medium';
  if (et === '2g')   return 'weak';
  return 'offline';
}

async function probeLatency(): Promise<number> {
  const start = performance.now();
  try {
    await fetch('/api/health', {
      method: 'HEAD',
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    });
    return Math.round(performance.now() - start);
  } catch {
    return 9999;
  }
}

// Bar heights (percent of container) — 4 bars, tallest on right
const BAR_HEIGHTS = [30, 50, 70, 100];

const ACTIVE_BARS: Record<SignalLevel, number> = {
  strong:  4,
  medium:  3,
  weak:    2,
  offline: 1,
};

// CSS variable names per level
const LEVEL_VAR: Record<SignalLevel, string> = {
  strong:  'var(--signal-strong)',
  medium:  'var(--signal-medium)',
  weak:    'var(--signal-weak)',
  offline: 'var(--signal-offline)',
};

export default function WiFiSignal() {
  const [signal, setSignal] = useState<SignalState>({ level: 'strong', latency: null });
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const measure = async () => {
    if (!navigator.onLine) {
      setSignal({ level: 'offline', latency: null });
      return;
    }
    const et = getEffectiveType();
    if (et) {
      const levelFromApi = levelFromEffectiveType(et);
      setSignal((prev) => ({ ...prev, level: levelFromApi }));
    }
    const ms = await probeLatency();
    const level = ms > 3000 ? 'offline' : levelFromLatency(ms);
    setSignal({ level, latency: ms < 9000 ? ms : null });
  };

  useEffect(() => {
    measure();
    intervalRef.current = setInterval(measure, 8000);
    const handleOnline  = () => { void measure(); };
    const handleOffline = () => setSignal({ level: 'offline', latency: null });
    window.addEventListener('online',  handleOnline);
    window.addEventListener('offline', handleOffline);
    const conn = (navigator as { connection?: EventTarget }).connection;
    conn?.addEventListener('change', handleOnline);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      window.removeEventListener('online',  handleOnline);
      window.removeEventListener('offline', handleOffline);
      conn?.removeEventListener('change', handleOnline);
    };
  }, []);

  const activeBars = ACTIVE_BARS[signal.level];
  const isOffline  = signal.level === 'offline';
  const colorVar   = LEVEL_VAR[signal.level];

  return (
    <div
      className="flex items-center gap-1"
      title={
        isOffline
          ? 'Sin conexión'
          : `Señal ${signal.level === 'strong' ? 'alta' : signal.level === 'medium' ? 'media' : 'baja'}${signal.latency !== null ? ` · ${signal.latency}ms` : ''}`
      }
      aria-label={`Conexión: ${signal.level}`}
    >
      {/* 4 signal bars */}
      <div className="flex items-end gap-[2px]" style={{ height: 14 }}>
        {BAR_HEIGHTS.map((heightPct, i) => {
          const isActive = i < activeBars;
          return (
            <div
              key={i}
              style={{
                width: 3,
                height: `${heightPct}%`,
                borderRadius: 1,
                backgroundColor: isActive
                  ? `hsl(${colorVar})`
                  : 'hsl(var(--signal-bar-inactive))',
                transition: 'background-color 0.4s ease',
              }}
            />
          );
        })}
      </div>

      {/* "SIN CONEXIÓN" label when offline */}
      {isOffline && (
        <span className="text-[8px] font-bold tracking-wide leading-none"
          style={{ color: 'hsl(var(--signal-offline))' }}>
          SIN CONEXIÓN
        </span>
      )}
    </div>
  );
}
