import { randomUUID } from "node:crypto";
import type {
  AuditRecordInput,
  AuthRepository,
  AuthUser,
  MagicLinkRecord,
  SessionRecord,
} from "./contracts";

type AuthSql = {
  query<T extends Record<string, unknown>>(
    query: string,
    parameters?: unknown[],
  ): Promise<{ rows: T[] }>;
};

type AuthRepositoryDependencies = {
  database: AuthSql;
  idSource?: () => string;
};

type SessionRow = {
  id: string;
  user_id: string;
  token_hash: string;
  expires_at: string | Date;
  consumed_at: string | Date | null;
};

function toMagicLink(row: SessionRow): MagicLinkRecord {
  return {
    id: row.id,
    userId: row.user_id,
    tokenHash: row.token_hash,
    expiresAt: new Date(row.expires_at),
    consumedAt: row.consumed_at ? new Date(row.consumed_at) : null,
  };
}

export function createPostgresAuthRepository({
  database,
  idSource = randomUUID,
}: AuthRepositoryDependencies): AuthRepository {
  return {
    async findOrCreateUser(emailNormalized) {
      await database.query(
        `
          insert into users (id, email_normalized, state)
          values ($1, $2, 'active')
          on conflict (email_normalized) do nothing
        `,
        [idSource(), emailNormalized],
      );
      const result = await database.query<{ id: string; email_normalized: string }>(
        `select id, email_normalized from users where email_normalized = $1`,
        [emailNormalized],
      );
      const user = result.rows[0];
      if (!user) {
        throw new Error("Failed to load or create authentication user");
      }
      return { id: user.id, emailNormalized: user.email_normalized };
    },

    async recordConsents(userId, consents) {
      for (const consent of consents) {
        await database.query(
          `
            insert into consents (id, user_id, kind, version, granted, source, occurred_at)
            values ($1, $2, $3, $4, $5, $6, $7)
          `,
          [
            idSource(),
            userId,
            consent.kind,
            consent.version,
            consent.granted,
            consent.source,
            consent.occurredAt.toISOString(),
          ],
        );
      }
    },

    async saveMagicLink(link) {
      await database.query(
        `
          insert into sessions (id, user_id, kind, token_hash, expires_at, consumed_at)
          values ($1, $2, 'magic_link', $3, $4, $5)
        `,
        [
          link.id,
          link.userId,
          link.tokenHash,
          link.expiresAt.toISOString(),
          link.consumedAt?.toISOString() ?? null,
        ],
      );
    },

    async consumeMagicLink(tokenHash, consumedAt) {
      const result = await database.query<SessionRow>(
        `
          update sessions
          set consumed_at = $2
          where token_hash = $1
            and kind = 'magic_link'
            and consumed_at is null
            and expires_at > $2
          returning id, user_id, token_hash, expires_at, consumed_at
        `,
        [tokenHash, consumedAt.toISOString()],
      );
      const link = result.rows[0];
      return link ? toMagicLink(link) : null;
    },

    async saveSession(session) {
      await database.query(
        `
          insert into sessions (id, user_id, kind, token_hash, expires_at)
          values ($1, $2, 'user_session', $3, $4)
        `,
        [session.id, session.userId, session.tokenHash, session.expiresAt.toISOString()],
      );
    },

    async findSessionByHash(tokenHash, now) {
      const result = await database.query<SessionRow & { email_normalized: string }>(
        `
          select
            sessions.id,
            sessions.user_id,
            sessions.token_hash,
            sessions.expires_at,
            sessions.consumed_at,
            users.email_normalized
          from sessions
          join users on users.id = sessions.user_id
          where sessions.token_hash = $1
            and sessions.kind = 'user_session'
            and sessions.expires_at > $2
            and users.state = 'active'
        `,
        [tokenHash, now.toISOString()],
      );
      const row = result.rows[0];
      if (!row) return null;

      const session: SessionRecord = {
        id: row.id,
        userId: row.user_id,
        tokenHash: row.token_hash,
        expiresAt: new Date(row.expires_at),
      };
      const user: AuthUser = {
        id: row.user_id,
        emailNormalized: row.email_normalized,
      };
      return { session, user };
    },

    async claimAnonymousProfile(tokenHash, userId) {
      const result = await database.query<{ id: string }>(
        `
          update sessions
          set user_id = $2, consumed_at = now()
          where token_hash = $1
            and kind = 'anonymous_trial'
            and user_id is null
            and consumed_at is null
            and expires_at > now()
          returning id
        `,
        [tokenHash, userId],
      );
      return result.rows.length === 1;
    },

    async appendAudit(event: AuditRecordInput) {
      await database.query(
        `
          insert into audit_events (
            id,
            actor_user_id,
            actor_kind,
            action,
            target_type,
            target_id,
            reason,
            metadata_json,
            occurred_at
          ) values ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9)
        `,
        [
          idSource(),
          event.actorUserId,
          event.actorKind,
          event.action,
          event.targetType,
          event.targetId,
          event.reason,
          JSON.stringify(event.metadataJson),
          event.occurredAt.toISOString(),
        ],
      );
    },
  } satisfies AuthRepository;
}
