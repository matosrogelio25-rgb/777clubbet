import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { user, transaction } from '../../../db/schema.js';
import { eq, desc, count, sum, sql } from 'drizzle-orm';
import { getAuth } from '../../../../lib/auth/auth.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });

    // Admin check — isAdmin flag on user record
    const [adminUser] = await db.select({ isAdmin: user.isAdmin })
      .from(user)
      .where(eq(user.id, session.user.id))
      .limit(1);

    if (!adminUser?.isAdmin) return res.status(403).json({ error: 'Forbidden' });

    // Aggregate stats
    const [userCount] = await db.select({ total: count() }).from(user);
    const [depositSum] = await db.select({ total: sum(transaction.amount) })
      .from(transaction)
      .where(sql`${transaction.type} = 'deposit' AND ${transaction.status} = 'completed'`);
    const [withdrawalSum] = await db.select({ total: sum(transaction.amount) })
      .from(transaction)
      .where(sql`${transaction.type} = 'withdrawal' AND ${transaction.status} = 'completed'`);
    const [pendingCount] = await db.select({ total: count() })
      .from(transaction)
      .where(eq(transaction.status, 'pending'));

    // Recent users
    const recentUsers = await db.select({
      id: user.id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
      createdAt: user.createdAt,
    }).from(user).orderBy(desc(user.createdAt)).limit(50);

    // Recent transactions
    const recentTx = await db.select().from(transaction)
      .orderBy(desc(transaction.createdAt))
      .limit(30);

    res.json({
      stats: {
        totalUsers: userCount?.total ?? 0,
        totalDeposited: depositSum?.total ?? '0.00',
        totalWithdrawn: withdrawalSum?.total ?? '0.00',
        pendingTransactions: pendingCount?.total ?? 0,
      },
      recentUsers,
      recentTransactions: recentTx,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed', message: String(err) });
  }
}
