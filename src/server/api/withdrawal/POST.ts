/**
 * POST /api/withdrawal
 * Submit a withdrawal request. Balance is deducted immediately (held).
 * Admin must approve to release; rejection refunds the balance.
 */
import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { wallet, transaction, paymentMethod } from '../../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { getAuth } from '../../../lib/auth/auth.js';

const VALID_METHODS = ['usdt', 'binance', 'paypal', 'applepay', 'cashapp'] as const;

export default async function handler(req: Request, res: Response) {
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });

    const {
      amount,
      method,
      address,
      idempotencyKey,
    } = req.body as {
      amount: string;
      method: string;
      address?: string;
      idempotencyKey?: string;
    };

    const num = Number(amount);
    if (!amount || isNaN(num) || num < 20) {
      return res.status(400).json({ error: 'Minimum withdrawal is $20.' });
    }
    if (!VALID_METHODS.includes(method as typeof VALID_METHODS[number])) {
      return res.status(400).json({ error: 'Invalid payment method.' });
    }

    // Check method is active
    if (method !== 'cashapp') {
      const [pm] = await db
        .select({ status: paymentMethod.status, minWithdrawal: paymentMethod.minWithdrawal })
        .from(paymentMethod)
        .where(eq(paymentMethod.provider, method))
        .limit(1);
      if (!pm) return res.status(400).json({ error: 'Payment method not configured.' });
      if (pm.status !== 'active') {
        return res.status(400).json({
          error: 'This payment method is not yet active.',
        });
      }
      if (num < Number(pm.minWithdrawal)) {
        return res.status(400).json({ error: `Minimum withdrawal for this method is $${pm.minWithdrawal}.` });
      }
    }

    // Idempotency guard
    if (idempotencyKey) {
      const [existing] = await db
        .select()
        .from(transaction)
        .where(
          and(
            eq(transaction.userId, session.user.id),
            eq(transaction.idempotencyKey, idempotencyKey),
          ),
        )
        .limit(1);
      if (existing) {
        return res.status(200).json({
          id: existing.id,
          status: existing.status,
          message: 'Withdrawal already submitted.',
          duplicate: true,
        });
      }
    }

    const userId = session.user.id;

    // Check and deduct balance
    const [w] = await db.select().from(wallet).where(eq(wallet.userId, userId)).limit(1);
    if (!w) return res.status(400).json({ error: 'Wallet not found.' });

    const currentBalance = Number(w.balance);
    if (currentBalance < num) {
      return res.status(400).json({
        error: `Insufficient balance. Available: $${currentBalance.toFixed(2)}`,
      });
    }

    await db.update(wallet)
      .set({ balance: String((currentBalance - num).toFixed(2)) })
      .where(eq(wallet.userId, userId));

    const methodLabels: Record<string, string> = {
      usdt: 'USDT (TRC-20)',
      binance: 'Binance Pay',
      paypal: 'PayPal',
      applepay: 'Apple Pay',
      cashapp: 'Cash App',
    };

    const result = await db.insert(transaction).values({
      userId,
      type: 'withdrawal',
      method,
      amount: String(num.toFixed(2)),
      status: 'pending',
      reference: address ?? null,
      idempotencyKey: idempotencyKey ?? null,
      note: `Withdrawal via ${methodLabels[method] ?? method}`,
    });

    res.status(201).json({
      id: Number(result[0].insertId),
      status: 'pending',
      message: 'Withdrawal request submitted. Processing within 24–48 hours.',
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed', message: String(err) });
  }
}
