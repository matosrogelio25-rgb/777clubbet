/**
 * AG Single Wallet V5 — Validación del body de /wallet/win
 *
 * ⚠️ PENDIENTE P-W01: Confirmar con AG la lista COMPLETA de campos del request body.
 *    Los campos validados aquí son los mínimos inferidos del plan técnico.
 *    Pueden existir campos adicionales obligatorios no documentados aún.
 *
 * ⚠️ PENDIENTE P-W02: Confirmar el nombre exacto del campo isFree en AG.
 *    Provisional: 'isFree' (boolean). Puede ser 'is_free', 'freeGame', 'type', etc.
 *
 * ⚠️ PENDIENTE P-W03: Confirmar si existe el campo isEnd y su nombre exacto.
 *    Provisional: 'isEnd' (boolean | undefined).
 *
 * ⚠️ PENDIENTE P-W04: Confirmar si AG envía betTime y su formato exacto.
 *    Provisional: no incluido en los campos mínimos.
 *
 * ⚠️ PENDIENTE P-W05: Confirmar si AG envía settledTime y su formato exacto.
 *    Provisional: no incluido en los campos mínimos.
 *
 * ⚠️ PENDIENTE P-W06: Confirmar si existe un campo 'type' con valores posibles.
 *    (ej: 'bet', 'win', 'cancel', 'free') — puede reemplazar o complementar isFree.
 *
 * ⚠️ PENDIENTE P-W07: Confirmar si AG provee un campo roundId separado de transactionId.
 *    Provisional: no incluido en los campos mínimos.
 *
 * ⚠️ PENDIENTE P-W08: Confirmar si AG incluye sessionId en el callback.
 *    Provisional: no incluido en los campos mínimos.
 *
 * ⚠️ PENDIENTE P-W09: Confirmar el tipo de betAmount y winAmount.
 *    Provisional: string (ej: "5.00"). Puede ser number en la API real de AG.
 *
 * ⚠️ PENDIENTE P-W10: Confirmar cuántos decimales garantiza AG en betAmount/winAmount.
 *    Provisional: hasta 2 decimales.
 */

import crypto from 'node:crypto';

// ─────────────────────────────────────────────────────────────────────────────
// Tipo del body validado
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Campos mínimos confirmados del callback /wallet/win.
 * ⚠️ PENDIENTE P-W01: esta interfaz está incompleta hasta recibir la documentación AG.
 */
export interface AgWinBody {
  /** ID de transacción de AG — gate de idempotencia. */
  transactionId: string;

  /** ID del jugador — debe coincidir con el playerId enviado en el launch. */
  playerId: string;

  /** Código del juego según AG. */
  gameCode: string;

  /**
   * Importe apostado como string decimal.
   * ⚠️ PENDIENTE P-W09: confirmar si es string o number.
   * ⚠️ PENDIENTE P-W11: confirmar si siempre > 0 en ronda normal.
   * ⚠️ PENDIENTE P-W15: confirmar si puede ser "0.00" fuera de free spins.
   */
  betAmount: string;

  /**
   * Importe ganado como string decimal.
   * ⚠️ PENDIENTE P-W09: confirmar si es string o number.
   * ⚠️ PENDIENTE P-W12: confirmar si es 0 cuando el jugador pierde.
   * ⚠️ PENDIENTE P-W13: confirmar si incluye el betAmount devuelto o es ganancia neta.
   */
  winAmount: string;

  /** Código de moneda. ⚠️ PENDIENTE: confirmar valor exacto del sandbox. */
  currencyCode: string;

  /**
   * Indica si es un free spin.
   * ⚠️ PENDIENTE P-W02: confirmar nombre y tipo del campo.
   * ⚠️ PENDIENTE P-W16: confirmar cómo identifica AG un free spin.
   * ⚠️ PENDIENTE P-W17: confirmar si betAmount es siempre "0.00" en free spin.
   * ⚠️ PENDIENTE P-W18: confirmar si GoldBet debe deducir betAmount en free spin.
   */
  isFree?: boolean;

  /**
   * Indica si es la última ronda de la sesión.
   * ⚠️ PENDIENTE P-W03: confirmar si existe este campo.
   */
  isEnd?: boolean;

  /**
   * ID de ronda de AG (puede diferir de transactionId).
   * ⚠️ PENDIENTE P-W07: confirmar si AG provee este campo.
   */
  agRoundId?: string;

  /**
   * ID de sesión de AG.
   * ⚠️ PENDIENTE P-W08: confirmar si AG incluye sessionId en callbacks.
   */
  agSessionId?: string;

  // ⚠️ PENDIENTE P-W01: pueden existir campos adicionales obligatorios.
  // Agregar aquí una vez confirmados con AG.
}

// ─────────────────────────────────────────────────────────────────────────────
// Resultado de la validación
// ─────────────────────────────────────────────────────────────────────────────

export type WinBodyValidationResult =
  | { valid: true; body: AgWinBody }
  | { valid: false; reason: string; missingFields?: string[] };

// ─────────────────────────────────────────────────────────────────────────────
// Validación de campos mínimos
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Valida que el body del callback /wallet/win contiene los campos mínimos
 * con los tipos correctos.
 *
 * ⚠️ PENDIENTE P-W01: esta validación está incompleta hasta recibir la
 *    documentación completa de AG. Pueden existir campos adicionales obligatorios.
 */
