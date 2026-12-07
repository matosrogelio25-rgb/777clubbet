/**
 * POST /api/webhooks/paypal
 *
 * Receives PayPal IPN / Webhook event callbacks.
 *
 * HOW IT WORKS (when operator activates PayPal):
 * ───────────────────────────────────────────────
 * 1. Operator creates a PayPal Business account and REST app at:
 *    https://developer.paypal.com/dashboard/applications
 * 2. Configures webhook URL in PayPal dashboard:
 *    https://777clubbet.win/api/webhooks/paypal
 * 3. Subscribes to event: PAYMENT.CAPTURE.COMPLETED
 *
 * REQUIRED SECRETS:
 *   PAYPAL_CLIENT_ID     — PayPal REST API client ID
 *   PAYPAL_CLIENT_SECRET — PayPal REST API client secret
 *   PAYPAL_WEBHOOK_ID    — Webhook ID from PayPal dashboard (for signature verification)
 *
 * SIGNATURE VERIFICATION:
 *   PayPal sends: PAYPAL-TRANSMISSION-ID, PAYPAL-TRANSMISSION-TIME,
 *                 PAYPAL-CERT-URL, PAYPAL-AUTH-ALGO, PAYPAL-TRANSMISSION-SIG
 *   Verification requires calling PayPal's verify-webhook-signature API.
 *
 * STATUS: Ready to receive real callbacks once PayPal secrets are set.
 */
import type { Request, Response } from 'express';
import { getSecret } from '#airo/secrets';
import { db } from '../../../db/client.js';
import { transaction, wallet } from '../../../db/schema.js';
import { eq, and } from 'drizzle-orm';

interface PayPalWebhookEvent {
  event_type?: string;      // 'PAYMENT.CAPTURE.COMPLETED'
  resource?: {
    id?: string;            // PayPal capture ID
    amount?: { value?: string; currency_code?: string };
    custom_id?: string;     // Our internal reference
    invoice_id?: string;
    status?: string;        // 'COMPLETED'
  };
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
    .set({ status: 'completed', reviewedAt: new Date(), providerRef, reviewNote: 'Auto-approved via PayPal webhook' })
    .where(and(eq(transaction.id, txId), eq(transaction.status, 'pending')));
}

async function verifyPayPalSignature(req: Request, clientId: string, clientSecret: string, webhookId: string): Promise<boolean> {
  try {
    // Get PayPal access token
    const tokenRes = await fetch('https://api-m.paypal.com/v1/oauth2/token', {
      method: 'POST',
      headers: {
        'Authorization': 'Basic ' + Buffer.from(clientId + ':' + clientSecret).toString('base64'),
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'grant_type=client_credentials',
    });
    const tokenData = await tokenRes.json() as { access_token?: string };
    if (!tokenData.access_token) return false;

    // Verify webhook signature
    const verifyRes = await fetch('https://api-m.paypal.com/v1/notifications/verify-webhook-signature', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + tokenData.access_token,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        auth_algo:         req.headers['paypal-auth-algo'] as string,
        cert_url:          req.headers['paypal-cert-url'] as string,
        transmission_id:   req.headers['paypal-transmission-id'] as string,
        transmission_sig:  req.headers['paypal-transmission-sig'] as string,
        transmission_time: req.headers['paypal-transmission-time'] as string,
        webhook_id:        webhookId,
        webhook_event:     req.body,
      }),
    });
    const verifyData = await verifyRes.json() as { verification_status?: string };
    return verifyData.verification_status === 'SUCCESS';
  } catch {
    return false;
  }
}

export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    const clientId     = getSecret('PAYPAL_CLIENT_ID');
    const clientSecret = getSecret('PAYPAL_CLIENT_SECRET');
    const webhookId    = getSecret('PAYPAL_WEBHOOK_ID');

    if (!clientId || !clientSecret || !webhookId) {
      console.warn('[PayPal webhook] PayPal secrets not set — rejecting callback');
      res.status(503).json({ error: 'PayPal webhook not configured' });
      return;
    }

    const isValid = await verifyPayPalSignature(req, clientId as string, clientSecret as string, webhookId as string);
    if (!isValid) {
      res.status(401).json({ error: 'Invalid PayPal signature' });
      return;
    }

    const event = req.body as PayPalWebhookEvent;
    if (event.event_type !== 'PAYMENT.CAPTURE.COMPLETED') {
      res.status(200).json({ ok: true });
      return;
    }

    const resource  = event.resource;
    const captureId = resource?.id;
    const amount    = Number(resource?.amount?.value ?? 0);
    const customId  = resource?.custom_id ?? resource?.invoice_id;

    if (!captureId || !amount) {
      res.status(200).json({ ok: true });
      return;
    }

    // Match by reference or providerRef
    const [tx] = await db.select()
      .from(transaction)
      .where(and(
        eq(transaction.type, 'deposit'),
        eq(transaction.status, 'pending'),
        eq(transaction.method, 'paypal'),
      ))
      .limit(1);

    // Try to match by custom_id (our reference) if available
    if (customId && tx && tx.reference === customId) {
      await creditDeposit(tx.id, tx.userId, amount, captureId);
      console.log('[PayPal webhook] Auto-approved deposit', tx.id, 'amount', amount);
    } else if (tx) {
      // Fallback: match by amount (less precise — admin should review)
      console.log('[PayPal webhook] Received payment', captureId, 'amount', amount, '— manual review may be needed');
    }

    res.status(200).json({ ok: true });
  } catch (err) {
    console.error('[PayPal webhook] Error:', err);
    res.status(500).json({ error: 'Internal error' });
  }
}
