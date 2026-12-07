import { games } from 'virtual:content';
import { useState } from 'react';
import { Link } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import { Flame, Zap, Crown, Star, Search, Play } from 'lucide-react';

interface Game {
  id: string;
  title: string;
  category: string;
  provider: 'PP' | 'JILI' | 'IGT' | 'PG';
  badge?: 'hot' | 'new' | 'jackpot' | 'featured';
  rtp?: string;
  color: string;   // gradient for the tile
  image: string;
}

const GAMES: Game[] = [
  // ── PP (Pragmatic Play) ──────────────────────────────────────────────────
  { id: 'buffalo-king',  title: 'Buffalo King Megaways', category: 'Slots',      provider: 'PP',   badge: 'hot',      rtp: '96.5%', color: 'from-amber-700 to-amber-900',    image: '/airo-assets/images/games/buffalo-king' },
  { id: 'gates-olympus', title: 'Gates of Olympus',      category: 'Slots',      provider: 'PP',   badge: 'jackpot',  rtp: '96.5%', color: 'from-violet-700 to-violet-900',  image: '/airo-assets/images/games/gates-of-olympus' },
  { id: 'sweet-bonanza', title: 'Sweet Bonanza',          category: 'Slots',      provider: 'PP',   badge: 'hot',      rtp: '96.5%', color: 'from-pink-600 to-pink-900',      image: '/airo-assets/images/games/sweet-bonanza' },
  { id: 'wolf-gold-pp',  title: 'Wolf Gold',              category: 'Slots',      provider: 'PP',                      rtp: '96.0%', color: 'from-slate-600 to-slate-900',    image: '/airo-assets/images/games/wolf-gold' },
  { id: 'big-bass',      title: 'Big Bass Bonanza',       category: 'Slots',      provider: 'PP',                      rtp: '96.7%', color: 'from-blue-700 to-blue-900',      image: '/airo-assets/images/games/big-bass-bonanza' },
  { id: 'starlight',     title: 'Starlight Princess',     category: 'Slots',      provider: 'PP',   badge: 'new',      rtp: '96.5%', color: 'from-fuchsia-700 to-fuchsia-900',image: '/airo-assets/images/games/starlight-princess' },
  { id: 'dragons-luck',  title: "Dragon's Luck",          category: 'Slots',      provider: 'PP',   badge: 'hot',      rtp: '96.7%', color: 'from-red-700 to-red-900',        image: '/airo-assets/images/games/dragons-luck' },
  { id: 'aztec-gems',    title: 'Aztec Gems',             category: 'Slots',      provider: 'PP',                      rtp: '96.5%', color: 'from-emerald-700 to-emerald-900',image: '/airo-assets/images/games/aztec-gems' },
  { id: 'pp-roulette',   title: 'Roulette',               category: 'Roulette',   provider: 'PP',                      rtp: '97.3%', color: 'from-green-700 to-green-900',    image: '/airo-assets/images/games/live-roulette' },
  { id: 'pp-baccarat',   title: 'Speed Baccarat',         category: 'Live Dealer',provider: 'PP',                      rtp: '98.9%', color: 'from-teal-700 to-teal-900',      image: '/airo-assets/images/games/live-baccarat' },
  // ── JILI ────────────────────────────────────────────────────────────────
  { id: 'crazy777',      title: 'Crazy 777',              category: 'Slots',      provider: 'JILI', badge: 'hot',      rtp: '97.0%', color: 'from-yellow-600 to-yellow-900',  image: '/airo-assets/images/games/crazy-777' },
  { id: 'devil-fire',    title: 'Devil Fire 2',           category: 'Slots',      provider: 'JILI', badge: 'hot',      rtp: '96.8%', color: 'from-orange-700 to-red-900',     image: '/airo-assets/images/games/devil-fire' },
  { id: 'fortune-gems',  title: 'Fortune Gems',           category: 'Slots',      provider: 'JILI', badge: 'jackpot',  rtp: '96.9%', color: 'from-lime-600 to-lime-900',      image: '/airo-assets/images/games/fortune-gems' },
  { id: 'super-ace',     title: 'Super Ace',              category: 'Slots',      provider: 'JILI',                    rtp: '97.2%', color: 'from-cyan-700 to-cyan-900',      image: '/airo-assets/images/games/super-ace' },
  { id: 'money-coming',  title: 'Money Coming',           category: 'Slots',      provider: 'JILI',                    rtp: '96.5%', color: 'from-green-600 to-green-900',    image: '/airo-assets/images/games/money-coming' },
  { id: 'crazy-monkey',  title: 'Crazy Monkey',           category: 'Slots',      provider: 'JILI', badge: 'hot',      rtp: '97.1%', color: 'from-amber-600 to-orange-900',   image: '/airo-assets/images/games/crazy-monkey' },
  { id: 'reel-king',     title: 'Reel King',              category: 'Slots',      provider: 'JILI', badge: 'jackpot',  rtp: '97.3%', color: 'from-purple-700 to-purple-900',  image: '/airo-assets/images/games/reel-king' },
  { id: 'golden-empire', title: 'Golden Empire',          category: 'Slots',      provider: 'JILI',                    rtp: '96.8%', color: 'from-yellow-700 to-amber-900',   image: '/airo-assets/images/games/golden-empire' },
  { id: 'jili-poker',    title: 'Jili Poker',             category: 'Poker',      provider: 'JILI',                    rtp: '97.0%', color: 'from-red-800 to-red-950',        image: '/airo-assets/images/games/live-poker' },
  { id: 'jili-baccarat', title: 'Baccarat',               category: 'Live Dealer',provider: 'JILI',                    rtp: '98.9%', color: 'from-teal-800 to-teal-950',      image: '/airo-assets/images/games/live-baccarat' },
  // ── IGT ─────────────────────────────────────────────────────────────────
  { id: 'cleopatra',     title: 'Cleopatra',              category: 'Slots',      provider: 'IGT',  badge: 'featured', rtp: '95.7%', color: 'from-yellow-800 to-amber-950',   image: '/airo-assets/images/games/cleopatra' },
  { id: 'da-vinci',      title: 'Da Vinci Diamonds',      category: 'Slots',      provider: 'IGT',                     rtp: '94.9%', color: 'from-blue-800 to-blue-950',      image: '/airo-assets/images/games/da-vinci-diamonds' },
  { id: 'wheel-fortune', title: 'Wheel of Fortune',       category: 'Slots',      provider: 'IGT',  badge: 'jackpot',  rtp: '96.6%', color: 'from-indigo-700 to-indigo-900',  image: '/airo-assets/images/games/wheel-of-fortune' },
  { id: 'wolf-run',      title: 'Wolf Run',               category: 'Slots',      provider: 'IGT',  badge: 'hot',      rtp: '95.3%', color: 'from-slate-700 to-slate-900',    image: '/airo-assets/images/games/wolf-run' },
  { id: 'siberian-storm',title: 'Siberian Storm',         category: 'Slots',      provider: 'IGT',                     rtp: '96.0%', color: 'from-sky-700 to-sky-900',        image: '/airo-assets/images/games/siberian-storm' },
  { id: 'igt-blackjack', title: 'Blackjack',              category: 'Blackjack',  provider: 'IGT',                     rtp: '99.5%', color: 'from-emerald-800 to-emerald-950',image: '/airo-assets/images/games/live-blackjack' },
  { id: 'igt-roulette',  title: 'European Roulette',      category: 'Roulette',   provider: 'IGT',                     rtp: '97.3%', color: 'from-green-800 to-green-950',    image: '/airo-assets/images/games/live-roulette' },
  // ── PG Soft ─────────────────────────────────────────────────────────────
  { id: 'mahjong-ways',  title: 'Mahjong Ways 2',         category: 'Slots',      provider: 'PG',   badge: 'hot',      rtp: '96.95%',color: 'from-red-600 to-rose-900',       image: '/airo-assets/images/games/mahjong-ways' },
  { id: 'lucky-neko',    title: 'Lucky Neko',             category: 'Slots',      provider: 'PG',                      rtp: '96.74%',color: 'from-pink-700 to-pink-900',      image: '/airo-assets/images/games/lucky-neko' },
  { id: 'treasures-aztec',title:'Treasures of Aztec',     category: 'Slots',      provider: 'PG',   badge: 'new',      rtp: '96.71%',color: 'from-amber-700 to-yellow-900',   image: '/airo-assets/images/games/treasures-of-aztec' },
  { id: 'wild-bandito',  title: 'Wild Bandito',           category: 'Slots',      provider: 'PG',                      rtp: '96.73%',color: 'from-orange-700 to-amber-900',   image: '/airo-assets/images/games/wild-bandito' },
  { id: 'dragon-tiger',  title: 'Dragon Tiger Luck',      category: 'Slots',      provider: 'PG',   badge: 'new',      rtp: '96.8%', color: 'from-violet-700 to-purple-900',  image: '/airo-assets/images/games/dragon-tiger-luck' },
  { id: 'fortune-mouse', title: 'Fortune Mouse',          category: 'Slots',      provider: 'PG',                      rtp: '96.74%',color: 'from-rose-700 to-rose-900',      image: '/airo-assets/images/games/fortune-mouse' },
  { id: 'pg-baccarat',   title: 'Baccarat Deluxe',        category: 'Live Dealer',provider: 'PG',                      rtp: '98.9%', color: 'from-teal-700 to-cyan-900',      image: '/airo-assets/images/games/live-baccarat' },
];

