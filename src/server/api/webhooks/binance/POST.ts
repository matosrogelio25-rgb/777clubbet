/**
 * POST /api/webhooks/binance
 *
 * Receives Binance Pay payment notification callbacks.
 *
 * HOW IT WORKS (when operator activates Binance Pay):
 * ────────────────────────────────────────────────────
 * 1. Operator signs up for Binance Pay merchant account at:
 *    https://merchant.binance.com
 * 2. Configures webhook URL in Binance Pay dashboard:
 *    https://777clubbet.win/api/webhooks/binance
 * 3. Binance sends signed callbacks when payments complete.
 *
 * REQUIRED SECRETS:
 *   BINANCE_API_KEY    — Binance Pay merchant API key
 *   BINANCE_SECRET_KEY — Binance Pay merchant secret key
 *
 * SIGNATURE VERIFICATION:
 *   Binance uses: BinancePay-Signature: HMAC-SHA512(timestamp + nonce + body, secretKey)
 *   Headers: BinancePay-Timestamp, BinancePay-Nonce, BinancePay-Signature
 *
 * STATUS: Ready to receive real callbacks once BINANCE_API_KEY + BINANCE_SECRET_KEY are set.
 */
import type { Request, Response } from 'express';
import { getSecret } from '#airo/secrets';
import { db } from '../../../db/client.js';
import { transaction, wallet } from '../../../db/schema.js';
import { eq, and } from 'drizzle-orm';

interface BinancePayWebhookPayload {
  bizType?: string;         // 'PAY'
  bizId?: string;           // Binance order ID
  bizStatus?: string;       // 'PAY_SUCCESS' | 'PAY_CLOSED'
  data?: string;            // JSON string with order details
}

interface BinanceOrderData {
  merchantTradeNo?: string; // Our internal reference
  totalFee?: string;        // Amount paid
  currency?: string;
  transactTime?: number;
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
    .set({ status: 'completed', reviewedAt: new Date(), providerRef, reviewNote: 'Auto-approved via Binance Pay webhook' })
    .where(and(eq(transaction.id, txId), eq(transaction.status, 'pending')));
}

export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    const secretKey = getSecret('BINANCE_SECRET_KEY');

    if (!secretKey) {
      console.warn('[Binance webhook] BINANCE_SECRET_KEY not set — rejecting callback');
      res.status(503).json({ error: 'Binance Pay webhook not configured' });
      return;
    }

    // Verify Binance Pay signature
    const timestamp  = req.headers['binancepay-timestamp'] as string | undefined;
    const nonce      = req.headers['binancepay-nonce'] as string | undefined;
    const signature  = req.headers['binancepay-signature'] as string | undefined;

    if (!timestamp || !nonce || !signature) {
      res.status(401).json({ error: 'Missing Binance Pay headers' });
      return;
    }

    const crypto  = await import('node:crypto');
    const rawBody = JSON.stringify(req.body);
    const payload = timestamp + '\n' + nonce + '\n' + rawBody + '\n';
    const expected = crypto.createHmac('sha512', secretKey as string).update(payload).digest('hex').toUpperCase();

    if (signature.toUpperCase() !== expected) {
      res.status(401).json({ error: 'Invalid signature' });
      return;
    }

    const body = req.body as BinancePayWebhookPayload;
    if (body.bizStatus !== 'PAY_SUCCESS') {
      res.json({ returnCode: 'SUCCESS', returnMessage: null });
      return;
    }

    let orderData: BinanceOrderData = {};
    try { orderData = JSON.parse(body.data ?? '{}') as BinanceOrderData; } catch { /* ignore */ }

    const merchantRef = orderData.merchantTradeNo;
    const amount      = Number(orderData.totalFee ?? 0);

    if (!merchantRef || !amount) {
      res.json({ returnCode: 'SUCCESS', returnMessage: null });
      return;
    }

    // Match by reference field
    const [tx] = await db.select()
      .from(transaction)
      .where(and(eq(transaction.reference, merchantRef), eq(transaction.type, 'deposit'), eq(transaction.status, 'pending')))
      .limit(1);

    if (tx) {
      await creditDeposit(tx.id, tx.userId, amount, body.bizId ?? merchantRef);
      console.log('[Binance webhook] Auto-approved deposit', tx.id, 'amount', amount);
    }

    // Binance requires this exact response format
    res.json({ returnCode: 'SUCCESS', returnMessage: null });
  } catch (err) {
    console.error('[Binance webhook] Error:', err);
    res.status(500).json({ returnCode: 'FAIL', returnMessage: 'Internal error' });
  }
}
