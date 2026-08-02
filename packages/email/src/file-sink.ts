import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import type { ServiceEmailMessage } from "./provider";

type FileEmailResult = {
  messageId: string;
  artifactPath: string;
};

export type FileEmailSink = {
  send(message: ServiceEmailMessage): Promise<FileEmailResult>;
};

export function createFileEmailSink(input: { directory: string; now?: () => Date }): FileEmailSink {
  const now = input.now ?? (() => new Date());
  return {
    async send(message) {
      validateMessage(message);
      await mkdir(input.directory, { recursive: true });
      const digest = new Bun.CryptoHasher("sha256").update(message.idempotencyKey).digest("hex");
      const artifactPath = join(input.directory, `${digest}.json`);
      const artifact = Bun.file(artifactPath);
      if (!(await artifact.exists())) {
        await Bun.write(
          artifactPath,
          `${JSON.stringify(
            {
              messageId: `file:${digest}`,
              recipient: message.recipient,
              subject: message.subject,
              text: message.text,
              createdAt: now().toISOString(),
            },
            null,
            2,
          )}\n`,
          { createPath: true },
        );
      }
      return { messageId: `file:${digest}`, artifactPath };
    },
  };
}

function validateMessage(message: ServiceEmailMessage): void {
  if (!message.idempotencyKey.trim() || !message.subject.trim() || !message.text.trim()) {
    throw new Error("Service email fields cannot be empty");
  }
  if (!/^\S+@\S+\.\S+$/.test(message.recipient)) {
    throw new Error("Service email recipient is invalid");
  }
}
