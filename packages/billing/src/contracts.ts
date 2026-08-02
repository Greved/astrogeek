export type BillingEnvironment = "sandbox" | "live";
export type BillingOffer = "plus-monthly" | "plus-annual";

export type BillingConfig = {
  enabled: boolean;
  environment: BillingEnvironment;
  productId: string;
  plusPlanId: string;
  monthlyPricingId: string;
  annualPricingId: string;
  secretKey: string;
};

export type BillingEventReceipt = {
  provider: "freemius";
  environment: BillingEnvironment;
  externalEventId: string;
  eventType: string;
  payloadHash: string;
  signatureValid: true;
  occurredAt: string;
  rawBody: string;
};

export interface BillingProvider {
  createCheckout(input: { userId: string; offer: BillingOffer }): Promise<{ url: string }>;
}
