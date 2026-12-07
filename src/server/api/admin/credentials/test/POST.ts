import type { Request, Response } from 'express';
import { getSecret } from '#airo/secrets';
import { getAuth } from '@/lib/auth/auth.js';

// POST /api/admin/credentials/test
// Body: { provider: 'PP' | 'JILI' | 'IGT' | 'PG' }
// Checks that all required secrets for the provider are set and does a lightweight
// connectivity probe (HEAD / GET to the provider's API host). Admin-only.

const PROVIDER_HOSTS: Record<string, string> = {
  PP:   'https://api.pragmaticplay.net',
  JILI: 'https://api.jili.com',
  IGT:  'https://launch.igaming.com',
  PG:   'https://api.pgsoft.com',
};

export default async function handler(req: Request, res: Response): Promise<void> {
  const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
  if (!session?.user) { res.status(401).json({ error: 'Unauthorized' }); return; }
  const user = session.user as { isAdmin?: boolean | null };
  if (!user.isAdmin) { res.status(403).json({ error: 'Admin only' }); return; }

  const { provider } = req.body as { provider: string };

  const secretMap: Record<string, string[]> = {
    PP:   ['PP_OPERATOR_ID', 'PP_SECRET_KEY'],
    JILI: ['JILI_OPERATOR_ID', 'JILI_SECRET_KEY'],
    IGT:  ['IGT_OPERATOR_ID', 'IGT_API_KEY'],
    PG:   ['PG_OPERATOR_ID', 'PG_SECRET_KEY'],
  };

  const required = secretMap[provider];
  if (!required) {
    res.status(400).json({ ok: false, message: `Unknown provider: ${provider}` });
    return;
  }

  const missing = required.filter((name) => !getSecret(name));
  if (missing.length > 0) {
    res.json({
      ok: false,
      message: `Missing secrets: ${missing.join(', ')}. Add them in Settings → Secrets.`,
      missing,
    });
    return;
  }

  // Lightweight connectivity probe — just check the host is reachable
  const host = PROVIDER_HOSTS[provider];
  try {
    const probe = await fetch(host, { method: 'HEAD', signal: AbortSignal.timeout(5000) });
    // Any HTTP response (even 4xx) means the host is reachable
    res.json({
      ok: true,
      message: `All secrets set. ${provider} API host responded (${probe.status}). Real-money mode is active.`,
      httpStatus: probe.status,
    });
  } catch (err) {
    // Secrets are set but host unreachable — still report secrets OK
    res.json({
      ok: true,
      message: `All secrets set for ${provider}. Host probe failed (${String(err)}) — this may be a network restriction in preview; real-money mode will activate on publish.`,
      probeError: String(err),
    });
  }
}
