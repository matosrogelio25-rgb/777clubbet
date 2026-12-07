/**
 * GET /api/tokens/history
 * Returns the authenticated player's gift token redemption history.
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { tokenRedemption, giftToken } from '../../../db/schema.js';
import { eq, desc } from 'drizzle-orm';
import { getAuth } from '../../../../lib/auth/auth.js';

export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const history = await db
      .select({
        id: tokenRedemption.id,
        transactionId: tokenRedemption.transactionId,
        coinAmount: tokenRedemption.coinAmount,
        balanceBefore: tokenRedemption.balanceBefore,
        balanceAfter: tokenRedemption.balanceAfter,
        status: tokenRedemption.status,
        redeemedAt: tokenRedemption.redeemedAt,
        campaignLabel: giftToken.campaignLabel,
        tokenCode: giftToken.code,
      })
      .from(tokenRedemption)
      .leftJoin(giftToken, eq(tokenRedemption.tokenId, giftToken.id))
      .where(eq(tokenRedemption.userId, session.user.id))
      .orderBy(desc(tokenRedemption.redeemedAt))
      .limit(50);

    res.json({ history });
  } catch (err) {
    res.status(500).json({ error: 'Failed', message: String(err) });
  }
}
