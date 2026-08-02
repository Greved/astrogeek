import { access, readFile } from "node:fs/promises";
import { isAbsolute, relative, resolve } from "node:path";
import YAML from "yaml";
import { z } from "zod";

export const REQUIRED_PHASE1_ITEM_IDS = [
  "scope-foundation",
  "scope-engine",
  "scope-web-onboarding",
  "scope-daily-transit",
  "scope-bounded-follow-up",
  "scope-provenance-feedback-admin",
  "scope-email",
  "scope-freemius",
  "scope-interpretation-units",
  "scope-content-factory",
  "gate-chart-tolerance",
  "gate-safety-privacy",
  "gate-freemius-eligibility",
  "gate-week4-retention",
  "gate-usefulness",
  "gate-founder-hours",
] as const;

const externalRequirements = new Map<
  string,
  {
    openState: "open-human" | "open-provider" | "open-cohort";
    sourceType: "human-signoff" | "provider-record" | "cohort-report";
  }
>([
  ["scope-freemius", { openState: "open-provider", sourceType: "provider-record" }],
  ["gate-safety-privacy", { openState: "open-human", sourceType: "human-signoff" }],
  ["gate-freemius-eligibility", { openState: "open-provider", sourceType: "provider-record" }],
  ["gate-week4-retention", { openState: "open-cohort", sourceType: "cohort-report" }],
  ["gate-usefulness", { openState: "open-cohort", sourceType: "cohort-report" }],
  ["gate-founder-hours", { openState: "open-cohort", sourceType: "cohort-report" }],
]);

const ExternalEvidenceSchema = z
  .object({
    sourceType: z.enum(["human-signoff", "provider-record", "cohort-report"]),
    fixtureOnly: z.boolean(),
    verifiedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    recordId: z.string().min(3),
  })
  .strict();

const EvidenceSchema = z
  .object({
    paths: z.array(z.string().min(1)).default([]),
    commands: z.array(z.string().min(1)).default([]),
    external: ExternalEvidenceSchema.optional(),
  })
  .strict();

const ItemSchema = z
  .object({
    id: z.string().min(3),
    kind: z.enum(["scope", "gate"]),
    state: z.enum([
      "automated-pass",
      "open-human",
      "open-provider",
      "open-cohort",
      "external-pass",
    ]),
    roadmapText: z.string().min(8),
    evidence: EvidenceSchema,
    reason: z.string().min(8).optional(),
    nextAction: z.string().min(8).optional(),
  })
  .strict();

const LedgerSchema = z
  .object({
    version: z.literal(1),
    roadmap: z.literal("docs/astrogeek-launch-plan/11-roadmap-and-operations.md"),
    updatedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    items: z.array(ItemSchema),
  })
  .strict();

export type Phase1VerificationResult = {
  valid: boolean;
  total: number;
  ids: string[];
  passed: string[];
  open: Array<{ id: string; state: string; nextAction: string }>;
  errors: string[];
};

type VerificationOptions = {
  root: string;
  requiredIds?: readonly string[];
};

export async function verifyPhase1LedgerData(
  input: unknown,
  options: VerificationOptions,
): Promise<Phase1VerificationResult> {
  const parsed = LedgerSchema.safeParse(input);
  if (!parsed.success) {
    return emptyResult(
      parsed.error.issues.map(
        (issue) => `invalid ledger: ${issue.path.join(".")}: ${issue.message}`,
      ),
    );
  }

  const requiredIds = options.requiredIds ?? REQUIRED_PHASE1_ITEM_IDS;
  const errors: string[] = [];
  const counts = new Map<string, number>();

  for (const item of parsed.data.items) {
    counts.set(item.id, (counts.get(item.id) ?? 0) + 1);
    if (!requiredIds.includes(item.id)) errors.push(`unexpected roadmap item: ${item.id}`);
  }

  for (const id of requiredIds) {
    const count = counts.get(id) ?? 0;
    if (count === 0) errors.push(`missing roadmap item: ${id}`);
    if (count > 1) errors.push(`duplicate item id: ${id}`);
  }

  for (const item of parsed.data.items) {
    for (const path of item.evidence.paths) {
      const resolvedPath = resolve(options.root, path);
      const escapedRoot = isAbsolute(path) || relative(options.root, resolvedPath).startsWith("..");
      if (escapedRoot) {
        errors.push(`${item.id}: evidence path must stay inside the repository: ${path}`);
        continue;
      }
      try {
        await access(resolvedPath);
      } catch {
        errors.push(`${item.id}: missing evidence path: ${path}`);
      }
    }

    if (item.state === "automated-pass") {
      if (item.evidence.paths.length === 0)
        errors.push(`${item.id}: automated pass needs evidence paths`);
      if (item.evidence.commands.length === 0)
        errors.push(`${item.id}: automated pass needs verification commands`);
    }

    if (item.state.startsWith("open-")) {
      if (!item.reason) errors.push(`${item.id}: open item needs a reason`);
      if (!item.nextAction) errors.push(`${item.id}: open item needs a next action`);
    }

    const externalRequirement = externalRequirements.get(item.id);
    if (!externalRequirement) continue;

    if (item.state === "automated-pass") {
      errors.push(`${item.id}: automation cannot close an external gate`);
    } else if (item.state === "external-pass") {
      const external = item.evidence.external;
      if (!external) {
        errors.push(`${item.id}: external pass needs external evidence metadata`);
      } else {
        if (external.fixtureOnly) {
          errors.push(`${item.id}: fixture-only evidence cannot close an external gate`);
        }
        if (external.sourceType !== externalRequirement.sourceType) {
          errors.push(`${item.id}: expected ${externalRequirement.sourceType} evidence`);
        }
      }
    } else if (item.state !== externalRequirement.openState) {
      errors.push(`${item.id}: expected ${externalRequirement.openState} while evidence is open`);
    }
  }

  const uniqueItems = parsed.data.items.filter(
    (item, index, items) => items.findIndex((candidate) => candidate.id === item.id) === index,
  );
  const orderedIds = requiredIds.filter((id) => counts.has(id));

  return {
    valid: errors.length === 0,
    total: uniqueItems.length,
    ids: [...orderedIds],
    passed: uniqueItems
      .filter((item) => item.state === "automated-pass" || item.state === "external-pass")
      .map((item) => item.id),
    open: uniqueItems
      .filter((item) => item.state.startsWith("open-"))
      .map((item) => ({
        id: item.id,
        state: item.state,
        nextAction: item.nextAction ?? "",
      })),
    errors,
  };
}

export async function verifyPhase1Ledger(input: {
  root: string;
  ledgerPath: string;
}): Promise<Phase1VerificationResult> {
  const text = await readFile(resolve(input.root, input.ledgerPath), "utf8");
  return verifyPhase1LedgerData(YAML.parse(text), { root: input.root });
}

function emptyResult(errors: string[]): Phase1VerificationResult {
  return { valid: false, total: 0, ids: [], passed: [], open: [], errors };
}

if (import.meta.main) {
  const root = resolve(import.meta.dir, "..");
  try {
    const result = await verifyPhase1Ledger({
      root,
      ledgerPath: "docs/operations/phase-1-evidence.yaml",
    });
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    if (!result.valid) process.exitCode = 1;
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  }
}
