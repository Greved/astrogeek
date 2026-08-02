import { randomUUID } from "node:crypto";
import type { AuthRepository, AuthUser, ConsentRecordInput } from "./contracts";
import { hashToken, secureToken } from "./tokens";

const MAGIC_LINK_TTL_MS = 15 * 60 * 1000;
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

type RequestMagicLinkInput = {
  email: string;
  ageConfirmed: boolean;
  termsVersion: string;
  aiDisclosureVersion: string;
  source: string;
};

type AuthServiceDependencies = {
  repository: AuthRepository;
  now?: () => Date;
  tokenSource?: () => string;
  idSource?: () => string;
};

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function createAuthService({
  repository,
  now = () => new Date(),
  tokenSource = secureToken,
  idSource = randomUUID,
}: AuthServiceDependencies) {
  return {
    async requestMagicLink(input: RequestMagicLinkInput) {
      if (!input.ageConfirmed) {
        throw new Error("Astrogeek accounts require age 18+ confirmation");
      }

      const user = await repository.findOrCreateUser(normalizeEmail(input.email));
      const occurredAt = now();
      const consents: ConsentRecordInput[] = [
        {
          kind: "age_18",
          version: "age-18-v1",
          granted: true,
          source: input.source,
          occurredAt,
        },
        {
          kind: "product_terms",
          version: input.termsVersion,
          granted: true,
          source: input.source,
          occurredAt,
        },
        {
          kind: "ai_processing",
          version: input.aiDisclosureVersion,
          granted: true,
          source: input.source,
          occurredAt,
        },
      ];
      await repository.recordConsents(user.id, consents);

      const token = tokenSource();
      const expiresAt = new Date(occurredAt.getTime() + MAGIC_LINK_TTL_MS);
      await repository.saveMagicLink({
        id: idSource(),
        userId: user.id,
        tokenHash: hashToken(token),
        expiresAt,
        consumedAt: null,
      });

      return { token, userId: user.id, expiresAt };
    },

    async consumeMagicLink(token: string) {
      const consumedAt = now();
      const link = await repository.consumeMagicLink(hashToken(token), consumedAt);
      if (!link) {
        throw new Error("Invalid or expired magic link");
      }

      const sessionToken = tokenSource();
      const expiresAt = new Date(consumedAt.getTime() + SESSION_TTL_MS);
      await repository.saveSession({
        id: idSource(),
        userId: link.userId,
        tokenHash: hashToken(sessionToken),
        expiresAt,
      });

      return { sessionToken, userId: link.userId, expiresAt };
    },

    async authenticateSession(sessionToken: string): Promise<AuthUser> {
      const authenticated = await repository.findSessionByHash(hashToken(sessionToken), now());
      if (!authenticated) {
        throw new Error("Invalid or expired session");
      }
      return authenticated.user;
    },

    async mergeAnonymousProfile(anonymousToken: string, userId: string): Promise<void> {
      const claimed = await repository.claimAnonymousProfile(hashToken(anonymousToken), userId);
      if (!claimed) {
        throw new Error("Anonymous profile is invalid or already claimed");
      }
    },

    async authorizeAdmin(input: {
      sessionToken: string;
      adminEmails: string[];
      reason: string;
    }): Promise<AuthUser> {
      const user = await this.authenticateSession(input.sessionToken);
      const allowed = new Set(input.adminEmails.map(normalizeEmail)).has(user.emailNormalized);
      await repository.appendAudit({
        actorUserId: user.id,
        actorKind: "user",
        action: allowed ? "admin.access_granted" : "admin.access_denied",
        targetType: "admin",
        targetId: user.id,
        reason: input.reason,
        metadataJson: {},
        occurredAt: now(),
      });

      if (!allowed) {
        throw new Error("Admin access denied");
      }
      return user;
    },
  };
}

export type AuthService = ReturnType<typeof createAuthService>;
