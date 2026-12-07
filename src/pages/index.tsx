import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { Flame, Crown, Zap, Star, Play, ChevronRight, Gift, Trophy, Users, DollarSign } from 'lucide-react';
import { home } from 'virtual:content';

// Featured games for the homepage lobby
const FEATURED = [
  { id: 'gates-olympus', title: 'Gates of Olympus',  provider: 'PP',   badge: 'jackpot', color: 'from-violet-700 to-violet-900',  image: '/airo-assets/images/games/gates-of-olympus' },
  { id: 'crazy777',      title: 'Crazy 777',          provider: 'JILI', badge: 'hot',     color: 'from-yellow-600 to-yellow-900',  image: '/airo-assets/images/games/crazy-777' },
  { id: 'mahjong-ways',  title: 'Mahjong Ways 2',     provider: 'PG',   badge: 'hot',     color: 'from-red-600 to-rose-900',       image: '/airo-assets/images/games/mahjong-ways' },
  { id: 'cleopatra',     title: 'Cleopatra',          provider: 'IGT',  badge: 'featured',color: 'from-yellow-800 to-amber-950',   image: '/airo-assets/images/games/cleopatra' },
  { id: 'sweet-bonanza', title: 'Sweet Bonanza',      provider: 'PP',   badge: 'hot',     color: 'from-pink-600 to-pink-900',      image: '/airo-assets/images/games/sweet-bonanza' },
  { id: 'fortune-gems',  title: 'Fortune Gems',       provider: 'JILI', badge: 'jackpot', color: 'from-lime-600 to-lime-900',      image: '/airo-assets/images/games/fortune-gems' },
];

const LIVE_GAMES = [
  { id: 'pp-baccarat',   title: 'Live Baccarat',   provider: 'PP',   color: 'from-teal-700 to-teal-900',       image: '/airo-assets/images/games/live-baccarat' },
  { id: 'igt-roulette',  title: 'Live Roulette',   provider: 'IGT',  color: 'from-green-700 to-green-900',     image: '/airo-assets/images/games/live-roulette' },
  { id: 'igt-blackjack', title: 'Live Blackjack',  provider: 'IGT',  color: 'from-emerald-700 to-emerald-900', image: '/airo-assets/images/games/live-blackjack' },
  { id: 'jili-poker',    title: 'Live Poker',      provider: 'JILI', color: 'from-red-800 to-red-950',         image: '/airo-assets/images/games/live-poker' },
];

const BADGE_ICON: Record<string, React.ReactNode> = {
  hot:      <Flame size={9} />,
  new:      <Zap size={9} />,
  jackpot:  <Crown size={9} />,
  featured: <Star size={9} />,
};
const BADGE_COLOR: Record<string, string> = {
  hot:      'bg-orange-500',
  new:      'bg-blue-500',
  jackpot:  'bg-[hsl(var(--primary))]',
  featured: 'bg-green-500',
};

const STAT_ICONS = [Trophy, DollarSign, Users, Gift];

const PROVIDERS = [
  { id: 'PP',   color: 'bg-blue-600',   label: 'Pragmatic Play' },
  { id: 'JILI', color: 'bg-orange-600', label: 'JILI' },
  { id: 'IGT',  color: 'bg-purple-600', label: 'IGT' },
  { id: 'PG',   color: 'bg-red-600',    label: 'PG Soft' },
];

interface GameItem {
  id: string;
  title: string;
  provider: string;
  badge?: string;
  color: string;
  image: string;
}

function MiniTile({ game }: { game: GameItem }) {
  const playUrl = `/play?game=${game.id}&provider=${game.provider}&title=${encodeURIComponent(game.title)}`;
  return (
    <Link to={playUrl}>
      <motion.div
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.97 }}
        className="relative rounded-lg overflow-hidden aspect-[3/4] cursor-pointer group"
      >
        {/* Fallback gradient */}
        <div className={`absolute inset-0 bg-gradient-to-b ${game.color}`} />
        <img src={game.image} alt={game.title} loading="lazy" width={120} height={160}
          className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute top-1.5 left-1.5 bg-black/60 rounded px-1.5 py-0.5 text-[9px] font-black text-white">
          {game.provider}
        </div>
        {game.badge && (
          <div className={`absolute top-1.5 right-1.5 ${BADGE_COLOR[game.badge]} rounded px-1.5 py-0.5 text-[9px] font-black text-white flex items-center gap-0.5`}>
            {BADGE_ICON[game.badge]}
          </div>
        )}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
          <div className="w-9 h-9 rounded-full bg-[hsl(var(--primary))] flex items-center justify-center">
            <Play size={16} fill="currentColor" className="text-[hsl(var(--primary-foreground))] ml-0.5" />
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-1.5 pt-3">
          <p className="text-white text-[10px] font-bold leading-tight line-clamp-2">{game.title}</p>
        </div>
      </motion.div>
    </Link>
  );
}

