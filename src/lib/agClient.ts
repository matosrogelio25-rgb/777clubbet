import crypto from 'node:crypto';
import { getSecret } from '#airo/secrets';

export interface AgResponse<T = unknown> {
  success?: boolean;
  code: string;
  msg: string;
  data: T | null;
}

export function resolveAgConfig() {
  const baseUrl = String(getSecret('AG_API_BASE_URL') ?? process.env.AG_API_BASE_URL ?? '').replace(/\/+$/, '');
  const merchantCode = String(getSecret('AG_SN') ?? process.env.AG_SN ?? '');
  const secretKey = String(getSecret('AG_MERCHANT_SECRET') ?? process.env.AG_MERCHANT_SECRET ?? '');

  if (!baseUrl || !merchantCode || !secretKey) {
    throw new Error('Missing AG_API_BASE_URL, AG_SN, or AG_MERCHANT_SECRET');
  }

  return { baseUrl, merchantCode, secretKey };
}

export function signAgPayload(params: {
  merchantCode: string;
  timestamp: string;
  nonce: string;
  signType: string;
  rawBody: string;
  secretKey: string;
}): string {
  const rawToSign = `${params.merchantCode}${params.timestamp}${params.nonce}${params.signType}${params.rawBody}`;
  return crypto.createHmac('sha256', params.secretKey).update(rawToSign, 'utf8').digest('hex');
}

export function verifyAgSignature(params: {
  merchantCode: string;
  timestamp: string;
  nonce: string;
  signType: string;
  rawBody: string;
  signature: string;
  secretKey: string;
}): boolean {
  const expected = signAgPayload({
    merchantCode: params.merchantCode,
    timestamp: params.timestamp,
    nonce: params.nonce,
    signType: params.signType,
    rawBody: params.rawBody,
    secretKey: params.secretKey,
  });
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(String(params.signature || ''), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function callAgApi<T>(path: string, payload: Record<string, unknown>): Promise<AgResponse<T>> {
  const { baseUrl, merchantCode, secretKey } = resolveAgConfig();
  const timestamp = Date.now().toString();
  const nonce = crypto.randomUUID().replace(/-/g, '');
  const signType = 'HmacSHA256';
  const bodyObj = {
    reqTraceId: `TRACE_${nonce}`,
    ...payload,
  };
  const rawBody = JSON.stringify(bodyObj);
  const sign = signAgPayload({
    merchantCode,
    timestamp,
    nonce,
    signType,
    rawBody,
    secretKey,
  });

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const res = await fetch(`${baseUrl}${normalizedPath}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-MERCHANT-CODE': merchantCode,
      'X-TIMESTAMP': timestamp,
      'X-NONCE': nonce,
      'X-SIGN': sign,
      'X-CONTENT-PROCESSING-TYPE': signType,
    },
    body: rawBody,
  });

  return (await res.json()) as AgResponse<T>;
}
