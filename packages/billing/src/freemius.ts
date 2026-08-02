import type { BillingConfig, BillingOffer, BillingProvider } from "./contracts";

export class BillingDisabledError extends Error {
  constructor() {
    super("Billing is disabled until external launch gates pass");
    this.name = "BillingDisabledError";
  }
}

export type FreemiusCheckoutClient = {
  createCheckout(input: {
    productId: string;
    planId: string;
    pricingId: string;
    userId: string;
    environment: BillingConfig["environment"];
  }): Promise<{ url: string }>;
};

export function createFreemiusBillingProvider(
  config: BillingConfig,
  client: FreemiusCheckoutClient,
): BillingProvider {
  return {
    async createCheckout(input) {
      if (!config.enabled) throw new BillingDisabledError();
      return client.createCheckout({
        productId: config.productId,
        planId: config.plusPlanId,
        pricingId: pricingId(config, input.offer),
        userId: input.userId,
        environment: config.environment,
      });
    },
  };
}

function pricingId(config: BillingConfig, offer: BillingOffer): string {
  return offer === "plus-monthly" ? config.monthlyPricingId : config.annualPricingId;
}
