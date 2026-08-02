import { describe, expect, test } from "bun:test";
import { loadBillingConfig } from "../src/config";

const sandboxEnvironment = {
  BILLING_ENABLED: "false",
  FREEMIUS_ENVIRONMENT: "sandbox",
  FREEMIUS_SANDBOX_PRODUCT_ID: "sandbox-product",
  FREEMIUS_SANDBOX_PLUS_PLAN_ID: "sandbox-plan",
  FREEMIUS_SANDBOX_MONTHLY_PRICING_ID: "sandbox-monthly",
  FREEMIUS_SANDBOX_ANNUAL_PRICING_ID: "sandbox-annual",
  FREEMIUS_SANDBOX_SECRET_KEY: "sandbox-secret",
};

describe("billing configuration", () => {
  test("selects only sandbox identifiers in sandbox mode", () => {
    const config = loadBillingConfig({
      ...sandboxEnvironment,
      FREEMIUS_LIVE_PRODUCT_ID: "live-product",
      FREEMIUS_LIVE_SECRET_KEY: "live-secret",
    });

    expect(config).toMatchObject({
      enabled: false,
      environment: "sandbox",
      productId: "sandbox-product",
      secretKey: "sandbox-secret",
    });
    expect(JSON.stringify(config)).not.toContain("live-product");
  });

  test("fails when the selected environment is incomplete", () => {
    expect(() =>
      loadBillingConfig({ ...sandboxEnvironment, FREEMIUS_ENVIRONMENT: "live" }),
    ).toThrow("Missing FREEMIUS_LIVE_PRODUCT_ID");
  });

  test("rejects ambiguous enablement values", () => {
    expect(() => loadBillingConfig({ ...sandboxEnvironment, BILLING_ENABLED: "yes" })).toThrow(
      "BILLING_ENABLED must be true or false",
    );
  });
});
