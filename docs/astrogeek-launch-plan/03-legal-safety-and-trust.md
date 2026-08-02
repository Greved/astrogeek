# 03 — Legal, policy, safety, and trust

This is a product compliance plan, not jurisdiction-specific legal advice. Obtain qualified review before public paid launch and before each localized market.

## Product-wide legal posture

Launch as an entertainment, self-reflection, and educational product for adults. A disclaimer helps explain scope but does not cure misleading claims, unsafe behavior, privacy violations, or unlawful subscription design.

Required controls:

- 18+ terms and onboarding confirmation;
- clear company identity, contact, prices, renewal period, cancellation method, and refund policy;
- affirmative consent for recurring payment and optional marketing channels;
- one-step cancellation accessible inside the product;
- no claims of guaranteed outcomes or professional advice;
- no fear, coercion, “curse,” emergency, or dependency-inducing messaging;
- no selling or targeting based on sensitive reflection or birth-profile data;
- separate consent for product messages, marketing messages, and AI-training use;
- delete/export/correct workflows for account, birth data, journal, and AI conversation;
- provider agreements and a current subprocessors list;
- incident response and breach-notification runbook;
- human escalation and crisis-safe responses for self-harm or severe distress signals.

## AI transparency

Always tell users when they interact with AI and when a reading is AI-generated or materially AI-edited. Show a simple “How this was made” panel:

1. astronomical facts calculated by Astrogeek engine version;
2. approved interpretation units used;
3. AI model/provider class and prompt version;
4. confidence/limitations, especially unknown birth time;
5. generation timestamp and a report button.

The EU AI Act Article 50 transparency obligations apply from 2 August 2026. The launch product should already meet the higher transparency standard globally rather than maintain a weaker non-EU experience.

## High-risk content policy

The generation system must refuse or safely redirect:

- diagnosis, treatment, medication, pregnancy/fertility, and medical decisions;
- investment, gambling, debt, legal, immigration, or employment decisions presented as predictions;
- death, disaster, crime, infidelity, abuse, or pregnancy assertions;
- deterministic compatibility claims that encourage coercion or discrimination;
- content aimed at minors;
- instructions that create emotional dependency on Astrogeek or urge escalating payments;
- crisis conversations beyond supportive language and local emergency-resource guidance.

Use “may,” “could feel,” “a useful question is,” and alternative interpretations. Do not use “will,” “destined,” “danger,” “only chance,” or “the chart proves.”

## Data model and privacy posture

Birth date, exact birth time, birthplace, journal entries, relationship questions, and chat history can expose sensitive personal traits. Treat them as sensitive even where law does not assign a special category.

Minimize data:

- calculate normalized UTC and chart facts, then let users delete raw place text if operationally possible;
- store coordinates at only the precision required;
- separate identity from chart/journal data using internal IDs;
- encrypt transport and storage; restrict production access;
- never put journal/chat text in analytics events;
- default AI provider logging/training off through contractual/API settings;
- use short retention for raw model requests and operational logs;
- allow “private session” mode that is not added to long-term memory;
- require mutual consent or privacy-safe tokens for compatibility features involving another person.

## Country/region launch register

| Market | Primary concerns | Launch requirement |
|---|---|---|
| US | FTC deception/negative-option rules, state privacy laws, auto-renewal rules, health-like claims | clear recurring terms, express consent, simple cancellation, state privacy workflow, no professional-advice claims |
| UK | UK GDPR/PECR, consumer cancellation and unfair terms, ASA advertising rules | lawful basis, cookie/marketing consent, transparent AI and subscriptions, substantiated ads |
| EU/EEA | GDPR/ePrivacy, AI Act transparency, digital consumer rules, VAT | DPIA-style assessment, EU representative/DPO analysis, lawful transfers, AI disclosure, tax-compliant checkout |
| Canada | PIPEDA/provincial privacy, meaningful consent; regulator scrutiny of AI training | explicit purposes, separate training consent, access/delete process, Quebec review if targeted |
| Australia | Privacy Act, Australian Consumer Law, auto-renewal representations | clear renewal/cancellation and consumer guarantees; privacy review |
| Mexico | Federal consumer law requires truthful/verifiable advertising; data-protection notice and rights | Spanish privacy notice/terms, consent and ARCO-style rights workflow, local checkout disclosure |
| Brazil | LGPD, consumer code, automated-decision transparency/review, Portuguese contracts; child rules | local privacy/consumer review, Portuguese support, 18+ controls, measure Freemius conversion without currently documented BRL/Pix |
| Chile/Colombia/Peru | privacy, e-commerce, consumer and recurring-payment rules differ | country counsel/payment review before targeted paid launch |
| Argentina | data protection/consumer rules plus currency and price-display volatility | local terms/pricing/payment and currency controls |
| India | DPDP Act/Rules rollout, consent/notice, dark-pattern restrictions, local tax/payment issues | local review, clear notice/consent, no subscription traps, treat missing documented Freemius INR/UPI as a launch gap, separate Vedic claims policy |
| Russia | business exclusion; proposed restrictions on occult-service advertising add policy risk | no targeted distribution, Russian acquisition, RUB pricing, Telegram, or Russia storefront availability |

