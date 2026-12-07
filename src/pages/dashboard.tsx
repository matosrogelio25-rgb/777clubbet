import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import { Wallet, Users, Crown, LogOut, ChevronRight, Trophy } from 'lucide-react';
import { useSession, signOut } from '@/lib/auth/auth-client';

export default function DashboardPage() {
  const { session, isPending } = useSession();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isPending && !session?.user) navigate('/login');
  }, [session, isPending, navigate]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const user = session?.user;

  if (isPending || !user) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[hsl(var(--background))]">
        <div className="w-8 h-8 border-2 border-[hsl(var(--primary))] border-t-transparent rounded-full animate-spin" />
      </main>
    );
  }

  const quickLinks = [
    { icon: Wallet, label: 'My Wallet', sub: 'Balance, deposits & withdrawals', href: '/wallet', color: 'text-[hsl(var(--primary))]' },
    { icon: Users, label: 'Referrals', sub: 'Invite friends & earn bonuses', href: '/referrals', color: 'text-[hsl(var(--accent))]' },
    { icon: Trophy, label: 'Games', sub: 'Browse all casino games', href: '/games', color: 'text-green-400' },
    { icon: Crown, label: 'VIP Club', sub: 'Exclusive rewards & privileges', href: '/vip', color: 'text-purple-400' },
  ];

  return (
    <>
      <Helmet>
        <title>Dashboard — GoldBet Casino</title>
        <meta name="description" content="Your GoldBet Casino player dashboard." />
        <meta name="robots" content="noindex" />
      </Helmet>
      <main className="min-h-screen bg-[hsl(var(--background))] pt-24 pb-16 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between mb-8"
          >
            <div>
              <p className="text-xs text-[hsl(var(--muted-foreground))] uppercase tracking-widest mb-1">Welcome back</p>
              <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
                {user.name ?? user.email}
              </h1>
            </div>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 text-xs text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--destructive))] transition-colors border border-[hsl(var(--border))] rounded-sm px-3 py-2"
            >
              <LogOut size={14} />
              Sign Out
            </button>
          </motion.div>

          {/* Quick links grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {quickLinks.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                >
                  <Link
                    to={item.href}
                    className="flex items-center gap-4 p-5 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-sm hover:border-[hsl(var(--primary))]/50 transition-all group"
                  >
                    <div className="w-12 h-12 rounded-sm bg-[hsl(var(--background))] border border-[hsl(var(--border))] flex items-center justify-center shrink-0 group-hover:border-[hsl(var(--primary))]/40 transition-colors">
                      <Icon size={22} className={item.color} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-foreground text-sm">{item.label}</div>
                      <div className="text-xs text-[hsl(var(--muted-foreground))] truncate">{item.sub}</div>
                    </div>
                    <ChevronRight size={16} className="text-[hsl(var(--muted-foreground))] group-hover:text-[hsl(var(--primary))] transition-colors shrink-0" />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </main>
    </>
  );
}
