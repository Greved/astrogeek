import { describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import {
  loadMarketingBundle,
  validateMarketingBundle,
  type MarketingBundle,
} from "../../scripts/marketing-contracts";

const root = resolve(import.meta.dir, "../../marketing");

describe("offline marketing contracts", () => {
  test("loads the checked-in approved English bundle", async () => {
    const bundle = await loadMarketingBundle(root);
    expect(validateMarketingBundle(bundle).product.product).toBe("astrogeek");
  });

  test.each([
    ["Telegram distribution", (bundle: MarketingBundle) => ({ ...bundle, channel: "Telegram" })],
    ["Russia distribution", (bundle: MarketingBundle) => ({ ...bundle, marketName: "Russia" })],
    [
      "unsupported claims",
      (bundle: MarketingBundle) => ({
        ...bundle,
        product: { ...(bundle.product as object), approvedClaims: ["guaranteed.future.v1"] },
      }),
    ],
    [
      "private user fields",
      (bundle: MarketingBundle) => ({ ...bundle, privateData: { email: "user@example.com" } }),
    ],
  ])("rejects %s", async (_name, mutate) => {
    const bundle = await loadMarketingBundle(root);
    expect(() => validateMarketingBundle(mutate(bundle))).toThrow();
  });
});
