import type { Request, Response } from "express";
import { eq, or } from "drizzle-orm";
import { db } from "../../../../../db/client.js";
import { user, wallet } from "../../../../../db/schema.js";
import { verifyAgSignature } from "../../verify-signature.js";
import {
	AG_CODE,
	AG_HTTP_STATUS,
	buildErrorResponse,
	buildInternalErrorResponse,
	buildSuccessResponse,
} from "../../ag-response.js";

export default async function handler(req: Request, res: Response): Promise<void> {
	try {
		const rawBody =
			typeof (req as Request & { rawBody?: Buffer | string }).rawBody !== "undefined"
				? (req as Request & { rawBody?: Buffer | string }).rawBody!
				: JSON.stringify(req.body ?? {});

		const sigCheck = verifyAgSignature(rawBody, {
			merchantCode: req.header("x-merchant-code"),
			timestamp: req.header("x-timestamp"),
			nonce: req.header("x-nonce"),
			signType: req.header("x-content-processing-type"),
			signature: req.header("x-sign"),
		});

		if (!sigCheck.valid) {
			res.status(AG_HTTP_STATUS).json(buildErrorResponse(AG_CODE.INVALID_SIGNATURE, sigCheck.reason));
			return;
		}

		const body = (req.body ?? {}) as Record<string, unknown>;
		const playerIdentifier = String(
			body.playerId ?? body.player_id ?? body.userId ?? body.user_id ?? body.account ?? "",
		).trim();

		if (!playerIdentifier) {
			res.status(AG_HTTP_STATUS).json(buildErrorResponse(AG_CODE.INVALID_AMOUNT, "Missing player identifier"));
			return;
		}

		const [player] = await db
			.select({
				id: user.id,
				email: user.email,
				name: user.name,
				balance: wallet.balance,
			})
			.from(user)
			.leftJoin(wallet, eq(wallet.userId, user.id))
			.where(or(eq(user.id, playerIdentifier), eq(user.email, playerIdentifier)))
			.limit(1);

		if (!player) {
			res.status(AG_HTTP_STATUS).json(buildErrorResponse(AG_CODE.PLAYER_NOT_FOUND, "Player not found"));
			return;
		}

		res.status(AG_HTTP_STATUS).json(
			buildSuccessResponse(String(player.balance ?? "0.00"), {
				playerId: player.id,
				username: player.name || player.email || player.id,
				currency: "USD",
			}),
		);
	} catch (err) {
		console.error("ag.callback.player.info.error", {
			error: err instanceof Error ? err.message : String(err),
		});
		res.status(AG_HTTP_STATUS).json(buildInternalErrorResponse());
	}
}