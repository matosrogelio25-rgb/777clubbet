import type { Request, Response } from 'express';
import { getSecret } from '#airo/secrets';
import { getAuth } from '@/lib/auth/auth.js';

// GET /api/admin/credentials
// Returns which provider secret pairs are configured (never the values themselves).
// Admin-only.

interface ProviderStatus {
  provider: string;
  label: string;
  secrets: { name: string; set: boolean }[];
  ready: boolean;
  mode: 'real' | 'demo';
}

export default async function handler(req: Request, res: Response): Promise<void> {
  const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
  if (!session?.user) { res.status(401).json({ error: 'Unauthorized' }); return; }
  const user = session.user as { isAdmin?: boolean | null };
  if (!user.isAdmin) { res.status(403).json({ error: 'Admin only' }); return; }

  const providers: ProviderStatus[] = [
    {
      provider: 'PP',
      label: 'Pragmatic Play',
      secrets: [
        { name: 'PP_OPERATOR_ID', set: !!getSecret('PP_OPERATOR_ID') },
        { name: 'PP_SECRET_KEY',  set: !!getSecret('PP_SECRET_KEY') },
      ],
      ready: false,
      mode: 'demo',
    },
    {
      provider: 'JILI',
      label: 'JILI',
      secrets: [
        { name: 'JILI_OPERATOR_ID', set: !!getSecret('JILI_OPERATOR_ID') },
        { name: 'JILI_SECRET_KEY',  set: !!getSecret('JILI_SECRET_KEY') },
      ],
      ready: false,
      mode: 'demo',
    },
    {
      provider: 'IGT',
      label: 'IGT',
      secrets: [
        { name: 'IGT_OPERATOR_ID', set: !!getSecret('IGT_OPERATOR_ID') },
        { name: 'IGT_API_KEY',     set: !!getSecret('IGT_API_KEY') },
      ],
      ready: false,
      mode: 'demo',
    },
    {
      provider: 'PG',
      label: 'PG Soft',
      secrets: [
        { name: 'PG_OPERATOR_ID',  set: !!getSecret('PG_OPERATOR_ID') },
        { name: 'PG_SECRET_KEY',   set: !!getSecret('PG_SECRET_KEY') },
      ],
      ready: false,
      mode: 'demo',
    },
  ];

  for (const p of providers) {
    p.ready = p.secrets.every((s) => s.set);
    p.mode  = p.ready ? 'real' : 'demo';
  }

  res.json({ providers });
}
