import { createHmac, timingSafeEqual } from "node:crypto";

type SafeComparer = (left: Uint8Array, right: Uint8Array) => boolean;

export function signFreemiusPayload(rawBody: string | Uint8Array, secret: string): string {
  return createHmac("sha256", secret).update(rawBody).digest("hex");
}

export function verifyFreemiusSignature(
  rawBody: string | Uint8Array,
  signatureHeader: string | null | undefined,
  secret: string,
  compare: SafeComparer = timingSafeEqual,
): boolean {
  const expected = Buffer.from(signFreemiusPayload(rawBody, secret), "hex");
  const formatValid = typeof signatureHeader === "string" && /^[a-f\d]{64}$/.test(signatureHeader);
  const provided = formatValid ? Buffer.from(signatureHeader, "hex") : Buffer.alloc(32);
  const equal = compare(expected, provided);
  return formatValid && equal;
}
