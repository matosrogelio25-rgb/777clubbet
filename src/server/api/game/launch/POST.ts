import type { Request, Response } from 'express';
import { getSecret } from '#airo/secrets';
import { getAuth } from '@/lib/auth/auth.js';

// ─────────────────────────────────────────────────────────────────────────────
// Game Launch API  POST /api/game/launch
//
// Body: { gameId: string; provider: 'PP' | 'JILI' | 'IGT' | 'PG'; mode?: 'real' | 'demo' }
//
// Returns: { url: string; mode: 'iframe' | 'redirect' }
//
// HOW EACH PROVIDER WORKS
// ──────────────────────────────────────────────────────────────────────────
// Pragmatic Play (PP)
//   API endpoint: https://api.pragmaticplay.net/gs2c/v1/game/url
//   Docs: https://developer.pragmaticplay.com/documentation/game-launch
//   Required secrets: PP_OPERATOR_ID, PP_SECRET_KEY
//   Auth: HMAC-SHA256 signature of sorted query params
//   Returns: a full game URL you load in an iframe
//
// JILI
//   API endpoint: https://api.jili.com/game/launch  (varies by region)
//   Docs: provided by JILI account manager
//   Required secrets: JILI_OPERATOR_ID, JILI_SECRET_KEY
//   Auth: MD5 hash signature
//   Returns: a full game URL you load in an iframe
//
// IGT (International Game Technology)
//   API endpoint: https://launch.igaming.com/api/launch
//   Docs: https://developer.igt.com/gaming
//   Required secrets: IGT_OPERATOR_ID, IGT_API_KEY, IGT_ENVIRONMENT
//   Auth: Bearer token
//   Returns: redirect URL (opens in new tab or iframe)
//
// PG Soft
//   API endpoint: https://api.pgsoft.com/api/v2/game/launch
//   Docs: https://developer.pgsoft.com
//   Required secrets: PG_OPERATOR_ID, PG_SECRET_KEY
//   Auth: HMAC-SHA256 signature
//   Returns: a full game URL you load in an iframe
//
// ─────────────────────────────────────────────────────────────────────────────
// SETUP INSTRUCTIONS
// ─────────────────────────────────────────────────────────────────────────────
// 1. Sign an operator agreement with each provider (PP, JILI, IGT, PG Soft).
//    They will give you: Operator ID, Secret Key, and a staging/live API endpoint.
//
// 2. Add secrets via the Airo secrets panel:
//    PP_OPERATOR_ID, PP_SECRET_KEY
//    JILI_OPERATOR_ID, JILI_SECRET_KEY
//    IGT_OPERATOR_ID, IGT_API_KEY
//    PG_OPERATOR_ID, PG_SECRET_KEY
//
// 3. Replace the DEMO_LAUNCH_URL blocks below with real API calls once you
//    have credentials. Each provider section is clearly marked.
// ─────────────────────────────────────────────────────────────────────────────

// Map our internal game IDs → provider-specific game codes
// These codes come from each provider's game catalog (ask your account manager)
const GAME_CODES: Record<string, string> = {
  // PP (Pragmatic Play) — vs_20_buffalo → Buffalo King Megaways, etc.
  'buffalo-king':   'vs20bufking',
  'gates-olympus':  'vs20olympgate',
  'sweet-bonanza':  'vs20fruitsw',
  'wolf-gold-pp':   'vs25wolfgold',
  'big-bass':       'vs10bbbonanza',
  'starlight':      'vs20starlight',
  'dragons-luck':   'vs25dragonkingdom',
  'aztec-gems':     'vs5aztecgems',
  'pp-roulette':    'vswaysroulette',
  'pp-baccarat':    'vs1bacbo',

  // JILI — codes provided by JILI account manager
  'crazy777':       'jili_crazy777',
  'devil-fire':     'jili_devilfire2',
  'fortune-gems':   'jili_fortunegems',
  'super-ace':      'jili_superace',
  'money-coming':   'jili_moneycoming',
  'crazy-monkey':   'jili_crazymonkey',
  'reel-king':      'jili_reelking',
  'golden-empire':  'jili_goldenempire',
  'jili-poker':     'jili_poker',
  'jili-baccarat':  'jili_baccarat',

  // IGT — codes from IGT game catalog
  'cleopatra':      'igt_cleopatra',
  'da-vinci':       'igt_davincidiamonds',
  'wheel-fortune':  'igt_wheeloffortune',
  'wolf-run':       'igt_wolfrun',
  'siberian-storm': 'igt_siberianstorm',
  'igt-blackjack':  'igt_blackjack',
  'igt-roulette':   'igt_europeanroulette',

  // PG Soft — codes from PG Soft game catalog
  'mahjong-ways':   'pgsoft_mahjongways2',
  'lucky-neko':     'pgsoft_luckyneko',
  'treasures-aztec':'pgsoft_treasuresofaztec',
  'wild-bandito':   'pgsoft_wildbandito',
  'dragon-tiger':   'pgsoft_dragontigerluck',
  'fortune-mouse':  'pgsoft_fortunemouse',
  'pg-baccarat':    'pgsoft_baccaratdeluxe',
};

