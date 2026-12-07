import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import {
  User, Mail, Calendar, Shield, Wallet, TrendingUp, TrendingDown,
  LogOut, ChevronRight, Copy, Check, Settings, Clock, Star,
  ArrowUpRight, ArrowDownLeft, Gift, Share2, Users, CheckCircle
} from 'lucide-react';
import { useSession, signOut } from '@/lib/auth/auth-client';
import { profile } from 'virtual:content';

interface WalletData {
  balance: string;
  transactions: Transaction[];
}

interface Transaction {
  id: number;
  type: string;
  method: string | null;
  amount: string;
  status: string;
  reference: string | null;
  createdAt: string;
}

interface ReferralEntry {
  id: number;
  referredName: string | null;
  referredEmail: string | null;
  bonusPaid: boolean;
  bonusAmount: string | null;
  createdAt: string;
}

interface ReferralData {
  referralCode: string;
  referralLink: string;
  referrals: ReferralEntry[];
  totalReferrals: number;
  totalBonus: string;
}



function TxRow({ tx }: { tx: Transaction }) {
  const isCredit = tx.type === 'deposit' || tx.type === 'bonus' || tx.type === 'referral_bonus';
  const statusColor =
    tx.status === 'completed' ? 'text-[hsl(var(--success))]' :
    tx.status === 'failed'    ? 'text-[hsl(var(--destructive))]' :
    'text-[hsl(var(--warning))]';

  const typeLabel: Record<string, string> = {
    deposit: 'Deposit',
    withdrawal: 'Withdrawal',
    bonus: 'Bonus',
    referral_bonus: 'Referral Bonus',
  };

  const methodLabel: Record<string, string> = {
    cashapp: 'Cash App',
    usdt: 'USDT',
    system: 'System',
  };

  return (
    <div className="flex items-center gap-3 py-3 border-b border-[hsl(var(--border))] last:border-0">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
        isCredit ? 'bg-[hsl(var(--success))]/15' : 'bg-[hsl(var(--destructive))]/15'
      }`}>
        {isCredit
          ? <ArrowDownLeft size={14} className="text-[hsl(var(--success))]" />
          : <ArrowUpRight size={14} className="text-[hsl(var(--destructive))]" />
        }
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-foreground">{typeLabel[tx.type] ?? tx.type}</p>
        <p className="text-[10px] text-[hsl(var(--muted-foreground))]">
          {tx.method ? methodLabel[tx.method] ?? tx.method : '—'} · {new Date(tx.createdAt).toLocaleDateString()}
        </p>
      </div>
      <div className="text-right shrink-0">
        <p className={`text-sm font-bold ${isCredit ? 'text-[hsl(var(--success))]' : 'text-[hsl(var(--destructive))]'}`}>
          {isCredit ? '+' : '-'}${Number(tx.amount).toFixed(2)}
        </p>
        <p className={`text-[10px] capitalize ${statusColor}`}>{tx.status}</p>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { session, isPending } = useSession();
  const navigate = useNavigate();
  const [walletData, setWalletData] = useState<WalletData | null>(null);
  const [referralData, setReferralData] = useState<ReferralData | null>(null);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'history' | 'referrals' | 'settings'>('overview');
  const [refCopied, setRefCopied] = useState('');

  const user = session?.user;

  // Auth guard
  useEffect(() => {
    if (!isPending && !user) navigate('/login?next=/profile');
  }, [isPending, user, navigate]);

  // Fetch wallet + referral data
  useEffect(() => {
    if (!user) return;
    Promise.all([
      fetch('/api/wallet', { credentials: 'include' }).then((r) => r.json()),
      fetch('/api/referral', { credentials: 'include' }).then((r) => r.json()),
    ]).then(([w, ref]: [WalletData, ReferralData]) => {
      setWalletData(w);
      setReferralData(ref);
    }).catch(() => null);
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const copyRef = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setRefCopied(key);
    setTimeout(() => setRefCopied(''), 2000);
  };

  const shareReferral = async () => {
    if (!referralData) return;
    if (navigator.share) {
      await navigator.share({ title: 'Join GoldBet Casino', text: 'Use my referral link to join GoldBet Casino and we both get a bonus!', url: referralData.referralLink });
    } else {
      copyRef(referralData.referralLink, 'link');
    }
  };

  const copyId = () => {
    if (!user?.id) return;
    navigator.clipboard.writeText(user.id).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // Initials avatar
  const initials = user?.name
    ? user.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
    : '?';

  const joinDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : '—';

  const shortId = user?.id ? user.id.slice(0, 8).toUpperCase() : '—';

  if (isPending || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[hsl(var(--background))]">
        <div className="w-8 h-8 border-2 border-[hsl(var(--primary))] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const tabs = [
    { id: 'overview'  as const, label: profile.tabs.overview },
    { id: 'history'   as const, label: profile.tabs.history },
    { id: 'referrals' as const, label: 'Referrals' },
    { id: 'settings'  as const, label: profile.tabs.settings },
  ];

  return (
    <>
      <Helmet>
        <title>{profile.meta.title}</title>
        <meta name="description" content={profile.meta.description} />
        <meta name="robots" content="noindex" />
      </Helmet>
      <h1 className="sr-only">Player Profile — GoldBet Casino</h1>

      <main className="min-h-screen bg-[hsl(var(--background))] pb-24">

        {/* ── Hero header ─────────────────────────────────────────── */}
        <div className="relative overflow-hidden bg-gradient-to-b from-[hsl(var(--secondary))] to-[hsl(var(--background))] pt-6 pb-8 px-4">
          {/* Decorative glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-[hsl(var(--primary))]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-lg mx-auto relative">
            {/* Avatar */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col items-center gap-3 mb-6"
            >
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[hsl(var(--primary))] to-[hsl(var(--accent))] flex items-center justify-center text-2xl font-black text-[hsl(var(--primary-foreground))] shadow-lg shadow-[hsl(var(--primary))]/30">
                  {initials}
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-[hsl(var(--success))] rounded-full border-2 border-[hsl(var(--background))] flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full" />
                </div>
              </div>
              <div className="text-center">
                <h2 className="text-xl font-black text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
                  {user.name ?? 'Player'}
                </h2>
                <p className="text-xs text-[hsl(var(--muted-foreground))]">{user.email}</p>
              </div>
            </motion.div>

            {/* Quick stats row */}
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-3 text-center">
                <p className="text-lg font-black text-[hsl(var(--primary))]">
                  ${walletData ? Number(walletData.balance).toFixed(2) : '—'}
                </p>
                <p className="text-[9px] text-[hsl(var(--muted-foreground))] uppercase tracking-widest mt-0.5">{profile.stats.balance}</p>
              </div>
              <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-3 text-center">
                <p className="text-lg font-black text-foreground">
                  {walletData ? walletData.transactions.filter((t) => t.type === 'deposit').length : '—'}
                </p>
                <p className="text-[9px] text-[hsl(var(--muted-foreground))] uppercase tracking-widest mt-0.5">{profile.stats.deposits}</p>
              </div>
              <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-3 text-center">
                <p className="text-lg font-black text-foreground">
                  {referralData ? referralData.totalReferrals : '—'}
                </p>
                <p className="text-[9px] text-[hsl(var(--muted-foreground))] uppercase tracking-widest mt-0.5">{profile.stats.referrals}</p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Tabs ────────────────────────────────────────────────── */}
        <div className="sticky top-16 z-10 bg-[hsl(var(--background))]/95 backdrop-blur-sm border-b border-[hsl(var(--border))]">
          <div className="max-w-lg mx-auto flex">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-3 text-xs font-bold uppercase tracking-widest transition-colors relative ${
                  activeTab === tab.id
                    ? 'text-[hsl(var(--primary))]'
                    : 'text-[hsl(var(--muted-foreground))] hover:text-foreground'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="profile-tab-indicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[hsl(var(--primary))]"
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="max-w-lg mx-auto px-4 pt-5">

          {/* ── Overview tab ──────────────────────────────────────── */}
          {activeTab === 'overview' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col gap-4"
            >
              {/* Player info card */}
              <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-[hsl(var(--border))]">
                  <p className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-widest">{profile.playerInfo.heading}</p>
                </div>
                <div className="divide-y divide-[hsl(var(--border))]">
                  {/* Player ID */}
                  <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-2 text-sm text-[hsl(var(--muted-foreground))]">
                      <Shield size={14} />
                      <span>{profile.playerInfo.playerId}</span>
                    </div>
                    <button
                      onClick={copyId}
                      className="flex items-center gap-1.5 text-xs font-mono font-bold text-[hsl(var(--primary))] hover:text-[hsl(var(--accent))] transition-colors"
                    >
                      {shortId}
                      {copied ? <Check size={12} className="text-[hsl(var(--success))]" /> : <Copy size={12} />}
                    </button>
                  </div>
                  {/* Email */}
                  <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-2 text-sm text-[hsl(var(--muted-foreground))]">
                      <Mail size={14} />
                      <span>{profile.playerInfo.email}</span>
                    </div>
                    <span className="text-xs text-foreground truncate max-w-[160px]">{user.email}</span>
                  </div>
                  {/* Member since */}
                  <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-2 text-sm text-[hsl(var(--muted-foreground))]">
                      <Calendar size={14} />
                      <span>{profile.playerInfo.memberSince}</span>
                    </div>
                    <span className="text-xs text-foreground">{joinDate}</span>
                  </div>
                  {/* Status */}
                  <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-2 text-sm text-[hsl(var(--muted-foreground))]">
                      <Star size={14} />
                      <span>{profile.playerInfo.status}</span>
                    </div>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[hsl(var(--primary))]/15 text-[hsl(var(--primary))] uppercase tracking-widest">
                      {profile.playerInfo.statusValue}
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick actions */}
              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/wallet"
                  className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-4 flex items-center justify-between hover:border-[hsl(var(--primary))]/40 transition-colors group"
                >
                  <div className="flex items-center gap-2">
                    <Wallet size={16} className="text-[hsl(var(--primary))]" />
                    <span className="text-sm font-semibold text-foreground">{profile.quickActions.wallet}</span>
                  </div>
                  <ChevronRight size={14} className="text-[hsl(var(--muted-foreground))] group-hover:text-[hsl(var(--primary))] transition-colors" />
                </Link>
                <Link
                  to="/referrals"
                  className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-4 flex items-center justify-between hover:border-[hsl(var(--primary))]/40 transition-colors group"
                >
                  <div className="flex items-center gap-2">
                    <Gift size={16} className="text-[hsl(var(--accent))]" />
                    <span className="text-sm font-semibold text-foreground">{profile.quickActions.referrals}</span>
                  </div>
                  <ChevronRight size={14} className="text-[hsl(var(--muted-foreground))] group-hover:text-[hsl(var(--accent))] transition-colors" />
                </Link>
                <Link
                  to="/vip"
                  className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-4 flex items-center justify-between hover:border-[hsl(var(--primary))]/40 transition-colors group"
                >
                  <div className="flex items-center gap-2">
                    <Star size={16} className="text-[hsl(var(--primary))]" />
                    <span className="text-sm font-semibold text-foreground">{profile.quickActions.vip}</span>
                  </div>
                  <ChevronRight size={14} className="text-[hsl(var(--muted-foreground))] group-hover:text-[hsl(var(--primary))] transition-colors" />
                </Link>
                <Link
                  to="/promotions"
                  className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-4 flex items-center justify-between hover:border-[hsl(var(--primary))]/40 transition-colors group"
                >
                  <div className="flex items-center gap-2">
                    <TrendingUp size={16} className="text-[hsl(var(--success))]" />
                    <span className="text-sm font-semibold text-foreground">{profile.quickActions.promos}</span>
                  </div>
                  <ChevronRight size={14} className="text-[hsl(var(--muted-foreground))] group-hover:text-[hsl(var(--success))] transition-colors" />
                </Link>
              </div>

              {/* Referral code */}
              {referralData && (
                <div className="bg-gradient-to-r from-[hsl(var(--primary))]/10 to-[hsl(var(--accent))]/10 border border-[hsl(var(--primary))]/20 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Gift size={14} className="text-[hsl(var(--primary))]" />
                    <p className="text-xs font-bold text-[hsl(var(--primary))] uppercase tracking-widest">{profile.referralCard.label}</p>
                  </div>
                  <div className="flex items-center justify-between bg-[hsl(var(--background))]/60 rounded-lg px-3 py-2">
                    <span className="text-sm font-mono font-black text-foreground tracking-widest">{referralData.referralCode}</span>
                    <button
                      onClick={() => navigator.clipboard.writeText(referralData.referralCode)}
                      className="text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))] transition-colors"
                    >
                      <Copy size={14} />
                    </button>
                  </div>
                  <p className="text-[10px] text-[hsl(var(--muted-foreground))] mt-2">
                    {referralData.totalReferrals} referral{referralData.totalReferrals !== 1 ? 's' : ''} · ${Number(referralData.totalBonus).toFixed(2)} earned
                  </p>
                </div>
              )}
            </motion.div>
          )}

          {/* ── History tab ───────────────────────────────────────── */}
          {activeTab === 'history' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
              {/* Summary stats */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-[hsl(var(--primary))]/15 text-[hsl(var(--primary))]">
                    <TrendingDown size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-widest">{profile.history.totalDeposited}</p>
                    <p className="text-sm font-bold text-foreground truncate">{'$'}{walletData ? walletData.transactions.filter((t) => t.type === 'deposit' && t.status === 'completed').reduce((s, t) => s + Number(t.amount), 0).toFixed(2) : '0.00'}</p>
                  </div>
                </div>
                <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]">
                    <TrendingUp size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-widest">{profile.history.totalWithdrawn}</p>
                    <p className="text-sm font-bold text-foreground truncate">{'$'}{walletData ? walletData.transactions.filter((t) => t.type === 'withdrawal' && t.status === 'completed').reduce((s, t) => s + Number(t.amount), 0).toFixed(2) : '0.00'}</p>
                  </div>
                </div>
              </div>

              {/* Transaction list */}
              <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-[hsl(var(--border))] flex items-center justify-between">
                  <p className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-widest">{profile.history.heading}</p>
                  <Clock size={13} className="text-[hsl(var(--muted-foreground))]" />
                </div>
                <div className="px-4">
                  {walletData && walletData.transactions.length > 0 ? (
                    walletData.transactions.slice(0, 20).map((tx) => (
                      <TxRow key={tx.id} tx={tx} />
                    ))
                  ) : (
                    <div className="py-10 text-center">
                      <Clock size={28} className="text-[hsl(var(--muted-foreground))] mx-auto mb-2 opacity-40" />
                      <p className="text-sm text-[hsl(var(--muted-foreground))]">{profile.history.empty}</p>
                      <Link to="/wallet" className="text-xs text-[hsl(var(--primary))] mt-1 inline-block">{profile.history.emptyLink}</Link>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* ── Referrals tab ─────────────────────────────────────── */}
          {activeTab === 'referrals' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col gap-4"
            >
              {/* Hero card */}
              <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-5 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-[hsl(var(--accent))]/5 blur-3xl pointer-events-none" />
                <div className="flex items-center gap-2 mb-1">
                  <Gift size={16} className="text-[hsl(var(--accent))]" />
                  <h2 className="text-base font-black text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>Referral Program</h2>
                </div>
                <p className="text-xs text-[hsl(var(--muted-foreground))] mb-4">
                  Invite friends and earn <span className="text-[hsl(var(--primary))] font-semibold">$25 bonus</span> for every friend who joins and makes their first deposit.
                </p>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {[
                    { label: 'Referred', value: String(referralData?.totalReferrals ?? 0) },
                    { label: 'Earned', value: '$' + Number(referralData?.totalBonus ?? 0).toFixed(2) },
                    { label: 'Per Referral', value: '$25.00' },
                  ].map((s) => (
                    <div key={s.label} className="bg-[hsl(var(--background))] border border-[hsl(var(--border))] rounded-lg p-2.5 text-center">
                      <div className="text-base font-black text-[hsl(var(--primary))]" style={{ fontFamily: 'var(--font-heading)' }}>{s.value}</div>
                      <div className="text-[9px] text-[hsl(var(--muted-foreground))] uppercase tracking-wide mt-0.5">{s.label}</div>
                    </div>
                  ))}
                </div>

                {/* Referral code */}
                <div className="mb-3">
                  <p className="text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-widest mb-1.5">Your Referral Code</p>
                  <div className="flex items-center gap-2 bg-[hsl(var(--background))] border border-[hsl(var(--primary))]/30 rounded-lg px-3 py-2.5">
                    <code className="text-base font-black text-[hsl(var(--primary))] tracking-widest flex-1" style={{ fontFamily: 'var(--font-heading)' }}>
                      {referralData?.referralCode ?? '—'}
                    </code>
                    <button
                      onClick={() => copyRef(referralData?.referralCode ?? '', 'code')}
                      className="text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))] transition-colors p-1"
                    >
                      {refCopied === 'code' ? <Check size={14} className="text-[hsl(var(--success))]" /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>

                {/* Referral link */}
                <div className="mb-4">
                  <p className="text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-widest mb-1.5">Your Referral Link</p>
                  <div className="flex items-center gap-2 bg-[hsl(var(--background))] border border-[hsl(var(--border))] rounded-lg px-3 py-2.5">
                    <span className="text-xs text-[hsl(var(--muted-foreground))] flex-1 truncate">{referralData?.referralLink ?? '—'}</span>
                    <button
                      onClick={() => copyRef(referralData?.referralLink ?? '', 'link')}
                      className="text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))] transition-colors p-1 shrink-0"
                    >
                      {refCopied === 'link' ? <Check size={14} className="text-[hsl(var(--success))]" /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>

                {/* Share button */}
                <button
                  onClick={shareReferral}
                  className="w-full py-3 text-sm font-bold text-[hsl(var(--primary-foreground))] bg-[hsl(var(--primary))] rounded-lg uppercase tracking-widest hover:brightness-110 transition-all flex items-center justify-center gap-2"
                >
                  <Share2 size={15} />
                  Share Referral Link
                </button>
              </div>

              {/* How it works */}
              <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-[hsl(var(--border))]">
                  <p className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-widest">How It Works</p>
                </div>
                <div className="divide-y divide-[hsl(var(--border))]">
                  {[
                    { step: '1', text: 'Share your unique referral link or code with friends' },
                    { step: '2', text: 'Friend signs up using your link' },
                    { step: '3', text: 'Friend makes their first deposit of $20+' },
                    { step: '4', text: 'You receive $25 bonus credited to your wallet' },
                  ].map((item) => (
                    <div key={item.step} className="flex items-center gap-3 px-4 py-3">
                      <div className="w-6 h-6 rounded-full bg-[hsl(var(--primary))]/15 border border-[hsl(var(--primary))]/30 flex items-center justify-center shrink-0">
                        <span className="text-[10px] font-black text-[hsl(var(--primary))]">{item.step}</span>
                      </div>
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">{item.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Referred players list */}
              <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-[hsl(var(--border))]">
                  <p className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-widest">Referred Players</p>
                </div>
                {!referralData?.referrals?.length ? (
                  <div className="text-center py-8">
                    <Users size={28} className="mx-auto mb-2 text-[hsl(var(--muted-foreground))] opacity-30" />
                    <p className="text-sm text-[hsl(var(--muted-foreground))]">No referrals yet.</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">Share your link to start earning!</p>
                  </div>
                ) : (
                  <div className="divide-y divide-[hsl(var(--border))]">
                    {referralData.referrals.map((entry) => (
                      <div key={entry.id} className="flex items-center gap-3 px-4 py-3">
                        <div className="w-8 h-8 rounded-full bg-[hsl(var(--primary))]/10 border border-[hsl(var(--primary))]/20 flex items-center justify-center shrink-0">
                          <span className="text-xs font-bold text-[hsl(var(--primary))]">
                            {(entry.referredName ?? entry.referredEmail ?? '?').charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-foreground truncate">{entry.referredName ?? 'Player'}</div>
                          <div className="text-xs text-[hsl(var(--muted-foreground))]">{new Date(entry.createdAt).toLocaleDateString()}</div>
                        </div>
                        <div className="text-right shrink-0">
                          {entry.bonusPaid ? (
                            <span className="inline-flex items-center gap-1 text-xs text-[hsl(var(--success))] font-semibold">
                              <CheckCircle size={11} /> +{Number(entry.bonusAmount ?? 25).toFixed(2)}
                            </span>
                          ) : (
                            <span className="text-xs text-[hsl(var(--muted-foreground))]">Pending deposit</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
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
              {/* Account settings */}
              <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-[hsl(var(--border))]">
                  <p className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-widest">{profile.settings.accountHeading}</p>
                </div>
                <div className="divide-y divide-[hsl(var(--border))]">
                  <div className="flex items-center justify-between px-4 py-4">
                    <div className="flex items-center gap-3">
                      <User size={15} className="text-[hsl(var(--muted-foreground))]" />
                      <div>
                        <p className="text-sm font-semibold text-foreground">{profile.settings.displayName}</p>
                        <p className="text-xs text-[hsl(var(--muted-foreground))]">{user.name ?? 'Not set'}</p>
                      </div>
                    </div>
                    <span className="text-[10px] text-[hsl(var(--muted-foreground))] border border-[hsl(var(--border))] rounded px-2 py-0.5">{profile.settings.comingSoon}</span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-4">
                    <div className="flex items-center gap-3">
                      <Mail size={15} className="text-[hsl(var(--muted-foreground))]" />
                      <div>
                        <p className="text-sm font-semibold text-foreground">{profile.settings.emailLabel}</p>
                        <p className="text-xs text-[hsl(var(--muted-foreground))]">{user.email}</p>
                      </div>
                    </div>
                    <span className="text-[10px] text-[hsl(var(--muted-foreground))] border border-[hsl(var(--border))] rounded px-2 py-0.5">{profile.settings.emailStatus}</span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-4">
                    <div className="flex items-center gap-3">
                      <Shield size={15} className="text-[hsl(var(--muted-foreground))]" />
                      <div>
                        <p className="text-sm font-semibold text-foreground">{profile.settings.changePassword}</p>
                        <p className="text-xs text-[hsl(var(--muted-foreground))]">{profile.settings.changePasswordSub}</p>
                      </div>
                    </div>
                    <span className="text-[10px] text-[hsl(var(--muted-foreground))] border border-[hsl(var(--border))] rounded px-2 py-0.5">{profile.settings.comingSoon}</span>
                  </div>
                </div>
              </div>

              {/* Preferences */}
              <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-[hsl(var(--border))]">
                  <p className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-widest">{profile.settings.prefsHeading}</p>
                </div>
                <div className="divide-y divide-[hsl(var(--border))]">
                  <div className="flex items-center justify-between px-4 py-4">
                    <div className="flex items-center gap-3">
                      <Settings size={15} className="text-[hsl(var(--muted-foreground))]" />
                      <div>
                        <p className="text-sm font-semibold text-foreground">{profile.settings.notifications}</p>
                        <p className="text-xs text-[hsl(var(--muted-foreground))]">{profile.settings.notificationsSub}</p>
                      </div>
                    </div>
                    <span className="text-[10px] text-[hsl(var(--muted-foreground))] border border-[hsl(var(--border))] rounded px-2 py-0.5">{profile.settings.comingSoon}</span>
                  </div>
                  <Link
                    to="/responsible-gaming"
                    className="flex items-center justify-between px-4 py-4 hover:bg-[hsl(var(--muted))]/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Shield size={15} className="text-[hsl(var(--accent))]" />
                      <div>
                        <p className="text-sm font-semibold text-foreground">{profile.settings.responsibleGaming}</p>
                        <p className="text-xs text-[hsl(var(--muted-foreground))]">{profile.settings.responsibleGamingSub}</p>
                      </div>
                    </div>
                    <ChevronRight size={14} className="text-[hsl(var(--muted-foreground))]" />
                  </Link>
                </div>
              </div>

              {/* Sign out */}
              <button
                onClick={handleSignOut}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl border border-[hsl(var(--destructive))]/30 text-[hsl(var(--destructive))] text-sm font-bold hover:bg-[hsl(var(--destructive))]/10 transition-colors"
              >
                <LogOut size={15} />
                {profile.settings.signOut}
              </button>
            </motion.div>
          )}

        </div>
      </main>
    </>
  );
}
