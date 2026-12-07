/**
 * AG Single Wallet V5 — Validación del body de /wallet/balance
 *
 * ⚠️ PENDIENTE: Confirmar con AG la lista COMPLETA de campos del request body
 *    para el callback /wallet/balance.
 *    Los campos validados aquí son los mínimos inferidos del plan técnico.
 *
 * ⚠️ PENDIENTE: Confirmar si /wallet/balance recibe los mismos campos que
 *    /wallet/win (transactionId, gameCode, etc.) o un subconjunto.
 *
 * ⚠️ PENDIENTE: Confirmar si /wallet/balance tiene su propio transactionId
 *    o si comparte el mismo que /wallet/win.
 *
 * ⚠️ PENDIENTE: Confirmar si /wallet/balance se llama solo al inicio de la sesión
 *    o también durante la sesión (ej: antes de cada apuesta).
 *
 * ⚠️ PENDIENTE: Confirmar si /wallet/balance recibe agSessionId o agRoundId.
 *
 * ⚠️ PENDIENTE: Confirmar el formato exacto del response body de /wallet/balance.
 *    ¿Es el mismo formato que /wallet/win (con campo 'balance')?
 *    ¿O tiene un formato diferente?
 */

// ─────────────────────────────────────────────────────────────────────────────
// Tipo del body validado
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Campos mínimos del callback /wallet/balance.
 * ⚠️ PENDIENTE: esta interfaz está incompleta hasta recibir la documentación AG.
 */
export interface AgBalanceBody {
  /** ID del jugador cuyo saldo se consulta. */
  playerId: string;

  /**
   * Código de moneda.
   * ⚠️ PENDIENTE: confirmar valor exacto del sandbox.
   */
  currencyCode: string;

  /**
   * Código del juego que está siendo lanzado.
   * ⚠️ PENDIENTE: confirmar si AG incluye gameCode en /wallet/balance.
   */
  gameCode?: string;

  /**
   * ID de sesión de AG.
   * ⚠️ PENDIENTE: confirmar si AG incluye agSessionId en /wallet/balance.
   */
  agSessionId?: string;

  /**
   * ID de transacción de AG para la consulta de balance.
   * ⚠️ PENDIENTE: confirmar si /wallet/balance tiene su propio transactionId.
   */
  transactionId?: string;

  // ⚠️ PENDIENTE: pueden existir campos adicionales obligatorios.
  // Agregar aquí una vez confirmados con AG.
}

// ─────────────────────────────────────────────────────────────────────────────
// Resultado de la validación
// ─────────────────────────────────────────────────────────────────────────────

export type BalanceBodyValidationResult =
  | { valid: true; body: AgBalanceBody }
  | { valid: false; reason: string; missingFields?: string[] };

// ─────────────────────────────────────────────────────────────────────────────
// Validación de campos mínimos
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Valida que el body del callback /wallet/balance contiene los campos mínimos
 * con los tipos correctos.
 *
 * ⚠️ PENDIENTE: esta validación está incompleta hasta recibir la documentación
 *    completa de AG. Pueden existir campos adicionales obligatorios.
 */
export function validateBalanceBody(raw: unknown): BalanceBodyValidationResult {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, reason: 'body_not_object' };
  }

  const body = raw as Record<string, unknown>;
  const missing: string[] = [];

  // Campos string obligatorios mínimos confirmados
  const requiredStrings: Array<keyof AgBalanceBody> = [
    'playerId',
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

  // Campos opcionales — validar tipo si están presentes
  if (body.gameCode !== undefined && (
    typeof body.gameCode !== 'string' || body.gameCode.trim() === ''
  )) {
    return { valid: false, reason: 'invalid_game_code_type' };
  }

  if (body.agSessionId !== undefined && (
    typeof body.agSessionId !== 'string' || body.agSessionId.trim() === ''
  )) {
    return { valid: false, reason: 'invalid_ag_session_id_type' };
  }

  if (body.transactionId !== undefined && (
    typeof body.transactionId !== 'string' || body.transactionId.trim() === ''
  )) {
    return { valid: false, reason: 'invalid_transaction_id_type' };
  }

  return {
    valid: true,
    body: {
      playerId:      (body.playerId as string).trim(),
      currencyCode:  (body.currencyCode as string).trim(),
      gameCode:      typeof body.gameCode === 'string'
                       ? body.gameCode.trim()
                       : undefined,
      agSessionId:   typeof body.agSessionId === 'string'
                       ? body.agSessionId.trim()
                       : undefined,
      transactionId: typeof body.transactionId === 'string'
                       ? body.transactionId.trim()
                       : undefined,
    },
  };
}
