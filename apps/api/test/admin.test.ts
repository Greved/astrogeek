import { describe, expect, test } from "bun:test";
import { createAdminApp, type AdminSupportRecord } from "../src/routes/admin";

const record: AdminSupportRecord = {
  reading: {
    id: "reading-1",
    status: "completed",
    dailyKey: "2026-08-02",
    chartFactsHash: "facts-hash",
    engineVersion: "engine-v1",
    knowledgeVersion: "knowledge-v1",
    promptVersion: "reading-v1",
    modelRoute: "fake:reading",
    safetyResult: { status: "passed", reasons: [] },
  },
  feedback: [{ usefulness: 5, reaction: "helpful", createdAt: "2026-08-02T12:00:00Z" }],
};

describe("founder support API", () => {
  test("denies unauthenticated and non-allowlisted access while auditing decisions", async () => {
    const audits: string[] = [];
    const app = createAdminApp({
      authenticate: (context) =>
        Promise.resolve(
          context.req.header("authorization") === "Bearer user"
            ? { id: "user-1", emailNormalized: "user@example.com" }
            : null,
        ),
      authorizeAdmin: (user) => {
        audits.push(user.emailNormalized);
        return Promise.reject(new Error("Admin access denied"));
      },
      repository: { findReadingSupport: () => Promise.resolve(record) },
    });

    expect((await app.request("/v1/admin/readings/reading-1")).status).toBe(401);
    expect(
      (
        await app.request("/v1/admin/readings/reading-1", {
          headers: { authorization: "Bearer user" },
        })
      ).status,
    ).toBe(403);
    expect(audits).toEqual(["user@example.com"]);
  });

  test("returns reproducibility and feedback without sensitive values", async () => {
    const app = createAdminApp({
      authenticate: () =>
        Promise.resolve({ id: "founder-1", emailNormalized: "founder@example.com" }),
      authorizeAdmin: () => Promise.resolve(),
      repository: { findReadingSupport: () => Promise.resolve(record) },
    });

    const response = await app.request("/v1/admin/readings/reading-1");
    const body = await response.text();

    expect(response.status).toBe(200);
    expect(body).toContain("chartFactsHash");
    expect(body).toContain("safetyResult");
    expect(body).not.toContain("email");
    expect(body).not.toContain("ciphertext");
    expect(body).not.toContain("comment");
    expect(body).not.toContain("reflection");
  });
});
