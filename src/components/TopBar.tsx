import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Wallet, Plus, Bell } from 'lucide-react';
import { useSession } from '@/lib/auth/auth-client';

export default function TopBar() {
  const { session, isPending } = useSession();
  const [balance, setBalance] = useState<string | null>(null);

  useEffect(() => {
    if (!session?.user) return;
    fetch('/api/wallet', { credentials: 'include' })
      .then((r) => r.json())
      .then((d: { balance?: string }) => {
        if (d.balance !== undefined) setBalance(Number(d.balance).toFixed(2));
      })
      .catch(() => null);
  }, [session]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[hsl(var(--card))] border-b border-[hsl(var(--border))] flex items-center px-3 h-12 gap-2">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-1.5 mr-auto">
        <img
          src="/airo-assets/images/logo/horizontal/dark"
          alt="GoldBet Casino"
          className="h-7 w-auto object-contain"
        />
      </Link>

      {!isPending && session?.user ? (
        <>
          {/* Balance chip */}
          <Link
            to="/wallet"
            className="flex items-center gap-1.5 bg-[hsl(var(--background))] border border-[hsl(var(--border))] rounded-full px-3 py-1 text-xs font-bold text-[hsl(var(--primary))]"
          >
            <Wallet size={12} />
            {balance !== null ? `$${balance}` : '---'}
          </Link>

          {/* Deposit button */}
          <Link
            to="/wallet"
            className="flex items-center gap-1 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-full px-3 py-1 text-xs font-bold"
          >
            <Plus size={12} />
            Deposit
          </Link>

          {/* Bell */}
          <button className="w-8 h-8 flex items-center justify-center text-[hsl(var(--muted-foreground))] hover:text-foreground transition-colors">
            <Bell size={18} />
          </button>
        </>
      ) : (
        <div className="flex items-center gap-2">
          <Link to="/login" className="text-xs font-semibold text-[hsl(var(--muted-foreground))] hover:text-foreground px-3 py-1.5 transition-colors">
            Sign In
          </Link>
          <Link to="/register" className="text-xs font-bold bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-full px-4 py-1.5">
            Join Now
          </Link>
        </div>
      )}
    </header>
  );
}
