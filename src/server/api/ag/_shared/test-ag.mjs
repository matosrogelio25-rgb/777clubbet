import crypto from "node:crypto";

const BASE_URL = "http://localhost:3000";
const SECRET = process.env.AG_MERCHANT_SECRET || "b6e62739b9934370ade35cfedaa72b52";
const MERCHANT = process.env.AG_SN || "TEST_SN";
const PLAYER = "matosrogelio25@gmail.com";

function signV5(bodyObj) {
  const rawBody = JSON.stringify(bodyObj);
  const timestamp = String(Date.now());
  const nonce = crypto.randomUUID();
  const signType = "HmacSHA256";

  const payload = `${MERCHANT}${timestamp}${nonce}${signType}${rawBody}`;
  const sig = crypto.createHmac("sha256", SECRET).update(payload, "utf8").digest("hex");

  return {
    rawBody,
    headers: {
      "Content-Type": "application/json",
      "x-merchant-code": MERCHANT,
      "x-timestamp": timestamp,
      "x-nonce": nonce,
      "x-content-processing-type": signType,
      "x-sign": sig,
    },
  };
}

async function callEndpoint(path, bodyObj) {
  const { rawBody, headers } = signV5(bodyObj);
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers,
    body: rawBody,
  });
  const data = await res.json();
  console.log(`\nPOST ${path} -> HTTP ${res.status}`, data);
}

await callEndpoint("/api/ag/player/info", { playerId: PLAYER });
await callEndpoint("/api/ag/wallet/balance", { playerId: PLAYER });

const winPayload = { playerId: PLAYER, winAmount: "10.00", betId: "TEST-BET-001" };
await callEndpoint("/api/ag/wallet/win", winPayload);
await callEndpoint("/api/ag/wallet/win", winPayload);