export default function HomePage() {
  return (
    <>
      <Helmet>
        <title>GoldBet Casino — Play & Win Online</title>
        <meta name="description" content="GoldBet Casino — Top slots from PP, JILI, IGT and PG Soft. 100% Welcome Bonus up to $1,000. Deposit via USDT or Binance Pay. Play now at 777clubbet.win." />
        <meta property="og:title" content="GoldBet Casino — Play & Win Online" />
        <meta property="og:description" content="Top casino games. 100% Welcome Bonus up to $1,000. Slots, live dealer, roulette and more." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://777clubbet.win/" />
        <meta property="og:image" content="https://777clubbet.win/og-image.svg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://777clubbet.win/og-image.svg" />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebSite',
              '@id': 'https://777clubbet.win/#website',
              name: 'GoldBet Casino',
              url: 'https://777clubbet.win/',
              potentialAction: { '@type': 'SearchAction', target: 'https://777clubbet.win/games?q={search_term_string}', 'query-input': 'required name=search_term_string' },
            },
            {
              '@type': 'Organization',
              '@id': 'https://777clubbet.win/#organization',
              name: 'GoldBet Casino',
              url: 'https://777clubbet.win/',
              logo: 'https://777clubbet.win/og-image.svg',
            },
            {
              '@type': 'WebPage',
              '@id': 'https://777clubbet.win/#webpage',
              url: 'https://777clubbet.win/',
              name: 'GoldBet Casino — Play & Win Online',
              isPartOf: { '@id': 'https://777clubbet.win/#website' },
              about: { '@id': 'https://777clubbet.win/#organization' },
              datePublished: '2026-12-07',
              dateModified: '2026-12-07',
            },
          ],
        }).replace(/</g, '\u003c')}</script>
      </Helmet>

      <div className="min-h-screen bg-[hsl(var(--background))]">

        {/* ── Hero banner ──────────────────────────────────────── */}
        <div className="relative overflow-hidden">
          <img
            src="/airo-assets/images/pages/home/hero"
            alt="GoldBet Casino"
            className="w-full h-44 object-cover"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent pointer-events-none" />
          <div className="absolute inset-0 flex flex-col justify-center px-4">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
              <p className="text-[hsl(var(--primary))] text-xs font-black uppercase tracking-widest mb-1">{home.hero.eyebrow}</p>
              <h1 className="text-white text-2xl font-black leading-tight" style={{ fontFamily: 'var(--font-heading)' }}>
                {home.hero.title}<br />
                <span className="text-[hsl(var(--primary))]">{home.hero.highlight}</span>
              </h1>
              <p className="text-white/70 text-xs mt-1 mb-3">{home.hero.subtitle}</p>
              <Link to="/register"
                className="inline-flex items-center gap-1.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] text-xs font-black px-5 py-2.5 rounded-full uppercase tracking-wide"
              >
                {home.hero.cta} <ChevronRight size={13} />
              </Link>
            </motion.div>
          </div>
        </div>

        {/* ── Stats strip ──────────────────────────────────────── */}
        <div className="grid grid-cols-4 bg-[hsl(var(--card))] border-b border-[hsl(var(--border))]">
          {home.stats.map((stat, i) => {
            const Icon = STAT_ICONS[i];
            return (
              <div key={stat.id} className="flex flex-col items-center py-2.5 gap-0.5">
                <Icon size={14} className="text-[hsl(var(--primary))]" />
                <span className="text-[hsl(var(--primary))] text-xs font-black">{stat.value}</span>
                <span className="text-[hsl(var(--muted-foreground))] text-[9px] text-center leading-tight">{stat.label}</span>
              </div>
            );
          })}
        </div>

        {/* ── Provider logos ───────────────────────────────────── */}
        <div className="px-3 py-3 border-b border-[hsl(var(--border))]">
          <div className="flex gap-2 overflow-x-auto scrollbar-none">
            {PROVIDERS.map((p) => (
              <Link key={p.id} to={`/games`}
                className="shrink-0 flex items-center gap-2 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-lg px-4 py-2"
              >
                <span className={`w-2.5 h-2.5 rounded-full ${p.color}`} />
                <span className="text-xs font-black text-foreground">{p.id}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="px-3 py-3 flex flex-col gap-5">

          {/* ── Hot Games ────────────────────────────────────────── */}
          <section>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <Flame size={14} className="text-orange-500" />
                <h2 className="text-sm font-black text-foreground uppercase tracking-wide">{home.hotGamesLabel}</h2>
              </div>
              <Link to="/games" className="flex items-center gap-0.5 text-[10px] text-[hsl(var(--primary))] font-semibold">
                See All <ChevronRight size={11} />
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {FEATURED.map((g) => <MiniTile key={g.id} game={g} />)}
            </div>
          </section>

          {/* ── Promo banner ─────────────────────────────────────── */}
          <Link to="/promotions">
            <motion.div
              whileTap={{ scale: 0.98 }}
              className="relative overflow-hidden rounded-xl bg-gradient-to-r from-[hsl(var(--primary))]/20 to-[hsl(var(--accent))]/20 border border-[hsl(var(--primary))]/30 p-4 flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-full bg-[hsl(var(--primary))]/20 flex items-center justify-center shrink-0">
                <Gift size={20} className="text-[hsl(var(--primary))]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-black text-[hsl(var(--primary))] uppercase tracking-wide">{home.promoCard.eyebrow}</p>
                <p className="text-sm font-black text-foreground">{home.promoCard.title}</p>
                <p className="text-[10px] text-[hsl(var(--muted-foreground))]">{home.promoCard.subtitle}</p>
              </div>
              <ChevronRight size={16} className="text-[hsl(var(--primary))] shrink-0" />
            </motion.div>
          </Link>

          {/* ── Live Casino ──────────────────────────────────────── */}
          <section>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <h2 className="text-sm font-black text-foreground uppercase tracking-wide">{home.liveCasinoLabel}</h2>
              </div>
              <Link to="/games" className="flex items-center gap-0.5 text-[10px] text-[hsl(var(--primary))] font-semibold">
                See All <ChevronRight size={11} />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {LIVE_GAMES.map((g) => (
                <Link key={g.id} to={`/play?game=${g.id}&provider=${g.provider}&title=${encodeURIComponent(g.title)}`}>
                  <motion.div
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="relative rounded-lg overflow-hidden aspect-video group cursor-pointer"
                  >
                    <div className={`absolute inset-0 bg-gradient-to-b ${g.color}`} />
                    <img src={g.image} alt={g.title} loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover opacity-50 mix-blend-overlay" />
                    <div className="absolute top-1.5 left-1.5 flex items-center gap-1 bg-green-500/90 rounded-full px-2 py-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      <span className="text-[9px] font-black text-white">LIVE</span>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-2">
                      <p className="text-white text-xs font-bold">{g.title}</p>
                      <p className="text-white/50 text-[9px]">{g.provider}</p>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          </section>

          {/* ── VIP CTA ──────────────────────────────────────────── */}
          <Link to="/vip">
            <motion.div
              whileTap={{ scale: 0.98 }}
              className="relative overflow-hidden rounded-xl bg-gradient-to-r from-[hsl(var(--secondary))] to-[hsl(var(--card))] border border-[hsl(var(--primary))]/40 p-4 flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-full bg-[hsl(var(--primary))]/20 flex items-center justify-center shrink-0">
                <Crown size={20} className="text-[hsl(var(--primary))]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-black text-[hsl(var(--primary))] uppercase tracking-wide">{home.vipCard.eyebrow}</p>
                <p className="text-sm font-black text-foreground">{home.vipCard.title}</p>
                <p className="text-[10px] text-[hsl(var(--muted-foreground))]">{home.vipCard.subtitle}</p>
              </div>
              <ChevronRight size={16} className="text-[hsl(var(--primary))] shrink-0" />
            </motion.div>
          </Link>

        </div>
      </div>
    </>
  );
}
