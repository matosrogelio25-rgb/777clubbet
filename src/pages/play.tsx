import { useEffect, useRef, useState, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import {
  X, Maximize2, Minimize2, Loader2, AlertCircle, Play,
  Lock, Hash, ChevronDown, ChevronUp, ArrowDownLeft,
  ArrowUpRight, RefreshCw, ShieldAlert, User,
} from 'lucide-react';
import { useSession } from '@/lib/auth/auth-client';
import { play as playContent } from 'virtual:content';
import WiFiSignal from '@/components/WiFiSignal';

// ── Types ─────────────────────────────────────────────────────────────────────

type LaunchState = 'idle' | 'loading' | 'ready' | 'error';

interface LaunchResult {
  url: string;
  mode: string;
  provider: string;
  gameId: string;
}

interface SessionInfo {
  transactionId: string;
  balanceBefore: string;
  mode: string;
  startedAt: string;
}

interface TxEntry {
  id: string;
  type: 'bet' | 'win' | 'session_start';
  amount: number;
  ts: string;
  label: string;
}

// ── Wallet balance hook ───────────────────────────────────────────────────────

function useWalletBalance(userId: string | undefined) {
  const [balance, setBalance] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await fetch('/api/wallet', { credentials: 'include' });
      if (res.ok) {
        const d = await res.json() as { balance: string };
        setBalance(d.balance);
      }
    } catch { /* non-blocking */ }
    finally { setLoading(false); }
  }, [userId]);

  useEffect(() => { void refresh(); }, [refresh]);
  return { balance, loading, refresh };
}

// ── Main component ────────────────────────────────────────────────────────────

