import type { AuthService } from "@astrogeek/auth";
import { Hono } from "hono";
import { setCookie } from "hono/cookie";
import { z } from "zod";
import { authenticateRequest } from "../middleware/session";

const requestMagicLinkSchema = z.object({
  email: z.string().trim().email(),
  ageConfirmed: z.literal(true),
  termsVersion: z.string().min(1),
  aiDisclosureVersion: z.string().min(1),
});

const consumeMagicLinkSchema = z.object({
  token: z.string().min(16),
});

type AuthAppDependencies = {
  authService: AuthService;
  cookieSecure: boolean;
  sendMagicLink: (message: { email: string; token: string }) => Promise<void>;
};

function problem(
  type: string,
  title: string,
  status: number,
  code: string,
): { type: string; title: string; status: number; code: string } {
  return { type, title, status, code };
}

export function createAuthApp({ authService, cookieSecure, sendMagicLink }: AuthAppDependencies) {
  const app = new Hono();

  app.post("/auth/magic-link", async (context) => {
    const input = requestMagicLinkSchema.safeParse(await context.req.json().catch(() => null));
    if (!input.success) {
      return context.json(
        problem(
          "https://astrogeek.app/problems/invalid-request",
          "Invalid magic-link request",
          400,
          "invalid_request",
        ),
        400,
      );
    }

    const requested = await authService.requestMagicLink({
      ...input.data,
      source: "web-onboarding",
    });
    await sendMagicLink({
      email: input.data.email.toLowerCase(),
      token: requested.token,
    });

    return context.json({ status: "sent", expiresAt: requested.expiresAt.toISOString() }, 202);
  });

  app.post("/auth/magic-link/consume", async (context) => {
    const input = consumeMagicLinkSchema.safeParse(await context.req.json().catch(() => null));
    if (!input.success) {
      return context.json(
        problem(
          "https://astrogeek.app/problems/invalid-request",
          "Invalid magic-link consumption request",
          400,
          "invalid_request",
        ),
        400,
      );
    }

    try {
      const session = await authService.consumeMagicLink(input.data.token);
      setCookie(context, "astrogeek_session", session.sessionToken, {
        httpOnly: true,
        secure: cookieSecure,
        sameSite: "Lax",
        path: "/",
        expires: session.expiresAt,
      });

      return context.json({
        userId: session.userId,
        expiresAt: session.expiresAt.toISOString(),
      });
    } catch (error) {
      if (error instanceof Error && error.message === "Invalid or expired magic link") {
        return context.json(
          problem(
            "https://astrogeek.app/problems/invalid-auth-token",
            "Invalid or expired authentication token",
            401,
            "invalid_auth_token",
          ),
          401,
        );
      }
      throw error;
    }
  });

  app.get("/auth/session", async (context) => {
    const user = await authenticateRequest(context, authService);
    if (!user) {
      return context.json(
        problem(
          "https://astrogeek.app/problems/invalid-session",
          "Authentication session is required",
          401,
          "invalid_session",
        ),
        401,
      );
    }

    return context.json({ userId: user.id, email: user.emailNormalized });
  });

  return app;
}
