import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { Menu, X, Wallet, LogOut, User } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useSession, signOut } from '@/lib/auth/auth-client';

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { session } = useSession();
  const navigate = useNavigate();
  const [balance, setBalance] = useState<string | null>(null);

  const isLoggedIn = !!session?.user;

  useEffect(() => {
    if (!isLoggedIn) { setBalance(null); return; }
    fetch('/api/wallet', { credentials: 'include' })
      .then((r) => r.json())
      .then((d: { balance?: string }) => setBalance(d.balance ?? '0.00'))
      .catch(() => setBalance('0.00'));
  }, [isLoggedIn]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
    setMobileOpen(false);
  };

  const navLinks = [
    { label: 'Games', href: '/games' },
    { label: 'Promotions', href: '/promotions' },
    { label: 'VIP Club', href: '/vip' },
    { label: 'Live Casino', href: '/games' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[hsl(var(--background))]/90 backdrop-blur-md border-b border-[hsl(var(--border))]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center shrink-0">
            <img
              src="/airo-assets/images/logo/horizontal/dark"
              alt="GoldBet Casino"
              className="block h-auto max-h-10 md:max-h-12 w-auto max-w-full object-contain"
              width={240}
              height={80}
              fetchPriority="high"
            />
          </Link>

          {/* Desktop nav */}
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className="text-sm font-medium text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))] transition-colors duration-200 tracking-wide uppercase"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            {isLoggedIn ? (
              <>
                {/* Wallet balance chip */}
                <Link
                  to="/wallet"
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-[hsl(var(--primary))]/10 border border-[hsl(var(--primary))]/30 rounded-sm hover:border-[hsl(var(--primary))]/60 transition-colors"
                >
                  <Wallet size={13} className="text-[hsl(var(--primary))]" />
                  <span className="text-xs font-bold text-[hsl(var(--primary))]">
                    {balance !== null ? `$${Number(balance).toFixed(2)}` : '...'}
                  </span>
                </Link>
                <Link
                  to="/dashboard"
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[hsl(var(--muted-foreground))] hover:text-foreground border border-[hsl(var(--border))] rounded-sm transition-colors"
                >
                  <User size={13} />
                  {session?.user?.name?.split(' ')[0] ?? 'Account'}
                </Link>
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--destructive))] border border-[hsl(var(--border))] rounded-sm transition-colors"
                >
                  <LogOut size={13} />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-[hsl(var(--muted-foreground))] hover:text-foreground transition-colors px-4 py-2">
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="relative px-6 py-2.5 text-sm font-semibold text-[hsl(var(--background))] bg-[hsl(var(--primary))] rounded-sm hover:brightness-110 transition-all duration-200 tracking-wide uppercase overflow-hidden group"
                >
                  <span className="relative z-10">Join Now</span>
                  <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))] transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden bg-[hsl(var(--card))] border-t border-[hsl(var(--border))]"
          >
            <nav aria-label="Mobile navigation" className="px-4 py-4 flex flex-col gap-3">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className="text-sm font-medium text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))] transition-colors py-2 border-b border-[hsl(var(--border))] uppercase tracking-wide"
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              {isLoggedIn ? (
                <div className="flex flex-col gap-2 pt-2">
                  <Link to="/wallet" onClick={() => setMobileOpen(false)} className="flex items-center justify-between py-2.5 px-3 bg-[hsl(var(--primary))]/10 border border-[hsl(var(--primary))]/30 rounded-sm">
                    <span className="flex items-center gap-2 text-sm text-[hsl(var(--primary))] font-semibold">
                      <Wallet size={14} /> Wallet
                    </span>
                    <span className="text-sm font-bold text-[hsl(var(--primary))]">{balance !== null ? `$${Number(balance).toFixed(2)}` : '...'}</span>
                  </Link>
                  <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="text-center py-2.5 text-sm font-medium text-[hsl(var(--muted-foreground))] border border-[hsl(var(--border))] rounded-sm">
                    Dashboard
                  </Link>
                  <Link to="/referrals" onClick={() => setMobileOpen(false)} className="text-center py-2.5 text-sm font-medium text-[hsl(var(--muted-foreground))] border border-[hsl(var(--border))] rounded-sm">
                    Referrals
                  </Link>
                  <button onClick={handleSignOut} className="text-center py-2.5 text-sm font-medium text-[hsl(var(--destructive))] border border-[hsl(var(--destructive))]/30 rounded-sm">
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2 pt-2">
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="text-center py-2.5 text-sm font-medium text-[hsl(var(--muted-foreground))] border border-[hsl(var(--border))] rounded-sm">
                    Sign In
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="text-center py-2.5 text-sm font-semibold text-[hsl(var(--background))] bg-[hsl(var(--primary))] rounded-sm uppercase tracking-wide">
                    Join Now
                  </Link>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