export default function PlayPage() {
  const [params] = useSearchParams();
  const gameId   = params.get('game') ?? '';
  const provider = params.get('provider') ?? '';
  const title    = params.get('title') ?? 'Game';

  const { session, isPending } = useSession();
  const user = session?.user as { id?: string; name?: string; email?: string } | undefined;

  const [state, setState]               = useState<LaunchState>('idle');
  const [result, setResult]             = useState<LaunchResult | null>(null);
  const [error, setError]               = useState('');
  const [fullscreen, setFullscreen]     = useState(false);
  const [mode, setMode]                 = useState<'demo' | 'real'>('demo');
  const [gameSession, setGameSession]   = useState<SessionInfo | null>(null);
  const [showPanel, setShowPanel]       = useState(false);
  const [txHistory, setTxHistory]       = useState<TxEntry[]>([]);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const { balance, refresh: refreshBalance } = useWalletBalance(user?.id);

  // ── Session management ────────────────────────────────────────────────────

  const startSession = useCallback(async (playMode: string) => {
    if (!user?.id) return;
    try {
      const res = await fetch('/api/game/session/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ gameId, gameTitle: title, provider, mode: playMode }),
      });
      if (res.ok) {
        const data = await res.json() as SessionInfo;
        setGameSession(data);
        // Add session_start entry to local tx history
        setTxHistory([{
          id: data.transactionId,
          type: 'session_start',
          amount: 0,
          ts: data.startedAt,
          label: `Sesión iniciada · ${playMode.toUpperCase()}`,
        }]);
        void refreshBalance();
      }
    } catch { /* non-blocking */ }
  }, [user, gameId, title, provider, refreshBalance]);

  const endSession = useCallback(async () => {
    if (!gameSession?.transactionId || !user?.id) return;
    try {
      await fetch('/api/game/session/end', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ transactionId: gameSession.transactionId }),
      });
    } catch { /* non-blocking */ }
  }, [gameSession, user]);

  useEffect(() => {
    const handleUnload = () => { void endSession(); };
    window.addEventListener('beforeunload', handleUnload);
    return () => {
      window.removeEventListener('beforeunload', handleUnload);
      void endSession();
    };
  }, [endSession]);

  // Auto-launch demo on mount
  useEffect(() => {
    if (gameId && provider) void launch('demo');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameId, provider]);

  // ── Launch ────────────────────────────────────────────────────────────────

  async function launch(playMode: 'demo' | 'real') {
    if (playMode === 'real') {
      // REAL mode is locked — always redirect to register/login
      if (!user?.id) {
        window.location.href = '/login?next=' + encodeURIComponent(window.location.href);
        return;
      }
      // Even if logged in, real-money is not yet available
      return;
    }

    await endSession();
    setGameSession(null);
    setTxHistory([]);
    setState('loading');
    setError('');
    setMode(playMode);

    try {
      const res = await fetch('/api/game/launch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ gameId, provider, mode: playMode }),
      });
      const data = await res.json() as LaunchResult & { error?: string; redirect?: string };
      if (!res.ok) {
        if (data.redirect) { window.location.href = data.redirect; return; }
        throw new Error(data.error ?? 'Launch failed');
      }
      setResult(data);
      setState('ready');
      await startSession(data.mode);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not launch game');
      setState('error');
    }
  }

  // ── Fullscreen ────────────────────────────────────────────────────────────

  function toggleFullscreen() {
    if (!fullscreen) {
      iframeRef.current?.requestFullscreen?.().catch(() => null);
    } else {
      document.exitFullscreen?.().catch(() => null);
    }
    setFullscreen((f) => !f);
  }

  // ── Helpers ───────────────────────────────────────────────────────────────

  const fmtBalance = (b: string | null) =>
    b !== null ? `$${Number(b).toFixed(2)}` : '—';

  const shortId = (id: string | undefined) =>
    id ? id.slice(0, 8).toUpperCase() : '—';

  const fmtTime = (iso: string) =>
    new Date(iso).toLocaleTimeString('es-DO', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <>
      <Helmet>
        <title>{title} — GoldBet Casino</title>
        <meta name="description" content="Play casino games in demo or real-money mode at GoldBet Casino." />
        <meta name="robots" content="noindex" />
      </Helmet>
      <h1 className="sr-only">{title} — GoldBet Casino</h1>

      {/*
        Full-screen PWA layout:
        - dvh units for correct mobile viewport (no browser chrome overlap)
        - flex column: topbar → game → bottombar
        - overflow hidden to prevent scroll bounce on iOS
      */}
      <div
        className="flex flex-col bg-black overflow-hidden"
        style={{ height: '100dvh', maxHeight: '100dvh' }}
      >

        {/* ══════════════════════════════════════════════════════════
            TOP BAR — close · game info · mode toggle · fullscreen
        ══════════════════════════════════════════════════════════ */}
        <div
          className="shrink-0 flex items-center gap-2 px-3 bg-[hsl(var(--card))] border-b border-[hsl(var(--border))]"
          style={{ paddingTop: 'max(env(safe-area-inset-top), 8px)', paddingBottom: 8 }}
        >
          {/* Close */}
          <Link
            to="/games"
            onClick={() => { void endSession(); }}
            className="w-8 h-8 shrink-0 flex items-center justify-center rounded-full bg-[hsl(var(--background))] text-[hsl(var(--muted-foreground))] hover:text-foreground transition-colors"
            aria-label="Volver a juegos"
          >
            <X size={15} />
          </Link>

          {/* Game title + provider */}
          <div className="flex-1 min-w-0">
            <p className="text-xs font-black text-foreground truncate leading-tight">{title}</p>
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] text-[hsl(var(--muted-foreground))] uppercase tracking-wide">{provider}</span>
              {state === 'ready' && (
                <span className={`text-[8px] font-black px-1.5 py-px rounded-full ${
                  result?.mode === 'real'
                    ? 'bg-[hsl(var(--success))]/20 text-[hsl(var(--success))]'
                    : 'bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]'
                }`}>
                  {result?.mode === 'real' ? '● REAL' : '○ DEMO'}
                </span>
              )}
            </div>
          </div>

          {/* Mode toggle — REAL always locked */}
          <div className="flex items-center gap-0.5 bg-[hsl(var(--background))] rounded-full p-0.5 shrink-0">
            <button
              onClick={() => { void launch('demo'); }}
              className={`px-2.5 py-1 rounded-full text-[9px] font-black transition-all ${
                mode === 'demo' && state === 'ready'
                  ? 'bg-[hsl(var(--muted))] text-foreground'
                  : 'text-[hsl(var(--muted-foreground))] hover:text-foreground'
              }`}
            >
              DEMO
            </button>
            <button
              disabled
              className="px-2.5 py-1 rounded-full text-[9px] font-black flex items-center gap-1 text-[hsl(var(--muted-foreground))] opacity-50 cursor-not-allowed"
              title="Modo real no disponible — pendiente de licencia"
            >
              <Lock size={8} />
              REAL
            </button>
          </div>

          {/* Fullscreen */}
          <button
            onClick={toggleFullscreen}
            className="w-8 h-8 shrink-0 flex items-center justify-center rounded-full bg-[hsl(var(--background))] text-[hsl(var(--muted-foreground))] hover:text-foreground transition-colors"
            aria-label={fullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
          >
            {fullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          </button>
        </div>

        {/* ══════════════════════════════════════════════════════════
            PLAYER INFO BAR — balance · player ID · session ID
        ══════════════════════════════════════════════════════════ */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-3 py-1.5 bg-[hsl(var(--secondary))] border-b border-[hsl(var(--border))]">

          {/* Balance chip */}
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 rounded-full bg-[hsl(var(--primary))]/20 flex items-center justify-center">
              <span className="text-[8px] font-black text-[hsl(var(--primary))]">$</span>
            </div>
            <div>
              <p className="text-[8px] text-[hsl(var(--muted-foreground))] leading-none">Saldo</p>
              <p className="text-xs font-black text-[hsl(var(--primary))] leading-tight">
                {user?.id ? fmtBalance(balance) : 'DEMO'}
              </p>
            </div>
            {user?.id && (
              <button
                onClick={() => { void refreshBalance(); }}
                className="w-4 h-4 flex items-center justify-center text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))] transition-colors"
                aria-label="Actualizar saldo"
              >
                <RefreshCw size={9} />
              </button>
            )}
          </div>

          {/* Divider */}
          <div className="w-px h-6 bg-[hsl(var(--border))]" />

          {/* Player ID */}
          <div className="flex items-center gap-1">
            <User size={9} className="text-[hsl(var(--muted-foreground))]" />
            <div>
              <p className="text-[8px] text-[hsl(var(--muted-foreground))] leading-none">Jugador</p>
              <p className="text-[9px] font-mono font-bold text-foreground leading-tight">
                {user?.id ? shortId(user.id) : 'INVITADO'}
              </p>
            </div>
          </div>

          {/* Divider */}
          <div className="w-px h-6 bg-[hsl(var(--border))]" />

          {/* Session ID */}
          <div className="flex items-center gap-1">
            <Hash size={9} className="text-[hsl(var(--primary))]" />
            <div>
              <p className="text-[8px] text-[hsl(var(--muted-foreground))] leading-none">Sesión</p>
              <p className="text-[9px] font-mono font-bold text-[hsl(var(--primary))] leading-tight">
                {gameSession?.transactionId ?? '—'}
              </p>
            </div>
          </div>

          {/* History toggle */}
          <button
            onClick={() => setShowPanel((v) => !v)}
            className="flex items-center gap-0.5 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))] transition-colors"
            aria-label="Historial de créditos"
          >
            {showPanel ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>
        </div>

        {/* ══════════════════════════════════════════════════════════
            CREDITS HISTORY PANEL (collapsible)
        ══════════════════════════════════════════════════════════ */}
        {showPanel && (
          <div className="shrink-0 bg-[hsl(var(--card))] border-b border-[hsl(var(--border))] max-h-36 overflow-y-auto">
            {txHistory.length === 0 ? (
              <p className="text-[9px] text-[hsl(var(--muted-foreground))] text-center py-3">
                Sin movimientos en esta sesión
              </p>
            ) : (
              <div className="divide-y divide-[hsl(var(--border))]">
                {txHistory.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between px-3 py-1.5">
                    <div className="flex items-center gap-2">
                      {tx.type === 'win' ? (
                        <ArrowDownLeft size={11} className="text-[hsl(var(--success))] shrink-0" />
                      ) : tx.type === 'bet' ? (
                        <ArrowUpRight size={11} className="text-[hsl(var(--destructive))] shrink-0" />
                      ) : (
                        <Hash size={11} className="text-[hsl(var(--primary))] shrink-0" />
                      )}
                      <div>
                        <p className="text-[9px] font-bold text-foreground leading-none">{tx.label}</p>
                        <p className="text-[8px] text-[hsl(var(--muted-foreground))] font-mono">{tx.id}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      {tx.amount !== 0 && (
                        <p className={`text-[10px] font-black ${tx.type === 'win' ? 'text-[hsl(var(--success))]' : 'text-[hsl(var(--destructive))]'}`}>
                          {tx.type === 'win' ? '+' : '-'}${tx.amount.toFixed(2)}
                        </p>
                      )}
                      <p className="text-[8px] text-[hsl(var(--muted-foreground))]">{fmtTime(tx.ts)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════
            GAME AREA — fills remaining space
        ══════════════════════════════════════════════════════════ */}
        <div className="flex-1 relative bg-black overflow-hidden min-h-0">

          {/* Loading */}
          {state === 'loading' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black z-10">
              <Loader2 size={32} className="text-[hsl(var(--primary))] animate-spin" />
              <p className="text-sm text-[hsl(var(--muted-foreground))]">{playContent.loadingText}</p>
            </div>
          )}

          {/* Error */}
          {state === 'error' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black px-6 text-center z-10">
              <AlertCircle size={40} className="text-[hsl(var(--destructive))]" />
              <div>
                <p className="text-sm font-bold text-foreground mb-1">{playContent.errorHeading}</p>
                <p className="text-xs text-[hsl(var(--muted-foreground))]">{error}</p>
              </div>
              <button
                onClick={() => { void launch(mode); }}
                className="flex items-center gap-2 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] text-xs font-black px-5 py-2.5 rounded-full"
              >
                <Play size={13} fill="currentColor" /> {playContent.tryAgainLabel}
              </button>
              <Link to="/games" className="text-xs text-[hsl(var(--muted-foreground))] hover:text-foreground">
                {playContent.backLabel}
              </Link>
            </div>
          )}

          {/* Idle */}
          {state === 'idle' && !isPending && (
            <div className="absolute inset-0 flex items-center justify-center bg-black z-10">
              <Loader2 size={28} className="text-[hsl(var(--primary))] animate-spin" />
            </div>
          )}

          {/* Game iframe — fills 100% of parent */}
          {state === 'ready' && result && (
            <iframe
              ref={iframeRef}
              src={result.url}
              title={title}
              allow="fullscreen; autoplay"
              className="absolute inset-0 w-full h-full border-0"
            />
          )}
        </div>

        {/* ══════════════════════════════════════════════════════════
            BOTTOM BAR — REAL locked notice · WiFi · register CTA
        ══════════════════════════════════════════════════════════ */}
        <div
          className="shrink-0 bg-[hsl(var(--card))] border-t border-[hsl(var(--border))] px-3"
          style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 6px)', paddingTop: 6 }}
        >
          {/* REAL locked notice — always shown */}
          <div className="flex items-center gap-2 mb-1.5">
            <ShieldAlert size={10} className="text-[hsl(var(--warning))] shrink-0" />
            <p className="text-[8px] text-[hsl(var(--muted-foreground))] leading-tight flex-1">
              Modo real bloqueado — pendiente de licencia y autorización oficial.
              Solo disponible en modo DEMO.
            </p>
          </div>

          <div className="flex items-center justify-between gap-2">
            {/* Register CTA for guests */}
            {!user?.id ? (
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <div className="flex-1 min-w-0">
                  <p className="text-[9px] font-black text-foreground truncate">{playContent.demoBarHeading}</p>
                  <p className="text-[8px] text-[hsl(var(--muted-foreground))] truncate">{playContent.demoBarSub}</p>
                </div>
                <Link
                  to="/register"
                  className="shrink-0 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] text-[9px] font-black px-3 py-1.5 rounded-full"
                >
                  {playContent.playRealLabel}
                </Link>
              </div>
            ) : (
              /* Logged-in: show session TX ID */
              <span className="text-[8px] font-mono text-[hsl(var(--muted-foreground))] truncate flex-1">
                {gameSession?.transactionId ?? ''}
              </span>
            )}

            {/* WiFi — always visible, bottom-right */}
            <div className="shrink-0">
              <WiFiSignal />
            </div>
          </div>
        </div>

      </div>
    </>
  );
}