type ProviderFilter = 'All' | 'PP' | 'JILI' | 'IGT' | 'PG';
type CategoryFilter = 'All' | 'Slots' | 'Live Dealer' | 'Roulette' | 'Blackjack' | 'Poker';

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

function GameTile({ game }: { game: Game }) {
  const playUrl = `/play?game=${game.id}&provider=${game.provider}&title=${encodeURIComponent(game.title)}`;
  return (
    <Link to={playUrl}>
      <motion.div
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.97 }}
        className="relative rounded-lg overflow-hidden aspect-[3/4] cursor-pointer group"
      >
        {/* Fallback gradient (shows while image loads) */}
        <div className={`absolute inset-0 bg-gradient-to-b ${game.color}`} />

        {/* Game cover image — full bleed, object-cover */}
        <img
          src={game.image}
          alt={game.title}
          loading="lazy"
          width={200}
          height={267}
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Provider badge top-left */}
        <div className="absolute top-1.5 left-1.5 bg-black/70 backdrop-blur-sm rounded px-1.5 py-0.5 text-[9px] font-black text-white tracking-wide">
          {game.provider}
        </div>

        {/* Hot/New/Jackpot badge top-right */}
        {game.badge && (
          <div className={`absolute top-1.5 right-1.5 ${BADGE_COLOR[game.badge]} rounded px-1.5 py-0.5 text-[9px] font-black text-white flex items-center gap-0.5`}>
            {BADGE_ICON[game.badge]}
            {game.badge.toUpperCase()}
          </div>
        )}

        {/* Play overlay on hover */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100 pointer-events-none">
          <div className="w-10 h-10 rounded-full bg-[hsl(var(--primary))] flex items-center justify-center shadow-lg">
            <Play size={18} fill="currentColor" className="text-[hsl(var(--primary-foreground))] ml-0.5" />
          </div>
        </div>

        {/* Title + RTP — gradient scrim at bottom */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/70 to-transparent p-2 pt-6">
          <p className="text-white text-[10px] font-bold leading-tight line-clamp-2">{game.title}</p>
          {game.rtp && <p className="text-white/50 text-[9px] mt-0.5">RTP {game.rtp}</p>}
        </div>
      </motion.div>
    </Link>
  );
}

