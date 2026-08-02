import type { BillingEventReceipt } from "./contracts";

export type BillingEventInbox = {
  receive(event: BillingEventReceipt): Promise<{ created: boolean }>;
};
