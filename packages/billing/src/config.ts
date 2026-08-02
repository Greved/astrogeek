import type { BillingConfig, BillingEnvironment } from "./contracts";

export function loadBillingConfig(environment: Record<string, string | undefined>): BillingConfig {
  const enabledValue = environment.BILLING_ENABLED ?? "false";
  if (enabledValue !== "true" && enabledValue !== "false") {
    throw new Error("BILLING_ENABLED must be true or false");
  }
  const selected = environment.FREEMIUS_ENVIRONMENT ?? "sandbox";
  if (selected !== "sandbox" && selected !== "live") {
    throw new Error("FREEMIUS_ENVIRONMENT must be sandbox or live");
  }
  const billingEnvironment: BillingEnvironment = selected;
  const prefix = `FREEMIUS_${billingEnvironment.toUpperCase()}`;
  return {
    enabled: enabledValue === "true",
    environment: billingEnvironment,
    productId: required(environment, `${prefix}_PRODUCT_ID`),
    plusPlanId: required(environment, `${prefix}_PLUS_PLAN_ID`),
    monthlyPricingId: required(environment, `${prefix}_MONTHLY_PRICING_ID`),
    annualPricingId: required(environment, `${prefix}_ANNUAL_PRICING_ID`),
    secretKey: required(environment, `${prefix}_SECRET_KEY`),
  };
}

function required(environment: Record<string, string | undefined>, name: string): string {
  const value = environment[name]?.trim();
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}