// ─── Pragmatic Play launch ────────────────────────────────────────────────────
async function launchPP(gameCode: string, playerId: string, currency: string, mode: string): Promise<{ url: string; effectiveMode: 'real' | 'demo' }> {
  const operatorId = getSecret('PP_OPERATOR_ID');
  const secretKey  = getSecret('PP_SECRET_KEY');
  const demoUrl    = `https://demogamesfree.pragmaticplay.net/gs2c/openGame.do?gameSymbol=${gameCode}&websiteUrl=${encodeURIComponent('https://goldbet.casino')}&jurisdiction=99&lang=en&cur=USD`;

  // Auto-activate real-money when both secrets are set and caller didn't force demo
  if (!operatorId || !secretKey || mode === 'demo') {
    return { url: demoUrl, effectiveMode: 'demo' };
  }

  // ── REAL MONEY LAUNCH ────────────────────────────────────────────────────
  // PP uses MD5 hash of sorted params + secretKey.
  // Full docs: https://developer.pragmaticplay.com/documentation/game-launch
  try {
    const crypto = await import('node:crypto');
    const params = new URLSearchParams({
      symbol:     gameCode,
      technology: 'H5',
      platform:   'WEB',
      language:   'en',
      token:      playerId,
      currency,
      cashierUrl: 'https://goldbet.casino/wallet',
      lobbyUrl:   'https://goldbet.casino/games',
    });
    const sorted = [...params.entries()].sort(([a], [b]) => a.localeCompare(b));
    const toSign = sorted.map(([k, v]) => `${k}=${v}`).join('&') + secretKey;
    const hash   = crypto.createHash('md5').update(toSign).digest('hex');
    params.set('hash', hash);
    const apiRes = await fetch(`https://api.pragmaticplay.net/gs2c/v1/game/url/${operatorId}?${params.toString()}`);
    const data   = await apiRes.json() as { gameURL?: string; error?: string };
    if (!apiRes.ok || !data.gameURL) throw new Error(data.error ?? 'No gameURL in response');
    return { url: data.gameURL, effectiveMode: 'real' };
  } catch (err) {
    console.error('[PP launch] real-money failed, falling back to demo:', err);
    return { url: demoUrl, effectiveMode: 'demo' };
  }
}

// ─── JILI launch ─────────────────────────────────────────────────────────────
async function launchJILI(gameCode: string, playerId: string, mode: string): Promise<{ url: string; effectiveMode: 'real' | 'demo' }> {
  const operatorId = getSecret('JILI_OPERATOR_ID');
  const secretKey  = getSecret('JILI_SECRET_KEY');
  const demoUrl    = `https://demo.jili.com/game?code=${gameCode}&operator=demo&mode=demo`;

  if (!operatorId || !secretKey || mode === 'demo') {
    return { url: demoUrl, effectiveMode: 'demo' };
  }

  // ── REAL MONEY LAUNCH ─────────────────────────────────────────────────────
  // JILI uses MD5(operatorId + playerId + gameCode + timestamp + secretKey).
  // Exact endpoint and params provided by your JILI account manager.
  try {
    const crypto    = await import('node:crypto');
    const timestamp = Date.now().toString();
    const sign      = crypto.createHash('md5')
      .update(operatorId + playerId + gameCode + timestamp + secretKey)
      .digest('hex').toUpperCase();
    const apiRes = await fetch('https://api.jili.com/game/launch', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ operatorId, playerId, gameCode, timestamp, sign, currency: 'USD' }),
    });
    const data = await apiRes.json() as { gameUrl?: string; error?: string };
    if (!apiRes.ok || !data.gameUrl) throw new Error(data.error ?? 'No gameUrl in response');
    return { url: data.gameUrl, effectiveMode: 'real' };
  } catch (err) {
    console.error('[JILI launch] real-money failed, falling back to demo:', err);
    return { url: demoUrl, effectiveMode: 'demo' };
  }
}

