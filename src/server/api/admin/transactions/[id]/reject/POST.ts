/**
 * POST /api/admin/transactions/:id/reject
 * Admin: reject a pending transaction.
 * For withdrawals: refunds the balance back to the player.
 */
import type { Request, Response } from 'express';
import { db } from '../../../../../db/client.js';
import { transaction, wallet } from '../../../../../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { getAuth } from '../../../../../../lib/auth/auth.js';

export default async function handler(req: Request<{ id: string }>, res: Response) {
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    if (!session.user.isAdmin) return res.status(403).json({ error: 'Admin only' });

    const txId = Number(req.params.id);
    if (isNaN(txId)) return res.status(400).json({ error: 'Invalid transaction ID.' });

    const { note } = req.body as { note?: string };

    const [tx] = await db.select().from(transaction).where(eq(transaction.id, txId)).limit(1);
    if (!tx) return res.status(404).json({ error: 'Transaction not found.' });
    if (tx.status === 'rejected' || tx.status === 'failed') {
      return res.json({ ok: true, message: 'Already rejected.' });
    }
    if (tx.status !== 'pending') {
      return res.status(400).json({ error: `Cannot reject a ${tx.status} transaction.` });
    }

    // Refund withdrawal balance
    if (tx.type === 'withdrawal') {
      const amount = Number(tx.amount);
      const [w] = await db.select().from(wallet).where(eq(wallet.userId, tx.userId)).limit(1);
      if (w) {
        await db.update(wallet)
          .set({ balance: String((Number(w.balance) + amount).toFixed(2)) })
          .where(eq(wallet.userId, tx.userId));
      }
    }

    await db.update(transaction)
      .set({
        status: 'rejected',
        reviewedBy: session.user.id,
        reviewedAt: new Date(),
        reviewNote: note ?? 'Rejected by admin.',
      })
      .where(and(eq(transaction.id, txId), eq(transaction.status, 'pending')));

    res.json({ ok: true, message: 'Transaction rejected.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed', message: String(err) });
  }
}
