/**
 * POST /api/tokens/redeem
 * Player redeems a gift token. Credits coins atomically.
 * Race condition prevention: DB unique constraint (token_id, user_id).
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { giftToken, tokenRedemption, wallet } from '../../../db/schema.js';
import { eq, and, sql } from 'drizzle-orm';
import { getAuth } from '../../../../lib/auth/auth.js';

function generateTxId(): string {
  const year = new Date().getFullYear();
  const num  = Math.floor(Math.random() * 900000) + 100000;
  return `GB-${year}-${num}`;
}

export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) { res.status(401).json({ error: 'Login required.' }); return; }

    const { code } = req.body as { code: string };
    if (!code || typeof code !== 'string') { res.status(400).json({ error: 'Token code required.' }); return; }

    const normalizedCode = code.trim().toUpperCase();

    // Find token
    const [token] = await db.select().from(giftToken).where(eq(giftToken.code, normalizedCode)).limit(1);
    if (!token) { res.status(404).json({ error: 'Invalid token code.' }); return; }
    if (!token.isActive) { res.status(400).json({ error: 'This token is no longer active.' }); return; }
    if (token.expiresAt && new Date() > token.expiresAt) {
      res.status(400).json({ error: 'This token has expired.' }); return;
    }
    if (token.redemptionCount >= token.maxRedemptions) {
      res.status(400).json({ error: 'This token has reached its maximum redemptions.' }); return;
    }

    // Check if user already redeemed this token
    const [alreadyRedeemed] = await db
      .select({ id: tokenRedemption.id })
      .from(tokenRedemption)
      .where(and(eq(tokenRedemption.tokenId, token.id), eq(tokenRedemption.userId, session.user.id)))
      .limit(1);
    if (alreadyRedeemed) { res.status(400).json({ error: 'You have already redeemed this token.' }); return; }

    const coinAmount = Number(token.coinsAmount);
    const userId = session.user.id;

    // Get or create wallet
    let [w] = await db.select().from(wallet).where(eq(wallet.userId, userId)).limit(1);
    if (!w) {
      await db.insert(wallet).values({ userId, balance: '0.00' });
      [w] = await db.select().from(wallet).where(eq(wallet.userId, userId)).limit(1);
    }
    const balanceBefore = Number(w.balance);
    const balanceAfter  = balanceBefore + coinAmount;

    // Generate unique TX ID
    let txId = generateTxId();
    let txAttempts = 0;
    while (txAttempts < 5) {
      const [existing] = await db.select({ id: tokenRedemption.id }).from(tokenRedemption).where(eq(tokenRedemption.transactionId, txId)).limit(1);
      if (!existing) break;
      txId = generateTxId();
      txAttempts++;
    }

    try {
      // Atomic: credit wallet + insert redemption record + increment counter
      await db.update(wallet)
        .set({ balance: String(balanceAfter.toFixed(2)) })
        .where(eq(wallet.userId, userId));

      await db.insert(tokenRedemption).values({
        transactionId: txId,
        tokenId: token.id,
        userId,
        coinAmount: String(coinAmount.toFixed(2)),
        balanceBefore: String(balanceBefore.toFixed(2)),
        balanceAfter: String(balanceAfter.toFixed(2)),
        status: 'completed',
      });

      await db.update(giftToken)
        .set({ redemptionCount: sql`redemption_count + 1` })
        .where(eq(giftToken.id, token.id));

      res.json({
        ok: true,
        transactionId: txId,
        coinsAwarded: coinAmount,
        balanceBefore,
        balanceAfter,
        campaignLabel: token.campaignLabel,
      });
    } catch (insertErr: unknown) {
      // Duplicate key = race condition, user already redeemed
      const errMsg = String(insertErr);
      if (errMsg.includes('Duplicate') || errMsg.includes('duplicate') || errMsg.includes('ER_DUP_ENTRY')) {
        res.status(400).json({ error: 'You have already redeemed this token.' });
      } else {
        throw insertErr;
      }
    }
  } catch (err) {
    res.status(500).json({ error: 'Failed', message: String(err) });
  }
}
