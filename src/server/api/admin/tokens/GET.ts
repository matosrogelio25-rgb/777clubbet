/**
 * GET /api/admin/tokens          — list all tokens with stats
 * GET /api/admin/tokens?tokenId=N — redemptions for a specific token
 * Admin-only.
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { giftToken, tokenRedemption, user } from '../../../db/schema.js';
import { eq, desc } from 'drizzle-orm';
import { getAuth } from '../../../../lib/auth/auth.js';

export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) { res.status(401).json({ error: 'Unauthorized' }); return; }
    if (!session.user.isAdmin) { res.status(403).json({ error: 'Admin only' }); return; }

    const tokenId = req.query.tokenId ? Number(req.query.tokenId) : null;

    if (tokenId) {
      const redemptions = await db
        .select({
          id: tokenRedemption.id,
          transactionId: tokenRedemption.transactionId,
          userId: tokenRedemption.userId,
          userName: user.name,
          userEmail: user.email,
          coinAmount: tokenRedemption.coinAmount,
          balanceBefore: tokenRedemption.balanceBefore,
          balanceAfter: tokenRedemption.balanceAfter,
          status: tokenRedemption.status,
          redeemedAt: tokenRedemption.redeemedAt,
        })
        .from(tokenRedemption)
        .leftJoin(user, eq(tokenRedemption.userId, user.id))
        .where(eq(tokenRedemption.tokenId, tokenId))
        .orderBy(desc(tokenRedemption.redeemedAt));
      res.json({ redemptions });
      return;
    }

    const tokens = await db.select().from(giftToken).orderBy(desc(giftToken.createdAt));

    const totalTokens = tokens.length;
    const activeTokens = tokens.filter((t) => t.isActive).length;
    const totalRedemptions = tokens.reduce((sum, t) => sum + t.redemptionCount, 0);
    const totalCoinsIssued = tokens.reduce((sum, t) => sum + Number(t.coinsAmount) * t.redemptionCount, 0);

    res.json({ tokens, stats: { totalTokens, activeTokens, totalRedemptions, totalCoinsIssued } });
  } catch (err) {
    res.status(500).json({ error: 'Failed', message: String(err) });
  }
}
