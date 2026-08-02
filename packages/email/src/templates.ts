export type RenderedEmail = {
  subject: string;
  text: string;
};

export function renderMagicLinkEmail(input: {
  url: string;
  expiresMinutes: number;
}): RenderedEmail {
  const url = safeServiceUrl(input.url);
  if (!Number.isInteger(input.expiresMinutes) || input.expiresMinutes < 1) {
    throw new Error("Magic-link expiry must be a positive number of minutes");
  }
  return {
    subject: "Your Astrogeek sign-in link",
    text: [
      "Use this one-time link to sign in to Astrogeek:",
      url,
      `The link expires in ${input.expiresMinutes} minutes.`,
      "If you did not request this, you can ignore this message.",
    ].join("\n\n"),
  };
}

export function renderReadingReadyEmail(input: { url: string }): RenderedEmail {
  const url = safeServiceUrl(input.url);
  return {
    subject: "Your Astrogeek reading is ready",
    text: [
      "Your reading is ready.",
      "Open Astrogeek to read it privately:",
      url,
      "For entertainment and self-reflection. Not professional advice or a prediction.",
    ].join("\n\n"),
  };
}

function safeServiceUrl(value: string): string {
  const url = new URL(value);
  const localHttp =
    url.protocol === "http:" && (url.hostname === "localhost" || url.hostname === "127.0.0.1");
  if (url.protocol !== "https:" && !localHttp) {
    throw new Error("Magic-link URL must use HTTPS");
  }
  return url.toString();
}
