/**
 * POST /api/admin/tokens
 * Admin: create a gift token or toggle active/inactive.
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { giftToken } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { getAuth } from '../../../../lib/auth/auth.js';

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const seg = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `GOLD-${seg()}-${seg()}`;
}

export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) { res.status(401).json({ error: 'Unauthorized' }); return; }
    if (!session.user.isAdmin) { res.status(403).json({ error: 'Admin only' }); return; }

    const { action } = req.body as { action: 'create' | 'toggle' };

    if (action === 'create') {
      const { coinsAmount, expiresAt, maxRedemptions, campaignLabel } = req.body as {
        coinsAmount: string;
        expiresAt?: string;
        maxRedemptions?: number;
        campaignLabel?: string;
      };

      const amount = Number(coinsAmount);
      if (!amount || amount <= 0) { res.status(400).json({ error: 'Invalid coins amount.' }); return; }

      // Generate unique code
      let code = generateCode();
      let attempts = 0;
      while (attempts < 10) {
        const [existing] = await db.select({ id: giftToken.id }).from(giftToken).where(eq(giftToken.code, code)).limit(1);
        if (!existing) break;
        code = generateCode();
        attempts++;
      }

      await db.insert(giftToken).values({
        code,
        coinsAmount: String(amount.toFixed(2)),
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        maxRedemptions: maxRedemptions ?? 1,
        campaignLabel: campaignLabel ?? null,
        createdBy: session.user.id,
      });

      const [created] = await db.select().from(giftToken).where(eq(giftToken.code, code)).limit(1);
      res.status(201).json({ ok: true, token: created });
      return;
    }

    if (action === 'toggle') {
      const { tokenId } = req.body as { tokenId: number };
      const [token] = await db.select().from(giftToken).where(eq(giftToken.id, tokenId)).limit(1);
      if (!token) { res.status(404).json({ error: 'Token not found.' }); return; }
      await db.update(giftToken).set({ isActive: !token.isActive }).where(eq(giftToken.id, tokenId));
      res.json({ ok: true, isActive: !token.isActive });
      return;
    }

    res.status(400).json({ error: 'Invalid action.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed', message: String(err) });
  }
}
