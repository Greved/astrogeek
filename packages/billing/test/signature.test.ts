import { describe, expect, test } from "bun:test";
import { signFreemiusPayload, verifyFreemiusSignature } from "../src/signature";

describe("Freemius raw-body signatures", () => {
  test("accepts only the exact signed raw body", () => {
    const rawBody = '{"id":"event-1","type":"payment.succeeded"}\n';
    const signature = signFreemiusPayload(rawBody, "synthetic-secret");

    expect(verifyFreemiusSignature(rawBody, signature, "synthetic-secret")).toBe(true);
    expect(verifyFreemiusSignature(rawBody.trim(), signature, "synthetic-secret")).toBe(false);
    expect(verifyFreemiusSignature(rawBody, "not-hex", "synthetic-secret")).toBe(false);
  });

  test("executes a fixed-length timing-safe comparison for malformed headers", () => {
    const lengths: number[][] = [];
    const valid = verifyFreemiusSignature("{}", "bad", "secret", (left, right) => {
      lengths.push([left.byteLength, right.byteLength]);
      return false;
    });

    expect(valid).toBe(false);
    expect(lengths).toEqual([[32, 32]]);
  });
});
