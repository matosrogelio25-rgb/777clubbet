/**
 * AG Single Wallet V5 — Aritmética decimal exacta con BigInt
 *
 * Implementación sin dependencias externas.
 * Todos los importes se representan internamente como enteros de centavos
 * (BigInt) para evitar errores de punto flotante en operaciones financieras.
 *
 * Precisión: 2 decimales fijos (centavos).
 * Rango soportado: hasta Number.MAX_SAFE_INTEGER / 100 ≈ 90 billones de unidades.
 *
 * Uso:
 *   const a = parseDecimal('10.50');   // → Decimal(1050n)
 *   const b = parseDecimal('3.25');    // → Decimal(325n)
 *   const c = add(a, b);              // → Decimal(1375n) = "13.75"
 *   const d = subtract(a, b);         // → Decimal(725n)  = "7.25"
 *   toFixed2(c);                      // → "13.75"
 */

// ─────────────────────────────────────────────────────────────────────────────
// Tipo opaco — previene mezclar centavos con otras unidades por accidente
// ─────────────────────────────────────────────────────────────────────────────

declare const _decimalBrand: unique symbol;

export type Decimal = {
  readonly _cents: bigint;
  readonly [_decimalBrand]: true;
};

function makeDecimal(cents: bigint): Decimal {
  return { _cents: cents } as Decimal;
}

// ─────────────────────────────────────────────────────────────────────────────
// Constantes
// ─────────────────────────────────────────────────────────────────────────────

export const ZERO: Decimal = makeDecimal(0n);

// ─────────────────────────────────────────────────────────────────────────────
// Parsing
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Convierte un string decimal a Decimal.
 * Acepta: "10", "10.5", "10.50", "0.01", "0", "0.00".
 * Rechaza: valores negativos, más de 2 decimales, NaN, Infinity, strings vacíos.
 *
 * @throws Error si el formato es inválido.
 */
export function parseDecimal(value: string): Decimal {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`parseDecimal: valor inválido: ${JSON.stringify(value)}`);
  }

  const trimmed = value.trim();

  // Solo dígitos, punto decimal opcional, máximo 2 decimales
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    throw new Error(
      `parseDecimal: formato inválido: "${trimmed}". ` +
      'Se esperaba un número no negativo con hasta 2 decimales.',
    );
  }

  const parts = trimmed.split('.');
  const intPart = parts[0];
  const fracPart = parts[1] ?? '';

  // Normalizar a exactamente 2 dígitos decimales
  const fracNormalized = fracPart.padEnd(2, '0');

  const cents = BigInt(intPart) * 100n + BigInt(fracNormalized);
  return makeDecimal(cents);
}

/**
 * Convierte un número JavaScript a Decimal.
 * Solo para valores conocidos en tiempo de compilación (ej: límites de configuración).
 * NO usar para valores recibidos de AG — usar parseDecimal(string) en su lugar.
 *
 * @throws Error si el valor no es un entero no negativo finito.
 */
export function fromNumber(value: number): Decimal {
  if (!Number.isFinite(value) || value < 0 || !Number.isInteger(value * 100)) {
    throw new Error(
      `fromNumber: valor inválido: ${value}. ` +
      'Se esperaba un número no negativo con hasta 2 decimales.',
    );
  }
  const cents = BigInt(Math.round(value * 100));
  return makeDecimal(cents);
}

// ─────────────────────────────────────────────────────────────────────────────
// Operaciones aritméticas
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Suma dos valores Decimal.
 * Resultado siempre >= 0 (ambos operandos son no negativos por construcción).
 */
export function add(a: Decimal, b: Decimal): Decimal {
  return makeDecimal(a._cents + b._cents);
}

/**
 * Resta b de a.
 * Puede producir un resultado negativo si b > a.
 * El caller es responsable de verificar que el resultado sea >= 0
 * antes de aplicarlo a un saldo.
 */
export function subtract(a: Decimal, b: Decimal): Decimal {
  return makeDecimal(a._cents - b._cents);
}

// ─────────────────────────────────────────────────────────────────────────────
// Comparaciones
// ─────────────────────────────────────────────────────────────────────────────

/** Retorna true si a >= b. */
export function gte(a: Decimal, b: Decimal): boolean {
  return a._cents >= b._cents;
}

/** Retorna true si a > b. */
export function gt(a: Decimal, b: Decimal): boolean {
  return a._cents > b._cents;
}

/** Retorna true si a < b. */
export function lt(a: Decimal, b: Decimal): boolean {
  return a._cents < b._cents;
}

/** Retorna true si a === b. */
export function eq(a: Decimal, b: Decimal): boolean {
  return a._cents === b._cents;
}

/** Retorna true si el valor es exactamente cero. */
export function isZero(a: Decimal): boolean {
  return a._cents === 0n;
}

/** Retorna true si el valor es negativo (resultado de una resta donde b > a). */
export function isNegative(a: Decimal): boolean {
  return a._cents < 0n;
}

// ─────────────────────────────────────────────────────────────────────────────
// Serialización
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Convierte un Decimal a string con exactamente 2 decimales.
 * Ejemplos: 0n → "0.00", 100n → "1.00", 1050n → "10.50", 1n → "0.01".
 *
 * Si el valor es negativo (resultado de resta), el string incluye el signo negativo.
 * Esto es intencional para que el caller pueda detectar saldos negativos.
 */
export function toFixed2(value: Decimal): string {
  const cents = value._cents;
  const negative = cents < 0n;
  const absCents = negative ? -cents : cents;

  const intPart = absCents / 100n;
  const fracPart = absCents % 100n;

  const fracStr = fracPart.toString().padStart(2, '0');
  const result = `${intPart}.${fracStr}`;

  return negative ? `-${result}` : result;
}
