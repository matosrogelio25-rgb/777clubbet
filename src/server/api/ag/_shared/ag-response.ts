/**
 * AG Single Wallet V5 — Builders de respuesta hacia AG
 *
 * ⚠️ PENDIENTE A5: Confirmar con AG los códigos de respuesta exactos.
 *    Los valores provisionales abajo DEBEN reemplazarse con los códigos reales de AG.
 *
 * ⚠️ PENDIENTE A6: Confirmar con AG que GoldBet debe retornar HTTP 200
 *    para TODOS los casos, incluyendo errores de saldo insuficiente,
 *    jugador no encontrado, firma inválida, etc.
 *    Implementación provisional: HTTP 200 siempre.
 *
 * ⚠️ PENDIENTE P-W29: Confirmar el formato exacto del response body de éxito.
 * ⚠️ PENDIENTE P-W30: Confirmar el formato exacto del response body de error.
 * ⚠️ PENDIENTE P-W31: Confirmar si el campo 'balance' en la respuesta debe ser
 *    el saldo DESPUÉS de aplicar la ronda, o el saldo ANTES.
 * ⚠️ PENDIENTE P-W32: Confirmar cuántos decimales debe tener el campo 'balance'
 *    en la respuesta (provisional: 2 decimales, ej: "100.00").
 * ⚠️ PENDIENTE P-W33: Confirmar si AG espera el balance como string o como number.
 *    Provisional: string con 2 decimales.
 */

// ─────────────────────────────────────────────────────────────────────────────
// Códigos de respuesta AG — ⚠️ TODOS PROVISIONALES hasta confirmación A5
// ─────────────────────────────────────────────────────────────────────────────

/**
 * ⚠️ PENDIENTE A5: Reemplazar con los códigos reales de AG.
 * Los valores numéricos son placeholders.
 */
export const AG_CODE = {
  /** Operación procesada correctamente. */
  SUCCESS: '0',

  /** Jugador no encontrado en GoldBet. */
  PLAYER_NOT_FOUND: '1001',

  /** Saldo insuficiente para cubrir la apuesta. */
  INSUFFICIENT_BALANCE: '1002',

  /** Moneda no válida o no coincide con la configuración. */
  INVALID_CURRENCY: '1003',

  /** Importe inválido (negativo, formato incorrecto, etc.). */
  INVALID_AMOUNT: '1004',

  /** transactionId ya procesado con payload diferente (tampered retry). */
  INVALID_TRANSACTION: '1005',

  /** Firma HMAC inválida o ausente. */
  INVALID_SIGNATURE: '1006',

  /** Error interno de GoldBet (no exponer detalles al exterior). */
  INTERNAL_ERROR: '9999',
} as const;

export type AgCode = (typeof AG_CODE)[keyof typeof AG_CODE];

// ─────────────────────────────────────────────────────────────────────────────
// Tipos de respuesta
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Respuesta de éxito hacia AG.
 * ⚠️ PENDIENTE P-W29/P-W32/P-W33: estructura y tipos pendientes de confirmación.
 */
export interface AgSuccessResponse {
  code: typeof AG_CODE.SUCCESS;
  /** Saldo del jugador después de aplicar la ronda, como string con 2 decimales. */
  balance: string;
  /** ⚠️ PENDIENTE P-W29: ¿AG espera campos adicionales en la respuesta de éxito? */
}

/**
 * Respuesta de error hacia AG.
 * ⚠️ PENDIENTE P-W30: estructura pendiente de confirmación.
 */
export interface AgErrorResponse {
  code: Exclude<AgCode, typeof AG_CODE.SUCCESS>;
  /** ⚠️ PENDIENTE P-W30: ¿AG espera un campo 'message' o 'msg' en errores? */
  message?: string;
}

export type AgResponse = AgSuccessResponse | AgErrorResponse;

// ─────────────────────────────────────────────────────────────────────────────
// Builders de respuesta
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Construye la respuesta de éxito para AG.
 *
 * @param balanceAfter - Saldo del jugador después de la operación,
 *                       como string con exactamente 2 decimales (ej: "150.00").
 *                       ⚠️ PENDIENTE P-W31: confirmar si es balanceAfter o balanceBefore.
 */
export function buildSuccessResponse(balanceAfter: string): AgSuccessResponse {
  return {
    code: AG_CODE.SUCCESS,
    balance: balanceAfter,
    // ⚠️ PENDIENTE P-W29: agregar campos adicionales si AG los requiere.
  };
}

/**
 * Construye la respuesta de error para AG.
 * ⚠️ PENDIENTE A6: confirmar que AG acepta HTTP 200 con código de error en el body.
 *
 * @param code    - Código de error AG (ver AG_CODE).
 * @param message - Mensaje interno de diagnóstico (no exponer datos sensibles).
 */
export function buildErrorResponse(
  code: Exclude<AgCode, typeof AG_CODE.SUCCESS>,
  message?: string,
): AgErrorResponse {
  return {
    code,
    // ⚠️ PENDIENTE P-W30: confirmar si AG espera el campo 'message'.
    ...(message !== undefined ? { message } : {}),
  };
}

/**
 * Construye la respuesta de error interno para AG.
 * Nunca expone detalles del error interno.
 */
export function buildInternalErrorResponse(): AgErrorResponse {
  return buildErrorResponse(AG_CODE.INTERNAL_ERROR);
}

/**
 * HTTP status code a usar en todas las respuestas hacia AG.
 * ⚠️ PENDIENTE A6: confirmar que AG espera HTTP 200 en todos los casos.
 * Provisional: 200 siempre.
 */
export const AG_HTTP_STATUS = 200 as const;
