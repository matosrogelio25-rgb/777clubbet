import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import { Users, Copy, CheckCircle, Gift, TrendingUp, Loader2, Share2 } from 'lucide-react';
import { useSession } from '@/lib/auth/auth-client';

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

export default function ReferralsPage() {
  const { session, isPending } = useSession();
  const navigate = useNavigate();
  const [data, setData] = useState<ReferralData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState('');

  useEffect(() => {
    if (!isPending && !session?.user) navigate('/login');
  }, [session, isPending, navigate]);

  useEffect(() => {
    if (!session?.user) return;
    fetch('/api/referral', { credentials: 'include' })
      .then((r) => r.json())
      .then((d) => setData(d as ReferralData))
      .finally(() => setLoading(false));
  }, [session]);

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(''), 2000);
  };

  const share = async () => {
    if (!data) return;
    if (navigator.share) {
      await navigator.share({ title: 'Join GoldBet Casino', text: 'Use my referral link to join GoldBet Casino and we both get a bonus!', url: data.referralLink });
    } else {
      copy(data.referralLink, 'link');
    }
  };

  if (isPending || loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[hsl(var(--background))]">
        <Loader2 size={32} className="animate-spin text-[hsl(var(--primary))]" />
      </main>
    );
  }

  return (
    <>
      <Helmet>
        <title>Referral Program — Earn $25 Per Friend | GoldBet Casino</title>
        <meta name="description" content="Invite friends to GoldBet Casino and earn $25 for every referral who makes their first deposit. Share your unique link and track earnings in real time." />
        <meta property="og:title" content="Referral Program — Earn $25 Per Friend | GoldBet Casino" />
        <meta property="og:description" content="Invite friends and earn $25 for every referral who deposits. No limit on earnings." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://777clubbet.win/referrals" />
        <meta property="og:image" content="https://777clubbet.win/og-image.svg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://777clubbet.win/og-image.svg" />
        <meta name="robots" content="noindex" />
      </Helmet>
      <main className="min-h-screen bg-[hsl(var(--background))] pt-24 pb-16 px-4">
        <div className="max-w-2xl mx-auto">
          <Link to="/dashboard" className="text-xs text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))] transition-colors mb-6 inline-flex items-center gap-1">
            ← Back to Dashboard
          </Link>

          {/* Hero card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-sm p-6 mb-6 relative overflow-hidden"
            style={{ boxShadow: '0 0 40px hsl(var(--primary) / 0.08)' }}
          >
            <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-[hsl(var(--accent))]/5 blur-3xl pointer-events-none" />
            <div className="flex items-center gap-3 mb-2">
              <Gift size={20} className="text-[hsl(var(--accent))]" />
              <h1 className="text-xl font-black text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>Referral Program</h1>
            </div>
            <p className="text-sm text-[hsl(var(--muted-foreground))] mb-5">
              Invite friends to GoldBet Casino and earn <span className="text-[hsl(var(--primary))] font-semibold">$25 bonus</span> for every friend who joins and makes their first deposit.
            </p>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-3 mb-5">
              {[
                { icon: Users, label: 'Total Referred', value: String(data?.totalReferrals ?? 0) },
                { icon: TrendingUp, label: 'Bonuses Earned', value: `$${data?.totalBonus ?? '0.00'}` },
                { icon: Gift, label: 'Per Referral', value: '$25.00' },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="bg-[hsl(var(--background))] border border-[hsl(var(--border))] rounded-sm p-3 text-center">
                    <Icon size={16} className="text-[hsl(var(--primary))] mx-auto mb-1" />
                    <div className="text-lg font-black text-[hsl(var(--primary))]" style={{ fontFamily: 'var(--font-heading)' }}>{stat.value}</div>
                    <div className="text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-wide">{stat.label}</div>
                  </div>
                );
              })}
            </div>

            {/* Referral code */}
            <div className="mb-3">
              <p className="text-xs text-[hsl(var(--muted-foreground))] uppercase tracking-widest mb-1.5">Your Referral Code</p>
              <div className="flex items-center gap-2 bg-[hsl(var(--background))] border border-[hsl(var(--primary))]/30 rounded-sm px-3 py-2.5">
                <code className="text-lg font-black text-[hsl(var(--primary))] tracking-widest flex-1" style={{ fontFamily: 'var(--font-heading)' }}>
                  {data?.referralCode ?? '—'}
                </code>
                <button onClick={() => copy(data?.referralCode ?? '', 'code')} className="text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))] transition-colors p-1">
                  {copied === 'code' ? <CheckCircle size={16} className="text-green-400" /> : <Copy size={16} />}
                </button>
              </div>
            </div>

            {/* Referral link */}
            <div className="mb-5">
              <p className="text-xs text-[hsl(var(--muted-foreground))] uppercase tracking-widest mb-1.5">Your Referral Link</p>
              <div className="flex items-center gap-2 bg-[hsl(var(--background))] border border-[hsl(var(--border))] rounded-sm px-3 py-2.5">
                <span className="text-xs text-[hsl(var(--muted-foreground))] flex-1 truncate font-mono">{data?.referralLink ?? '—'}</span>
                <button onClick={() => copy(data?.referralLink ?? '', 'link')} className="text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))] transition-colors p-1 shrink-0">
                  {copied === 'link' ? <CheckCircle size={16} className="text-green-400" /> : <Copy size={16} />}
                </button>
              </div>
            </div>

            {/* Share button */}
            <button
              onClick={share}
              className="w-full py-3 text-sm font-bold text-[hsl(var(--background))] bg-[hsl(var(--primary))] rounded-sm uppercase tracking-widest hover:brightness-110 transition-all flex items-center justify-center gap-2"
              style={{ boxShadow: '0 0 20px hsl(var(--primary) / 0.3)' }}
            >
              <Share2 size={16} />
              Share Referral Link
            </button>
          </motion.div>

          {/* Referrals list */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <h2 className="text-sm font-bold text-foreground uppercase tracking-widest mb-3">Referred Players</h2>
            {!data?.referrals.length ? (
              <div className="text-center py-10 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-sm">
                <Users size={36} className="mx-auto mb-3 text-[hsl(var(--muted-foreground))] opacity-30" />
                <p className="text-sm text-[hsl(var(--muted-foreground))]">No referrals yet.</p>
                <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">Share your link to start earning!</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {data.referrals.map((r) => (
                  <div key={r.id} className="flex items-center gap-3 p-4 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-sm">
                    <div className="w-8 h-8 rounded-full bg-[hsl(var(--primary))]/10 border border-[hsl(var(--primary))]/20 flex items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-[hsl(var(--primary))]">
                        {(r.referredName ?? r.referredEmail ?? '?').charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-foreground truncate">{r.referredName ?? 'Player'}</div>
                      <div className="text-xs text-[hsl(var(--muted-foreground))]">{new Date(r.createdAt).toLocaleDateString()}</div>
                    </div>
                    <div className="text-right shrink-0">
                      {r.bonusPaid ? (
                        <span className="inline-flex items-center gap-1 text-xs text-green-400 font-semibold">
                          <CheckCircle size={12} /> +${Number(r.bonusAmount ?? 25).toFixed(2)}
                        </span>
                      ) : (
                        <span className="text-xs text-[hsl(var(--muted-foreground))]">Pending deposit</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </main>
    </>
  );
}
