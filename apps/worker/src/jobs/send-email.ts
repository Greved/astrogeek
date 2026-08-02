export interface ServiceEmailProvider {
  send(message: {
    idempotencyKey: string;
    recipient: string;
    subject: string;
    text: string;
  }): Promise<{ messageId: string }>;
}

export function createSendEmailJob(provider: ServiceEmailProvider) {
  const completed = new Map<string, { messageId: string }>();
  return async (message: {
    idempotencyKey: string;
    recipient: string;
    subject: string;
    text: string;
  }): Promise<{ messageId: string }> => {
    const existing = completed.get(message.idempotencyKey);
    if (existing) return existing;
    const result = await provider.send(message);
    completed.set(message.idempotencyKey, result);
    return result;
  };
}
