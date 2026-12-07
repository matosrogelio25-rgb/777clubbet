import { Link } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import { Gift, Star, CheckCircle, Zap, Crown, ChevronRight } from 'lucide-react';
import { promotions } from 'virtual:content';

const TIER_COLORS: Record<string, string> = {
  Bronze: 'from-amber-700/30 to-amber-900/10 border-amber-700/40',
  Silver: 'from-slate-400/20 to-slate-600/10 border-slate-400/30',
  Gold: 'from-yellow-500/25 to-yellow-700/10 border-yellow-500/40',
  Platinum: 'from-cyan-400/20 to-cyan-600/10 border-cyan-400/30',
  Diamond: 'from-violet-400/25 to-violet-600/10 border-violet-400/40',
};

const TIER_TEXT: Record<string, string> = {
  Bronze: 'text-amber-600',
  Silver: 'text-slate-300',
  Gold: 'text-yellow-400',
  Platinum: 'text-cyan-300',
  Diamond: 'text-violet-300',
};

const BADGE_COLORS: Record<string, string> = {
  Weekly: 'bg-[hsl(var(--info))]/15 text-[hsl(var(--info))]',
  Daily: 'bg-[hsl(var(--success))]/15 text-[hsl(var(--success))]',
  Ongoing: 'bg-[hsl(var(--primary))]/15 text-[hsl(var(--primary))]',
  Live: 'bg-[hsl(var(--accent))]/15 text-[hsl(var(--accent))]',
  Jackpot: 'bg-[hsl(var(--warning))]/15 text-[hsl(var(--warning))]',
  VIP: 'bg-violet-500/15 text-violet-300',
  'New Players': 'bg-[hsl(var(--primary))]/20 text-[hsl(var(--primary))]',
};

