export type AuthUser = {
  id: string;
  emailNormalized: string;
};

export type MagicLinkRecord = {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  consumedAt: Date | null;
};

export type SessionRecord = {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
};

export type ConsentRecordInput = {
  kind: "age_18" | "product_terms" | "ai_processing";
  version: string;
  granted: true;
  source: string;
  occurredAt: Date;
};

export type AuditRecordInput = {
  actorUserId: string;
  actorKind: "user";
  action: "admin.access_granted" | "admin.access_denied";
  targetType: "admin";
  targetId: string;
  reason: string;
  metadataJson: Record<string, never>;
  occurredAt: Date;
};

export interface AuthRepository {
  findOrCreateUser(emailNormalized: string): Promise<AuthUser>;
  recordConsents(userId: string, consents: ConsentRecordInput[]): Promise<void>;
  saveMagicLink(link: MagicLinkRecord): Promise<void>;
  consumeMagicLink(tokenHash: string, consumedAt: Date): Promise<MagicLinkRecord | null>;
  saveSession(session: SessionRecord): Promise<void>;
  findSessionByHash(
    tokenHash: string,
    now: Date,
  ): Promise<{ session: SessionRecord; user: AuthUser } | null>;
  claimAnonymousProfile(tokenHash: string, userId: string): Promise<boolean>;
  appendAudit(event: AuditRecordInput): Promise<void>;
}
