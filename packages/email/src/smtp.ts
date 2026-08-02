import type { ServiceEmailMessage, ServiceEmailProvider } from "./provider";

export type SmtpClient = {
  sendMail(message: {
    from: string;
    to: string;
    subject: string;
    text: string;
    headers: Record<string, string>;
  }): Promise<{ messageId: string }>;
};

export function createSmtpEmailProvider(
  config: { from: string },
  client: SmtpClient,
): ServiceEmailProvider {
  if (!/^\S+@\S+\.\S+$/.test(config.from)) throw new Error("SMTP sender is invalid");
  return {
    async send(message: ServiceEmailMessage) {
      return client.sendMail({
        from: config.from,
        to: message.recipient,
        subject: message.subject,
        text: message.text,
        headers: { "X-Astrogeek-Idempotency-Key": message.idempotencyKey },
      });
    },
  };
}
