/**
 * POST /api/payment/methods
 * Admin: update a payment method's config, status, or limits.
 * Config field stores non-secret operator info (wallet address, merchant ID).
 * Secret API keys are NEVER stored here — they go in environment secrets only.
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { paymentMethod } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { getAuth } from '../../../../lib/auth/auth.js';

const VALID_PROVIDERS = ['usdt', 'binance', 'paypal', 'applepay'] as const;
const VALID_STATUSES = ['pending_setup', 'active', 'inactive'] as const;

export default async function handler(req: Request, res: Response) {
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    if (!session.user.isAdmin) return res.status(403).json({ error: 'Admin only' });

    const { provider, status, config, minDeposit, minWithdrawal, maxDeposit, maxWithdrawal, notes } =
      req.body as {
        provider: string;
        status?: string;
        config?: Record<string, string>;
        minDeposit?: string;
        minWithdrawal?: string;
        maxDeposit?: string;
        maxWithdrawal?: string;
        notes?: string;
      };

    if (!VALID_PROVIDERS.includes(provider as typeof VALID_PROVIDERS[number])) {
      return res.status(400).json({ error: 'Invalid provider.' });
    }
    if (status && !VALID_STATUSES.includes(status as typeof VALID_STATUSES[number])) {
      return res.status(400).json({ error: 'Invalid status.' });
    }

    const updates: Record<string, unknown> = {};
    if (status) updates.status = status;
    if (config !== undefined) updates.config = JSON.stringify(config);
    if (minDeposit !== undefined) updates.minDeposit = minDeposit;
    if (minWithdrawal !== undefined) updates.minWithdrawal = minWithdrawal;
    if (maxDeposit !== undefined) updates.maxDeposit = maxDeposit;
    if (maxWithdrawal !== undefined) updates.maxWithdrawal = maxWithdrawal;
    if (notes !== undefined) updates.notes = notes;

    await db.update(paymentMethod).set(updates).where(eq(paymentMethod.provider, provider));

    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed', message: String(err) });
  }
}
