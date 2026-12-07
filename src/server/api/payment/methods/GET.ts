/**
 * GET /api/payment/methods
 * Returns all payment methods (public: status + label + limits only).
 * No secret config is ever returned to the frontend.
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { paymentMethod } from '../../../db/schema.js';

export default async function handler(_req: Request, res: Response) {
  try {
    const methods = await db
      .select({
        id: paymentMethod.id,
        provider: paymentMethod.provider,
        label: paymentMethod.label,
        status: paymentMethod.status,
        minDeposit: paymentMethod.minDeposit,
        minWithdrawal: paymentMethod.minWithdrawal,
        maxDeposit: paymentMethod.maxDeposit,
        maxWithdrawal: paymentMethod.maxWithdrawal,
        notes: paymentMethod.notes,
      })
      .from(paymentMethod);

    res.json({ methods });
  } catch (err) {
    res.status(500).json({ error: 'Failed', message: String(err) });
  }
}
