import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { wallet, transaction } from '../../db/schema.js';
import { eq, desc } from 'drizzle-orm';
import { getAuth } from '../../../lib/auth/auth.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });

    const userId = session.user.id;

    // Get or create wallet
    let [w] = await db.select().from(wallet).where(eq(wallet.userId, userId)).limit(1);
    if (!w) {
      await db.insert(wallet).values({ userId, balance: '0.00' });
      [w] = await db.select().from(wallet).where(eq(wallet.userId, userId)).limit(1);
    }

    const txs = await db.select().from(transaction)
      .where(eq(transaction.userId, userId))
      .orderBy(desc(transaction.createdAt))
      .limit(50);

    res.json({ balance: w.balance, transactions: txs });
  } catch (err) {
    res.status(500).json({ error: 'Failed', message: String(err) });
  }
}
