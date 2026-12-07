import { useState } from 'react';
import { Link } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import { Crown, CheckCircle, Percent, User, Zap, ArrowUp, Clock, Gift, ChevronRight, Star } from 'lucide-react';
import { vip } from 'virtual:content';

const TIER_STYLE: Record<string, { gradient: string; border: string; text: string; glow: string; badge: string }> = {
  Bronze:   { gradient: 'from-amber-900/40 to-amber-950/20',   border: 'border-amber-700/50',   text: 'text-amber-500',   glow: 'shadow-amber-900/30',   badge: 'bg-amber-700/30 text-amber-400' },
  Silver:   { gradient: 'from-slate-600/30 to-slate-800/20',   border: 'border-slate-500/40',   text: 'text-slate-300',   glow: 'shadow-slate-700/30',   badge: 'bg-slate-600/30 text-slate-300' },
  Gold:     { gradient: 'from-yellow-700/30 to-yellow-900/15', border: 'border-yellow-500/50',  text: 'text-yellow-400',  glow: 'shadow-yellow-900/40',  badge: 'bg-yellow-600/30 text-yellow-300' },
  Platinum: { gradient: 'from-cyan-700/25 to-cyan-900/15',     border: 'border-cyan-500/40',    text: 'text-cyan-300',    glow: 'shadow-cyan-900/30',    badge: 'bg-cyan-700/25 text-cyan-300' },
  Diamond:  { gradient: 'from-violet-700/30 to-violet-900/15', border: 'border-violet-500/50',  text: 'text-violet-300',  glow: 'shadow-violet-900/40',  badge: 'bg-violet-700/30 text-violet-300' },
};

const BENEFIT_ICONS: Record<string, React.ReactNode> = {
  percent:  <Percent size={20} />,
  user:     <User size={20} />,
  zap:      <Zap size={20} />,
  'arrow-up': <ArrowUp size={20} />,
  clock:    <Clock size={20} />,
  gift:     <Gift size={20} />,
};

const TIER_ORDER = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond'];

