import { Link, useLocation } from 'react-router';
import { Home, Gamepad2, Gift, Wallet, User } from 'lucide-react';
import WiFiSignal from '@/components/WiFiSignal';

const NAV_ITEMS = [
  { to: '/',           label: 'Home',       icon: Home },
  { to: '/games',      label: 'Games',      icon: Gamepad2 },
  { to: '/promotions', label: 'Promos',     icon: Gift },
  { to: '/wallet',     label: 'Wallet',     icon: Wallet },
  { to: '/profile',    label: 'Profile',    icon: User },
];

export default function BottomNav() {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Main navigation"
      className="fixed bottom-0 left-0 right-0 z-50 bg-[hsl(var(--card))] border-t border-[hsl(var(--border))]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {/* WiFi signal strip — always visible, even inside a game */}
      <div className="flex items-center justify-end px-3 pt-1 pb-0">
        <WiFiSignal />
      </div>

      {/* Nav items */}
      <div className="flex items-stretch">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const active = pathname === to || (to !== '/' && pathname.startsWith(to));
          return (
            <Link
              key={to}
              to={to}
              className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1.5 text-[10px] font-semibold uppercase tracking-wide transition-colors relative ${
                active
                  ? 'text-[hsl(var(--primary))]'
                  : 'text-[hsl(var(--muted-foreground))] hover:text-foreground'
              }`}
            >
              <Icon size={20} strokeWidth={active ? 2.5 : 1.8} />
              <span>{label}</span>
              {active && (
                <span className="absolute bottom-0 w-8 h-0.5 bg-[hsl(var(--primary))] rounded-full" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
