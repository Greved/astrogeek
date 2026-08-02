import { describe, expect, test } from "bun:test";
import type { ServiceEmailProvider } from "@astrogeek/email";
import { createSendEmailJob } from "../src/jobs/send-email";

const message = {
  idempotencyKey: "magic-link:user-1:request-1",
  recipient: "alpha@example.com",
  subject: "Your link",
  text: "Synthetic service message",
};

describe("send-email worker job", () => {
  test("calls the provider once for repeated delivery", async () => {
    let calls = 0;
    const provider: ServiceEmailProvider = {
      send() {
        calls += 1;
        return Promise.resolve({ messageId: "message-1" });
      },
    };
    const send = createSendEmailJob(provider);

    expect(await send(message)).toEqual({ messageId: "message-1" });
    expect(await send(message)).toEqual({ messageId: "message-1" });
    expect(calls).toBe(1);
  });

  test("permits retry after a provider failure", async () => {
    let calls = 0;
    const provider: ServiceEmailProvider = {
      send() {
        calls += 1;
        return calls === 1
          ? Promise.reject(new Error("smtp unavailable"))
          : Promise.resolve({ messageId: "message-2" });
      },
    };
    const send = createSendEmailJob(provider);

    expect(send(message)).rejects.toThrow("smtp unavailable");
    expect(await send(message)).toEqual({ messageId: "message-2" });
  });
});
