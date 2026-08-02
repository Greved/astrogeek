# 06 — AI-native and OpenClaw architecture

## What AI-native means here

AI-native does not mean “send everything to a chatbot.” It means product workflows, internal operations, and marketing are exposed as small, typed, auditable tools that capable agents can compose. Humans approve consequential actions. The same tools work from a developer subscription agent, OpenClaw, a CI job, or a local cron process.

## Provider-neutral AI boundary

Define an internal interface such as:

```ts
interface AiProvider {
  generateStructured<T>(request: StructuredGenerationRequest<T>): Promise<AiResult<T>>;
  embed?(request: EmbeddingRequest): Promise<EmbeddingResult>;
  health(): Promise<ProviderHealth>;
}
```

Routes are selected by capability and policy, not by brand name:

- `fast-copy`: short low-cost copy/variants;
- `reading`: grounded personalized interpretation;
- `safety-review`: classification and rewriting;
- `localization-review`: locale-specific semantic checks;
- `support-draft`: knowledge-grounded response;
- `evaluation-judge`: offline only, never the sole correctness oracle.

OpenClaw is the initial implementation behind a private, authenticated, OpenAI-compatible adapter. The product must be able to swap or add providers through configuration and contract tests. Keep OpenClaw off the public internet where possible; use service credentials, allowlisted routes/models, request limits, and redacted logs.

## AI responsibilities

High-value product uses:

- combine approved atomic interpretations into coherent readings;
- explain technical astrology in simple or advanced modes;
- propose bounded follow-up questions;
- create daily/weekly personalized summaries;
- summarize opt-in journal themes without diagnosis;
- localize tone while preserving structured meaning;
- draft report/email/WhatsApp variants;
- classify unsafe or unsupported requests;
- draft customer support responses from approved documentation.

High-value business uses:

- cluster qualitative feedback and support themes;
- propose experiment hypotheses;
- turn approved product facts into channel-specific drafts;
- analyze trend artifacts and produce content briefs;
- generate Remotion script/prop candidates;
- create SEO outlines and localization drafts;
- summarize metrics and anomalies for founder review.

AI must not:

- calculate chart facts;
- change prices, refunds, entitlements, or legal policy autonomously;
- publish or message users without an explicit approved workflow;
- use private user stories as marketing examples;
- scrape/copy competitors’ copyrighted interpretations;
- infer protected or medical traits;
- choose its own tool permissions;
- silently store long-term memory.

## Agent tool contract

Every operation should be available as a Bun/TypeScript CLI and, where useful, an MCP adapter using the same function:

```text
bun run astro chart:calculate --input request.json --output result.json
bun run astro reading:generate --input brief.json --output reading.json
bun run astro reading:evaluate --input reading.json --output evaluation.json
bun run astro marketing:export-pack --output marketing/product-pack.yaml
bun run astro metrics:daily --date 2026-08-02 --output reports/...
```

Rules:

- JSON Schema/Zod inputs and outputs;
- stdout contains one machine-readable envelope; logs go to stderr;
- deterministic exit codes;
- `--dry-run` for state-changing operations;
- idempotency keys and explicit target environment;
- no secret values in Git, arguments, output, or logs;
- least-privilege credentials per tool;
- artifact contains commit, tool, schema, prompt/model, timestamp, and actor;
- state-changing actions produce a reviewable plan before apply.

A consumer AI subscription without tool execution can still participate by editing or producing the same Git artifacts for another agent/cron runner to validate and apply.

## Git/cron operating model

Use Git as the review and provenance plane, not as the live transactional database.

- schedules live as systemd timers or crontab definitions in `infra/systemd`;
- scheduled commands create reports/artifacts and optionally a branch/commit;
- a capable agent opens the artifacts, proposes decisions, and records review status;
- approved commands act against the product through authenticated APIs/tools;
- database queues handle user-facing reliable work;
- Git artifacts handle plans, content, prompts, evaluations, policy, and marketing production.

No workflow must depend on n8n. Avoid equivalent hidden lock-in in a proprietary agent canvas.

## Prompt and evaluation lifecycle

Treat prompts like code:

- structured input/output schemas;
- semantic versions and changelog;
- fixtures covering signs, houses, aspects, transits, uncertain birth times, locales, and safety cases;
- offline regression evaluation before promotion;
- small canary cohort after promotion;
- comparison on factual consistency, supported claims, safety, usefulness, tone, latency, and cost;
- immediate rollback route;
- no automatic promotion solely because an LLM judge score improved.

## Memory design

Use explicit, user-visible memory objects rather than resending entire chat history. The user can inspect, edit, delete, disable, or set expiry. Each memory records its source and whether it is eligible for personalization. Retrieval should select only the minimum relevant memories for a reading.

Never convert crisis messages, highly sensitive disclosures, another person’s private information, or model guesses into durable memory.

## Cost and reliability controls

- deterministic preselection reduces context size;
- cache only content that is safe to reuse and keyed by all relevant versions;
- cap questions/long reports by entitlement;
- route simple work to lower-cost capable models;
- use schema repair only within a strict retry budget;
- fall back to approved deterministic text when AI is unavailable;
- record cost and token usage per feature/cohort;
- circuit-break providers when latency/error/cost limits are exceeded;
- never make the daily home screen wholly dependent on real-time generation.
