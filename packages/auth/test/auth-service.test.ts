import { describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { TestAuthRepository } from "./test-repository";

const initialNow = new Date("2026-08-02T12:00:00.000Z");

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

describe("authentication service", () => {
  test("stores hashed magic-link material with explicit consent records", async () => {
    const auth = await import("../src/index.ts").catch(() => null);

    expect(auth).not.toBeNull();
    if (!auth) return;

    const repository = new TestAuthRepository();
    const service = auth.createAuthService({
      repository,
      now: () => initialNow,
      tokenSource: () => "raw-magic-link-token",
    });

    const result = await service.requestMagicLink({
      email: "  Alpha@Example.COM ",
      ageConfirmed: true,
      termsVersion: "terms-2026-08-02",
      aiDisclosureVersion: "ai-2026-08-02",
      source: "web-onboarding",
    });

    expect(result.token).toBe("raw-magic-link-token");
    expect([...repository.magicLinks.keys()]).toEqual([sha256("raw-magic-link-token")]);
    expect(JSON.stringify([...repository.magicLinks.values()])).not.toContain(
      "raw-magic-link-token",
    );
    expect(repository.users.get(result.userId)?.emailNormalized).toBe("alpha@example.com");
    expect(repository.consents.map((consent) => consent.kind)).toEqual([
      "age_18",
      "product_terms",
      "ai_processing",
    ]);
  });

  test("rejects account creation without adult confirmation", async () => {
    const auth = await import("../src/index.ts").catch(() => null);

    expect(auth).not.toBeNull();
    if (!auth) return;

    const repository = new TestAuthRepository();
    const service = auth.createAuthService({ repository, now: () => initialNow });

    expect(
      service.requestMagicLink({
        email: "minor@example.com",
        ageConfirmed: false,
        termsVersion: "terms-2026-08-02",
        aiDisclosureVersion: "ai-2026-08-02",
        source: "web-onboarding",
      }),
    ).rejects.toThrow("Astrogeek accounts require age 18+ confirmation");
    expect(repository.users.size).toBe(0);
  });

  test("consumes a magic link only once and stores a hashed session", async () => {
    const auth = await import("../src/index.ts").catch(() => null);

    expect(auth).not.toBeNull();
    if (!auth) return;

    const repository = new TestAuthRepository();
    const tokens = ["raw-magic-link-token", "raw-session-token"];
    const service = auth.createAuthService({
      repository,
      now: () => initialNow,
      tokenSource: () => tokens.shift() ?? "unexpected-token",
    });
    await service.requestMagicLink({
      email: "alpha@example.com",
      ageConfirmed: true,
      termsVersion: "terms-2026-08-02",
      aiDisclosureVersion: "ai-2026-08-02",
      source: "web-onboarding",
    });

    const session = await service.consumeMagicLink("raw-magic-link-token");

    expect(session.sessionToken).toBe("raw-session-token");
    expect([...repository.sessions.keys()]).toEqual([sha256("raw-session-token")]);
    expect(service.consumeMagicLink("raw-magic-link-token")).rejects.toThrow(
      "Invalid or expired magic link",
    );
  });

  test("claims an anonymous profile exactly once", async () => {
    const auth = await import("../src/index.ts").catch(() => null);

    expect(auth).not.toBeNull();
    if (!auth) return;

    const repository = new TestAuthRepository();
    repository.anonymousClaims.set(sha256("anonymous-token"), null);
    const service = auth.createAuthService({ repository, now: () => initialNow });

    await service.mergeAnonymousProfile("anonymous-token", "user-1");

    expect(repository.anonymousClaims.get(sha256("anonymous-token"))).toBe("user-1");
    expect(service.mergeAnonymousProfile("anonymous-token", "user-2")).rejects.toThrow(
      "Anonymous profile is invalid or already claimed",
    );
  });

  test("audits successful and denied admin authorization without token material", async () => {
    const auth = await import("../src/index.ts").catch(() => null);

    expect(auth).not.toBeNull();
    if (!auth) return;

    const repository = new TestAuthRepository();
    const user = await repository.findOrCreateUser("founder@example.com");
    await repository.saveSession({
      id: "session-1",
      userId: user.id,
      tokenHash: sha256("founder-session"),
      expiresAt: new Date("2026-09-02T12:00:00.000Z"),
    });
    const service = auth.createAuthService({ repository, now: () => initialNow });

    await service.authorizeAdmin({
      sessionToken: "founder-session",
      adminEmails: ["founder@example.com"],
      reason: "view-reading-provenance",
    });
    expect(
      service.authorizeAdmin({
        sessionToken: "founder-session",
        adminEmails: ["someone-else@example.com"],
        reason: "view-reading-provenance",
      }),
    ).rejects.toThrow("Admin access denied");

    expect(repository.audits.map((audit) => audit.action)).toEqual([
      "admin.access_granted",
      "admin.access_denied",
    ]);
    expect(JSON.stringify(repository.audits)).not.toContain("founder-session");
  });
});
