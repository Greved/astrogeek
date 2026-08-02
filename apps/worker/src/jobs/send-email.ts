import type { ServiceEmailMessage, ServiceEmailProvider } from "@astrogeek/email";

export function createSendEmailJob(provider: ServiceEmailProvider) {
  const completed = new Map<string, { messageId: string }>();
  return async (message: ServiceEmailMessage): Promise<{ messageId: string }> => {
    const existing = completed.get(message.idempotencyKey);
    if (existing) return existing;
    const result = await provider.send(message);
    completed.set(message.idempotencyKey, result);
    return result;
  };
}
