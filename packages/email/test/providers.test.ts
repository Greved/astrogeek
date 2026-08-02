import { afterEach, describe, expect, test } from "bun:test";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createFileEmailSink } from "../src/file-sink";
import { createSmtpEmailProvider } from "../src/smtp";

const directories: string[] = [];

afterEach(async () => {
  await Promise.all(directories.splice(0).map((directory) => rm(directory, { recursive: true })));
});

describe("service email providers", () => {
  test("writes a local message once for the same idempotency key", async () => {
    const directory = await mkdtemp(join(tmpdir(), "astrogeek-email-"));
    directories.push(directory);
    const sink = createFileEmailSink({ directory, now: () => new Date("2026-08-02T12:00:00Z") });
    const message = {
      idempotencyKey: "magic-link:user-1:request-1",
      recipient: "alpha@example.com",
      subject: "Your link",
      text: "Synthetic message",
    };

    const first = await sink.send(message);
    const repeated = await sink.send(message);
    const stored = JSON.parse(await readFile(first.artifactPath, "utf8")) as Record<
      string,
      unknown
    >;

    expect(repeated).toEqual(first);
    expect(stored).toMatchObject({ recipient: message.recipient, subject: message.subject });
  });

  test("propagates SMTP failure without reporting a message id", () => {
    const provider = createSmtpEmailProvider(
      { from: "service@astrogeek.example" },
      {
        sendMail() {
          return Promise.reject(new Error("smtp unavailable"));
        },
      },
    );

    expect(
      provider.send({
        idempotencyKey: "reading:1",
        recipient: "alpha@example.com",
        subject: "Ready",
        text: "Your reading is ready.",
      }),
    ).rejects.toThrow("smtp unavailable");
  });
});
