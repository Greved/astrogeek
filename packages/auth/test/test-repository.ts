type User = { id: string; emailNormalized: string };
type MagicLink = {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  consumedAt: Date | null;
};
type Session = {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
};

export class TestAuthRepository {
  readonly users = new Map<string, User>();
  readonly magicLinks = new Map<string, MagicLink>();
  readonly sessions = new Map<string, Session>();
  readonly consents: Array<Record<string, unknown>> = [];
  readonly audits: Array<Record<string, unknown>> = [];
  readonly anonymousClaims = new Map<string, string | null>();

  findOrCreateUser(emailNormalized: string): Promise<User> {
    const existing = [...this.users.values()].find(
      (user) => user.emailNormalized === emailNormalized,
    );
    if (existing) return Promise.resolve(existing);

    const user = { id: `user-${this.users.size + 1}`, emailNormalized };
    this.users.set(user.id, user);
    return Promise.resolve(user);
  }

  recordConsents(userId: string, consents: Array<Record<string, unknown>>): Promise<void> {
    this.consents.push(...consents.map((consent) => ({ ...consent, userId })));
    return Promise.resolve();
  }

  saveMagicLink(link: MagicLink): Promise<void> {
    this.magicLinks.set(link.tokenHash, link);
    return Promise.resolve();
  }

  consumeMagicLink(tokenHash: string, consumedAt: Date): Promise<MagicLink | null> {
    const link = this.magicLinks.get(tokenHash);
    if (!link || link.consumedAt || link.expiresAt <= consumedAt) {
      return Promise.resolve(null);
    }

    link.consumedAt = consumedAt;
    return Promise.resolve(link);
  }

  saveSession(session: Session): Promise<void> {
    this.sessions.set(session.tokenHash, session);
    return Promise.resolve();
  }

  findSessionByHash(
    tokenHash: string,
    now: Date,
  ): Promise<{ session: Session; user: User } | null> {
    const session = this.sessions.get(tokenHash);
    const user = session ? this.users.get(session.userId) : undefined;
    return Promise.resolve(session && user && session.expiresAt > now ? { session, user } : null);
  }

  claimAnonymousProfile(tokenHash: string, userId: string): Promise<boolean> {
    if (!this.anonymousClaims.has(tokenHash) || this.anonymousClaims.get(tokenHash)) {
      return Promise.resolve(false);
    }
    this.anonymousClaims.set(tokenHash, userId);
    return Promise.resolve(true);
  }

  appendAudit(event: Record<string, unknown>): Promise<void> {
    this.audits.push(event);
    return Promise.resolve();
  }
}
