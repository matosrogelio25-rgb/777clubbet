/**
 * POST /api/auth/forgot-password
 * Generates a password reset token and (when email is configured) sends it.
 * Always returns 200 to prevent email enumeration.
 *
 * Token stored in the `verification` table (already in schema).
 * Token format: 64-char hex, expires in 1 hour.
 *
 * EMAIL DELIVERY:
 * When the email skill is configured (AIRO_EMAIL_* secrets), the reset link
 * is sent automatically. Until then, the token is logged server-side for
 * manual delivery or testing.
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { user, verification } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { randomBytes } from 'node:crypto';

const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    const { email } = req.body as { email?: string };
    if (!email || typeof email !== 'string') {
      res.status(400).json({ error: 'Email is required.' });
      return;
    }

    // Always return 200 — never reveal whether email exists
    const [u] = await db.select({ id: user.id, email: user.email }).from(user).where(eq(user.email, email.toLowerCase().trim())).limit(1);

    if (u) {
      // Delete any existing reset tokens for this email
      await db.delete(verification).where(eq(verification.identifier, `reset:${u.email}`));

      // Generate token
      const token = randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + TOKEN_TTL_MS);

      await db.insert(verification).values({
        id: randomBytes(18).toString('hex'),
        identifier: `reset:${u.email}`,
        value: token,
        expiresAt,
      });

      const resetUrl = `https://777clubbet.win/reset-password?token=${token}`;

      // TODO: Send email when email skill is configured
      // For now, log the reset URL server-side (visible in server logs)
      console.log(`[Password Reset] Reset link for ${u.email}: ${resetUrl}`);

      // Attempt to send via Airo email gateway if configured
      try {
        const { getSecret } = await import('#airo/secrets');
        const emailApiKey = getSecret('AIRO_EMAIL_API_KEY');
        if (emailApiKey) {
          await fetch('https://email.airo.godaddy.com/v1/send', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${emailApiKey}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
              to: u.email,
              subject: 'Reset your GoldBet Casino password',
              html: `
                <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;background:#0a0a14;color:#f5f5f5;padding:32px;border-radius:8px;">
                  <h1 style="color:#c9a84c;font-size:24px;margin-bottom:8px;">GoldBet Casino</h1>
                  <p style="color:#999;margin-bottom:24px;">Password Reset Request</p>
                  <p>Click the button below to reset your password. This link expires in 1 hour.</p>
                  <a href="${resetUrl}" style="display:inline-block;margin:24px 0;padding:12px 32px;background:#c9a84c;color:#1a1508;font-weight:bold;text-decoration:none;border-radius:4px;text-transform:uppercase;letter-spacing:1px;">Reset Password</a>
                  <p style="color:#666;font-size:12px;">If you didn't request this, ignore this email. Your password won't change.</p>
                  <p style="color:#666;font-size:11px;margin-top:16px;">Or copy this link: ${resetUrl}</p>
                </div>
              `,
            }),
          });
        }
      } catch (emailErr) {
        console.warn('[Password Reset] Email delivery failed:', emailErr);
        // Don't fail the request — token is still valid
      }
    }

    res.json({ ok: true, message: 'If that email is registered, a reset link has been sent.' });
  } catch (err) {
    console.error('[forgot-password]', err);
    res.status(500).json({ error: 'Internal error.' });
  }
}
