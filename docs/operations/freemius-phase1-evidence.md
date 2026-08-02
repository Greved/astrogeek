# Freemius Phase 1 Evidence

Billing remains disabled. Fixture verification is automated; no fixture or redirect grants an entitlement.

| Gate | State | Required real evidence |
| --- | --- | --- |
| Raw-body HMAC and duplicate fixture rehearsal | automated-pass | `bun test packages/billing/test apps/api/test/billing-rehearsal.test.ts` |
| Written Astrogeek product acceptance | open-provider | Sanitized Freemius response with date and reviewed policy version |
| Founder/entity KYC and payout route | open-provider | Sanitized accepted account and payout evidence |
| Hosted sandbox checkout/webhook/portal lifecycle | open-provider | Hosted URLs, event IDs, timestamps, and redacted screenshots |
| Live purchase/cancel/refund/payout smoke | open-provider | Smallest permitted real lifecycle with redacted invoice and payout artifacts |
| Charging enabled | blocked-by-gates | Keep `BILLING_ENABLED=false` until every provider gate above passes |

Do not add secrets, buyer details, full webhook bodies, or unredacted screenshots to this repository.