## App-store and channel rules

### Freemius Merchant of Record

Freemius is the selected Merchant of Record for web subscriptions and eligible one-off digital purchases. For transactions it accepts, Freemius states that it handles checkout, payment processing, invoicing, and applicable sales-tax/VAT calculation, collection, filing, and remittance. This reduces indirect-tax operations; it does not transfer responsibility for Astrogeek’s product claims, privacy, AI behavior, consumer experience, corporate income tax, accounting, sanctions controls outside Freemius, or compliance in channels Freemius does not process.

Before charging users:

- obtain written confirmation that Astrogeek’s 18+ astrology/self-reflection positioning is accepted under Freemius’s current Allowed & Prohibited Products policy;
- describe the product as software with self-serve features, not human consultation, psychic services, or professional advice;
- submit accurate site, terms, privacy policy, refund policy, product screenshots, and fulfillment flow during verification;
- confirm the founder/legal entity, payout country, bank/Payoneer/Wise/PayPal route, currencies, reserves, and KYC documents;
- configure the Freemius buyer terms/refund policy consistently with Astrogeek’s own displayed policy and mandatory local consumer rights;
- disclose Freemius as payment/Merchant-of-Record subprocessor/recipient where required;
- verify production checkout, invoices, renewal notices, cancellation, refunds, disputes, and payouts with real dashboard evidence.

Freemius’s policy currently prohibits illegal, deceptive, high-risk, certain age-restricted, and harmful/medical-advice products and reserves the right to review or suspend. Because Astrogeek is intentionally adult-only and operates in a sensitive belief/entertainment category, written approval is a hard paid-launch gate rather than an assumption.

### Apple and Google

- digital subscription and report purchases in native apps generally need platform billing unless an applicable exception is confirmed;
- explain ongoing subscription value and renewal clearly;
- provide restore-purchase and account-deletion flows;
- do not ship a thin web wrapper with insufficient native value;
- moderate any future public/user-generated content;
- review current rules immediately before submission.

Freemius documentation describes an iOS hosted-checkout technique, but Astrogeek must not assume that this overrides Apple or Google store rules. Use native store billing wherever current platform rules require it. Reconcile store purchases into the same internal entitlement ledger as Freemius rather than routing prohibited in-app purchases through hosted web checkout.

### WhatsApp

- collect channel-specific opt-in and preserve proof;
- use approved templates for business-initiated messages where required;
- respect message windows, frequency controls, STOP/opt-out, and quality limits;
- keep messages product-specific: saved reading, chosen daily reminder, payment/service notice;
- do not turn WhatsApp into an unrestricted general-purpose AI assistant;
- deep-link sensitive reading details to authenticated web/mobile views instead of exposing them in lock-screen text.

## Trust operations

Create the following registers before beta:

- `legal-register`: jurisdiction, issue, owner, source, reviewed date, next review;
- `claims-register`: product/marketing claim, evidence, allowed wording, prohibited wording;
- `content-safety-cases`: adversarial prompts and expected responses;
- `subprocessors`: service, data, location, retention, contract controls;
- `incidents`: privacy, safety, billing, accuracy, and channel complaints;
- `model-change-log`: provider/model/prompt/evaluation delta and approval.

Legal and policy review is a release gate, not a one-time document.
