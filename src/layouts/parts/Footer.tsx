import { Link } from 'react-router';
import { Shield, Lock, AlertCircle } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const gameLinks = [
    { label: 'Slots', href: '/games' },
    { label: 'Roulette', href: '/games' },
    { label: 'Blackjack', href: '/games' },
    { label: 'Poker', href: '/games' },
    { label: 'Live Casino', href: '/games' },
  ];

  const infoLinks = [
    { label: 'About Us', href: '/about' },
    { label: 'Promotions', href: '/promotions' },
    { label: 'VIP Club', href: '/vip' },
    { label: 'Affiliates', href: '/affiliates' },
  ];

  const legalLinks = [
    { label: 'Terms & Conditions', href: '/terms' },
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Responsible Gaming', href: '/responsible-gaming' },
    { label: 'Cookie Policy', href: '/cookies' },
  ];

  return (
    <footer className="bg-[hsl(var(--card))] border-t border-[hsl(var(--border))]">
      {/* Responsible gaming banner */}
      <div className="bg-[hsl(var(--background))] border-b border-[hsl(var(--border))] py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-center gap-4 text-xs text-[hsl(var(--muted-foreground))]">
          <div className="flex items-center gap-1.5">
            <AlertCircle size={14} className="text-[hsl(var(--accent))]" />
            <span>18+ Only — Gambling can be addictive. Play responsibly.</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="px-2 py-0.5 border border-[hsl(var(--border))] rounded text-[10px] tracking-widest">18+</span>
            <span className="px-2 py-0.5 border border-[hsl(var(--border))] rounded text-[10px] tracking-widest">GamCare</span>
            <span className="px-2 py-0.5 border border-[hsl(var(--border))] rounded text-[10px] tracking-widest">BeGambleAware</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand column */}
          <div className="md:col-span-1">
            <div className="mb-4">
              <span className="text-2xl font-bold tracking-wider text-[hsl(var(--primary))]" style={{ fontFamily: 'var(--font-heading)' }}>
                GOLD<span className="text-foreground">BET</span>
              </span>
              <p className="text-xs text-[hsl(var(--muted-foreground))] tracking-widest uppercase mt-0.5">Casino</p>
            </div>
            <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed mb-4">
              The premier destination for high rollers and VIP players. Experience luxury gaming at its finest.
            </p>
            <div className="flex items-center gap-2 text-xs text-[hsl(var(--muted-foreground))]">
              <Lock size={12} className="text-[hsl(var(--primary))]" />
              <span>SSL Secured & Licensed</span>
            </div>
          </div>

          {/* Games */}
          <div>
            <h3 className="text-xs font-semibold text-[hsl(var(--primary))] uppercase tracking-widest mb-4">Games</h3>
            <ul className="space-y-2">
              {gameLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="text-sm text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))] transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <h3 className="text-xs font-semibold text-[hsl(var(--primary))] uppercase tracking-widest mb-4">Information</h3>
            <ul className="space-y-2">
              {infoLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="text-sm text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))] transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-xs font-semibold text-[hsl(var(--primary))] uppercase tracking-widest mb-4">Legal</h3>
            <ul className="space-y-2">
              {legalLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="text-sm text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))] transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-[hsl(var(--border))] pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            © {currentYear} GoldBet Casino. All rights reserved. Licensed & Regulated.
          </p>
          <div className="flex items-center gap-2 text-xs text-[hsl(var(--muted-foreground))]">
            <Shield size={12} className="text-[hsl(var(--primary))]" />
            <span>Responsible Gaming | License No. GB-2024-001</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
