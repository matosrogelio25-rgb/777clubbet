import type { Request, Response } from 'express';
import { getAuth } from '@/lib/auth/auth.js';
import { db } from '../../../../db/client.js';
import { gameSession, wallet } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';

// POST /api/game/session/start
// Body: { gameId, gameTitle, provider, mode }
// Opens a new game session, snapshots the player's current balance,
// and returns a unique transactionId (GB-YYYY-NNNNNN).

async function generateTransactionId(): Promise<string> {
  const year = new Date().getFullYear();
  const allRows = await db.select({ id: gameSession.id }).from(gameSession);
  const nextSeq = (allRows.length + 1).toString().padStart(6, '0');
  const candidate = `GB-${year}-${nextSeq}`;
  const existing = await db
    .select({ id: gameSession.id })
    .from(gameSession)
    .where(eq(gameSession.transactionId, candidate))
    .limit(1);
  if (existing.length > 0) {
    const ts = Date.now().toString().slice(-6);
    return `GB-${year}-${ts}`;
  }
  return candidate;
}

export default async function handler(req: Request, res: Response): Promise<void> {
  const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
  if (!session?.user) {
    res.status(401).json({ error: 'Login required' });
    return;
  }

  const { gameId, gameTitle, provider, mode = 'demo' } = req.body as {
    gameId: string;
    gameTitle: string;
    provider: string;
    mode?: string;
  };

  if (!gameId || !gameTitle || !provider) {
    res.status(400).json({ error: 'gameId, gameTitle, and provider are required' });
    return;
  }

  const userId = session.user.id;

  const walletRows = await db.select().from(wallet).where(eq(wallet.userId, userId)).limit(1);
  const balanceBefore = walletRows.length > 0 ? walletRows[0].balance : '0.00';

  const transactionId = await generateTransactionId();
  const ip = (req.headers['x-forwarded-for'] as string | undefined)?.split(',')[0]?.trim()
    ?? req.socket.remoteAddress
    ?? null;
  const ua = req.headers['user-agent'] ?? null;

  await db.insert(gameSession).values({
    transactionId,
    userId,
    gameId,
    gameTitle,
    provider,
    mode,
    balanceBefore: balanceBefore.toString(),
    status: 'active',
    ipAddress: ip,
    userAgent: ua,
  });

  res.status(201).json({
    transactionId,
    balanceBefore,
    mode,
    startedAt: new Date().toISOString(),
  });
}
