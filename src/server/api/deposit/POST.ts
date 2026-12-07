/**
 * POST /api/deposit
 * Submit a deposit request. Balance is NOT credited until an admin approves.
 * Idempotency: duplicate submissions with the same idempotencyKey return the
 * existing transaction instead of creating a new one.
 *
 * Supported methods: usdt | binance | paypal | applepay
 * (cashapp kept for backward-compat but mapped to legacy)
 */
import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { transaction, paymentMethod } from '../../db/schema.js';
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
      reference,
      providerRef,
      idempotencyKey,
    } = req.body as {
      amount: string;
      method: string;
      reference?: string;
      providerRef?: string;
      idempotencyKey?: string;
    };

    const num = Number(amount);
    if (!amount || isNaN(num) || num < 20) {
      return res.status(400).json({ error: 'Minimum deposit is $20.' });
    }
    if (!VALID_METHODS.includes(method as typeof VALID_METHODS[number])) {
      return res.status(400).json({ error: 'Invalid payment method.' });
    }

    // Check method is active (skip check for legacy cashapp)
    if (method !== 'cashapp') {
      const [pm] = await db
        .select({ status: paymentMethod.status })
        .from(paymentMethod)
        .where(eq(paymentMethod.provider, method))
        .limit(1);
      if (!pm) {
        return res.status(400).json({ error: 'Payment method not configured.' });
      }
      if (pm.status !== 'active') {
        return res.status(400).json({
          error: 'This payment method is not yet active. Please use an available method or contact support.',
        });
      }
    }

    // Idempotency guard — return existing tx if same key already submitted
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
          message: 'Deposit already submitted.',
          duplicate: true,
        });
      }
    }

    const methodLabels: Record<string, string> = {
      usdt: 'USDT (TRC-20)',
      binance: 'Binance Pay',
      paypal: 'PayPal',
      applepay: 'Apple Pay',
      cashapp: 'Cash App',
    };

    const result = await db.insert(transaction).values({
      userId: session.user.id,
      type: 'deposit',
      method,
      amount: String(num.toFixed(2)),
      status: 'pending',
      reference: reference ?? null,
      providerRef: providerRef ?? null,
      idempotencyKey: idempotencyKey ?? null,
      note: `Deposit via ${methodLabels[method] ?? method}`,
    });

    res.status(201).json({
      id: Number(result[0].insertId),
      status: 'pending',
      message: 'Deposit request submitted. Awaiting admin confirmation.',
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed', message: String(err) });
  }
}
