import type { AuthService, AuthUser } from "@astrogeek/auth";
import type { Context } from "hono";
import { getCookie } from "hono/cookie";

export async function authenticateRequest(
  context: Context,
  authService: AuthService,
): Promise<AuthUser | null> {
  const sessionToken = getCookie(context, "astrogeek_session");
  if (!sessionToken) return null;

  try {
    return await authService.authenticateSession(sessionToken);
  } catch (error) {
    if (error instanceof Error && error.message === "Invalid or expired session") {
      return null;
    }
    throw error;
  }
}
