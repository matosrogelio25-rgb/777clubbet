/**
 * POST /api/admin/seed-payment-methods
 * One-time seed: inserts the 4 default payment method rows if they don't exist.
 * Admin-only. Safe to call multiple times (upsert by provider).
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { getAuth } from '../../../../lib/auth/auth.js';
import { sql } from 'drizzle-orm';

const DEFAULTS = [
  {
    provider: 'usdt',
    label: 'USDT (TRC-20)',
    status: 'pending_setup',
    notes: 'Requires operator USDT TRC-20 wallet address. No secret key needed — deposits verified by TxID on-chain.',
    minDeposit: '20.00',
    minWithdrawal: '20.00',
  },
  {
    provider: 'binance',
    label: 'Binance Pay',
    status: 'pending_setup',
    notes: 'Requires Binance merchant account and API credentials (BINANCE_PAY_API_KEY, BINANCE_PAY_SECRET). Pending operator contract.',
    minDeposit: '20.00',
    minWithdrawal: '20.00',
  },
  {
    provider: 'paypal',
    label: 'PayPal',
    status: 'pending_setup',
    notes: 'Requires PayPal merchant approval for gambling/gaming transactions. Pending operator license and PayPal review.',
    minDeposit: '20.00',
    minWithdrawal: '20.00',
  },
  {
    provider: 'applepay',
    label: 'Apple Pay',
    status: 'pending_setup',
    notes: 'Requires a payment processor (e.g. Stripe) that supports Apple Pay and has approved the operator for gaming. Pending processor contract.',
    minDeposit: '20.00',
    minWithdrawal: '20.00',
  },
];

export default async function handler(req: Request, res: Response) {
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    if (!session.user.isAdmin) return res.status(403).json({ error: 'Admin only' });

    for (const row of DEFAULTS) {
      await db.execute(sql`
        INSERT INTO payment_method (provider, label, status, notes, min_deposit, min_withdrawal)
        VALUES (${row.provider}, ${row.label}, ${row.status}, ${row.notes}, ${row.minDeposit}, ${row.minWithdrawal})
        ON DUPLICATE KEY UPDATE label = VALUES(label), notes = VALUES(notes)
      `);
    }

    res.json({ ok: true, seeded: DEFAULTS.length });
  } catch (err) {
    res.status(500).json({ error: 'Failed', message: String(err) });
  }
}