export default function VipPage() {
  const [activeTier, setActiveTier] = useState('Gold');
  const selected = vip.tiers.find((t) => t.name === activeTier) ?? vip.tiers[2];
  const selectedStyle = TIER_STYLE[selected.name] ?? TIER_STYLE['Gold'];
  const tierIndex = TIER_ORDER.indexOf(activeTier);

  return (
    <>
      <Helmet>
        <title>VIP Club — Cashback up to 20% & Exclusive Rewards | GoldBet</title>
        <meta name="description" content="Join GoldBet's exclusive VIP Club. Five elite tiers from Bronze to Diamond. Earn cashback up to 20%, dedicated account managers, and luxury rewards." />
        <meta property="og:title" content="VIP Club — Cashback up to 20% & Exclusive Rewards | GoldBet" />
        <meta property="og:description" content="Five elite tiers. Cashback up to 20%. Personal VIP host. Unlimited limits. Join GoldBet VIP today." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://777clubbet.win/vip" />
        <meta property="og:image" content="https://777clubbet.win/og-image.svg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://777clubbet.win/og-image.svg" />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          '@id': 'https://777clubbet.win/vip#webpage',
          name: 'VIP Club — GoldBet Casino',
          url: 'https://777clubbet.win/vip',
          description: 'Five elite VIP tiers with cashback up to 20%, dedicated account managers, and luxury rewards.',
          isPartOf: { '@id': 'https://777clubbet.win/#website' },
          about: { '@id': 'https://777clubbet.win/#organization' },
        }).replace(/</g, '\u003c')}</script>
      </Helmet>

      <main className="min-h-screen bg-[hsl(var(--background))] pt-24 pb-20">

        {/* ── Hero ─────────────────────────────────────────────── */}
        <section className="relative overflow-hidden border-b border-[hsl(var(--border))] py-20 px-4">
          <div className="absolute inset-0 bg-gradient-to-br from-[hsl(var(--primary))]/10 via-transparent to-violet-900/10 pointer-events-none" />
          {/* decorative crown watermark */}
          <Crown className="absolute right-8 top-1/2 -translate-y-1/2 opacity-[0.04] text-[hsl(var(--primary))] pointer-events-none" size={320} />
          <div className="max-w-3xl mx-auto text-center relative">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <div className="inline-flex items-center gap-2 mb-4">
                <Crown size={18} className="text-[hsl(var(--primary))]" />
                <p className="text-xs text-[hsl(var(--primary))] uppercase tracking-widest">{vip.hero.eyebrow}</p>
              </div>
              <h1 className="text-4xl md:text-6xl font-black text-foreground mb-5 leading-tight" style={{ fontFamily: 'var(--font-heading)' }}>
                {vip.hero.title}
              </h1>
              <p className="text-[hsl(var(--muted-foreground))] text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
                {vip.hero.subtitle}
              </p>
            </motion.div>
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-4 py-14 space-y-20">

          {/* ── Tier Selector + Detail ────────────────────────── */}
          <section aria-labelledby="tiers-heading">
            <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-10">
              <h2 id="tiers-heading" className="text-2xl md:text-3xl font-black text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
                VIP Tier Progression
              </h2>
              <p className="text-sm text-[hsl(var(--muted-foreground))]">Select a tier to explore its perks</p>
            </motion.div>

            {/* Tier tabs */}
            <div className="flex items-center justify-center gap-2 flex-wrap mb-8" role="tablist" aria-label="VIP tiers">
              {vip.tiers.map((tier) => {
                const s = TIER_STYLE[tier.name] ?? TIER_STYLE['Gold'];
                const isActive = activeTier === tier.name;
                return (
                  <button
                    key={tier.id}
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTier(tier.name)}
                    className={`px-5 py-2.5 rounded-sm text-sm font-bold border transition-all ${
                      isActive
                        ? `${s.badge} ${s.border} scale-105 shadow-lg ${s.glow}`
                        : 'bg-[hsl(var(--card))] border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:border-[hsl(var(--primary))]/30'
                    }`}
                  >
                    {tier.name}
                  </button>
                );
              })}
            </div>

            {/* Progression bar */}
            <div className="mb-8 max-w-2xl mx-auto">
              <div className="flex justify-between text-xs text-[hsl(var(--muted-foreground))] mb-2">
                <span>Bronze</span><span>Silver</span><span>Gold</span><span>Platinum</span><span>Diamond</span>
              </div>
              <div className="h-2 bg-[hsl(var(--card))] rounded-full border border-[hsl(var(--border))] overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-amber-700 via-yellow-400 via-cyan-400 to-violet-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${((tierIndex + 1) / TIER_ORDER.length) * 100}%` }}
                  transition={{ duration: 0.6, ease: 'easeOut' as const }}
                />
              </div>
              <p className="text-xs text-[hsl(var(--muted-foreground))] mt-2 text-center">
                Showing <span className={`font-bold ${selectedStyle.text}`}>{selected.name}</span> — {selected.points} pts
              </p>
            </div>

            {/* Selected tier detail card */}
            <motion.div
              key={activeTier}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`relative overflow-hidden rounded-sm border bg-gradient-to-br ${selectedStyle.gradient} ${selectedStyle.border} p-8 md:p-10`}
            >
              <div className="flex flex-col md:flex-row gap-8">
                {/* Left: header + perks */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-6">
                    <div className={`w-12 h-12 rounded-sm flex items-center justify-center ${selectedStyle.badge}`}>
                      <Crown size={22} />
                    </div>
                    <div>
                      <h3 className={`text-2xl font-black ${selectedStyle.text}`} style={{ fontFamily: 'var(--font-heading)' }}>
                        {selected.name}
                      </h3>
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">{selected.points} points</p>
                    </div>
                  </div>
                  <ul className="space-y-3">
                    {selected.perks.map((perk, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-[hsl(var(--muted-foreground))]">
                        <CheckCircle size={15} className={`mt-0.5 shrink-0 ${selectedStyle.text}`} />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Right: stat grid */}
                <div className="md:w-64 grid grid-cols-2 gap-3 content-start">
                  {[
                    { label: 'Cashback', value: selected.cashback },
                    { label: 'Withdrawal', value: selected.withdrawalLimit },
                    { label: 'Deposits', value: selected.depositLimit },
                    { label: 'Support', value: selected.support },
                  ].map((stat) => (
                    <div key={stat.label} className="bg-[hsl(var(--background))]/50 border border-[hsl(var(--border))] rounded-sm p-3">
                      <p className="text-xs text-[hsl(var(--muted-foreground))] mb-1">{stat.label}</p>
                      <p className={`text-sm font-bold ${selectedStyle.text}`}>{stat.value}</p>
                    </div>
                  ))}
                  {selected.manager && (
                    <div className="col-span-2 bg-[hsl(var(--background))]/50 border border-[hsl(var(--border))] rounded-sm p-3 flex items-center gap-2">
                      <User size={14} className={selectedStyle.text} />
                      <span className="text-xs text-[hsl(var(--muted-foreground))]">Dedicated account manager</span>
                    </div>
                  )}
                  {selected.exclusiveGames && (
                    <div className="col-span-2 bg-[hsl(var(--background))]/50 border border-[hsl(var(--border))] rounded-sm p-3 flex items-center gap-2">
                      <Star size={14} className={selectedStyle.text} />
                      <span className="text-xs text-[hsl(var(--muted-foreground))]">Exclusive game access</span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </section>

          {/* ── Benefits Grid ─────────────────────────────────── */}
          <section aria-labelledby="benefits-heading">
            <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-8 text-center">
              <h2 id="benefits-heading" className="text-2xl md:text-3xl font-black text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
                Exclusive VIP Benefits
              </h2>
              <p className="text-sm text-[hsl(var(--muted-foreground))] max-w-xl mx-auto">Every tier unlocks more. Diamond members enjoy the full suite.</p>
            </motion.div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {vip.benefits.map((b, i) => (
                <motion.div
                  key={b.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.07 }}
                  className="group bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-sm p-6 hover:border-[hsl(var(--primary))]/40 transition-colors"
                >
                  <div className="w-11 h-11 rounded-sm bg-[hsl(var(--primary))]/10 flex items-center justify-center text-[hsl(var(--primary))] mb-4 group-hover:bg-[hsl(var(--primary))]/20 transition-colors">
                    {BENEFIT_ICONS[b.icon] ?? <Crown size={20} />}
                  </div>
                  <h3 className="font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>{b.title}</h3>
                  <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">{b.description}</p>
                </motion.div>
              ))}
            </div>
          </section>

          {/* ── How It Works ──────────────────────────────────── */}
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            aria-labelledby="how-heading"
          >
            <div className="mb-8 text-center">
              <h2 id="how-heading" className="text-2xl md:text-3xl font-black text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
                {vip.howItWorks.heading}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {vip.howItWorks.steps.map((step, i) => (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="relative bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-sm p-6"
                >
                  {i < vip.howItWorks.steps.length - 1 && (
                    <ChevronRight size={16} className="hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 text-[hsl(var(--primary))]/40 z-10" />
                  )}
                  <div className="w-10 h-10 rounded-full bg-[hsl(var(--primary))] flex items-center justify-center text-[hsl(var(--primary-foreground))] font-black text-sm mb-4">
                    {step.step}
                  </div>
                  <h3 className="font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>{step.title}</h3>
                  <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">{step.detail}</p>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* ── CTA ───────────────────────────────────────────── */}
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-sm border border-[hsl(var(--primary))]/30 bg-[hsl(var(--card))] p-10 text-center"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-[hsl(var(--primary))]/6 via-transparent to-violet-900/8 pointer-events-none" />
            <Crown size={30} className="text-[hsl(var(--primary))] mx-auto mb-3" />
            <h2 className="text-2xl font-black text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
              {vip.cta.heading}
            </h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] mb-7 max-w-sm mx-auto">{vip.cta.body}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-8 py-3 text-sm font-bold text-[hsl(var(--primary-foreground))] bg-[hsl(var(--primary))] rounded-sm uppercase tracking-widest hover:brightness-110 transition-all"
              >
                <span>{vip.cta.primaryLabel}</span>
                <ChevronRight size={15} />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-8 py-3 text-sm font-semibold text-foreground border border-[hsl(var(--border))] rounded-sm uppercase tracking-widest hover:border-[hsl(var(--primary))]/50 transition-all"
              >
                {vip.cta.secondaryLabel}
              </Link>
            </div>
          </motion.section>

        </div>
      </main>
    </>
  );
}
