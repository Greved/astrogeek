import type { AuthUser } from "@astrogeek/auth";
import { problemDetails } from "@astrogeek/contracts";
import type { Context } from "hono";
import { Hono } from "hono";

export type AdminSupportRecord = {
  reading: {
    id: string;
    status: "pending" | "completed" | "failed" | "redirected";
    dailyKey: string;
    chartFactsHash: string;
    engineVersion: string;
    knowledgeVersion: string;
    promptVersion: string;
    modelRoute: string;
    safetyResult: unknown;
  };
  feedback: Array<{
    usefulness: number | null;
    reaction: string | null;
    createdAt: string;
  }>;
};

export type AdminSupportRepository = {
  findReadingSupport(readingId: string): Promise<AdminSupportRecord | null>;
};

export function createAdminApp(dependencies: {
  authenticate: (context: Context) => Promise<AuthUser | null>;
  authorizeAdmin: (user: AuthUser, reason: string) => Promise<void>;
  repository: AdminSupportRepository;
}) {
  const app = new Hono();
  app.get("/v1/admin/readings/:readingId", async (context) => {
    const user = await dependencies.authenticate(context);
    if (!user) {
      return context.json(problemDetails("Authentication required", 401, "invalid_session"), 401);
    }
    try {
      await dependencies.authorizeAdmin(user, "reading-support-lookup");
    } catch {
      return context.json(problemDetails("Admin access denied", 403, "forbidden"), 403);
    }
    const record = await dependencies.repository.findReadingSupport(context.req.param("readingId"));
    if (!record) return context.json(problemDetails("Reading not found", 404, "not_found"), 404);
    return context.json(record);
  });
  return app;
}
