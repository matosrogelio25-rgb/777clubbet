/**
 * GET /api/admin/transactions
 * Admin: full transaction list with optional filters.
 * Query params: type, status, method, limit (default 100), offset (default 0)
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { transaction, user } from '../../../db/schema.js';
import { eq, and, desc } from 'drizzle-orm';
import { getAuth } from '../../../../lib/auth/auth.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    if (!session.user.isAdmin) return res.status(403).json({ error: 'Admin only' });

    const { type, status, method } = req.query as Record<string, string | undefined>;
    const limit = Math.min(Number(req.query.limit ?? 100), 500);
    const offset = Number(req.query.offset ?? 0);

    const conditions = [];
    if (type) conditions.push(eq(transaction.type, type));
    if (status) conditions.push(eq(transaction.status, status));
    if (method) conditions.push(eq(transaction.method, method));

    const rows = await db
      .select({
        id: transaction.id,
        userId: transaction.userId,
        userName: user.name,
        userEmail: user.email,
        type: transaction.type,
        method: transaction.method,
        amount: transaction.amount,
        status: transaction.status,
        reference: transaction.reference,
        providerRef: transaction.providerRef,
        idempotencyKey: transaction.idempotencyKey,
        reviewNote: transaction.reviewNote,
        reviewedAt: transaction.reviewedAt,
        note: transaction.note,
        createdAt: transaction.createdAt,
        updatedAt: transaction.updatedAt,
      })
      .from(transaction)
      .leftJoin(user, eq(transaction.userId, user.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(transaction.createdAt))
      .limit(limit)
      .offset(offset);

    // Revenue stats
    const allTx = await db.select({
      type: transaction.type,
      method: transaction.method,
      amount: transaction.amount,
      status: transaction.status,
    }).from(transaction);

    const stats = {
      totalDeposited: allTx
        .filter((t) => t.type === 'deposit' && t.status === 'completed')
        .reduce((s, t) => s + Number(t.amount), 0),
      totalWithdrawn: allTx
        .filter((t) => t.type === 'withdrawal' && t.status === 'completed')
        .reduce((s, t) => s + Number(t.amount), 0),
      pendingDeposits: allTx.filter((t) => t.type === 'deposit' && t.status === 'pending').length,
      pendingWithdrawals: allTx.filter((t) => t.type === 'withdrawal' && t.status === 'pending').length,
      byMethod: ['usdt', 'binance', 'paypal', 'applepay', 'cashapp', 'system'].map((m) => ({
        method: m,
        deposited: allTx
          .filter((t) => t.method === m && t.type === 'deposit' && t.status === 'completed')
          .reduce((s, t) => s + Number(t.amount), 0),
        withdrawn: allTx
          .filter((t) => t.method === m && t.type === 'withdrawal' && t.status === 'completed')
          .reduce((s, t) => s + Number(t.amount), 0),
      })),
    };

    res.json({ transactions: rows, stats, total: rows.length });
  } catch (err) {
    res.status(500).json({ error: 'Failed', message: String(err) });
  }
}
