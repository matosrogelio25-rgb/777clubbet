<<<<<<< HEAD
import type { Request, Response } from 'express';
import crypto from 'node:crypto';
import { getAuth } from '@/lib/auth/auth.js';
import { callAgApi } from '@/server/lib/agClient.js';

interface LaunchUrlData {
  gameCode?: string;
  playerId?: string;
  gameUrl?: string;
  url?: string;
  expireTime?: string;
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || '127.0.0.1';
}

export default async function handler(req: Request, res: Response): Promise<void> {
  const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });

  const {
    gameId,
    gameCode: bodyGameCode,
    mode = 'real',
    language = 'en',
    terminalType = 'PC',
    returnUrl,
  } = req.body as {
    gameId?: string;
    gameCode?: string;
    mode?: 'real' | 'demo';
    language?: string;
    terminalType?: 'PHONE' | 'PC';
    returnUrl?: string;
  };

  const resolvedGameCode = (bodyGameCode || gameId || '').trim();
  if (!resolvedGameCode) {
    res.status(400).json({ error: 'gameCode or gameId is required' });
    return;
  }

  if (mode === 'real' && !session?.user?.id) {
    res.status(401).json({ error: 'Login required for real-money play', redirect: '/login' });
    return;
  }

  const playerId = session?.user?.id ?? `guest_${crypto.randomUUID().slice(0, 8)}`;
  const currencyCode = 'US_USD';
  const publicUrl = String(process.env.VITE_PUBLIC_URL || 'https://seven77clubbet-1.onrender.com').replace(/\/+$/, '');

  try {
    const agRes = await callAgApi<LaunchUrlData>('/game/v5/game/url', {
      gameCode: resolvedGameCode,
      playerId,
      currencyCode,
      language,
      terminalType,
      returnUrl: returnUrl || `${publicUrl}/exitGame`,
      ipAddress: getClientIp(req),
      nickName: session?.user?.name || playerId,
      avatarUrl: session?.user?.image || undefined,
    });

    const launchUrl = agRes.data?.gameUrl || agRes.data?.url;
    if (agRes.code !== 'C10000' || !launchUrl) {
      res.status(502).json({
        error: agRes.msg || 'AG game launch failed',
        code: agRes.code,
        detail: agRes,
      });
      return;
    }

    res.json({
      url: launchUrl,
      mode: mode === 'demo' ? 'demo' : 'real',
      gameCode: resolvedGameCode,
      expireTime: agRes.data?.expireTime,
    });
  } catch (err) {
    console.error('[game/launch]', err);
    res.status(500).json({ error: 'Failed to launch game', detail: String(err) });
  }
}
=======
import type { Request, Response } from "express";
import crypto from "node:crypto";
import { getAuth } from "@/lib/auth/auth.js";
import { callAgApi } from "../../../lib/agClient";

interface LaunchUrlData {
	gameCode?: string;
	playerId?: string;
	gameUrl?: string;
	url?: string;
	expireTime?: string;
}

function getClientIp(req: Request): string {
	const forwarded = req.headers["x-forwarded-for"];
	if (typeof forwarded === "string" && forwarded.trim()) {
		return forwarded.split(",")[0].trim();
	}
	return req.socket?.remoteAddress || "127.0.0.1";
}

export default async function handler(req: Request, res: Response): Promise<void> {
	const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers });

	const {
		gameId,
		gameCode: bodyGameCode,
		mode = "real",
		language = "en",
		terminalType = "PC",
		returnUrl,
	} = req.body as {
		gameId?: string;
		gameCode?: string;
		mode?: "real" | "demo";
		language?: string;
		terminalType?: "PHONE" | "PC";
		returnUrl?: string;
	};

	const resolvedGameCode = (bodyGameCode || gameId || "").trim();
	if (!resolvedGameCode) {
		res.status(400).json({ error: "gameCode or gameId is required" });
		return;
	}

	if (mode === "real" && !session?.user?.id) {
		res.status(401).json({ error: "Login required for real-money play", redirect: "/login" });
		return;
	}

	const playerId = session?.user?.id ?? `guest_${crypto.randomUUID().slice(0, 8)}`;
	const currencyCode = "US_USD";
	const publicUrl = String(process.env.VITE_PUBLIC_URL || "https://seven77clubbet-1.onrender.com").replace(/\/+$/, "");

	try {
		const agRes = await callAgApi<LaunchUrlData>("/game/v5/game/url", {
			gameCode: resolvedGameCode,
			playerId,
			currencyCode,
			language,
			terminalType,
			returnUrl: returnUrl || `${publicUrl}/exitGame`,
			ipAddress: getClientIp(req),
			nickName: session?.user?.name || playerId,
			avatarUrl: session?.user?.image || undefined,
		});

		const launchUrl = agRes.data?.gameUrl || agRes.data?.url;
		if (agRes.code !== "C10000" || !launchUrl) {
			res.status(502).json({
				error: agRes.msg || "AG game launch failed",
				code: agRes.code,
				detail: agRes,
			});
			return;
		}

		res.json({
			url: launchUrl,
			mode: mode === "demo" ? "demo" : "real",
			gameCode: resolvedGameCode,
			expireTime: agRes.data?.expireTime,
		});
	} catch (err) {
		console.error("[game/launch]", err);
		res.status(500).json({ error: "Failed to launch game", detail: String(err) });
	}
}
>>>>>>> 3824fa3 (Use relative path for agClient in game launch route)
