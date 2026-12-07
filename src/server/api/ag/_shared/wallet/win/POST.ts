import type { Request, Response } from "express";
import { eq, or, sql } from "drizzle-orm";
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

const processedWinBets = new Set<string>();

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

		const rawAmount =
			body.winAmount ?? body.win_amount ?? body.amount ?? body.win ?? body.payout ?? 0;
		const winAmount = Number(rawAmount);

		const txId = String(
			body.betId ??
				body.bet_id ??
				body.roundId ??
				body.round_id ??
				body.transactionId ??
				body.transaction_id ??
				body.id ??
				"",
		).trim();

		if (!playerIdentifier || !Number.isFinite(winAmount) || winAmount < 0) {
			res
				.status(AG_HTTP_STATUS)
				.json(buildErrorResponse(AG_CODE.INVALID_AMOUNT, "Invalid player identifier or win amount"));
			return;
		}

		const [player] = await db
			.select({
				id: user.id,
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

		const idempotencyKey = txId ? `${player.id}:${txId}` : "";

		if (idempotencyKey && processedWinBets.has(idempotencyKey)) {
			res.status(AG_HTTP_STATUS).json(
				buildSuccessResponse(String(player.balance ?? "0.00"), {
					playerId: player.id,
					duplicate: true,
				}),
			);
			return;
		}

		if (winAmount > 0) {
			await db
				.update(wallet)
				.set({
					balance: sql`COALESCE(${wallet.balance}, 0) + ${winAmount}`,
				})
				.where(eq(wallet.userId, player.id));
		}

		if (idempotencyKey) {
			processedWinBets.add(idempotencyKey);
		}

		const [updatedWallet] = await db
			.select({
				balance: wallet.balance,
			})
			.from(wallet)
			.where(eq(wallet.userId, player.id))
			.limit(1);

		res.status(AG_HTTP_STATUS).json(
			buildSuccessResponse(String(updatedWallet?.balance ?? player.balance ?? "0.00"), {
				playerId: player.id,
				winAmount,
			}),
		);
	} catch (err) {
		console.error("ag.callback.wallet.win.error", {
			error: err instanceof Error ? err.message : String(err),
		});
		res.status(AG_HTTP_STATUS).json(buildInternalErrorResponse());
	}
}