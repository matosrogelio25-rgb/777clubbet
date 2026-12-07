import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import {
  Users, DollarSign, TrendingUp, TrendingDown, Clock,
  Shield, Gamepad2, Settings, BarChart3, ArrowUpRight,
  ArrowDownLeft, ChevronRight, AlertCircle, RefreshCw,
  Home, CheckCircle, XCircle, CreditCard, Filter, Loader2,
  Key, Zap, ExternalLink, Hash,
} from 'lucide-react';
import { useSession } from '@/lib/auth/auth-client';
import { admin } from 'virtual:content';

// ── Types ────────────────────────────────────────────────────────────────────

interface AdminStats {
  totalUsers: number;
  totalDeposited: string;
  totalWithdrawn: string;
  pendingTransactions: number;
}

interface AdminUser {
  id: string;
  name: string | null;
  email: string;
  isAdmin: boolean | null;
  createdAt: string | null;
}

interface AdminTx {
  id: number;
  userId: string;
  type: string;
  method: string | null;
  amount: string;
  status: string;
  reference: string | null;
  createdAt: string | null;
}

interface AdminData {
  stats: AdminStats;
  recentUsers: AdminUser[];
  recentTransactions: AdminTx[];
}

interface FullAdminTx extends AdminTx {
  userName: string | null;
  userEmail: string | null;
  providerRef: string | null;
  reviewNote: string | null;
  reviewedAt: string | null;
}

interface PaymentMethodRow {
  id: number;
  provider: string;
  label: string;
  status: string;
  minDeposit: string;
  minWithdrawal: string;
  notes: string | null;
}

// ── Game catalog (mirrors games.tsx) ─────────────────────────────────────────

const GAME_CATALOG = [
  { id: 'gates-olympus',  title: 'Gates of Olympus',    provider: 'PP',   category: 'Slots',      enabled: true },
  { id: 'sweet-bonanza',  title: 'Sweet Bonanza',        provider: 'PP',   category: 'Slots',      enabled: true },
  { id: 'buffalo-king',   title: 'Buffalo King Megaways',provider: 'PP',   category: 'Slots',      enabled: true },
  { id: 'wolf-gold-pp',   title: 'Wolf Gold',            provider: 'PP',   category: 'Slots',      enabled: true },
  { id: 'big-bass',       title: 'Big Bass Bonanza',     provider: 'PP',   category: 'Slots',      enabled: true },
  { id: 'starlight',      title: 'Starlight Princess',   provider: 'PP',   category: 'Slots',      enabled: true },
  { id: 'dragons-luck',   title: "Dragon's Luck",        provider: 'PP',   category: 'Slots',      enabled: true },
  { id: 'aztec-gems',     title: 'Aztec Gems',           provider: 'PP',   category: 'Slots',      enabled: true },
  { id: 'pp-roulette',    title: 'Roulette',             provider: 'PP',   category: 'Roulette',   enabled: true },
  { id: 'pp-baccarat',    title: 'Speed Baccarat',       provider: 'PP',   category: 'Live Dealer',enabled: true },
  { id: 'crazy777',       title: 'Crazy 777',            provider: 'JILI', category: 'Slots',      enabled: true },
  { id: 'devil-fire',     title: 'Devil Fire 2',         provider: 'JILI', category: 'Slots',      enabled: true },
  { id: 'fortune-gems',   title: 'Fortune Gems',         provider: 'JILI', category: 'Slots',      enabled: true },
  { id: 'super-ace',      title: 'Super Ace',            provider: 'JILI', category: 'Slots',      enabled: true },
  { id: 'money-coming',   title: 'Money Coming',         provider: 'JILI', category: 'Slots',      enabled: true },
  { id: 'crazy-monkey',   title: 'Crazy Monkey',         provider: 'JILI', category: 'Slots',      enabled: true },
  { id: 'reel-king',      title: 'Reel King',            provider: 'JILI', category: 'Slots',      enabled: true },
  { id: 'golden-empire',  title: 'Golden Empire',        provider: 'JILI', category: 'Slots',      enabled: true },
  { id: 'jili-poker',     title: 'Jili Poker',           provider: 'JILI', category: 'Poker',      enabled: true },
  { id: 'jili-baccarat',  title: 'Baccarat',             provider: 'JILI', category: 'Live Dealer',enabled: true },
  { id: 'cleopatra',      title: 'Cleopatra',            provider: 'IGT',  category: 'Slots',      enabled: true },
  { id: 'da-vinci',       title: 'Da Vinci Diamonds',    provider: 'IGT',  category: 'Slots',      enabled: true },
  { id: 'wheel-fortune',  title: 'Wheel of Fortune',     provider: 'IGT',  category: 'Slots',      enabled: true },
  { id: 'wolf-run',       title: 'Wolf Run',             provider: 'IGT',  category: 'Slots',      enabled: true },
  { id: 'siberian-storm', title: 'Siberian Storm',       provider: 'IGT',  category: 'Slots',      enabled: true },
  { id: 'igt-blackjack',  title: 'Blackjack',            provider: 'IGT',  category: 'Blackjack',  enabled: true },
  { id: 'igt-roulette',   title: 'European Roulette',    provider: 'IGT',  category: 'Roulette',   enabled: true },
  { id: 'mahjong-ways',   title: 'Mahjong Ways 2',       provider: 'PG',   category: 'Slots',      enabled: true },
  { id: 'lucky-neko',     title: 'Lucky Neko',           provider: 'PG',   category: 'Slots',      enabled: true },
  { id: 'treasures-aztec',title: 'Treasures of Aztec',   provider: 'PG',   category: 'Slots',      enabled: true },
  { id: 'wild-bandito',   title: 'Wild Bandito',         provider: 'PG',   category: 'Slots',      enabled: true },
  { id: 'dragon-tiger',   title: 'Dragon Tiger Luck',    provider: 'PG',   category: 'Slots',      enabled: true },
  { id: 'fortune-mouse',  title: 'Fortune Mouse',        provider: 'PG',   category: 'Slots',      enabled: true },
  { id: 'pg-baccarat',    title: 'Baccarat Deluxe',      provider: 'PG',   category: 'Live Dealer',enabled: true },
];

// ── Sub-components ────────────────────────────────────────────────────────────



type AdminTab = 'dashboard' | 'users' | 'games' | 'transactions' | 'payments' | 'sessions' | 'settings';

// ── Page ─────────────────────────────────────────────────────────────────────

// ── Game Sessions Tab ─────────────────────────────────────────────────────────

interface GameSessionRow {
  id: number;
  transactionId: string;
  userId: string;
  gameId: string;
  gameTitle: string;
  provider: string;
  coinsUsed: string;
  coinsReceived: string;
  coinsNet: string;
  balanceBefore: string;
  balanceAfter: string | null;
  mode: string;
  status: string;
  startedAt: string | null;
  endedAt: string | null;
  userName: string | null;
  userEmail: string | null;
}

interface SessionStats {
  totalSessions: number;
  totalCoinsIn: number;
  totalCoinsOut: number;
  houseEdge: number;
  byProvider: Record<string, { sessions: number; coinsIn: number; coinsOut: number }>;
}

