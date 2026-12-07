/**
 * POST /api/auth/reset-password
 * Validates a reset token and updates the user's password.
 * Token is single-use and expires after 1 hour.
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { user, verification, account } from '../../../db/schema.js';
import { eq, and, gt } from 'drizzle-orm';
import { createHash, scrypt, randomBytes } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const buf = await scryptAsync(password, salt, 64) as Buffer;
  return `${buf.toString('hex')}.${salt}`;
}

export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    const { token, password } = req.body as { token?: string; password?: string };

    if (!token || typeof token !== 'string') {
      res.status(400).json({ error: 'Reset token is required.' });
      return;
    }
    if (!password || typeof password !== 'string' || password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters.' });
      return;
    }

    // Find the verification record by token value
    const now = new Date();
    const [v] = await db.select()
      .from(verification)
      .where(and(eq(verification.value, token), gt(verification.expiresAt, now)))
      .limit(1);

    if (!v || !v.identifier.startsWith('reset:')) {
      res.status(400).json({ error: 'Invalid or expired reset token. Please request a new one.' });
      return;
    }

    const email = v.identifier.replace('reset:', '');

    // Find the user
    const [u] = await db.select({ id: user.id }).from(user).where(eq(user.email, email)).limit(1);
    if (!u) {
      res.status(400).json({ error: 'Account not found.' });
      return;
    }

    // Hash the new password using BetterAuth's format (bcrypt via better-auth)
    // BetterAuth stores passwords in the account table with providerId='credential'
    const hashedPassword = await hashPassword(password);

    // Update the credential account password
    const [existingAccount] = await db.select({ id: account.id })
      .from(account)
      .where(and(eq(account.userId, u.id), eq(account.providerId, 'credential')))
      .limit(1);

    if (existingAccount) {
      await db.update(account)
        .set({ password: hashedPassword })
        .where(and(eq(account.userId, u.id), eq(account.providerId, 'credential')));
    } else {
      // Fallback: create credential account
      await db.insert(account).values({
        id: createHash('sha256').update(u.id + 'credential').digest('hex').slice(0, 36),
        accountId: u.id,
        providerId: 'credential',
        userId: u.id,
        password: hashedPassword,
      });
    }

    // Invalidate the token (delete it)
    await db.delete(verification).where(eq(verification.id, v.id));

    res.json({ ok: true, message: 'Password updated successfully.' });
  } catch (err) {
    console.error('[reset-password]', err);
    res.status(500).json({ error: 'Internal error.' });
  }
}
