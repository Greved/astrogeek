import { describe, expect, test } from "bun:test";
import { createAuthService } from "../../../packages/auth/src";
import { TestAuthRepository } from "../../../packages/auth/test/test-repository";

describe("auth HTTP boundary", () => {
  test("sends and consumes a magic link without exposing token material in JSON", async () => {
    const routes = await import("../src/routes/auth.ts").catch(() => null);

    expect(routes).not.toBeNull();
    if (!routes) return;

    const repository = new TestAuthRepository();
    const tokens = ["raw-magic-link-token", "raw-session-token"];
    const authService = createAuthService({
      repository,
      now: () => new Date("2026-08-02T12:00:00.000Z"),
      tokenSource: () => tokens.shift() ?? "unexpected-token",
    });
    const sentLinks: Array<{ email: string; token: string }> = [];
    const app = routes.createAuthApp({
      authService,
      cookieSecure: false,
      sendMagicLink(message: { email: string; token: string }) {
        sentLinks.push(message);
        return Promise.resolve();
      },
    });

    const requested = await app.request("/auth/magic-link", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: "alpha@example.com",
        ageConfirmed: true,
        termsVersion: "terms-2026-08-02",
        aiDisclosureVersion: "ai-2026-08-02",
      }),
    });

    expect(requested.status).toBe(202);
    expect(await requested.json()).toEqual({
      status: "sent",
      expiresAt: "2026-08-02T12:15:00.000Z",
    });
    expect(sentLinks).toEqual([{ email: "alpha@example.com", token: "raw-magic-link-token" }]);

    const consumed = await app.request("/auth/magic-link/consume", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "raw-magic-link-token" }),
    });
    const consumedBody = await consumed.text();

    expect(consumed.status).toBe(200);
    expect(consumed.headers.get("set-cookie")).toContain("astrogeek_session=raw-session-token");
    expect(consumed.headers.get("set-cookie")).toContain("HttpOnly");
    expect(consumed.headers.get("set-cookie")).toContain("SameSite=Lax");
    expect(consumedBody).not.toContain("raw-session-token");
    expect(JSON.parse(consumedBody)).toEqual({
      userId: "user-1",
      expiresAt: "2026-09-01T12:00:00.000Z",
    });

    const sessionCookie = consumed.headers.get("set-cookie")?.split(";")[0];
    const session = await app.request("/auth/session", {
      headers: { cookie: sessionCookie ?? "" },
    });

    expect(session.status).toBe(200);
    expect(await session.json()).toEqual({
      userId: "user-1",
      email: "alpha@example.com",
    });

    const replay = await app.request("/auth/magic-link/consume", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "raw-magic-link-token" }),
    });

    expect(replay.status).toBe(401);
    expect(await replay.json()).toEqual({
      type: "https://astrogeek.app/problems/invalid-auth-token",
      title: "Invalid or expired authentication token",
      status: 401,
      code: "invalid_auth_token",
    });
  });
});
