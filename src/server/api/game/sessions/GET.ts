import type { Request, Response } from 'express';
import { getAuth } from '@/lib/auth/auth.js';
import { db } from '../../../db/client.js';
import { gameSession } from '../../../db/schema.js';
import { eq, desc } from 'drizzle-orm';

// GET /api/game/sessions?limit=20&offset=0
// Returns the authenticated player's own game session history.

export default async function handler(req: Request, res: Response): Promise<void> {
  const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });
  if (!session?.user) {
    res.status(401).json({ error: 'Login required' });
    return;
  }

  const limit  = Math.min(Number(req.query.limit  ?? 20), 100);
  const offset = Number(req.query.offset ?? 0);

  
  const rows = await db
    .select()
    .from(gameSession)
    .where(eq(gameSession.userId, session.user.id))
    .orderBy(desc(gameSession.startedAt))
    .limit(limit)
    .offset(offset);

  res.json({ sessions: rows, limit, offset });
}
