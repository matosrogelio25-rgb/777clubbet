import type { Request, Response } from 'express';
import { getAuth } from '@/lib/auth/auth.js';
import { db } from '../../../db/client.js';
import { gameSession, user } from '../../../db/schema.js';
import { eq, desc, and } from 'drizzle-orm';

// GET /api/admin/game-sessions?provider=PP&status=completed&userId=&limit=50&offset=0
// Admin-only: full game session history with optional filters.

// GET /api/admin/game-sessions?provider=PP&status=completed&userId=&limit=50&offset=0
// Admin-only: full game session history with optional filters.

export default async function handler(req: Request, res: Response): Promise<void> {
  const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
  if (!session?.user) { res.status(401).json({ error: 'Unauthorized' }); return; }
  const u = session.user as { isAdmin?: boolean | null };
  if (!u.isAdmin) { res.status(403).json({ error: 'Admin only' }); return; }

  const limit    = Math.min(Number(req.query.limit  ?? 50), 200);
  const offset   = Number(req.query.offset ?? 0);
  const provider = req.query.provider as string | undefined;
  const status   = req.query.status   as string | undefined;
  const userId   = req.query.userId   as string | undefined;

  

  const conditions = [];
  if (provider) conditions.push(eq(gameSession.provider, provider));
  if (status)   conditions.push(eq(gameSession.status,   status));
  if (userId)   conditions.push(eq(gameSession.userId,   userId));

  const rows = await db
    .select({
      id:            gameSession.id,
      transactionId: gameSession.transactionId,
      userId:        gameSession.userId,
      gameId:        gameSession.gameId,
      gameTitle:     gameSession.gameTitle,
      provider:      gameSession.provider,
      coinsUsed:     gameSession.coinsUsed,
      coinsReceived: gameSession.coinsReceived,
      coinsNet:      gameSession.coinsNet,
      balanceBefore: gameSession.balanceBefore,
      balanceAfter:  gameSession.balanceAfter,
      mode:          gameSession.mode,
      status:        gameSession.status,
      startedAt:     gameSession.startedAt,
      endedAt:       gameSession.endedAt,
      userName:      user.name,
      userEmail:     user.email,
    })
    .from(gameSession)
    .leftJoin(user, eq(gameSession.userId, user.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(gameSession.startedAt))
    .limit(limit)
    .offset(offset);

  // Summary stats
  const all = await db.select({
    coinsUsed:     gameSession.coinsUsed,
    coinsReceived: gameSession.coinsReceived,
    provider:      gameSession.provider,
  }).from(gameSession);

  const totalSessions  = all.length;
  const totalCoinsIn   = all.reduce((s, r) => s + Number(r.coinsUsed),     0);
  const totalCoinsOut  = all.reduce((s, r) => s + Number(r.coinsReceived), 0);
  const houseEdge      = totalCoinsIn - totalCoinsOut;

  const byProvider: Record<string, { sessions: number; coinsIn: number; coinsOut: number }> = {};
  for (const r of all) {
    if (!byProvider[r.provider]) byProvider[r.provider] = { sessions: 0, coinsIn: 0, coinsOut: 0 };
    byProvider[r.provider].sessions++;
    byProvider[r.provider].coinsIn  += Number(r.coinsUsed);
    byProvider[r.provider].coinsOut += Number(r.coinsReceived);
  }

  res.json({
    sessions: rows,
    stats: { totalSessions, totalCoinsIn, totalCoinsOut, houseEdge, byProvider },
    limit,
    offset,
  });
}
