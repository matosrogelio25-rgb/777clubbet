/**
 * POST /api/admin/transactions/:id/approve
 * Admin: approve a pending deposit → credits player wallet.
 * Idempotent: approving an already-completed tx returns 200 with no double-credit.
 */
import type { Request, Response } from 'express';
import { db } from '../../../../../db/client.js';
import { transaction, wallet, referral } from '../../../../../db/schema.js';
import { eq, and, count } from 'drizzle-orm';
import { getAuth } from '../../../../../../lib/auth/auth.js';

export default async function handler(req: Request<{ id: string }>, res: Response) {
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    if (!session.user.isAdmin) return res.status(403).json({ error: 'Admin only' });

    const txId = Number(req.params.id);
    if (isNaN(txId)) return res.status(400).json({ error: 'Invalid transaction ID.' });

    const { note, providerRef } = req.body as { note?: string; providerRef?: string };

    // Fetch the transaction
    const [tx] = await db.select().from(transaction).where(eq(transaction.id, txId)).limit(1);
    if (!tx) return res.status(404).json({ error: 'Transaction not found.' });
    if (tx.type !== 'deposit') return res.status(400).json({ error: 'Only deposits can be approved.' });
    if (tx.status === 'completed') return res.json({ ok: true, message: 'Already approved.' });
    if (tx.status !== 'pending') return res.status(400).json({ error: `Cannot approve a ${tx.status} transaction.` });

    const amount = Number(tx.amount);

    // Credit wallet (upsert)
    const [w] = await db.select().from(wallet).where(eq(wallet.userId, tx.userId)).limit(1);
    if (w) {
      await db.update(wallet)
        .set({ balance: String((Number(w.balance) + amount).toFixed(2)) })
        .where(eq(wallet.userId, tx.userId));
    } else {
      await db.insert(wallet).values({ userId: tx.userId, balance: String(amount.toFixed(2)) });
    }

    // Mark completed
    await db.update(transaction)
      .set({
        status: 'completed',
        reviewedBy: session.user.id,
        reviewedAt: new Date(),
        reviewNote: note ?? null,
        providerRef: providerRef ?? tx.providerRef,
      })
      .where(and(eq(transaction.id, txId), eq(transaction.status, 'pending')));

    // ── Referral bonus: pay on first completed deposit ──────────────────────
    // Count completed deposits for this user (excluding the one we just approved)
    const [{ value: completedCount }] = await db
      .select({ value: count() })
      .from(transaction)
      .where(and(
        eq(transaction.userId, tx.userId),
        eq(transaction.type, 'deposit'),
        eq(transaction.status, 'completed'),
      ));

    // If this is their first deposit (count was 0 before we marked it completed)
    if (Number(completedCount) <= 1) {
      const [ref] = await db
        .select()
        .from(referral)
        .where(and(eq(referral.referredId, tx.userId), eq(referral.bonusPaid, false)))
        .limit(1);

      if (ref) {
        const bonus = Number(ref.bonusAmount ?? 25);
        // Credit referrer wallet
        const [rw] = await db.select().from(wallet).where(eq(wallet.userId, ref.referrerId)).limit(1);
        if (rw) {
          await db.update(wallet)
            .set({ balance: String((Number(rw.balance) + bonus).toFixed(2)) })
            .where(eq(wallet.userId, ref.referrerId));
        } else {
          await db.insert(wallet).values({ userId: ref.referrerId, balance: String(bonus.toFixed(2)) });
        }
        // Record bonus transaction for referrer
        await db.insert(transaction).values({
          userId: ref.referrerId,
          type: 'referral_bonus',
          method: 'system',
          amount: String(bonus.toFixed(2)),
          status: 'completed',
          note: `Referral bonus for player ${tx.userId.slice(0, 8).toUpperCase()}'s first deposit`,
        });
        // Mark referral as paid
        await db.update(referral)
          .set({ bonusPaid: true })
          .where(eq(referral.id, ref.id));
      }
    }

    res.json({ ok: true, message: `Deposit of $${amount.toFixed(2)} approved and credited.` });
  } catch (err) {
    res.status(500).json({ error: 'Failed', message: String(err) });
  }
}