export default function GamesPage() {
  const [provider, setProvider] = useState<ProviderFilter>('All');
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [search, setSearch] = useState('');

  const filtered = GAMES.filter((g) => {
    const matchProvider = provider === 'All' || g.provider === provider;
    const matchCategory = category === 'All' || g.category === category;
    const matchSearch = !search || g.title.toLowerCase().includes(search.toLowerCase());
    return matchProvider && matchCategory && matchSearch;
  });

  const hotGames = GAMES.filter((g) => g.badge === 'hot' || g.badge === 'jackpot').slice(0, 6);

  return (
    <>
      <Helmet>
        <title>Casino Games — Slots, Live Dealer & More | GoldBet</title>
        <meta name="description" content="Browse 33+ casino games at GoldBet: slots from Pragmatic Play, JILI, IGT, and PG Soft, plus live dealer tables. Filter by provider and play in demo mode free." />
        <meta property="og:title" content="Casino Games — Slots, Live Dealer & More | GoldBet" />
        <meta property="og:description" content="33+ slots and live dealer games from PP, JILI, IGT, PG Soft. Play free in demo mode or real money." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://777clubbet.win/games" />
        <meta property="og:image" content="https://777clubbet.win/og-image.svg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://777clubbet.win/og-image.svg" />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          '@id': 'https://777clubbet.win/games#webpage',
          name: 'Casino Games — GoldBet Casino',
          url: 'https://777clubbet.win/games',
          description: 'Browse 33+ casino games including slots and live dealer tables.',
          isPartOf: { '@id': 'https://777clubbet.win/#website' },
          about: { '@id': 'https://777clubbet.win/#organization' },
        }).replace(/</g, '\u003c')}</script>
      </Helmet>

      <div className="min-h-screen bg-[hsl(var(--background))]">

        <h1 className="sr-only">GoldBet Casino Games — PP, JILI, IGT, PG Soft</h1>
        {/* ── Provider strip ───────────────────────────────────── */}
        <div className="sticky top-12 z-40 bg-[hsl(var(--background))]/95 backdrop-blur border-b border-[hsl(var(--border))] px-3 py-2">
          <div className="flex gap-2 overflow-x-auto scrollbar-none pb-0.5">
            {games.PROVIDERS.map((p) => (
              <button
                key={p.id}
                onClick={() => setProvider(p.id as ProviderFilter)}
                className={`shrink-0 flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                  provider === p.id
                    ? `${p.color} text-white shadow-lg`
                    : 'bg-[hsl(var(--card))] text-[hsl(var(--muted-foreground))] border border-[hsl(var(--border))]'
                }`}
              >
                {p.id !== 'All' && (
                  <span className={`w-2 h-2 rounded-full ${provider === p.id ? 'bg-white/50' : p.color}`} />
                )}
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="px-3 py-3">

          {/* ── Search ───────────────────────────────────────────── */}
          <div className="relative mb-3">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
            <input
              type="text"
              placeholder="Search games..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-full pl-8 pr-4 py-2 text-sm text-foreground placeholder:text-[hsl(var(--muted-foreground))] focus:outline-none focus:border-[hsl(var(--primary))]"
            />
          </div>

          {/* ── Category tabs ────────────────────────────────────── */}
          <div className="flex gap-1.5 overflow-x-auto scrollbar-none mb-4 pb-0.5">
            {games.CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat as CategoryFilter)}
                className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                  category === cat
                    ? 'bg-[hsl(var(--primary))]/20 text-[hsl(var(--primary))] border border-[hsl(var(--primary))]/40'
                    : 'text-[hsl(var(--muted-foreground))] hover:text-foreground'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* ── Hot games row (Lobby only) ────────────────────────── */}
          {provider === 'All' && category === 'All' && !search && (
            <div className="mb-5">
              <div className="flex items-center gap-2 mb-2">
                <Flame size={14} className="text-orange-500" />
                <h2 className="text-sm font-black text-foreground uppercase tracking-wide">Hot Games</h2>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {hotGames.map((g) => <GameTile key={g.id} game={g} />)}
              </div>
            </div>
          )}

          {/* ── Main grid ────────────────────────────────────────── */}
          {(provider !== 'All' || category !== 'All' || search) && (
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs text-[hsl(var(--muted-foreground))]">{filtered.length} games</span>
            </div>
          )}

          {provider === 'All' && category === 'All' && !search && (
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-black text-foreground uppercase tracking-wide">All Games</span>
              <span className="text-xs text-[hsl(var(--muted-foreground))]">({GAMES.length})</span>
            </div>
          )}

          {filtered.length > 0 ? (
            <div className="grid grid-cols-3 gap-2">
              {filtered.map((g) => <GameTile key={g.id} game={g} />)}
            </div>
          ) : (
            <div className="text-center py-16 text-[hsl(var(--muted-foreground))]">
              <p className="text-sm">No games found.</p>
              <button onClick={() => { setSearch(''); setCategory('All'); setProvider('All'); }} className="mt-2 text-xs text-[hsl(var(--primary))] hover:underline">
                Clear filters
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
