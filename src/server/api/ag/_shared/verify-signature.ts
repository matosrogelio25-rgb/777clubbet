/**
 * AG Single Wallet V5 — Verificación de firma HMAC
 *
 * ⚠️ PENDIENTE A3: Confirmar con AG el nombre exacto del header de firma.
 *    Valor provisional: 'x-ag-signature' — DEBE reemplazarse con el valor real.
 *
 * ⚠️ PENDIENTE A4: Confirmar con AG la fórmula exacta del HMAC.
 *    Incógnitas pendientes:
 *      - Algoritmo: ¿HMAC-SHA256? ¿HMAC-SHA512? ¿otro?
 *      - Input: ¿rawBody completo? ¿rawBody + timestamp? ¿campos específicos?
 *      - Encoding del digest: ¿hex? ¿base64?
 *      - ¿Se concatena el merchantCode al secret antes de firmar?
 *    Implementación provisional: HMAC-SHA256(rawBody, AG_MERCHANT_SECRET), digest hex.
 *    DEBE revisarse contra la documentación oficial de AG antes de Fase 3.
 *
 * SEGURIDAD:
 *   - rawBody nunca se almacena ni se loguea.
 *   - La firma recibida nunca se almacena ni se loguea.
 *   - Se usa crypto.timingSafeEqual para prevenir timing attacks.
 *   - AG_MERCHANT_SECRET se lee desde secrets en cada llamada (nunca en módulo-level).
 */

import crypto from 'node:crypto';
import { getSecret } from '#airo/secrets';

// ⚠️ PENDIENTE A3: Reemplazar con el nombre real del header de firma de AG.
export const AG_HMAC_HEADER = 'x-ag-signature' as const;

export type SignatureVerificationResult =
  | { valid: true }
  | { valid: false; reason: string };

/**
 * Verifica la firma HMAC de un callback de AG.
 *
 * @param rawBody  - Bytes exactos recibidos en el request body (Buffer o string UTF-8).
 *                   NUNCA se almacena ni se loguea dentro de esta función.
 * @param received - Valor del header de firma enviado por AG.
 *                   NUNCA se almacena ni se loguea dentro de esta función.
 * @returns        - { valid: true } si la firma es correcta.
 *                   { valid: false, reason } si la firma es incorrecta o falta el secret.
 */
export function verifyAgSignature(
  rawBody: Buffer | string,
  received: string | undefined,
): SignatureVerificationResult {
  if (!received || received.trim() === '') {
    return { valid: false, reason: 'missing_signature_header' };
  }

  // ⚠️ PENDIENTE A4: AG_MERCHANT_SECRET debe estar configurado como secreto
  //    antes de Fase 3. Si no está configurado, la verificación falla de forma segura.
  const secret = getSecret('AG_MERCHANT_SECRET');
  if (!secret) {
    return { valid: false, reason: 'merchant_secret_not_configured' };
  }

  // ⚠️ PENDIENTE A4: Ajustar el algoritmo según la documentación de AG.
  //    Provisional: HMAC-SHA256, digest hex.
  const bodyBuffer = Buffer.isBuffer(rawBody)
    ? rawBody
    : Buffer.from(rawBody, 'utf8');

  let expected: Buffer;
  try {
    // ⚠️ PENDIENTE A4: Ajustar la fórmula completa aquí.
    //    Provisional: HMAC-SHA256(rawBody, secret) → hex
    const digest = crypto
      .createHmac('sha256', secret)
      .update(bodyBuffer)
      .digest('hex');
    expected = Buffer.from(digest, 'utf8');
  } catch {
    return { valid: false, reason: 'hmac_computation_failed' };
  }

  const receivedBuffer = Buffer.from(received.trim(), 'utf8');

  // Comparación en tiempo constante — previene timing attacks.
  // Si los buffers tienen longitudes distintas, la comparación falla de forma segura
  // sin revelar información sobre la longitud esperada.
  if (expected.length !== receivedBuffer.length) {
    return { valid: false, reason: 'signature_mismatch' };
  }

  const match = crypto.timingSafeEqual(expected, receivedBuffer);
  if (!match) {
    return { valid: false, reason: 'signature_mismatch' };
  }

  return { valid: true };
}
