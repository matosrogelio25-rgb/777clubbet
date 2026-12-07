import { wallet } from 'virtual:content';
import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion, AnimatePresence } from 'motion/react';
import {
  Wallet, ArrowDownCircle, ArrowUpCircle, Clock,
  CheckCircle, XCircle, Copy, Check, Loader2,
  AlertCircle, ChevronRight, RefreshCw, Shield,
  Info, ExternalLink, AlertTriangle,
} from 'lucide-react';
import { useSession } from '@/lib/auth/auth-client';

// ── Types ─────────────────────────────────────────────────────────────────────

interface Transaction {
  id: number;
  type: string;
  method: string | null;
  amount: string;
  status: string;
  reference: string | null;
  providerRef: string | null;
  note: string | null;
  createdAt: string;
}

interface WalletData {
  balance: string;
  transactions: Transaction[];
}

interface PaymentMethod {
  id: number;
  provider: string;
  label: string;
  status: string;
  minDeposit: string;
  minWithdrawal: string;
  maxDeposit: string | null;
  maxWithdrawal: string | null;
  notes: string | null;
  config?: string;
}

// ── Payment method definitions ────────────────────────────────────────────────

const METHOD_META: Record<string, {
  iconText: string;
  colorVar: string;
  depositInstructions: string;
  addressLabel: string;
  addressPlaceholder: string;
  refLabel: string;
  refPlaceholder: string;
  network?: string;
}> = {
  usdt: {
    iconText: '₮',
    colorVar: '--brand-usdt',
    depositInstructions: 'Send USDT via TRC-20 network to the operator wallet address below. Enter the exact amount and paste your transaction hash (TxID) as reference.',
    addressLabel: 'Your USDT TRC-20 Withdrawal Address',
    addressPlaceholder: 'T... (TRC-20 address)',
    refLabel: 'Transaction Hash (TxID)',
    refPlaceholder: 'Paste your TxID after sending',
    network: 'TRC-20',
  },
  binance: {
    iconText: '⬡',
    colorVar: '--brand-binance',
    depositInstructions: 'Send via Binance Pay to the operator Binance ID below. Include your player ID in the memo field. Paste your Binance order ID as reference.',
    addressLabel: 'Your Binance UID / Pay ID',
    addressPlaceholder: 'Your Binance UID',
    refLabel: 'Binance Order ID',
    refPlaceholder: 'Paste your Binance order ID',
  },
  paypal: {
    iconText: 'P',
    colorVar: '--brand-paypal',
    depositInstructions: 'Send via PayPal to the operator PayPal address below. Include your player username in the note. Paste your PayPal transaction ID as reference.',
    addressLabel: 'Your PayPal Email',
    addressPlaceholder: 'your@paypal.com',
    refLabel: 'PayPal Transaction ID',
    refPlaceholder: 'Paste your PayPal transaction ID',
  },
  applepay: {
    iconText: '',
    colorVar: '--brand-applepay',
    depositInstructions: 'Apple Pay deposits are processed via our secure payment processor. You will be redirected to complete the payment. Paste your payment confirmation code as reference.',
    addressLabel: 'Apple Pay is not available for withdrawals',
    addressPlaceholder: '',
    refLabel: 'Payment Confirmation Code',
    refPlaceholder: 'Paste your confirmation code',
  },
};

type Tab = 'overview' | 'deposit' | 'withdraw';

// ── Sub-components ────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string; icon: React.ReactNode }> = {
    completed: { label: 'Completed', cls: 'text-[hsl(var(--success))] bg-[hsl(var(--success))]/10', icon: <CheckCircle size={10} /> },
    pending:   { label: 'Pending',   cls: 'text-[hsl(var(--warning))] bg-[hsl(var(--warning))]/10', icon: <Clock size={10} /> },
    failed:    { label: 'Failed',    cls: 'text-[hsl(var(--destructive))] bg-[hsl(var(--destructive))]/10', icon: <XCircle size={10} /> },
    rejected:  { label: 'Rejected',  cls: 'text-[hsl(var(--destructive))] bg-[hsl(var(--destructive))]/10', icon: <XCircle size={10} /> },
  };
  const s = map[status] ?? map.pending;
  return (
    <span className={`inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${s.cls}`}>
      {s.icon}{s.label}
    </span>
  );
}