export default function PromotionsPage() {
  return (
    <>
      <Helmet>
        <title>Casino Bonuses & Promotions — 100% up to $1,000 | GoldBet</title>
        <meta name="description" content="Claim GoldBet's 100% welcome bonus up to $1,000 + 200 free spins. Plus reload bonuses, weekly cashback, VIP rewards, and daily jackpot races." />
        <meta property="og:title" content="Casino Bonuses & Promotions — 100% up to $1,000 | GoldBet" />
        <meta property="og:description" content="100% welcome bonus up to $1,000 + 200 free spins. Reload bonuses, cashback, VIP rewards, and jackpot races." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://777clubbet.win/promotions" />
        <meta property="og:image" content="https://777clubbet.win/og-image.svg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://777clubbet.win/og-image.svg" />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          '@id': 'https://777clubbet.win/promotions#webpage',
          name: 'Casino Bonuses & Promotions — GoldBet Casino',
          url: 'https://777clubbet.win/promotions',
          description: '100% welcome bonus up to $1,000 + 200 free spins, reload bonuses, cashback, and VIP rewards.',
          isPartOf: { '@id': 'https://777clubbet.win/#website' },
          about: { '@id': 'https://777clubbet.win/#organization' },
        }).replace(/</g, '\u003c')}</script>
      </Helmet>

      <main className="min-h-screen bg-[hsl(var(--background))] pt-24 pb-20">

        {/* Hero */}
        <section className="relative overflow-hidden border-b border-[hsl(var(--border))] py-16 px-4">
          <div className="absolute inset-0 bg-gradient-to-br from-[hsl(var(--primary))]/8 via-transparent to-[hsl(var(--accent))]/8 pointer-events-none" />
          <div className="max-w-3xl mx-auto text-center relative">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <p className="text-xs text-[hsl(var(--primary))] uppercase tracking-widest mb-3">{promotions.hero.eyebrow}</p>
              <h1 className="text-3xl md:text-5xl font-black text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
                {promotions.hero.title}
              </h1>
              <p className="text-[hsl(var(--muted-foreground))] text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
                {promotions.hero.subtitle}
              </p>
            </motion.div>
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-4 py-14 space-y-20">

          {/* Welcome Bonus */}
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            aria-labelledby="welcome-heading"
          >
            <div className="relative overflow-hidden rounded-sm border border-[hsl(var(--primary))]/40 bg-[hsl(var(--card))]">
              <div className="absolute inset-0 bg-gradient-to-br from-[hsl(var(--primary))]/10 via-transparent to-[hsl(var(--accent))]/8 pointer-events-none" />
              <div className="relative p-8 md:p-12">
                <div className="flex flex-col md:flex-row md:items-start gap-8">
                  <div className="flex-1">
                    <span className={`inline-block text-xs font-bold px-3 py-1 rounded-full mb-4 ${BADGE_COLORS['New Players']}`}>
                      {promotions.welcome.badge}
                    </span>
                    <h2 id="welcome-heading" className="text-2xl md:text-4xl font-black text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
                      {promotions.welcome.title}
                    </h2>
                    <p className="text-2xl md:text-3xl font-bold text-[hsl(var(--primary))] mb-4">
                      {promotions.welcome.headline}
                    </p>
                    <p className="text-[hsl(var(--muted-foreground))] leading-relaxed mb-6 max-w-lg">
                      {promotions.welcome.description}
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3 mb-6">
                      <Link
                        to="/register"
                        className="inline-flex items-center justify-center gap-2 px-7 py-3 text-sm font-bold text-[hsl(var(--primary-foreground))] bg-[hsl(var(--primary))] rounded-sm uppercase tracking-widest hover:brightness-110 transition-all"
                      >
                        <Gift size={16} />
                        <span>{promotions.welcome.cta}</span>
                      </Link>
                    </div>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]/70">{promotions.welcome.terms}</p>
                  </div>
                  <div className="md:w-64 space-y-3">
                    {promotions.welcome.steps.map((s) => (
                      <div key={s.id} className="flex items-center gap-4 bg-[hsl(var(--background))]/60 border border-[hsl(var(--border))] rounded-sm p-4">
                        <div className="w-8 h-8 rounded-full bg-[hsl(var(--primary))] flex items-center justify-center text-[hsl(var(--primary-foreground))] font-black text-sm shrink-0">
                          {s.step}
                        </div>
                        <div>
                          <p className="font-semibold text-foreground text-sm">{s.label}</p>
                          <p className="text-xs text-[hsl(var(--muted-foreground))]">{s.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.section>

          {/* Ongoing Promotions */}
          <section aria-labelledby="promos-heading">
            <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-8">
              <h2 id="promos-heading" className="text-2xl font-black text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
                Current Promotions
              </h2>
              <p className="text-[hsl(var(--muted-foreground))] mt-1 text-sm">Active offers available to all players.</p>
            </motion.div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {promotions.promotions.map((promo, i) => (
                <motion.div
                  key={promo.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.07 }}
                  className="group flex flex-col bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-sm p-6 hover:border-[hsl(var(--primary))]/40 transition-colors"
                >
                  <div className="flex items-start justify-between mb-4">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${BADGE_COLORS[promo.badge] ?? 'bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]'}`}>
                      {promo.badge}
                    </span>
                    <Zap size={16} className="text-[hsl(var(--primary))]/40 group-hover:text-[hsl(var(--primary))] transition-colors" />
                  </div>
                  <h3 className="font-bold text-foreground text-lg mb-1" style={{ fontFamily: 'var(--font-heading)' }}>
                    {promo.title}
                  </h3>
                  <p className="text-2xl font-black text-[hsl(var(--primary))] mb-3">{promo.highlight}</p>
                  <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed mb-4 flex-1">{promo.description}</p>
                  <p className="text-xs text-[hsl(var(--muted-foreground))]/60 border-t border-[hsl(var(--border))] pt-3">{promo.terms}</p>
                </motion.div>
              ))}
            </div>
          </section>

          {/* VIP Tiers */}
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            aria-labelledby="vip-heading"
          >
            <div className="mb-8 text-center">
              <div className="inline-flex items-center gap-2 mb-3">
                <Crown size={20} className="text-[hsl(var(--primary))]" />
                <h2 id="vip-heading" className="text-2xl font-black text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
                  {promotions.vip.heading}
                </h2>
              </div>
              <p className="text-[hsl(var(--muted-foreground))] text-sm max-w-xl mx-auto">{promotions.vip.subheading}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {promotions.vip.tiers.map((tier, i) => (
                <motion.div
                  key={tier.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className={`relative rounded-sm border bg-gradient-to-b p-5 ${TIER_COLORS[tier.name] ?? 'from-[hsl(var(--card))] to-[hsl(var(--card))] border-[hsl(var(--border))]'}`}
                >
                  {tier.name === 'Diamond' && (
                    <div className="absolute -top-2 left-1/2 -translate-x-1/2">
                      <span className="bg-violet-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">Top Tier</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 mb-3">
                    <Star size={14} className={TIER_TEXT[tier.name] ?? 'text-[hsl(var(--primary))]'} />
                    <span className={`font-black text-base ${TIER_TEXT[tier.name] ?? 'text-foreground'}`} style={{ fontFamily: 'var(--font-heading)' }}>
                      {tier.name}
                    </span>
                  </div>
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mb-4">{tier.requirement}</p>
                  <ul className="space-y-2">
                    {tier.perks.map((perk, j) => (
                      <li key={j} className="flex items-start gap-2 text-xs text-[hsl(var(--muted-foreground))]">
                        <CheckCircle size={12} className={`mt-0.5 shrink-0 ${TIER_TEXT[tier.name] ?? 'text-[hsl(var(--primary))]'}`} />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* CTA */}
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-sm border border-[hsl(var(--primary))]/30 bg-[hsl(var(--card))] p-10 text-center"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-[hsl(var(--primary))]/6 via-transparent to-[hsl(var(--accent))]/6 pointer-events-none" />
            <Gift size={28} className="text-[hsl(var(--primary))] mx-auto mb-3" />
            <h2 className="text-2xl font-black text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
              {promotions.cta.heading}
            </h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] mb-7 max-w-sm mx-auto">{promotions.cta.body}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-8 py-3 text-sm font-bold text-[hsl(var(--primary-foreground))] bg-[hsl(var(--primary))] rounded-sm uppercase tracking-widest hover:brightness-110 transition-all"
              >
                <span>{promotions.cta.primaryLabel}</span>
                <ChevronRight size={15} />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-8 py-3 text-sm font-semibold text-foreground border border-[hsl(var(--border))] rounded-sm uppercase tracking-widest hover:border-[hsl(var(--primary))]/50 transition-all"
              >
                {promotions.cta.secondaryLabel}
              </Link>
            </div>
          </motion.section>

        </div>
      </main>
    </>
  );
}
