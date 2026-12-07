import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { referral, user } from '../../db/schema.js';
import { eq } from 'drizzle-orm';
import { getAuth } from '../../../lib/auth/auth.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });

    const userId = session.user.id;

    const referrals = await db
      .select({
        id: referral.id,
        referredId: referral.referredId,
        bonusPaid: referral.bonusPaid,
        bonusAmount: referral.bonusAmount,
        createdAt: referral.createdAt,
        referredName: user.name,
        referredEmail: user.email,
      })
      .from(referral)
      .leftJoin(user, eq(referral.referredId, user.id))
      .where(eq(referral.referrerId, userId));

    const totalBonus = referrals
      .filter((r) => r.bonusPaid)
      .reduce((sum, r) => sum + Number(r.bonusAmount ?? 0), 0);

    res.json({
      referralCode: userId.slice(0, 8).toUpperCase(),
      referralLink: `${req.headers.origin ?? ''}/register?ref=${userId.slice(0, 8).toUpperCase()}`,
      referrals,
      totalReferrals: referrals.length,
      totalBonus: totalBonus.toFixed(2),
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed', message: String(err) });
  }
}
