/**
 * POST /api/webhooks/usdt
 *
 * Receives TRC-20 / USDT deposit confirmation callbacks.
 *
 * HOW IT WORKS (when operator activates USDT):
 * ─────────────────────────────────────────────
 * 1. Operator configures a USDT TRC-20 receiving address in the admin panel
 *    (stored in payment_method.config as JSON: { "address": "T..." }).
 * 2. A blockchain monitoring service (e.g. TronGrid, NOWPayments, CoinPayments)
 *    watches that address and POSTs here when a deposit arrives.
 * 3. This handler verifies the webhook signature, matches the deposit to a
 *    pending transaction by providerRef (TXID), and auto-approves it.
 *
 * REQUIRED SECRETS:
 *   USDT_WEBHOOK_SECRET — shared secret for HMAC-SHA256 signature verification
 *
 * SIGNATURE VERIFICATION:
 *   Most providers send: X-Signature: sha256=<HMAC-SHA256(body, secret)>
 *   Verify before processing to prevent spoofed callbacks.
 *
 * STATUS: Ready to receive real callbacks once USDT_WEBHOOK_SECRET is set.
 */
import type { Request, Response } from 'express';
import { getSecret } from '#airo/secrets';
import { db } from '../../../db/client.js';
import { transaction, wallet } from '../../../db/schema.js';
import { eq, and } from 'drizzle-orm';

interface UsdtWebhookPayload {
  txid?: string;           // TRC-20 transaction hash
  amount?: string | number; // Amount in USDT
  address?: string;         // Receiving address
  status?: string;          // 'confirmed' | 'pending'
  confirmations?: number;
}

async function creditDeposit(txId: number, userId: string, amount: number, providerRef: string): Promise<void> {
  const [w] = await db.select().from(wallet).where(eq(wallet.userId, userId)).limit(1);
  if (w) {
    await db.update(wallet)
      .set({ balance: String((Number(w.balance) + amount).toFixed(2)) })
      .where(eq(wallet.userId, userId));
  } else {
    await db.insert(wallet).values({ userId, balance: String(amount.toFixed(2)) });
  }
  await db.update(transaction)
    .set({ status: 'completed', reviewedAt: new Date(), providerRef, reviewNote: 'Auto-approved via USDT webhook' })
    .where(and(eq(transaction.id, txId), eq(transaction.status, 'pending')));
}

export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    const webhookSecret = getSecret('USDT_WEBHOOK_SECRET');

    // Verify signature when secret is configured
    if (webhookSecret) {
      const signature = req.headers['x-signature'] as string | undefined;
      if (!signature) {
        res.status(401).json({ error: 'Missing signature' });
        return;
      }
      const crypto = await import('node:crypto');
      const rawBody = JSON.stringify(req.body);
      const expected = 'sha256=' + crypto.createHmac('sha256', webhookSecret as string).update(rawBody).digest('hex');
      if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
        res.status(401).json({ error: 'Invalid signature' });
        return;
      }
    } else {
      // No secret configured — log and reject (don't process unverified callbacks)
      console.warn('[USDT webhook] USDT_WEBHOOK_SECRET not set — rejecting callback');
      res.status(503).json({ error: 'USDT webhook not configured' });
      return;
    }

    const payload = req.body as UsdtWebhookPayload;
    const { txid, amount, status } = payload;

    if (!txid || !amount) {
      res.status(400).json({ error: 'Missing txid or amount' });
      return;
    }

    // Only process confirmed transactions
    if (status && status !== 'confirmed') {
      res.json({ ok: true, message: 'Pending — not yet confirmed' });
      return;
    }

    // Find matching pending deposit by providerRef (txid)
    const [tx] = await db.select()
      .from(transaction)
      .where(and(eq(transaction.providerRef, txid), eq(transaction.type, 'deposit'), eq(transaction.status, 'pending')))
      .limit(1);

    if (!tx) {
      // Could be a new deposit not yet submitted — log for manual review
      console.log('[USDT webhook] No matching pending deposit for txid:', txid, 'amount:', amount);
      res.json({ ok: true, message: 'No matching deposit found' });
      return;
    }

    await creditDeposit(tx.id, tx.userId, Number(amount), txid);
    console.log('[USDT webhook] Auto-approved deposit', tx.id, 'for user', tx.userId, 'amount', amount);
    res.json({ ok: true, message: 'Deposit approved' });
  } catch (err) {
    console.error('[USDT webhook] Error:', err);
    res.status(500).json({ error: 'Internal error' });
  }
}