// ─── IGT launch ──────────────────────────────────────────────────────────────
async function launchIGT(gameCode: string, playerId: string, mode: string): Promise<{ url: string; effectiveMode: 'real' | 'demo' }> {
  const operatorId = getSecret('IGT_OPERATOR_ID');
  const apiKey     = getSecret('IGT_API_KEY');
  const demoUrl    = `https://launch.igaming.com/demo?game=${gameCode}&lang=en`;

  if (!operatorId || !apiKey || mode === 'demo') {
    return { url: demoUrl, effectiveMode: 'demo' };
  }

  // ── REAL MONEY LAUNCH ─────────────────────────────────────────────────────
  // IGT uses Bearer token auth. Full docs: https://developer.igt.com/gaming
  try {
    const apiRes = await fetch('https://launch.igaming.com/api/launch', {
      method:  'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body:    JSON.stringify({ operatorId, gameId: gameCode, playerId, currency: 'USD', lang: 'en' }),
    });
    const data = await apiRes.json() as { launchUrl?: string; error?: string };
    if (!apiRes.ok || !data.launchUrl) throw new Error(data.error ?? 'No launchUrl in response');
    return { url: data.launchUrl, effectiveMode: 'real' };
  } catch (err) {
    console.error('[IGT launch] real-money failed, falling back to demo:', err);
    return { url: demoUrl, effectiveMode: 'demo' };
  }
}

// ─── PG Soft launch ──────────────────────────────────────────────────────────
async function launchPG(gameCode: string, playerId: string, mode: string): Promise<{ url: string; effectiveMode: 'real' | 'demo' }> {
  const operatorId = getSecret('PG_OPERATOR_ID');
  const secretKey  = getSecret('PG_SECRET_KEY');
  const demoUrl    = `https://m.pgsoft-games.com/${gameCode.replace('pgsoft_', '')}/index.html?l=en&ot=94b3b2e2a5e4a9b0e5b5e5b5e5b5e5b5&btt=2&from=https://goldbet.casino&dp=0`;

  if (!operatorId || !secretKey || mode === 'demo') {
    return { url: demoUrl, effectiveMode: 'demo' };
  }

  // ── REAL MONEY LAUNCH ─────────────────────────────────────────────────────
  // PG Soft uses HMAC-SHA256. Docs: https://developer.pgsoft.com
  try {
    const crypto    = await import('node:crypto');
    const nonce     = crypto.randomBytes(16).toString('hex');
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const toSign    = operatorId + playerId + gameCode + nonce + timestamp;
    const sign      = crypto.createHmac('sha256', String(secretKey)).update(toSign).digest('hex');
    const apiRes    = await fetch('https://api.pgsoft.com/api/v2/game/launch', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ operator_id: operatorId, player_id: playerId, game_code: gameCode, nonce, timestamp, sign, currency: 'USD', language: 'en' }),
    });
    const data = await apiRes.json() as { launch_url?: string; error?: string };
    if (!apiRes.ok || !data.launch_url) throw new Error(data.error ?? 'No launch_url in response');
    return { url: data.launch_url, effectiveMode: 'real' };
  } catch (err) {
    console.error('[PG launch] real-money failed, falling back to demo:', err);
    return { url: demoUrl, effectiveMode: 'demo' };
  }
}

// ─── Main handler ─────────────────────────────────────────────────────────────
export default async function handler(req: Request, res: Response): Promise<void> {
  // Require authentication for real-money mode
  const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
  const playerId = session?.user?.id ?? 'guest';
  const currency = 'USD';

  const { gameId, provider, mode = 'demo' } = req.body as {
    gameId: string;
    provider: 'PP' | 'JILI' | 'IGT' | 'PG';
    mode?: 'real' | 'demo';
  };

  if (!gameId || !provider) {
    res.status(400).json({ error: 'gameId and provider are required' });
    return;
  }

  // Real-money requires a logged-in session
  if (mode === 'real' && !session?.user) {
    res.status(401).json({ error: 'Login required for real-money play', redirect: '/login' });
    return;
  }

  const gameCode = GAME_CODES[gameId];
  if (!gameCode) {
    res.status(404).json({ error: `Unknown game: ${gameId}` });
    return;
  }

  try {
    let result: { url: string; effectiveMode: 'real' | 'demo' };

    switch (provider) {
      case 'PP':
        result = await launchPP(gameCode, playerId, currency, mode);
        break;
      case 'JILI':
        result = await launchJILI(gameCode, playerId, mode);
        break;
      case 'IGT':
        result = await launchIGT(gameCode, playerId, mode);
        break;
      case 'PG':
        result = await launchPG(gameCode, playerId, mode);
        break;
      default:
        res.status(400).json({ error: 'Unknown provider' });
        return;
    }

    res.json({ url: result.url, mode: result.effectiveMode, provider, gameId });
  } catch (err) {
    console.error('[game/launch]', err);
    res.status(500).json({ error: 'Failed to launch game', detail: String(err) });
  }
}