function MethodStatusBadge({ status }: { status: string }) {
  if (status === 'active') {
    return (
      <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full text-[hsl(var(--success))] bg-[hsl(var(--success))]/10">
        <CheckCircle size={9} /> Active
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full text-[hsl(var(--warning))] bg-[hsl(var(--warning))]/10">
      <Clock size={9} /> Pending Setup
    </span>
  );
}

function TxRow({ tx }: { tx: Transaction }) {
  const isCredit = ['deposit', 'bonus', 'referral_bonus'].includes(tx.type);
  const meta = tx.method ? METHOD_META[tx.method] : null;
  return (
    <div className="flex items-start gap-3 px-4 py-3 border-b border-[hsl(var(--border))] last:border-0">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
        isCredit ? 'bg-[hsl(var(--success))]/10 text-[hsl(var(--success))]' : 'bg-[hsl(var(--destructive))]/10 text-[hsl(var(--destructive))]'
      }`}>
        {isCredit ? <ArrowDownCircle size={16} /> : <ArrowUpCircle size={16} />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-xs font-semibold text-foreground capitalize">{tx.type.replace('_', ' ')}</p>
          {meta && <span className="text-[9px] text-[hsl(var(--muted-foreground))]">{meta.network ?? tx.method?.toUpperCase()}</span>}
          <StatusBadge status={tx.status} />
        </div>
        <p className="text-[10px] text-[hsl(var(--muted-foreground))] mt-0.5">
          #{tx.id} · {new Date(tx.createdAt).toLocaleString()}
        </p>
        {tx.reference && (
          <p className="text-[10px] text-[hsl(var(--muted-foreground))]/70 truncate mt-0.5">
            Ref: {tx.reference}
          </p>
        )}
        {tx.providerRef && (
          <p className="text-[10px] text-[hsl(var(--muted-foreground))]/70 truncate">
            TxID: {tx.providerRef}
          </p>
        )}
      </div>
      <div className="text-right shrink-0">
        <p className={`text-sm font-black ${isCredit ? 'text-[hsl(var(--success))]' : 'text-[hsl(var(--destructive))]'}`}>
          {isCredit ? '+' : '-'}${Number(tx.amount).toFixed(2)}
        </p>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function WalletPage() {
  const { session, isPending } = useSession();
  const navigate = useNavigate();

  const [walletData, setWalletData] = useState<WalletData | null>(null);
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('overview');

  // Deposit state
  const [depMethod, setDepMethod] = useState('usdt');
  const [depAmount, setDepAmount] = useState('');
  const [depRef, setDepRef] = useState('');
  const [depLoading, setDepLoading] = useState(false);
  const [depResult, setDepResult] = useState<{ ok: boolean; msg: string } | null>(null);

  // Withdrawal state
  const [wdMethod, setWdMethod] = useState('usdt');
  const [wdAmount, setWdAmount] = useState('');
  const [wdAddress, setWdAddress] = useState('');
  const [wdLoading, setWdLoading] = useState(false);
  const [wdResult, setWdResult] = useState<{ ok: boolean; msg: string } | null>(null);

  const [copied, setCopied] = useState('');
  const idempotencyRef = useRef<string>('');

  useEffect(() => {
    if (!isPending && !session?.user) navigate('/login');
  }, [session, isPending, navigate]);

  const fetchWallet = useCallback(() => {
    if (!session?.user) return;
    setLoading(true);
    Promise.all([
      fetch('/api/wallet', { credentials: 'include' }).then((r) => r.json()),
      fetch('/api/payment/methods').then((r) => r.json()),
    ])
      .then(([w, m]) => {
        setWalletData(w as WalletData);
        setMethods((m as { methods: PaymentMethod[] }).methods ?? []);
      })
      .finally(() => setLoading(false));
  }, [session]);

  useEffect(() => { fetchWallet(); }, [fetchWallet]);

  const copyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(''), 2000);
  };

  const getMethod = (provider: string) => methods.find((m) => m.provider === provider);

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDepLoading(true);
    setDepResult(null);
    if (!idempotencyRef.current) {
      idempotencyRef.current = `dep-${session?.user?.id}-${Date.now()}`;
    }
    try {
      const res = await fetch('/api/deposit', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: depAmount,
          method: depMethod,
          reference: depRef || undefined,
          idempotencyKey: idempotencyRef.current,
        }),
      });
      const data = await res.json() as { message?: string; error?: string };
      if (res.ok) {
        setDepResult({ ok: true, msg: data.message ?? 'Deposit submitted!' });
        setDepAmount('');
        setDepRef('');
        idempotencyRef.current = '';
        fetchWallet();
      } else {
        setDepResult({ ok: false, msg: data.error ?? 'Deposit failed.' });
      }
    } catch {
      setDepResult({ ok: false, msg: 'Network error. Please try again.' });
    } finally {
      setDepLoading(false);
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setWdLoading(true);
    setWdResult(null);
    if (!idempotencyRef.current) {
      idempotencyRef.current = `wd-${session?.user?.id}-${Date.now()}`;
    }
    try {
      const res = await fetch('/api/withdrawal', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: wdAmount,
          method: wdMethod,
          address: wdAddress || undefined,
          idempotencyKey: idempotencyRef.current,
        }),
      });
      const data = await res.json() as { message?: string; error?: string };
      if (res.ok) {
        setWdResult({ ok: true, msg: data.message ?? 'Withdrawal submitted!' });
        setWdAmount('');
        setWdAddress('');
        idempotencyRef.current = '';
        fetchWallet();
      } else {
        setWdResult({ ok: false, msg: data.error ?? 'Withdrawal failed.' });
      }
    } catch {
      setWdResult({ ok: false, msg: 'Network error. Please try again.' });
    } finally {
      setWdLoading(false);
    }
  };

  if (isPending || loading) {
    return (
      <div className="min-h-screen bg-[hsl(var(--background))] flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-[hsl(var(--primary))]" />
      </div>
    );
  }

  const balance = Number(walletData?.balance ?? 0);
  const balanceDisplay = balance.toFixed(2);
  const txList = walletData?.transactions ?? [];

  const activeDepMethod = getMethod(depMethod);
  const activeWdMethod = getMethod(wdMethod);

  const METHOD_TABS = ['usdt', 'binance', 'paypal', 'applepay'];

  return (
    <>
      <Helmet>
        <title>Wallet — Deposit & Withdraw | GoldBet Casino</title>
        <meta name="description" content="Manage your GoldBet Casino balance. Deposit and withdraw via USDT TRC-20, Binance Pay, PayPal, and Apple Pay. Minimum deposit $20." />
        <meta property="og:title" content="Wallet — Deposit & Withdraw | GoldBet Casino" />
        <meta property="og:description" content="Deposit and withdraw via USDT, Binance Pay, PayPal, and Apple Pay. Minimum $20." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://777clubbet.win/wallet" />
        <meta property="og:image" content="https://777clubbet.win/og-image.svg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://777clubbet.win/og-image.svg" />
        <meta name="robots" content="noindex, nofollow" />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          '@id': 'https://777clubbet.win/wallet#webpage',
          name: 'Wallet — GoldBet Casino',
          url: 'https://777clubbet.win/wallet',
          isPartOf: { '@id': 'https://777clubbet.win/#website' },
        }).replace(/</g, '\u003c')}</script>
      </Helmet>

      <main className="min-h-screen bg-[hsl(var(--background))] py-4 px-4 pb-24">
        <div className="max-w-xl mx-auto">
          <h1 className="sr-only">GoldBet Casino Wallet</h1>

          {/* ── Balance card ── */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden bg-[hsl(var(--card))] border border-[hsl(var(--primary))]/30 rounded-2xl p-6 mb-5"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-[hsl(var(--primary))]/8 via-transparent to-[hsl(var(--accent))]/5 pointer-events-none" />
            <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full bg-[hsl(var(--primary))]/6 blur-3xl pointer-events-none" />
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[hsl(var(--primary))]/15 flex items-center justify-center">
                    <Wallet size={15} className="text-[hsl(var(--primary))]" />
                  </div>
                  <p className="text-xs text-[hsl(var(--muted-foreground))] uppercase tracking-widest font-semibold">Available Balance</p>
                </div>
                <button
                  onClick={fetchWallet}
                  className="w-7 h-7 rounded-lg bg-[hsl(var(--muted))] flex items-center justify-center text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))] transition-colors"
                >
                  <RefreshCw size={12} />
                </button>
              </div>
              <p className="text-5xl font-black text-[hsl(var(--primary))] mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
                ${balanceDisplay}
              </p>
              <p className="text-xs text-[hsl(var(--muted-foreground))]">USD · GoldBet Casino Account</p>

              <div className="flex gap-2 mt-5">
                <button
                  onClick={() => setTab('deposit')}
                  className="flex-1 py-2.5 rounded-xl bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] text-xs font-black uppercase tracking-wider hover:opacity-90 transition-opacity"
                >
                  Deposit
                </button>
                <button
                  onClick={() => setTab('withdraw')}
                  className="flex-1 py-2.5 rounded-xl bg-[hsl(var(--muted))] text-foreground text-xs font-black uppercase tracking-wider hover:bg-[hsl(var(--border))] transition-colors"
                >
                  Withdraw
                </button>
              </div>
            </div>
          </motion.div>

          {/* ── Compliance notice ── */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="flex items-start gap-3 bg-[hsl(var(--muted))]/40 border border-[hsl(var(--border))] rounded-xl px-4 py-3 mb-5"
          >
            <Shield size={14} className="text-[hsl(var(--primary))] mt-0.5 shrink-0" />
            <p className="text-[10px] text-[hsl(var(--muted-foreground))] leading-relaxed">
              All transactions are subject to identity verification (KYC) and anti-money laundering (AML) controls as required by applicable regulations. Deposits are credited after admin confirmation. Withdrawals are processed within 24–48 hours.
            </p>
          </motion.div>

          {/* ── Tab bar ── */}
          <div className="flex gap-1 bg-[hsl(var(--muted))]/50 rounded-xl p-1 mb-5">
            {wallet.TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id as Tab)}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
                  tab === t.id
                    ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]'
                    : 'text-[hsl(var(--muted-foreground))] hover:text-foreground'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">

            {/* ── Overview tab ── */}
            {tab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                {/* Payment methods status */}
                <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl overflow-hidden mb-4">
                  <div className="px-4 py-3 border-b border-[hsl(var(--border))]">
                    <p className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-widest">Payment Methods</p>
                  </div>
                  <div className="divide-y divide-[hsl(var(--border))]">
                    {METHOD_TABS.map((provider) => {
                      const m = getMethod(provider);
                      const meta = METHOD_META[provider];
                      return (
                        <div key={provider} className="flex items-center justify-between px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-[hsl(var(--muted))] flex items-center justify-center text-sm font-black text-[hsl(var(--muted-foreground))]">
                              {meta?.iconText}
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-foreground">{m?.label ?? provider.toUpperCase()}</p>
                              <p className="text-[10px] text-[hsl(var(--muted-foreground))]">Min ${m?.minDeposit ?? '20.00'}</p>
                            </div>
                          </div>
                          <MethodStatusBadge status={m?.status ?? 'pending_setup'} />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Transaction history */}
                <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl overflow-hidden">
                  <div className="px-4 py-3 border-b border-[hsl(var(--border))] flex items-center justify-between">
                    <p className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-widest">Transaction History</p>
                    <span className="text-[10px] text-[hsl(var(--muted-foreground))]">{txList.length} records</span>
                  </div>
                  {txList.length === 0 ? (
                    <div className="px-4 py-10 text-center">
                      <Wallet size={28} className="text-[hsl(var(--muted-foreground))]/30 mx-auto mb-2" />
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">No transactions yet</p>
                    </div>
                  ) : (
                    txList.map((tx) => <TxRow key={tx.id} tx={tx} />)
                  )}
                </div>
              </motion.div>
            )}

            {/* ── Deposit tab ── */}
            {tab === 'deposit' && (
              <motion.div
                key="deposit"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col gap-4"
              >
                {/* Method selector */}
                <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl overflow-hidden">
                  <div className="px-4 py-3 border-b border-[hsl(var(--border))]">
                    <p className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-widest">Select Deposit Method</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 p-3">
                    {METHOD_TABS.map((provider) => {
                      const m = getMethod(provider);
                      const meta = METHOD_META[provider];
                      const isActive = m?.status === 'active';
                      return (
                        <button
                          key={provider}
                          onClick={() => isActive && setDepMethod(provider)}
                          disabled={!isActive}
                          className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${
                            depMethod === provider && isActive
                              ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/8'
                              : isActive
                              ? 'border-[hsl(var(--border))] hover:border-[hsl(var(--primary))]/40'
                              : 'border-[hsl(var(--border))]/50 opacity-50 cursor-not-allowed'
                          }`}
                        >
                          <span className="text-xl font-black text-[hsl(var(--muted-foreground))]">{meta?.iconText}</span>
                          <span className="text-[10px] font-bold text-foreground">{m?.label ?? provider.toUpperCase()}</span>
                          <MethodStatusBadge status={m?.status ?? 'pending_setup'} />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Deposit form */}
                {activeDepMethod?.status === 'active' ? (
                  <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl overflow-hidden">
                    <div className="px-4 py-3 border-b border-[hsl(var(--border))]">
                      <p className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-widest">
                        Deposit via {activeDepMethod.label}
                      </p>
                    </div>
                    <div className="p-4 flex flex-col gap-4">
                      {/* Instructions */}
                      <div className="flex items-start gap-2 bg-[hsl(var(--muted))]/40 rounded-xl p-3">
                        <Info size={13} className="text-[hsl(var(--primary))] mt-0.5 shrink-0" />
                        <p className="text-[10px] text-[hsl(var(--muted-foreground))] leading-relaxed">
                          {METHOD_META[depMethod]?.depositInstructions}
                        </p>
                      </div>

                      {/* Operator address from config */}
                      {(() => {
                        const parsed = activeDepMethod.config ? (JSON.parse(activeDepMethod.config) as Record<string, string>) : {};
                        const addr = parsed.address ?? parsed.walletAddress ?? parsed.merchantId;
                        if (!addr) return null;
                        return (
                          <div>
                            <p className="text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-widest mb-1.5">Operator Address</p>
                            <div className="flex items-center gap-2 bg-[hsl(var(--muted))]/60 rounded-xl px-3 py-2.5">
                              <p className="flex-1 text-xs font-mono text-foreground break-all">{addr}</p>
                              <button onClick={() => copyText(addr, 'opaddr')} className="shrink-0 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))] transition-colors">
                                {copied === 'opaddr' ? <Check size={14} className="text-[hsl(var(--success))]" /> : <Copy size={14} />}
                              </button>
                            </div>
                          </div>
                        );
                      })()}

                      <form onSubmit={handleDeposit} className="flex flex-col gap-3">
                        <div>
                          <label className="text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-widest mb-1.5 block">
                            Amount (USD) — Min ${activeDepMethod.minDeposit}
                          </label>
                          <input
                            type="number"
                            min={activeDepMethod.minDeposit}
                            step="0.01"
                            value={depAmount}
                            onChange={(e) => setDepAmount(e.target.value)}
                            placeholder={`Min $${activeDepMethod.minDeposit}`}
                            required
                            className="w-full bg-[hsl(var(--muted))]/60 border border-[hsl(var(--border))] rounded-xl px-3 py-2.5 text-sm text-foreground placeholder:text-[hsl(var(--muted-foreground))]/50 focus:outline-none focus:border-[hsl(var(--primary))]/60"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-widest mb-1.5 block">
                            {METHOD_META[depMethod]?.refLabel}
                          </label>
                          <input
                            type="text"
                            value={depRef}
                            onChange={(e) => setDepRef(e.target.value)}
                            placeholder={METHOD_META[depMethod]?.refPlaceholder}
                            className="w-full bg-[hsl(var(--muted))]/60 border border-[hsl(var(--border))] rounded-xl px-3 py-2.5 text-sm text-foreground placeholder:text-[hsl(var(--muted-foreground))]/50 focus:outline-none focus:border-[hsl(var(--primary))]/60"
                          />
                        </div>

                        {depResult && (
                          <div className={`flex items-start gap-2 rounded-xl px-3 py-2.5 ${depResult.ok ? 'bg-[hsl(var(--success))]/10 text-[hsl(var(--success))]' : 'bg-[hsl(var(--destructive))]/10 text-[hsl(var(--destructive))]'}`}>
                            {depResult.ok ? <CheckCircle size={13} className="mt-0.5 shrink-0" /> : <AlertCircle size={13} className="mt-0.5 shrink-0" />}
                            <p className="text-xs">{depResult.msg}</p>
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={depLoading}
                          className="w-full py-3 rounded-xl bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] text-sm font-black uppercase tracking-wider hover:opacity-90 disabled:opacity-50 transition-opacity flex items-center justify-center gap-2"
                        >
                          {depLoading ? <Loader2 size={16} className="animate-spin" /> : <ArrowDownCircle size={16} />}
                          Submit Deposit Request
                        </button>
                      </form>
                    </div>
                  </div>
                ) : (
                  <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl p-6 text-center">
                    <AlertTriangle size={28} className="text-[hsl(var(--warning))] mx-auto mb-3" />
                    <p className="text-sm font-bold text-foreground mb-1">Integration Pending</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))] leading-relaxed max-w-xs mx-auto">
                      {activeDepMethod?.notes ?? 'This payment method is being configured. Please check back soon or contact support.'}
                    </p>
                    <a
                      href="mailto:support@goldbet.com"
                      className="inline-flex items-center gap-1.5 mt-4 text-xs text-[hsl(var(--primary))] hover:underline"
                    >
                      <ExternalLink size={11} /> Contact Support
                    </a>
                  </div>
                )}
              </motion.div>
            )}

            {/* ── Withdraw tab ── */}
            {tab === 'withdraw' && (
              <motion.div
                key="withdraw"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col gap-4"
              >
                {/* Method selector */}
                <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl overflow-hidden">
                  <div className="px-4 py-3 border-b border-[hsl(var(--border))]">
                    <p className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-widest">Select Withdrawal Method</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 p-3">
                    {METHOD_TABS.filter((p) => p !== 'applepay').map((provider) => {
                      const m = getMethod(provider);
                      const meta = METHOD_META[provider];
                      const isActive = m?.status === 'active';
                      return (
                        <button
                          key={provider}
                          onClick={() => isActive && setWdMethod(provider)}
                          disabled={!isActive}
                          className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${
                            wdMethod === provider && isActive
                              ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/8'
                              : isActive
                              ? 'border-[hsl(var(--border))] hover:border-[hsl(var(--primary))]/40'
                              : 'border-[hsl(var(--border))]/50 opacity-50 cursor-not-allowed'
                          }`}
                        >
                          <span className="text-xl font-black text-[hsl(var(--muted-foreground))]">{meta?.iconText}</span>
                          <span className="text-[10px] font-bold text-foreground">{m?.label ?? provider.toUpperCase()}</span>
                          <MethodStatusBadge status={m?.status ?? 'pending_setup'} />
                        </button>
                      );
                    })}
                  </div>
                  <div className="px-4 pb-3">
                    <p className="text-[10px] text-[hsl(var(--muted-foreground))]">Apple Pay is not available for withdrawals.</p>
                  </div>
                </div>

                {/* Withdrawal form */}
                {activeWdMethod?.status === 'active' ? (
                  <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl overflow-hidden">
                    <div className="px-4 py-3 border-b border-[hsl(var(--border))]">
                      <p className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-widest">
                        Withdraw via {activeWdMethod.label}
                      </p>
                    </div>
                    <div className="p-4 flex flex-col gap-3">
                      <div className="flex items-center justify-between bg-[hsl(var(--muted))]/40 rounded-xl px-3 py-2.5">
                        <span className="text-[10px] text-[hsl(var(--muted-foreground))]">Available Balance</span>
                        <span className="text-sm font-black text-[hsl(var(--primary))]">${balanceDisplay}</span>
                      </div>

                      <form onSubmit={handleWithdraw} className="flex flex-col gap-3">
                        <div>
                          <label className="text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-widest mb-1.5 block">
                            Amount (USD) — Min ${activeWdMethod.minWithdrawal}
                          </label>
                          <input
                            type="number"
                            min={activeWdMethod.minWithdrawal}
                            max={balanceDisplay}
                            step="0.01"
                            value={wdAmount}
                            onChange={(e) => setWdAmount(e.target.value)}
                            placeholder={`Min $${activeWdMethod.minWithdrawal}`}
                            required
                            className="w-full bg-[hsl(var(--muted))]/60 border border-[hsl(var(--border))] rounded-xl px-3 py-2.5 text-sm text-foreground placeholder:text-[hsl(var(--muted-foreground))]/50 focus:outline-none focus:border-[hsl(var(--primary))]/60"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-widest mb-1.5 block">
                            {METHOD_META[wdMethod]?.addressLabel}
                          </label>
                          <input
                            type="text"
                            value={wdAddress}
                            onChange={(e) => setWdAddress(e.target.value)}
                            placeholder={METHOD_META[wdMethod]?.addressPlaceholder}
                            required
                            className="w-full bg-[hsl(var(--muted))]/60 border border-[hsl(var(--border))] rounded-xl px-3 py-2.5 text-sm text-foreground placeholder:text-[hsl(var(--muted-foreground))]/50 focus:outline-none focus:border-[hsl(var(--primary))]/60"
                          />
                        </div>

                        {wdResult && (
                          <div className={`flex items-start gap-2 rounded-xl px-3 py-2.5 ${wdResult.ok ? 'bg-[hsl(var(--success))]/10 text-[hsl(var(--success))]' : 'bg-[hsl(var(--destructive))]/10 text-[hsl(var(--destructive))]'}`}>
                            {wdResult.ok ? <CheckCircle size={13} className="mt-0.5 shrink-0" /> : <AlertCircle size={13} className="mt-0.5 shrink-0" />}
                            <p className="text-xs">{wdResult.msg}</p>
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={wdLoading || balance < Number(activeWdMethod.minWithdrawal)}
                          className="w-full py-3 rounded-xl bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] text-sm font-black uppercase tracking-wider hover:opacity-90 disabled:opacity-50 transition-opacity flex items-center justify-center gap-2"
                        >
                          {wdLoading ? <Loader2 size={16} className="animate-spin" /> : <ArrowUpCircle size={16} />}
                          Submit Withdrawal Request
                        </button>
                      </form>
                    </div>
                  </div>
                ) : (
                  <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl p-6 text-center">
                    <AlertTriangle size={28} className="text-[hsl(var(--warning))] mx-auto mb-3" />
                    <p className="text-sm font-bold text-foreground mb-1">Integration Pending</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))] leading-relaxed max-w-xs mx-auto">
                      {activeWdMethod?.notes ?? 'This payment method is being configured. Please check back soon.'}
                    </p>
                  </div>
                )}

                {/* Withdrawal policy */}
                <div className="flex items-start gap-2 bg-[hsl(var(--muted))]/30 border border-[hsl(var(--border))] rounded-xl px-4 py-3">
                  <Shield size={13} className="text-[hsl(var(--primary))] mt-0.5 shrink-0" />
                  <p className="text-[10px] text-[hsl(var(--muted-foreground))] leading-relaxed">
                    Withdrawals are reviewed within 24–48 hours. Identity verification may be required before processing. Funds are held pending admin approval.
                  </p>
                </div>
              </motion.div>
            )}

          </AnimatePresence>

          {/* ── View history shortcut ── */}
          {tab !== 'overview' && txList.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.15 }}
              className="mt-4"
            >
              <button
                onClick={() => setTab('overview')}
                className="w-full flex items-center justify-between px-4 py-3 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl text-xs text-[hsl(var(--muted-foreground))] hover:text-foreground transition-colors"
              >
                <span className="font-semibold">View Transaction History</span>
                <ChevronRight size={14} />
              </button>
            </motion.div>
          )}

        </div>
      </main>
    </>
  );
}
