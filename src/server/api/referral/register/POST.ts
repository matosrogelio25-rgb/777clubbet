/**
 * POST /api/referral/register
 * Records a referral relationship when a new user signs up with a referral code.
 * Called immediately after successful registration.
 * The referral code is the first 8 chars (uppercase) of the referrer's user ID.
 * Bonus is NOT paid here — it is paid when the referred user makes their first deposit.
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { referral, user } from '../../../db/schema.js';
import { eq, like } from 'drizzle-orm';
import { getAuth } from '../../../../lib/auth/auth.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });

    const { referralCode } = req.body as { referralCode?: string };
    if (!referralCode || referralCode.length < 6) {
      return res.status(400).json({ error: 'Invalid referral code.' });
    }

    const code = referralCode.toUpperCase().trim();
    const referredId = session.user.id;

    // Find referrer: their userId starts with the code (case-insensitive first 8 chars)
    const allUsers = await db
      .select({ id: user.id })
      .from(user)
      .where(like(user.id, code.toLowerCase() + '%'))
      .limit(5);

    const referrer = allUsers.find(
      (u) => u.id.slice(0, code.length).toUpperCase() === code
    );

    if (!referrer) {
      return res.status(404).json({ error: 'Referral code not found.' });
    }

    if (referrer.id === referredId) {
      return res.status(400).json({ error: 'You cannot refer yourself.' });
    }

    // Check if this user was already referred
    const [existing] = await db
      .select({ id: referral.id })
      .from(referral)
      .where(eq(referral.referredId, referredId))
      .limit(1);

    if (existing) {
      return res.status(200).json({ ok: true, message: 'Already registered.' });
    }

    await db.insert(referral).values({
      referrerId: referrer.id,
      referredId,
      bonusPaid: false,
      bonusAmount: '25.00',
    });

    res.status(201).json({ ok: true, message: 'Referral recorded. Bonus will be paid on first deposit.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed', message: String(err) });
  }
}
