// Signature shared with n8n: HMAC-SHA256 of "<timestamp>.<path>.<body>", hex encoded.
const MAX_AGE_MS = 5 * 60 * 1000;
const encoder = new TextEncoder();

const importKey = (secret: string) =>
  crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);

export async function sign(secret: string, timestamp: string, path: string, body: string) {
  const data = encoder.encode(`${timestamp}.${path}.${body}`);
  const mac = await crypto.subtle.sign("HMAC", await importKey(secret), data);
  return Array.from(new Uint8Array(mac), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function verify(
  secret: string,
  timestamp: string,
  path: string,
  body: string,
  signature: string,
) {
  // The time window limits replays of a captured request.
  if (!(Math.abs(Date.now() - Number(timestamp)) <= MAX_AGE_MS)) return false;
  if (!/^[0-9a-f]{64}$/.test(signature)) return false;
  const bytes = new Uint8Array(signature.match(/../g)!.map((h) => parseInt(h, 16)));
  const data = encoder.encode(`${timestamp}.${path}.${body}`);
  return crypto.subtle.verify("HMAC", await importKey(secret), bytes, data); // constant time
}
