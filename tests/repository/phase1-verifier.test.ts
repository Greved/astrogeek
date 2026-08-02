import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "bun:test";
import {
  REQUIRED_PHASE1_ITEM_IDS,
  verifyPhase1Ledger,
  verifyPhase1LedgerData,
} from "../../scripts/verify-phase1";

describe("Phase 1 evidence verifier", () => {
  test("maps every roadmap scope item and exit gate exactly once", async () => {
    const result = await verifyPhase1Ledger({
      root: join(import.meta.dir, "../.."),
      ledgerPath: "docs/operations/phase-1-evidence.yaml",
    });

    expect(result.errors).toEqual([]);
    expect(result.total).toBe(REQUIRED_PHASE1_ITEM_IDS.length);
    expect(result.ids).toEqual([...REQUIRED_PHASE1_ITEM_IDS]);
  });

  test("does not let fixture evidence satisfy an external gate", async () => {
    const root = await mkdtemp(join(tmpdir(), "astrogeek-phase1-fixture-"));
    await mkdir(join(root, "evidence"));
    await writeFile(join(root, "evidence/provider-fixture.json"), "{}\n");

    const result = await verifyPhase1LedgerData(
      ledgerWith({
        id: "gate-freemius-eligibility",
        kind: "gate",
        state: "external-pass",
        roadmapText: "Provider acceptance",
        evidence: {
          paths: ["evidence/provider-fixture.json"],
          commands: [],
          external: {
            sourceType: "provider-record",
            fixtureOnly: true,
            verifiedAt: "2026-08-02",
            recordId: "fixture-1",
          },
        },
      }),
      { root, requiredIds: ["gate-freemius-eligibility"] },
    );

    expect(result.errors.join("\n")).toContain(
      "fixture-only evidence cannot close an external gate",
    );
  });

  test("fails automated items with missing evidence", async () => {
    const root = await mkdtemp(join(tmpdir(), "astrogeek-phase1-missing-"));
    const result = await verifyPhase1LedgerData(
      ledgerWith({
        id: "scope-foundation",
        kind: "scope",
        state: "automated-pass",
        roadmapText: "Foundation",
        evidence: { paths: ["missing.txt"], commands: ["bun test"] },
      }),
      { root, requiredIds: ["scope-foundation"] },
    );

    expect(result.errors.join("\n")).toContain("missing evidence path");
  });

  test("rejects duplicate and missing roadmap mappings", async () => {
    const root = await mkdtemp(join(tmpdir(), "astrogeek-phase1-coverage-"));
    await writeFile(join(root, "evidence.txt"), "verified\n");
    const item = {
      id: "scope-foundation",
      kind: "scope",
      state: "automated-pass",
      roadmapText: "Foundation",
      evidence: { paths: ["evidence.txt"], commands: ["bun test"] },
    } as const;
    const result = await verifyPhase1LedgerData(
      { ...ledgerWith(item), items: [item, item] },
      { root, requiredIds: ["scope-foundation", "scope-engine"] },
    );

    expect(result.errors.join("\n")).toContain("duplicate item id");
    expect(result.errors.join("\n")).toContain("missing roadmap item: scope-engine");
  });
});

function ledgerWith(item: unknown) {
  return {
    version: 1,
    roadmap: "docs/astrogeek-launch-plan/11-roadmap-and-operations.md",
    updatedAt: "2026-08-02",
    items: [item],
  };
}
