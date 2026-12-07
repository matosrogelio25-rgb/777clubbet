import type { Request, Response } from 'express';
import { getAuth } from '@/lib/auth/auth.js';
import { db } from '../../../../db/client.js';
import { gameSession, wallet } from '../../../../db/schema.js';
import { eq, and } from 'drizzle-orm';

// POST /api/game/session/end
// Body: { transactionId, coinsUsed, coinsReceived }
// Closes a game session and records the coins delta.
// NOTE: In demo mode no real balance is modified.
// In real-money mode the balance is updated by the provider webhook — this
// endpoint only records the session outcome for display purposes.

export default async function handler(req: Request, res: Response): Promise<void> {
  const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
  if (!session?.user) {
    res.status(401).json({ error: 'Login required' });
    return;
  }

  const { transactionId, coinsUsed = 0, coinsReceived = 0 } = req.body as {
    transactionId: string;
    coinsUsed?: number;
    coinsReceived?: number;
  };

  if (!transactionId) {
    res.status(400).json({ error: 'transactionId is required' });
    return;
  }

  
  const userId = session.user.id;

  // Find the session — must belong to this user
  const rows = await db
    .select()
    .from(gameSession)
    .where(and(eq(gameSession.transactionId, transactionId), eq(gameSession.userId, userId)))
    .limit(1);

  if (rows.length === 0) {
    res.status(404).json({ error: 'Session not found' });
    return;
  }

  const gs = rows[0];
  if (gs.status !== 'active') {
    res.status(409).json({ error: 'Session already closed', status: gs.status });
    return;
  }

  // Get current balance for the after-snapshot
  const walletRows = await db.select().from(wallet).where(eq(wallet.userId, userId)).limit(1);
  const balanceAfter = walletRows.length > 0 ? walletRows[0].balance : gs.balanceBefore;

  const used     = Number(coinsUsed);
  const received = Number(coinsReceived);
  const net      = received - used;

  await db
    .update(gameSession)
    .set({
      coinsUsed:     used.toFixed(2),
      coinsReceived: received.toFixed(2),
      coinsNet:      net.toFixed(2),
      balanceAfter:  balanceAfter.toString(),
      status:        'completed',
      endedAt:       new Date(),
    })
    .where(eq(gameSession.transactionId, transactionId));

  res.json({
    transactionId,
    coinsUsed:     used,
    coinsReceived: received,
    coinsNet:      net,
    balanceBefore: gs.balanceBefore,
    balanceAfter,
    status: 'completed',
  });
}