export function validateWinBody(raw: unknown): WinBodyValidationResult {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, reason: 'body_not_object' };
  }

  const body = raw as Record<string, unknown>;
  const missing: string[] = [];

  // Campos string obligatorios
  const requiredStrings: Array<keyof AgWinBody> = [
    'transactionId',
    'playerId',
    'gameCode',
    'betAmount',
    'winAmount',
    'currencyCode',
  ];

  for (const field of requiredStrings) {
    if (typeof body[field] !== 'string' || (body[field] as string).trim() === '') {
      missing.push(field);
    }
  }

  if (missing.length > 0) {
    return {
      valid: false,
      reason: 'missing_or_invalid_required_fields',
      missingFields: missing,
    };
  }

  // Validar formato decimal de betAmount y winAmount
  // ⚠️ PENDIENTE P-W09: si AG envía numbers en lugar de strings, ajustar aquí.
  const decimalPattern = /^\d+(\.\d{1,2})?$/;

  if (!decimalPattern.test((body.betAmount as string).trim())) {
    return { valid: false, reason: 'invalid_bet_amount_format' };
  }

  if (!decimalPattern.test((body.winAmount as string).trim())) {
    return { valid: false, reason: 'invalid_win_amount_format' };
  }

  // Validar isFree si está presente
  // ⚠️ PENDIENTE P-W02: ajustar si el campo tiene nombre o tipo diferente.
  if (body.isFree !== undefined && typeof body.isFree !== 'boolean') {
    return { valid: false, reason: 'invalid_is_free_type' };
  }

  // Validar isEnd si está presente
  // ⚠️ PENDIENTE P-W03: ajustar si el campo tiene nombre o tipo diferente.
  if (body.isEnd !== undefined && typeof body.isEnd !== 'boolean') {
    return { valid: false, reason: 'invalid_is_end_type' };
  }

  return {
    valid: true,
    body: {
      transactionId: (body.transactionId as string).trim(),
      playerId:      (body.playerId as string).trim(),
      gameCode:      (body.gameCode as string).trim(),
      betAmount:     (body.betAmount as string).trim(),
      winAmount:     (body.winAmount as string).trim(),
      currencyCode:  (body.currencyCode as string).trim(),
      isFree:        typeof body.isFree === 'boolean' ? body.isFree : undefined,
      isEnd:         typeof body.isEnd === 'boolean' ? body.isEnd : undefined,
      agRoundId:     typeof body.agRoundId === 'string' ? body.agRoundId.trim() : undefined,
      agSessionId:   typeof body.agSessionId === 'string' ? body.agSessionId.trim() : undefined,
    },
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// payloadHash — SHA-256 sobre campos comerciales canónicos
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Campos incluidos en el payloadHash (campos comerciales estables).
 * Excluye explícitamente campos volátiles de autenticación:
 *   - timestamp, betTime, settledTime (cambian en cada reintento)
 *   - nonce, requestId (cambian en cada reintento por diseño)
 *   - signature, hmac, token (cambian si timestamp/nonce cambian)
 *
 * ⚠️ PENDIENTE P-W01: una vez recibida la documentación completa de AG,
 *    revisar si existen campos comerciales adicionales que deban incluirse.
 *    Criterio: incluir solo campos que identifican la identidad comercial
 *    de la ronda y que NO cambian entre reintentos legítimos.
 */
interface CanonicalPayloadFields {
  betAmount:     string;
  currencyCode:  string;
  gameCode:      string;
  isFree:        boolean;
  playerId:      string;
  transactionId: string;
  winAmount:     string;
  // ⚠️ PENDIENTE P-W07: agregar agRoundId si AG lo provee y es estable entre reintentos.
  // ⚠️ PENDIENTE P-W08: agregar agSessionId si AG lo provee y es estable entre reintentos.
}

/**
 * Calcula el SHA-256 de los campos comerciales canónicos del callback.
 *
 * Propósito: detectar tampered retries (mismo transactionId, campos comerciales diferentes).
 * NO es la verificación HMAC de AG — esa se hace en verify-signature.ts sobre rawBody.
 *
 * Serialización: JSON.stringify con claves ordenadas alfabéticamente → determinista.
 *
 * @param body - Body validado por validateWinBody.
 * @returns    - Hash SHA-256 en hex (64 caracteres).
 */
export function computePayloadHash(body: AgWinBody): string {
  const canonical: CanonicalPayloadFields = {
    betAmount:     body.betAmount,
    currencyCode:  body.currencyCode,
    gameCode:      body.gameCode,
    isFree:        body.isFree ?? false,
    playerId:      body.playerId,
    transactionId: body.transactionId,
    winAmount:     body.winAmount,
  };

  // Serialización determinista: claves ordenadas alfabéticamente.
  // Object.keys(canonical).sort() garantiza el mismo orden en cualquier runtime.
  const sortedKeys = Object.keys(canonical).sort() as Array<keyof CanonicalPayloadFields>;
  const ordered: Partial<CanonicalPayloadFields> = {};
  for (const key of sortedKeys) {
    ordered[key] = canonical[key] as never;
  }

  const serialized = JSON.stringify(ordered);
  return crypto.createHash('sha256').update(serialized, 'utf8').digest('hex');
}
