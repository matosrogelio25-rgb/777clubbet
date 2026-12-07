import { Link } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import { Clock, PauseCircle, EyeOff, Shield, Lock, AlertTriangle, Phone, ExternalLink, CheckCircle } from 'lucide-react';
import { responsible_gaming } from 'virtual:content';

const TOOL_ICONS: Record<string, React.ReactNode> = {
  clock: <Clock size={22} />,
  pause: <PauseCircle size={22} />,
  'eye-off': <EyeOff size={22} />,
  'cool-down': <Clock size={22} />,
  shield: <Shield size={22} />,
  lock: <Lock size={22} />,
};

export default function ResponsibleGamingPage() {
  return (
    <>
      <Helmet>
        <title>Responsible Gaming — Deposit Limits & Self-Exclusion | GoldBet</title>
        <meta name="description" content="GoldBet's responsible gaming tools: deposit limits, self-exclusion, cool-off periods, and support resources for problem gambling. Play safely." />
        <meta property="og:title" content="Responsible Gaming — Deposit Limits & Self-Exclusion | GoldBet" />
        <meta property="og:description" content="Deposit limits, self-exclusion, and support resources to help you stay in control of your gambling." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://777clubbet.win/responsible-gaming" />
        <meta property="og:image" content="https://777clubbet.win/og-image.svg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://777clubbet.win/og-image.svg" />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          '@id': 'https://777clubbet.win/responsible-gaming#webpage',
          name: 'Responsible Gaming — GoldBet Casino',
          url: 'https://777clubbet.win/responsible-gaming',
          description: 'Responsible gaming tools including deposit limits, self-exclusion, and problem gambling support resources.',
          isPartOf: { '@id': 'https://777clubbet.win/#website' },
          about: { '@id': 'https://777clubbet.win/#organization' },
        }).replace(/</g, '\u003c')}</script>
      </Helmet>

      <main className="min-h-screen bg-[hsl(var(--background))] pt-24 pb-20">

        {/* ── Hero ─────────────────────────────────────────────── */}
        <section className="relative overflow-hidden border-b border-[hsl(var(--border))] py-16 px-4">
          <div className="absolute inset-0 bg-gradient-to-br from-[hsl(var(--primary))]/5 via-transparent to-[hsl(var(--accent))]/5 pointer-events-none" />
          <div className="max-w-3xl mx-auto text-center relative">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <p className="text-xs text-[hsl(var(--primary))] uppercase tracking-widest mb-3">{responsible_gaming.hero.eyebrow}</p>
              <h1 className="text-3xl md:text-5xl font-black text-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
                {responsible_gaming.hero.title}
              </h1>
              <p className="text-[hsl(var(--muted-foreground))] text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
                {responsible_gaming.hero.subtitle}
              </p>
            </motion.div>
          </div>
        </section>

        <div className="max-w-5xl mx-auto px-4 py-14 space-y-16">

          {/* ── Commitment ───────────────────────────────────────── */}
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            aria-labelledby="commitment-heading"
          >
            <h2 id="commitment-heading" className="text-xl font-bold text-foreground mb-5" style={{ fontFamily: 'var(--font-heading)' }}>
              {responsible_gaming.commitment.heading}
            </h2>
            <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-sm p-6 space-y-4">
              {responsible_gaming.commitment.body.map((p) => (
                <p key={p.id} className="text-[hsl(var(--muted-foreground))] leading-relaxed">{p.text}</p>
              ))}
            </div>
          </motion.section>

          {/* ── Tools ────────────────────────────────────────────── */}
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            aria-labelledby="tools-heading"
          >
            <h2 id="tools-heading" className="text-xl font-bold text-foreground mb-6" style={{ fontFamily: 'var(--font-heading)' }}>
              {responsible_gaming.tools.heading}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {responsible_gaming.tools.items.map((tool, i) => (
                <motion.div
                  key={tool.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                  className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-sm p-5 hover:border-[hsl(var(--primary))]/40 transition-colors"
                >
                  <div className="w-10 h-10 rounded-sm bg-[hsl(var(--primary))]/10 flex items-center justify-center text-[hsl(var(--primary))] mb-4">
                    {TOOL_ICONS[tool.icon] ?? <Shield size={22} />}
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{tool.title}</h3>
                  <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">{tool.description}</p>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* ── Warning Signs ────────────────────────────────────── */}
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            aria-labelledby="warning-heading"
          >
            <div className="bg-[hsl(var(--destructive))]/8 border border-[hsl(var(--destructive))]/25 rounded-sm p-6 md:p-8">
              <div className="flex items-center gap-3 mb-4">
                <AlertTriangle size={20} className="text-[hsl(var(--destructive))] shrink-0" />
                <h2 id="warning-heading" className="text-xl font-bold text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
                  {responsible_gaming.warning_signs.heading}
                </h2>
              </div>
              <p className="text-[hsl(var(--muted-foreground))] mb-5 text-sm">{responsible_gaming.warning_signs.intro}</p>
              <ul className="space-y-3">
                {responsible_gaming.warning_signs.signs.map((sign) => (
                  <li key={sign.id} className="flex items-start gap-3 text-sm text-[hsl(var(--muted-foreground))]">
                    <CheckCircle size={15} className="text-[hsl(var(--destructive))] mt-0.5 shrink-0" />
                    <span>{sign.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.section>

          {/* ── Resources ────────────────────────────────────────── */}
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            aria-labelledby="resources-heading"
          >
            <h2 id="resources-heading" className="text-xl font-bold text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
              {responsible_gaming.resources.heading}
            </h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] mb-6">{responsible_gaming.resources.intro}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {responsible_gaming.resources.items.map((res) => (
                <a
                  key={res.id}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-4 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-sm p-5 hover:border-[hsl(var(--primary))]/40 transition-colors"
                >
                  <div className="w-9 h-9 rounded-sm bg-[hsl(var(--primary))]/10 flex items-center justify-center text-[hsl(var(--primary))] shrink-0 mt-0.5">
                    <Phone size={16} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="font-semibold text-foreground text-sm">{res.name}</span>
                      <ExternalLink size={11} className="text-[hsl(var(--muted-foreground))] opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <p className="text-xs text-[hsl(var(--muted-foreground))] mb-1">{res.description}</p>
                    <span className="text-xs font-medium text-[hsl(var(--primary))]">{res.contact}</span>
                  </div>
                </a>
              ))}
            </div>
          </motion.section>

          {/* ── CTA ──────────────────────────────────────────────── */}
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-sm border border-[hsl(var(--primary))]/30 bg-[hsl(var(--card))] p-8 text-center"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-[hsl(var(--primary))]/5 via-transparent to-[hsl(var(--accent))]/5 pointer-events-none" />
            <Shield size={28} className="text-[hsl(var(--primary))] mx-auto mb-3" />
            <h2 className="text-xl font-black text-foreground mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
              {responsible_gaming.cta.heading}
            </h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))] mb-6 max-w-md mx-auto">
              {responsible_gaming.cta.body}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to="/dashboard"
                className="px-6 py-3 text-sm font-bold text-[hsl(var(--primary-foreground))] bg-[hsl(var(--primary))] rounded-sm uppercase tracking-widest hover:brightness-110 transition-all"
              >
                {responsible_gaming.cta.primaryLabel}
              </Link>
              <Link
                to="/contact"
                className="px-6 py-3 text-sm font-semibold text-foreground border border-[hsl(var(--border))] rounded-sm uppercase tracking-widest hover:border-[hsl(var(--primary))]/50 transition-all"
              >
                {responsible_gaming.cta.secondaryLabel}
              </Link>
            </div>
          </motion.section>

          {/* ── Min age / tagline ─────────────────────────────────── */}
          <div className="text-center border-t border-[hsl(var(--border))] pt-8">
            <p className="text-xs text-[hsl(var(--muted-foreground))] uppercase tracking-widest">
              {responsible_gaming.minAge}+ only · {responsible_gaming.tagline}
            </p>
          </div>

        </div>
      </main>
    </>
  );
}
