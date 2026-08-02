import { describe, expect, test } from "bun:test";
import { BillingDisabledError, createFreemiusBillingProvider } from "../src/freemius";

describe("Freemius provider boundary", () => {
  test("fails closed before any checkout request when billing is disabled", async () => {
    let calls = 0;
    const provider = createFreemiusBillingProvider(
      {
        enabled: false,
        environment: "sandbox",
        productId: "sandbox-product",
        plusPlanId: "sandbox-plan",
        monthlyPricingId: "sandbox-monthly",
        annualPricingId: "sandbox-annual",
        secretKey: "sandbox-secret",
      },
      {
        createCheckout() {
          calls += 1;
          return Promise.resolve({ url: "https://checkout.example/unsafe" });
        },
      },
    );

    let failure: unknown;
    try {
      await provider.createCheckout({ userId: "user-1", offer: "plus-monthly" });
    } catch (error) {
      failure = error;
    }
    expect(failure).toBeInstanceOf(BillingDisabledError);
    expect(calls).toBe(0);
  });
});