function GameSessionsTab() {
  const [sessions, setSessions] = useState<GameSessionRow[]>([]);
  const [stats, setStats]       = useState<SessionStats | null>(null);
  const [loading, setLoading]   = useState(true);
  const [provFilter, setProvFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const fetchSessions = () => {
    setLoading(true);
    const q = new URLSearchParams({ limit: '50' });
    if (provFilter)   q.set('provider', provFilter);
    if (statusFilter) q.set('status',   statusFilter);
    fetch(`/api/admin/game-sessions?${q.toString()}`, { credentials: 'include' })
      .then((r) => r.json())
      .then((d: { sessions: GameSessionRow[]; stats: SessionStats }) => {
        setSessions(d.sessions ?? []);
        setStats(d.stats ?? null);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchSessions(); }, [provFilter, statusFilter]);

  const fmtDate = (s: string | null) =>
    s ? new Date(s).toLocaleString('es-DO', { dateStyle: 'short', timeStyle: 'short' }) : '—';

  const netColor = (net: string) => {
    const n = Number(net);
    if (n > 0) return 'text-[hsl(var(--success))]';
    if (n < 0) return 'text-[hsl(var(--destructive))]';
    return 'text-[hsl(var(--muted-foreground))]';
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Stats strip */}
      {stats && (
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: 'Total sesiones', value: stats.totalSessions.toString() },
            { label: 'House edge', value: `$${stats.houseEdge.toFixed(2)}` },
            { label: 'Coins apostados', value: `$${stats.totalCoinsIn.toFixed(2)}` },
            { label: 'Coins pagados', value: `$${stats.totalCoinsOut.toFixed(2)}` },
          ].map(({ label, value }) => (
            <div key={label} className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl px-3 py-2">
              <p className="text-[9px] text-[hsl(var(--muted-foreground))] uppercase tracking-widest">{label}</p>
              <p className="text-sm font-black text-[hsl(var(--primary))]">{value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Provider breakdown */}
      {stats && Object.keys(stats.byProvider).length > 0 && (
        <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl overflow-hidden">
          <div className="px-4 py-2 border-b border-[hsl(var(--border))]">
            <p className="text-[10px] font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-widest">Por proveedor</p>
          </div>
          <div className="divide-y divide-[hsl(var(--border))]">
            {Object.entries(stats.byProvider).map(([prov, s]) => (
              <div key={prov} className="flex items-center justify-between px-4 py-2">
                <span className="text-xs font-bold text-foreground">{prov}</span>
                <div className="flex gap-3 text-[10px] text-[hsl(var(--muted-foreground))]">
                  <span>{s.sessions} sesiones</span>
                  <span className="text-[hsl(var(--destructive))]">↑ ${s.coinsIn.toFixed(0)}</span>
                  <span className="text-[hsl(var(--success))]">↓ ${s.coinsOut.toFixed(0)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-2">
        <div className="flex items-center gap-1.5 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-lg px-2 py-1.5 flex-1">
          <Filter size={11} className="text-[hsl(var(--muted-foreground))]" />
          <select
            value={provFilter}
            onChange={(e) => setProvFilter(e.target.value)}
            className="bg-transparent text-[10px] text-foreground outline-none flex-1"
          >
            <option value="">Todos los proveedores</option>
            {['PP', 'JILI', 'IGT', 'PG'].map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-1.5 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-lg px-2 py-1.5 flex-1">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-transparent text-[10px] text-foreground outline-none flex-1"
          >
            <option value="">Todos los estados</option>
            <option value="active">Activo</option>
            <option value="completed">Completado</option>
            <option value="abandoned">Abandonado</option>
          </select>
        </div>
        <button onClick={fetchSessions} className="w-8 h-8 flex items-center justify-center bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-lg text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))] transition-colors">
          <RefreshCw size={13} />
        </button>
      </div>

      {/* Sessions list */}
      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 size={20} className="animate-spin text-[hsl(var(--primary))]" />
        </div>
      ) : sessions.length === 0 ? (
        <div className="text-center py-10 text-[hsl(var(--muted-foreground))] text-xs">
          No hay sesiones registradas aún.
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {sessions.map((s) => (
            <div key={s.id} className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl px-4 py-3">
              {/* Header row */}
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <p className="text-xs font-bold text-foreground">{s.gameTitle}</p>
                  <p className="text-[9px] text-[hsl(var(--muted-foreground))]">{s.userEmail ?? s.userId}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded-full ${
                    s.status === 'active'
                      ? 'bg-[hsl(var(--warning))]/15 text-[hsl(var(--warning))]'
                      : s.status === 'completed'
                      ? 'bg-[hsl(var(--success))]/10 text-[hsl(var(--success))]'
                      : 'bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]'
                  }`}>{s.status}</span>
                  <span className={`text-[8px] font-bold uppercase ${s.mode === 'real' ? 'text-[hsl(var(--success))]' : 'text-[hsl(var(--muted-foreground))]'}`}>
                    {s.mode}
                  </span>
                </div>
              </div>

              {/* Transaction ID */}
              <div className="flex items-center gap-1.5 mb-2">
                <Hash size={9} className="text-[hsl(var(--primary))]" />
                <span className="text-[9px] font-mono font-bold text-[hsl(var(--primary))]">{s.transactionId}</span>
                <span className="text-[9px] text-[hsl(var(--muted-foreground))] ml-1">{s.provider}</span>
              </div>

              {/* Coins row */}
              <div className="grid grid-cols-4 gap-1 text-center">
                {[
                  { label: 'Apostado', value: `$${Number(s.coinsUsed).toFixed(2)}`, cls: 'text-[hsl(var(--destructive))]' },
                  { label: 'Recibido', value: `$${Number(s.coinsReceived).toFixed(2)}`, cls: 'text-[hsl(var(--success))]' },
                  { label: 'Neto', value: `${Number(s.coinsNet) >= 0 ? '+' : ''}$${Number(s.coinsNet).toFixed(2)}`, cls: netColor(s.coinsNet) },
                  { label: 'Balance', value: s.balanceAfter ? `$${Number(s.balanceAfter).toFixed(2)}` : `$${Number(s.balanceBefore).toFixed(2)}`, cls: 'text-foreground' },
                ].map(({ label, value, cls }) => (
                  <div key={label} className="bg-[hsl(var(--background))] rounded-lg py-1.5">
                    <p className="text-[8px] text-[hsl(var(--muted-foreground))]">{label}</p>
                    <p className={`text-[10px] font-bold ${cls}`}>{value}</p>
                  </div>
                ))}
              </div>

              {/* Date */}
              <p className="text-[9px] text-[hsl(var(--muted-foreground))] mt-2">
                {fmtDate(s.startedAt)}{s.endedAt ? ` → ${fmtDate(s.endedAt)}` : ' (activo)'}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Credentials Panel ─────────────────────────────────────────────────────────

interface ProviderCred {
  provider: string;
  label: string;
  secrets: { name: string; set: boolean }[];
  ready: boolean;
  mode: 'real' | 'demo';
}

function CredentialsPanel() {
  const [providers, setProviders] = useState<ProviderCred[]>([]);
  const [loading, setLoading] = useState(true);
  const [testing, setTesting] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, { ok: boolean; message: string }>>({});
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodRow[]>([]);
  const [pmLoading, setPmLoading] = useState(false);
  const [pmMsg, setPmMsg] = useState<{ id: number; ok: boolean; msg: string } | null>(null);
  const [expandedProvider, setExpandedProvider] = useState<string | null>(null);

  const fetchCreds = () => {
    setLoading(true);
    fetch('/api/admin/credentials', { credentials: 'include' })
      .then((r) => r.json())
      .then((d) => setProviders((d as { providers: ProviderCred[] }).providers ?? []))
      .finally(() => setLoading(false));
  };

  const fetchPaymentMethods = () => {
    setPmLoading(true);
    fetch('/api/payment/methods', { credentials: 'include' })
      .then((r) => r.json())
      .then((d) => setPaymentMethods((d as { methods: PaymentMethodRow[] }).methods ?? []))
      .finally(() => setPmLoading(false));
  };

  useEffect(() => { fetchCreds(); fetchPaymentMethods(); }, []);

  const testProvider = async (provider: string) => {
    setTesting(provider);
    setTestResults((prev) => ({ ...prev, [provider]: { ok: false, message: 'Testing…' } }));
    try {
      const res = await fetch('/api/admin/credentials/test', {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider }),
      });
      const d = await res.json() as { ok: boolean; message: string };
      setTestResults((prev) => ({ ...prev, [provider]: d }));
    } catch {
      setTestResults((prev) => ({ ...prev, [provider]: { ok: false, message: 'Network error.' } }));
    } finally {
      setTesting(null);
    }
  };

  const togglePaymentMethod = async (id: number, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    setPmMsg(null);
    try {
      const res = await fetch('/api/payment/methods', {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      });
      const d = await res.json() as { ok?: boolean; error?: string };
      if (d.ok) {
        setPaymentMethods((prev) => prev.map((m) => m.id === id ? { ...m, status: newStatus } : m));
        setPmMsg({ id, ok: true, msg: `Method ${newStatus === 'active' ? 'activated' : 'deactivated'}.` });
      } else {
        setPmMsg({ id, ok: false, msg: d.error ?? 'Failed.' });
      }
    } catch {
      setPmMsg({ id, ok: false, msg: 'Network error.' });
    }
  };

  // Per-provider integration guides
  const PROVIDER_GUIDES: Record<string, {
    contractUrl: string;
    docsUrl: string;
    steps: string[];
    secrets: string[];
    webhookUrl?: string;
  }> = {
    PP: {
      contractUrl: 'https://pragmaticplay.com/contact/',
      docsUrl: 'https://developer.pragmaticplay.com/documentation/game-launch',
      secrets: ['PP_OPERATOR_ID', 'PP_SECRET_KEY'],
      steps: [
        'Contact Pragmatic Play at pragmaticplay.com/contact to sign an operator agreement',
        'Receive your Operator ID and Secret Key from your account manager',
        'Add PP_OPERATOR_ID and PP_SECRET_KEY in Settings → Secrets',
        'Click "Test Connection" to verify — real-money mode activates automatically',
      ],
    },
    JILI: {
      contractUrl: 'https://jili.com/contact',
      docsUrl: 'https://jili.com/developer',
      secrets: ['JILI_OPERATOR_ID', 'JILI_SECRET_KEY'],
      steps: [
        'Contact JILI via jili.com/contact or through your regional distributor',
        'Sign the operator agreement and receive your Operator ID and Secret Key',
        'Add JILI_OPERATOR_ID and JILI_SECRET_KEY in Settings → Secrets',
        'Click "Test Connection" to verify — real-money mode activates automatically',
      ],
    },
    IGT: {
      contractUrl: 'https://www.igt.com/contact-us',
      docsUrl: 'https://developer.igt.com/gaming',
      secrets: ['IGT_OPERATOR_ID', 'IGT_API_KEY'],
      steps: [
        'Contact IGT at igt.com/contact-us to sign an operator agreement',
        'Receive your Operator ID and API Key from your IGT account manager',
        'Add IGT_OPERATOR_ID and IGT_API_KEY in Settings → Secrets',
        'Click "Test Connection" to verify — real-money mode activates automatically',
      ],
    },
    PG: {
      contractUrl: 'https://pgsoft.com/contact',
      docsUrl: 'https://developer.pgsoft.com',
      secrets: ['PG_OPERATOR_ID', 'PG_SECRET_KEY'],
      steps: [
        'Contact PG Soft at pgsoft.com/contact to sign an operator agreement',
        'Receive your Operator ID and Secret Key from your account manager',
        'Add PG_OPERATOR_ID and PG_SECRET_KEY in Settings → Secrets',
        'Click "Test Connection" to verify — real-money mode activates automatically',
      ],
    },
  };

  const PAYMENT_GUIDES: Record<string, {
    steps: string[];
    secrets: string[];
    webhookUrl: string;
    docsUrl: string;
  }> = {
    usdt: {
      docsUrl: 'https://nowpayments.io',
      webhookUrl: 'https://777clubbet.win/api/webhooks/usdt',
      secrets: ['USDT_WEBHOOK_SECRET'],
      steps: [
        'Set up a USDT TRC-20 receiving wallet address (e.g. via TronLink or exchange)',
        'Configure the wallet address in the payment method config below',
        'Sign up for a blockchain monitoring service (e.g. NOWPayments, CoinPayments)',
        'Set webhook URL to: https://777clubbet.win/api/webhooks/usdt',
        'Add USDT_WEBHOOK_SECRET in Settings → Secrets (shared secret from your monitoring service)',
        'Activate the USDT method using the toggle below',
      ],
    },
    binance: {
      docsUrl: 'https://merchant.binance.com',
      webhookUrl: 'https://777clubbet.win/api/webhooks/binance',
      secrets: ['BINANCE_API_KEY', 'BINANCE_SECRET_KEY'],
      steps: [
        'Create a Binance Pay merchant account at merchant.binance.com',
        'Complete KYB (Know Your Business) verification',
        'Create a REST API app and get your API Key and Secret Key',
        'Set webhook URL to: https://777clubbet.win/api/webhooks/binance',
        'Add BINANCE_API_KEY and BINANCE_SECRET_KEY in Settings → Secrets',
        'Activate the Binance method using the toggle below',
      ],
    },
    paypal: {
      docsUrl: 'https://developer.paypal.com',
      webhookUrl: 'https://777clubbet.win/api/webhooks/paypal',
      secrets: ['PAYPAL_CLIENT_ID', 'PAYPAL_CLIENT_SECRET', 'PAYPAL_WEBHOOK_ID'],
      steps: [
        'Create a PayPal Business account at paypal.com/business',
        'Create a REST API app at developer.paypal.com/dashboard/applications',
        'Get your Client ID and Client Secret from the app dashboard',
        'Add a webhook for event PAYMENT.CAPTURE.COMPLETED',
        'Set webhook URL to: https://777clubbet.win/api/webhooks/paypal',
        'Copy the Webhook ID from PayPal dashboard',
        'Add PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET, PAYPAL_WEBHOOK_ID in Settings → Secrets',
        'Activate the PayPal method using the toggle below',
      ],
    },
    applepay: {
      docsUrl: 'https://developer.apple.com/apple-pay/',
      webhookUrl: '',
      secrets: ['APPLE_PAY_MERCHANT_ID', 'APPLE_PAY_CERT'],
      steps: [
        'Enroll in the Apple Developer Program at developer.apple.com',
        'Register your merchant ID at developer.apple.com/apple-pay',
        'Generate and download your Apple Pay merchant certificate',
        'Add APPLE_PAY_MERCHANT_ID and APPLE_PAY_CERT in Settings → Secrets',
        'Activate the Apple Pay method using the toggle below',
      ],
    },
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 size={20} className="animate-spin text-[hsl(var(--primary))]" />
      </div>
    );
  }

  const allReady = providers.every((p) => p.ready);
  const readyCount = providers.filter((p) => p.ready).length;

  return (
    <div className="flex flex-col gap-4">

      {/* ── Summary banner ─────────────────────────────────────────────────── */}
      <div className={`flex items-center justify-between px-4 py-3 rounded-xl border ${
        allReady
          ? 'bg-[hsl(var(--success))]/8 border-[hsl(var(--success))]/30'
          : readyCount > 0
          ? 'bg-[hsl(var(--warning))]/8 border-[hsl(var(--warning))]/30'
          : 'bg-[hsl(var(--muted))]/40 border-[hsl(var(--border))]'
      }`}>
        <div className="flex items-center gap-2">
          <Key size={14} className={allReady ? 'text-[hsl(var(--success))]' : 'text-[hsl(var(--warning))]'} />
          <div>
            <p className="text-xs font-bold text-foreground">
              {readyCount}/{providers.length} game providers ready for real-money
            </p>
            <p className="text-[10px] text-[hsl(var(--muted-foreground))]">
              {allReady ? 'All providers active — real-money mode enabled' : 'Add secrets in Settings → Secrets to activate each provider'}
            </p>
          </div>
        </div>
        <button onClick={() => { fetchCreds(); fetchPaymentMethods(); }} className="text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))] transition-colors">
          <RefreshCw size={13} />
        </button>
      </div>

      {/* ── Section: Game Providers ─────────────────────────────────────────── */}
      <div>
        <p className="text-[10px] font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-widest mb-2 px-1">Game Providers</p>
        <div className="flex flex-col gap-2">
          {providers.map((p) => {
            const result = testResults[p.provider];
            const isTesting = testing === p.provider;
            const guide = PROVIDER_GUIDES[p.provider];
            const isExpanded = expandedProvider === p.provider;
            return (
              <div key={p.provider} className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl overflow-hidden">
                <button
                  onClick={() => setExpandedProvider(isExpanded ? null : p.provider)}
                  className="w-full px-4 py-3 border-b border-[hsl(var(--border))] flex items-center justify-between text-left"
                >
                  <div>
                    <p className="text-xs font-bold text-foreground">{p.label}</p>
                    <p className="text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-widest">{p.provider}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      p.ready
                        ? 'text-[hsl(var(--success))] bg-[hsl(var(--success))]/10'
                        : 'text-[hsl(var(--warning))] bg-[hsl(var(--warning))]/10'
                    }`}>
                      {p.ready ? '● Real Money' : '○ Demo Mode'}
                    </span>
                    <ChevronRight size={12} className={`text-[hsl(var(--muted-foreground))] transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                  </div>
                </button>
                <div className="px-4 py-3 flex flex-col gap-2">
                  {/* Secret key status */}
                  <div className="flex flex-col gap-1.5">
                    {p.secrets.map((s) => (
                      <div key={s.name} className="flex items-center gap-2">
                        {s.set
                          ? <CheckCircle size={11} className="text-[hsl(var(--success))] shrink-0" />
                          : <XCircle size={11} className="text-[hsl(var(--muted-foreground))]/50 shrink-0" />
                        }
                        <span className={`text-[10px] font-mono ${s.set ? 'text-foreground' : 'text-[hsl(var(--muted-foreground))]'}`}>
                          {s.name}
                        </span>
                        <span className={`text-[9px] font-bold ${s.set ? 'text-[hsl(var(--success))]' : 'text-[hsl(var(--muted-foreground))]'}`}>
                          {s.set ? 'SET' : 'MISSING'}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Test connection */}
                  <div className="flex items-center gap-2 mt-1">
                    <button
                      onClick={() => testProvider(p.provider)}
                      disabled={isTesting || !p.ready}
                      className="flex items-center gap-1.5 text-[10px] font-bold px-3 py-1.5 rounded-lg bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] hover:bg-[hsl(var(--primary))]/20 disabled:opacity-40 transition-all"
                    >
                      {isTesting ? <Loader2 size={10} className="animate-spin" /> : <Zap size={10} />}
                      Test Connection
                    </button>
                    {!p.ready && (
                      <p className="text-[10px] text-[hsl(var(--muted-foreground))]">Add missing secrets first</p>
                    )}
                  </div>

                  {result && (
                    <div className={`flex items-start gap-2 rounded-lg px-3 py-2 ${result.ok ? 'bg-[hsl(var(--success))]/8 text-[hsl(var(--success))]' : 'bg-[hsl(var(--destructive))]/8 text-[hsl(var(--destructive))]'}`}>
                      {result.ok ? <CheckCircle size={11} className="mt-0.5 shrink-0" /> : <AlertCircle size={11} className="mt-0.5 shrink-0" />}
                      <p className="text-[10px] leading-relaxed">{result.message}</p>
                    </div>
                  )}

                  {/* Expanded activation guide */}
                  {isExpanded && guide && (
                    <div className="mt-2 border-t border-[hsl(var(--border))] pt-3 flex flex-col gap-2">
                      <p className="text-[10px] font-bold text-foreground uppercase tracking-widest">Activation Steps</p>
                      <ol className="flex flex-col gap-1.5">
                        {guide.steps.map((step, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-[9px] font-black text-[hsl(var(--primary))] bg-[hsl(var(--primary))]/10 rounded-full w-4 h-4 flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                            <p className="text-[10px] text-[hsl(var(--muted-foreground))] leading-relaxed">{step}</p>
                          </li>
                        ))}
                      </ol>
                      <div className="flex gap-2 mt-1">
                        <a href={guide.contractUrl} target="_blank" rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] text-[hsl(var(--primary))] hover:underline">
                          <ExternalLink size={9} /> Contact Provider
                        </a>
                        <a href={guide.docsUrl} target="_blank" rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] text-[hsl(var(--primary))] hover:underline">
                          <ExternalLink size={9} /> API Docs
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Section: Payment Methods ────────────────────────────────────────── */}
      <div>
        <p className="text-[10px] font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-widest mb-2 px-1">Payment Methods</p>
        {pmLoading ? (
          <div className="flex justify-center py-4"><Loader2 size={16} className="animate-spin text-[hsl(var(--primary))]" /></div>
        ) : (
          <div className="flex flex-col gap-2">
            {paymentMethods.map((pm) => {
              const guide = PAYMENT_GUIDES[pm.provider];
              const isExpanded = expandedProvider === `pm_${pm.provider}`;
              const isActive = pm.status === 'active';
              return (
                <div key={pm.id} className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl overflow-hidden">
                  <button
                    onClick={() => setExpandedProvider(isExpanded ? null : `pm_${pm.provider}`)}
                    className="w-full px-4 py-3 border-b border-[hsl(var(--border))] flex items-center justify-between text-left"
                  >
                    <div>
                      <p className="text-xs font-bold text-foreground">{pm.label}</p>
                      <p className="text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-widest">{pm.provider}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        isActive
                          ? 'text-[hsl(var(--success))] bg-[hsl(var(--success))]/10'
                          : pm.status === 'inactive'
                          ? 'text-[hsl(var(--destructive))] bg-[hsl(var(--destructive))]/10'
                          : 'text-[hsl(var(--warning))] bg-[hsl(var(--warning))]/10'
                      }`}>
                        {isActive ? '● Active' : pm.status === 'inactive' ? '○ Inactive' : '○ Setup Pending'}
                      </span>
                      <ChevronRight size={12} className={`text-[hsl(var(--muted-foreground))] transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                    </div>
                  </button>
                  <div className="px-4 py-3 flex flex-col gap-2">
                    {/* Toggle active/inactive */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => togglePaymentMethod(pm.id, pm.status)}
                        className={`flex items-center gap-1.5 text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all ${
                          isActive
                            ? 'bg-[hsl(var(--destructive))]/10 text-[hsl(var(--destructive))] hover:bg-[hsl(var(--destructive))]/20'
                            : 'bg-[hsl(var(--success))]/10 text-[hsl(var(--success))] hover:bg-[hsl(var(--success))]/20'
                        }`}
                      >
                        {isActive ? <XCircle size={10} /> : <CheckCircle size={10} />}
                        {isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <p className="text-[10px] text-[hsl(var(--muted-foreground))]">
                        Min deposit: ${pm.minDeposit} · Min withdrawal: ${pm.minWithdrawal}
                      </p>
                    </div>

                    {pmMsg?.id === pm.id && (
                      <div className={`flex items-center gap-2 rounded-lg px-3 py-2 ${pmMsg.ok ? 'bg-[hsl(var(--success))]/8 text-[hsl(var(--success))]' : 'bg-[hsl(var(--destructive))]/8 text-[hsl(var(--destructive))]'}`}>
                        {pmMsg.ok ? <CheckCircle size={11} /> : <AlertCircle size={11} />}
                        <p className="text-[10px]">{pmMsg.msg}</p>
                      </div>
                    )}

                    {/* Expanded setup guide */}
                    {isExpanded && guide && (
                      <div className="mt-2 border-t border-[hsl(var(--border))] pt-3 flex flex-col gap-2">
                        <p className="text-[10px] font-bold text-foreground uppercase tracking-widest">Setup Steps</p>
                        <ol className="flex flex-col gap-1.5">
                          {guide.steps.map((step, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-[9px] font-black text-[hsl(var(--primary))] bg-[hsl(var(--primary))]/10 rounded-full w-4 h-4 flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                              <p className="text-[10px] text-[hsl(var(--muted-foreground))] leading-relaxed">{step}</p>
                            </li>
                          ))}
                        </ol>
                        {guide.webhookUrl && (
                          <div className="flex items-center gap-2 bg-[hsl(var(--muted))]/30 rounded-lg px-3 py-2 mt-1">
                            <Hash size={10} className="text-[hsl(var(--primary))] shrink-0" />
                            <div>
                              <p className="text-[9px] text-[hsl(var(--muted-foreground))] uppercase tracking-widest">Webhook URL</p>
                              <p className="text-[10px] font-mono text-foreground break-all">{guide.webhookUrl}</p>
                            </div>
                          </div>
                        )}
                        {guide.secrets.length > 0 && (
                          <div className="flex flex-col gap-1">
                            <p className="text-[9px] text-[hsl(var(--muted-foreground))] uppercase tracking-widest">Required Secrets</p>
                            {guide.secrets.map((s) => (
                              <p key={s} className="text-[10px] font-mono text-[hsl(var(--muted-foreground))]">→ {s}</p>
                            ))}
                          </div>
                        )}
                        <a href={guide.docsUrl} target="_blank" rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] text-[hsl(var(--primary))] hover:underline mt-1">
                          <ExternalLink size={9} /> Provider Docs
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Legal reminder ──────────────────────────────────────────────────── */}
      <div className="flex items-start gap-3 bg-[hsl(var(--muted))]/30 border border-[hsl(var(--border))] rounded-xl px-4 py-3">
        <Shield size={13} className="text-[hsl(var(--warning))] mt-0.5 shrink-0" />
        <div>
          <p className="text-[10px] font-bold text-foreground mb-1">Legal Requirements</p>
          <p className="text-[10px] text-[hsl(var(--muted-foreground))] leading-relaxed">
            Real-money operations require a valid gambling license in your jurisdiction, AML/KYC compliance, and signed operator agreements with each game provider. Do not activate real-money mode until all legal requirements are met.
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function AdminPage() {
  const { session, isPending } = useSession();
  const navigate = useNavigate();
  const [data, setData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [gameToggles, setGameToggles] = useState<Record<string, boolean>>(
    Object.fromEntries(GAME_CATALOG.map((g) => [g.id, g.enabled]))
  );
  const [fullTxList, setFullTxList] = useState<FullAdminTx[]>([]);
  const [txFilter, setTxFilter] = useState<{ type: string; status: string; method: string }>({ type: '', status: '', method: '' });
  const [txLoading, setTxLoading] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodRow[]>([]);
  const [pmLoading, setPmLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [actionMsg, setActionMsg] = useState<{ id: number; ok: boolean; msg: string } | null>(null);

  const user = session?.user;
  const isAdmin = (user as { isAdmin?: boolean | null } | undefined)?.isAdmin ?? false;

  // Auth guard — redirect non-logged-in users
  useEffect(() => {
    if (!isPending && !user) navigate('/login?next=/admin');
  }, [isPending, user, navigate]);

  const fetchData = () => {
    setLoading(true);
    setError('');
    fetch('/api/admin/stats', { credentials: 'include' })
      .then((r) => {
        if (r.status === 403) throw new Error('Access denied — admin only');
        if (!r.ok) throw new Error('Failed to load admin data');
        return r.json() as Promise<AdminData>;
      })
      .then((d) => { setData(d); setLoading(false); })
      .catch((e: Error) => { setError(e.message); setLoading(false); });
  };

  useEffect(() => {
    if (user) fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Fetch full transaction list when transactions tab is active
  useEffect(() => {
    if (activeTab !== 'transactions' || !isAdmin) return;
    setTxLoading(true);
    const params = new URLSearchParams();
    if (txFilter.type) params.set('type', txFilter.type);
    if (txFilter.status) params.set('status', txFilter.status);
    if (txFilter.method) params.set('method', txFilter.method);
    fetch(`/api/admin/transactions?${params.toString()}`, { credentials: 'include' })
      .then((r) => r.json())
      .then((d) => setFullTxList((d as { transactions: FullAdminTx[] }).transactions ?? []))
      .finally(() => setTxLoading(false));
  }, [activeTab, isAdmin, txFilter]);

  // Fetch payment methods when payments tab is active
  useEffect(() => {
    if (activeTab !== 'payments' || !isAdmin) return;
    setPmLoading(true);
    fetch('/api/payment/methods')
      .then((r) => r.json())
      .then((d) => setPaymentMethods((d as { methods: PaymentMethodRow[] }).methods ?? []))
      .finally(() => setPmLoading(false));
  }, [activeTab, isAdmin]);

  const handleApprove = async (txId: number) => {
    setActionLoading(txId);
    setActionMsg(null);
    try {
      const res = await fetch(`/api/admin/transactions/${txId}/approve`, {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const d = await res.json() as { message?: string; error?: string };
      setActionMsg({ id: txId, ok: res.ok, msg: d.message ?? d.error ?? '' });
      if (res.ok) {
        setFullTxList((prev) => prev.map((t) => t.id === txId ? { ...t, status: 'completed' } : t));
        fetchData();
      }
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (txId: number) => {
    setActionLoading(txId);
    setActionMsg(null);
    try {
      const res = await fetch(`/api/admin/transactions/${txId}/reject`, {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note: 'Rejected by admin.' }),
      });
      const d = await res.json() as { message?: string; error?: string };
      setActionMsg({ id: txId, ok: res.ok, msg: d.message ?? d.error ?? '' });
      if (res.ok) {
        setFullTxList((prev) => prev.map((t) => t.id === txId ? { ...t, status: 'rejected' } : t));
        fetchData();
      }
    } finally {
      setActionLoading(null);
    }
  };

  const handleSetMethodStatus = async (provider: string, status: string) => {
    await fetch('/api/payment/methods', {
      method: 'POST', credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider, status }),
    });
    setPaymentMethods((prev) => prev.map((m) => m.provider === provider ? { ...m, status } : m));
  };

  const toggleGame = (id: string) => {
    setGameToggles((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const tabs: { id: AdminTab; label: string; icon: React.ElementType }[] = [
    { id: 'dashboard',    label: admin.tabs.dashboard,    icon: BarChart3 },
    { id: 'users',        label: admin.tabs.users,        icon: Users },
    { id: 'games',        label: admin.tabs.games,        icon: Gamepad2 },
    { id: 'transactions', label: admin.tabs.transactions, icon: DollarSign },
    { id: 'payments',     label: 'Payments',              icon: CreditCard },
    { id: 'sessions',     label: 'Sessions',              icon: Hash },
    { id: 'settings',     label: admin.tabs.settings,     icon: Settings },
  ];

  if (isPending || (!data && loading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[hsl(var(--background))]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[hsl(var(--primary))] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-[hsl(var(--muted-foreground))]">{admin.loading}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[hsl(var(--background))] px-6">
        <div className="text-center max-w-sm">
          <AlertCircle size={40} className="text-[hsl(var(--destructive))] mx-auto mb-4" />
          <p className="text-lg font-bold text-foreground mb-1">{admin.error.heading}</p>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mb-6">{error}</p>
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-[hsl(var(--primary))] hover:underline">
            <Home size={14} /> {admin.error.backHome}
          </Link>
        </div>
      </div>
    );
  }

  const stats = data?.stats;
  const netRevenue = stats
    ? (Number(stats.totalDeposited) - Number(stats.totalWithdrawn)).toFixed(2)
    : '0.00';

  return (
    <>
      <Helmet>
        <title>{admin.meta.title}</title>
        <meta name="description" content={admin.meta.description} />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <h1 className="sr-only">GoldBet Casino Admin Panel</h1>

      <main className="min-h-screen bg-[hsl(var(--background))] pb-24">

        {/* ── Top bar ─────────────────────────────────────────────── */}
        <div className="sticky top-16 z-10 bg-[hsl(var(--card))]/95 backdrop-blur-sm border-b border-[hsl(var(--border))]">
          <div className="max-w-4xl mx-auto px-4 flex items-center justify-between h-12">
            <div className="flex items-center gap-2">
              <Shield size={14} className="text-[hsl(var(--primary))]" />
              <span className="text-xs font-black text-[hsl(var(--primary))] uppercase tracking-widest">{admin.header.label}</span>
            </div>
            <button
              onClick={fetchData}
              className="flex items-center gap-1.5 text-[10px] text-[hsl(var(--muted-foreground))] hover:text-foreground transition-colors"
            >
              <RefreshCw size={11} />
              {admin.header.refresh}
            </button>
          </div>

          {/* Tab bar */}
          <div className="max-w-4xl mx-auto px-4 flex gap-1 overflow-x-auto pb-0 scrollbar-none">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-1.5 px-3 py-2.5 text-[10px] font-bold uppercase tracking-widest whitespace-nowrap transition-colors relative shrink-0 ${
                  activeTab === id
                    ? 'text-[hsl(var(--primary))]'
                    : 'text-[hsl(var(--muted-foreground))] hover:text-foreground'
                }`}
              >
                <Icon size={12} />
                {label}
                {activeTab === id && (
                  <motion.div
                    layoutId="admin-tab-indicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[hsl(var(--primary))]"
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 pt-5">

          {/* ── Dashboard tab ─────────────────────────────────────── */}
          {activeTab === 'dashboard' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col gap-5"
            >
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {/* KPI: Total Players */}
                <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-4">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3 bg-[hsl(var(--primary))]/15 text-[hsl(var(--primary))]"><Users size={16} /></div>
                  <p className="text-2xl font-black text-foreground">{stats?.totalUsers ?? 0}</p>
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">{admin.kpis.totalPlayers}</p>
                </div>
                {/* KPI: Total Deposited */}
                <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-4">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3 bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]"><TrendingDown size={16} /></div>
                  <p className="text-2xl font-black text-foreground">${Number(stats?.totalDeposited ?? 0).toFixed(2)}</p>
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">{admin.kpis.totalDeposited}</p>
                </div>
                {/* KPI: Total Withdrawn */}
                <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-4">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3 bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]"><TrendingUp size={16} /></div>
                  <p className="text-2xl font-black text-foreground">${Number(stats?.totalWithdrawn ?? 0).toFixed(2)}</p>
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">{admin.kpis.totalWithdrawn}</p>
                </div>
                {/* KPI: Net Revenue */}
                <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-4">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3 bg-[hsl(var(--primary))]/15 text-[hsl(var(--primary))]"><DollarSign size={16} /></div>
                  <p className="text-2xl font-black text-foreground">${netRevenue}</p>
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">{admin.kpis.netRevenue}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* KPI: Pending Transactions */}
                <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-4">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3 bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]"><Clock size={16} /></div>
                  <p className="text-2xl font-black text-foreground">{stats?.pendingTransactions ?? 0}</p>
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">{admin.kpis.pendingTransactions}</p>
                  <p className="text-[10px] text-[hsl(var(--muted-foreground))]/60 mt-0.5">{admin.kpis.pendingTransactionsSub}</p>
                </div>
                {/* KPI: Active Games */}
                <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-4">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3 bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]"><Gamepad2 size={16} /></div>
                  <p className="text-2xl font-black text-foreground">{GAME_CATALOG.filter((g) => gameToggles[g.id]).length}</p>
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">{admin.kpis.activeGames}</p>
                  <p className="text-[10px] text-[hsl(var(--muted-foreground))]/60 mt-0.5">of {GAME_CATALOG.length} total</p>
                </div>
              </div>

              {/* Recent activity */}
              <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-[hsl(var(--border))] flex items-center justify-between">
                  <p className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-widest">{admin.dashboard.recentHeading}</p>
                  <button onClick={() => setActiveTab('transactions')} className="text-[10px] text-[hsl(var(--primary))] flex items-center gap-1">
                    {admin.dashboard.viewAll} <ChevronRight size={10} />
                  </button>
                </div>
                <div className="divide-y divide-[hsl(var(--border))]">
                  {data?.recentTransactions.slice(0, 5).map((tx) => {
                    const isCredit = tx.type === 'deposit' || tx.type === 'bonus';
                    return (
                      <div key={tx.id} className="flex items-center gap-3 px-4 py-3">
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                          isCredit ? 'bg-[hsl(var(--success))]/15' : 'bg-[hsl(var(--destructive))]/15'
                        }`}>
                          {isCredit
                            ? <ArrowDownLeft size={12} className="text-[hsl(var(--success))]" />
                            : <ArrowUpRight size={12} className="text-[hsl(var(--destructive))]" />
                          }
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-foreground capitalize">{tx.type}</p>
                          <p className="text-[10px] text-[hsl(var(--muted-foreground))] truncate">
                            {tx.userId.slice(0, 8).toUpperCase()} · {tx.createdAt ? new Date(tx.createdAt).toLocaleDateString() : '—'}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className={`text-xs font-bold ${isCredit ? 'text-[hsl(var(--success))]' : 'text-[hsl(var(--destructive))]'}`}>
                            {isCredit ? '+' : '-'}${Number(tx.amount).toFixed(2)}
                          </p>
                          <p className={`text-[10px] capitalize ${
                            tx.status === 'completed' ? 'text-[hsl(var(--success))]' :
                            tx.status === 'failed'    ? 'text-[hsl(var(--destructive))]' :
                            'text-[hsl(var(--warning))]'
                          }`}>{tx.status}</p>
                        </div>
                      </div>
                    );
                  })}
                  {(!data?.recentTransactions.length) && (
                    <p className="text-center text-xs text-[hsl(var(--muted-foreground))] py-8">{admin.dashboard.empty}</p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* ── Users tab ─────────────────────────────────────────── */}
          {activeTab === 'users' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
              <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-[hsl(var(--border))] flex items-center justify-between">
                  <p className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-widest">
                    Registered Players ({data?.recentUsers.length ?? 0})
                  </p>
                </div>
                <div className="divide-y divide-[hsl(var(--border))]">
                  {data?.recentUsers.map((u) => (
                    <div key={u.id} className="flex items-center gap-3 px-4 py-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[hsl(var(--primary))]/40 to-[hsl(var(--accent))]/40 flex items-center justify-center text-xs font-black text-[hsl(var(--primary))] shrink-0">
                        {(u.name ?? u.email).slice(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate">{u.name ?? admin.users.noName}</p>
                        <p className="text-[10px] text-[hsl(var(--muted-foreground))] truncate">{u.email}</p>
                      </div>
                      <div className="text-right shrink-0">
                        {u.isAdmin && (
                          <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-[hsl(var(--primary))]/15 text-[hsl(var(--primary))] uppercase">{admin.users.adminBadge}</span>
                        )}
                        <p className="text-[10px] text-[hsl(var(--muted-foreground))] mt-0.5">
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                        </p>
                      </div>
                    </div>
                  ))}
                  {(!data?.recentUsers.length) && (
                    <p className="text-center text-xs text-[hsl(var(--muted-foreground))] py-8">{admin.users.empty}</p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* ── Games tab ─────────────────────────────────────────── */}
          {activeTab === 'games' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
              <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-[hsl(var(--border))]">
                  <p className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-widest">
                    Game Catalog — {GAME_CATALOG.filter((g) => gameToggles[g.id]).length} active / {GAME_CATALOG.length} total
                  </p>
                </div>
                <div className="divide-y divide-[hsl(var(--border))]">
                  {GAME_CATALOG.map((game) => (
                    <div key={game.id} className="flex items-center gap-3 px-4 py-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate">{game.title}</p>
                        <p className="text-[10px] text-[hsl(var(--muted-foreground))]">
                          {game.provider} · {game.category}
                        </p>
                      </div>
                      <button
                        onClick={() => toggleGame(game.id)}
                        className={`flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full transition-all ${
                          gameToggles[game.id]
                            ? 'bg-[hsl(var(--success))]/15 text-[hsl(var(--success))]'
                            : 'bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]'
                        }`}
                      >
                        {gameToggles[game.id]
                          ? <><CheckCircle size={10} /> {admin.games.active}</>
                          : <><XCircle size={10} /> {admin.games.disabled}</>
                        }
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* ── Transactions tab ──────────────────────────────────── */}
          {activeTab === 'transactions' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col gap-3"
            >
              {/* Filters */}
              <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-3 flex flex-wrap gap-2">
                <div className="flex items-center gap-1.5">
                  <Filter size={11} className="text-[hsl(var(--muted-foreground))]" />
                  <span className="text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-widest">Filter</span>
                </div>
                {(['', 'deposit', 'withdrawal', 'bonus'] as const).map((t) => (
                  <button key={t} onClick={() => setTxFilter((f) => ({ ...f, type: t }))}
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full transition-all ${txFilter.type === t ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]' : 'bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]'}`}>
                    {t || 'All Types'}
                  </button>
                ))}
                {(['', 'pending', 'completed', 'rejected', 'failed'] as const).map((s) => (
                  <button key={s} onClick={() => setTxFilter((f) => ({ ...f, status: s }))}
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full transition-all ${txFilter.status === s ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]' : 'bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]'}`}>
                    {s || 'All Status'}
                  </button>
                ))}
              </div>

              {/* Transaction list */}
              <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-[hsl(var(--border))] flex items-center justify-between">
                  <p className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-widest">
                    Transactions ({fullTxList.length})
                  </p>
                  {txLoading && <Loader2 size={13} className="animate-spin text-[hsl(var(--muted-foreground))]" />}
                </div>
                <div className="divide-y divide-[hsl(var(--border))]">
                  {fullTxList.map((tx) => {
                    const isCredit = tx.type === 'deposit' || tx.type === 'bonus' || tx.type === 'referral_bonus';
                    const isPending = tx.status === 'pending';
                    const isActioning = actionLoading === tx.id;
                    return (
                      <div key={tx.id} className="px-4 py-3">
                        <div className="flex items-start gap-3">
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                            isCredit ? 'bg-[hsl(var(--success))]/15' : 'bg-[hsl(var(--destructive))]/15'
                          }`}>
                            {isCredit
                              ? <ArrowDownLeft size={12} className="text-[hsl(var(--success))]" />
                              : <ArrowUpRight size={12} className="text-[hsl(var(--destructive))]" />
                            }
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="text-xs font-semibold text-foreground capitalize">{tx.type.replace('_', ' ')}</p>
                              {tx.method && <span className="text-[9px] text-[hsl(var(--muted-foreground))] uppercase">{tx.method}</span>}
                              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                                tx.status === 'completed' ? 'bg-[hsl(var(--success))]/10 text-[hsl(var(--success))]' :
                                tx.status === 'pending'   ? 'bg-[hsl(var(--warning))]/10 text-[hsl(var(--warning))]' :
                                'bg-[hsl(var(--destructive))]/10 text-[hsl(var(--destructive))]'
                              }`}>{tx.status}</span>
                            </div>
                            <p className="text-[10px] text-[hsl(var(--muted-foreground))] truncate mt-0.5">
                              {tx.userEmail ?? tx.userId.slice(0, 8)} · #{tx.id} · {tx.createdAt ? new Date(tx.createdAt).toLocaleDateString() : '—'}
                            </p>
                            {tx.reference && <p className="text-[10px] text-[hsl(var(--muted-foreground))]/60 truncate">Ref: {tx.reference}</p>}
                          </div>
                          <div className="text-right shrink-0">
                            <p className={`text-xs font-black ${isCredit ? 'text-[hsl(var(--success))]' : 'text-[hsl(var(--destructive))]'}`}>
                              {isCredit ? '+' : '-'}${Number(tx.amount).toFixed(2)}
                            </p>
                          </div>
                        </div>
                        {/* Approve / Reject for pending deposits */}
                        {isPending && tx.type === 'deposit' && (
                          <div className="flex gap-2 mt-2 ml-10">
                            <button
                              onClick={() => handleApprove(tx.id)}
                              disabled={isActioning}
                              className="flex items-center gap-1 text-[10px] font-bold px-3 py-1.5 rounded-lg bg-[hsl(var(--success))]/15 text-[hsl(var(--success))] hover:bg-[hsl(var(--success))]/25 disabled:opacity-50 transition-all"
                            >
                              {isActioning ? <Loader2 size={10} className="animate-spin" /> : <CheckCircle size={10} />}
                              Approve
                            </button>
                            <button
                              onClick={() => handleReject(tx.id)}
                              disabled={isActioning}
                              className="flex items-center gap-1 text-[10px] font-bold px-3 py-1.5 rounded-lg bg-[hsl(var(--destructive))]/10 text-[hsl(var(--destructive))] hover:bg-[hsl(var(--destructive))]/20 disabled:opacity-50 transition-all"
                            >
                              {isActioning ? <Loader2 size={10} className="animate-spin" /> : <XCircle size={10} />}
                              Reject
                            </button>
                          </div>
                        )}
                        {/* Approve / Reject for pending withdrawals */}
                        {isPending && tx.type === 'withdrawal' && (
                          <div className="flex gap-2 mt-2 ml-10">
                            <button
                              onClick={() => handleApprove(tx.id)}
                              disabled={isActioning}
                              className="flex items-center gap-1 text-[10px] font-bold px-3 py-1.5 rounded-lg bg-[hsl(var(--success))]/15 text-[hsl(var(--success))] hover:bg-[hsl(var(--success))]/25 disabled:opacity-50 transition-all"
                            >
                              {isActioning ? <Loader2 size={10} className="animate-spin" /> : <CheckCircle size={10} />}
                              Release
                            </button>
                            <button
                              onClick={() => handleReject(tx.id)}
                              disabled={isActioning}
                              className="flex items-center gap-1 text-[10px] font-bold px-3 py-1.5 rounded-lg bg-[hsl(var(--destructive))]/10 text-[hsl(var(--destructive))] hover:bg-[hsl(var(--destructive))]/20 disabled:opacity-50 transition-all"
                            >
                              {isActioning ? <Loader2 size={10} className="animate-spin" /> : <XCircle size={10} />}
                              Refund & Reject
                            </button>
                          </div>
                        )}
                        {actionMsg?.id === tx.id && (
                          <p className={`text-[10px] mt-1.5 ml-10 ${actionMsg.ok ? 'text-[hsl(var(--success))]' : 'text-[hsl(var(--destructive))]'}`}>
                            {actionMsg.msg}
                          </p>
                        )}
                      </div>
                    );
                  })}
                  {!txLoading && fullTxList.length === 0 && (
                    <p className="text-center text-xs text-[hsl(var(--muted-foreground))] py-8">{admin.transactions.empty}</p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* ── Payments tab ──────────────────────────────────────── */}
          {activeTab === 'payments' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col gap-4"
            >
              {/* Seed button */}
              <div className="flex items-center justify-between bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl px-4 py-3">
                <div>
                  <p className="text-xs font-bold text-foreground">Payment Methods</p>
                  <p className="text-[10px] text-[hsl(var(--muted-foreground))]">Configure and activate each payment channel</p>
                </div>
                <button
                  onClick={async () => {
                    await fetch('/api/admin/seed-payment-methods', { method: 'POST', credentials: 'include' });
                    setPmLoading(true);
                    fetch('/api/payment/methods')
                      .then((r) => r.json())
                      .then((d) => setPaymentMethods((d as { methods: PaymentMethodRow[] }).methods ?? []))
                      .finally(() => setPmLoading(false));
                  }}
                  className="text-[10px] font-bold px-3 py-1.5 rounded-lg bg-[hsl(var(--primary))]/15 text-[hsl(var(--primary))] hover:bg-[hsl(var(--primary))]/25 transition-all"
                >
                  Seed Defaults
                </button>
              </div>

              {pmLoading ? (
                <div className="flex justify-center py-8"><Loader2 size={24} className="animate-spin text-[hsl(var(--primary))]" /></div>
              ) : (
                <div className="flex flex-col gap-3">
                  {paymentMethods.map((pm) => (
                    <div key={pm.provider} className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl overflow-hidden">
                      <div className="px-4 py-3 border-b border-[hsl(var(--border))] flex items-center justify-between">
                        <div>
                          <p className="text-xs font-bold text-foreground">{pm.label}</p>
                          <p className="text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-widest">{pm.provider}</p>
                        </div>
                        <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          pm.status === 'active' ? 'text-[hsl(var(--success))] bg-[hsl(var(--success))]/10' :
                          pm.status === 'inactive' ? 'text-[hsl(var(--destructive))] bg-[hsl(var(--destructive))]/10' :
                          'text-[hsl(var(--warning))] bg-[hsl(var(--warning))]/10'
                        }`}>
                          {pm.status === 'pending_setup' ? 'Pending Setup' : pm.status}
                        </span>
                      </div>
                      <div className="px-4 py-3 flex flex-col gap-2">
                        {pm.notes && (
                          <p className="text-[10px] text-[hsl(var(--muted-foreground))] leading-relaxed">{pm.notes}</p>
                        )}
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] text-[hsl(var(--muted-foreground))]">Min deposit: ${pm.minDeposit}</span>
                          <span className="text-[10px] text-[hsl(var(--muted-foreground))]">·</span>
                          <span className="text-[10px] text-[hsl(var(--muted-foreground))]">Min withdrawal: ${pm.minWithdrawal}</span>
                        </div>
                        <div className="flex gap-2 mt-1">
                          <button
                            onClick={() => handleSetMethodStatus(pm.provider, 'active')}
                            disabled={pm.status === 'active'}
                            className="text-[10px] font-bold px-3 py-1.5 rounded-lg bg-[hsl(var(--success))]/10 text-[hsl(var(--success))] hover:bg-[hsl(var(--success))]/20 disabled:opacity-40 transition-all"
                          >
                            <CheckCircle size={10} className="inline mr-1" />Activate
                          </button>
                          <button
                            onClick={() => handleSetMethodStatus(pm.provider, 'inactive')}
                            disabled={pm.status === 'inactive'}
                            className="text-[10px] font-bold px-3 py-1.5 rounded-lg bg-[hsl(var(--destructive))]/10 text-[hsl(var(--destructive))] hover:bg-[hsl(var(--destructive))]/20 disabled:opacity-40 transition-all"
                          >
                            <XCircle size={10} className="inline mr-1" />Deactivate
                          </button>
                          <button
                            onClick={() => handleSetMethodStatus(pm.provider, 'pending_setup')}
                            disabled={pm.status === 'pending_setup'}
                            className="text-[10px] font-bold px-3 py-1.5 rounded-lg bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--border))] disabled:opacity-40 transition-all"
                          >
                            Pending
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {paymentMethods.length === 0 && (
                    <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-6 text-center">
                      <CreditCard size={24} className="text-[hsl(var(--muted-foreground))]/30 mx-auto mb-2" />
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">No payment methods configured. Click "Seed Defaults" to initialize.</p>
                    </div>
                  )}
                </div>
              )}

              {/* Security notice */}
              <div className="flex items-start gap-3 bg-[hsl(var(--muted))]/30 border border-[hsl(var(--border))] rounded-xl px-4 py-3">
                <Shield size={13} className="text-[hsl(var(--primary))] mt-0.5 shrink-0" />
                <p className="text-[10px] text-[hsl(var(--muted-foreground))] leading-relaxed">
                  Secret API keys (Binance, PayPal, Apple Pay processor) must be stored in Settings → Secrets, never in this panel. Only non-secret operator config (wallet addresses, merchant IDs) is stored here.
                </p>
              </div>
            </motion.div>
          )}

          {/* ── Sessions tab ──────────────────────────────────────── */}
          {activeTab === 'sessions' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
              <GameSessionsTab />
            </motion.div>
          )}

          {/* ── Settings tab ──────────────────────────────────────── */}
          {activeTab === 'settings' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col gap-4"
            >
              {/* Provider credentials status — live from API */}
              <CredentialsPanel />

              {/* Site info */}
              <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-[hsl(var(--border))]">
                  <p className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-widest">{admin.settings.siteHeading}</p>
                </div>
                <div className="divide-y divide-[hsl(var(--border))]">
                  {[
                    { label: 'Site Name',       value: admin.settings.siteName },
                    { label: 'Min Deposit',      value: admin.settings.minDeposit },
                    { label: 'Min Withdrawal',   value: admin.settings.minWithdrawal },
                    { label: 'Deposit Methods',  value: admin.settings.depositMethods },
                    { label: 'Game Providers',   value: admin.settings.gameProviders },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex items-center justify-between px-4 py-3">
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">{label}</p>
                      <p className="text-xs font-semibold text-foreground">{value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick links */}
              <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-[hsl(var(--border))]">
                  <p className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-widest">{admin.settings.quickLinksHeading}</p>
                </div>
                <div className="divide-y divide-[hsl(var(--border))]">
                  {[
                    { label: 'Homepage',          href: '/' },
                    { label: 'Games Lobby',        href: '/games' },
                    { label: 'Wallet',             href: '/wallet' },
                    { label: 'Responsible Gaming', href: '/responsible-gaming' },
                  ].map(({ label, href }) => (
                    <Link
                      key={href}
                      to={href}
                      className="flex items-center justify-between px-4 py-3 hover:bg-[hsl(var(--muted))]/30 transition-colors"
                    >
                      <p className="text-xs font-semibold text-foreground">{label}</p>
                      <ChevronRight size={13} className="text-[hsl(var(--muted-foreground))]" />
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

        </div>
      </main>
    </>
  );
}
