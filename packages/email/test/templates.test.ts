import { describe, expect, test } from "bun:test";
import { renderMagicLinkEmail, renderReadingReadyEmail } from "../src/templates";

describe("service email templates", () => {
  test("renders a bounded magic-link message without marketing claims", () => {
    const message = renderMagicLinkEmail({
      url: "https://astrogeek.example/auth/consume?token=synthetic",
      expiresMinutes: 20,
    });

    expect(message.subject).toBe("Your Astrogeek sign-in link");
    expect(message.text).toContain("expires in 20 minutes");
    expect(message.text).toContain("If you did not request this");
    expect(message.text).not.toContain("AI astrologer");
  });

  test("rejects unsafe magic-link schemes", () => {
    expect(() => renderMagicLinkEmail({ url: "javascript:alert(1)", expiresMinutes: 20 })).toThrow(
      "Magic-link URL must use HTTPS",
    );
  });

  test("keeps reading-ready email neutral and free of intimate content", () => {
    const message = renderReadingReadyEmail({
      url: "https://astrogeek.example/readings/reading-1",
    });

    expect(message.text).toContain("Your reading is ready");
    expect(message.text).not.toContain("Mars");
    expect(message.text).not.toContain("relationship");
  });
});
