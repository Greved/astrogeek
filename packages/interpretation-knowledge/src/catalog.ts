import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { parse } from "yaml";
import type { InterpretationUnit, KnowledgeCatalog } from "./contracts";

export function createKnowledgeCatalog(units: InterpretationUnit[]): KnowledgeCatalog {
  assertValidUnits(units);
  const approvedUnits = units
    .filter(({ status }) => status === "approved")
    .sort((first, second) => first.id.localeCompare(second.id));
  const byId = new Map(approvedUnits.map((unit) => [unit.id, unit]));
  const versionHash = createHash("sha256")
    .update(JSON.stringify(approvedUnits))
    .digest("hex")
    .slice(0, 12);

  return {
    version: `knowledge-${versionHash}`,
    approvedUnits,
    getApproved(ids) {
      return ids.flatMap((id) => {
        const unit = byId.get(id);
        return unit ? [unit] : [];
      });
    },
  };
}

export async function loadEnglishKnowledge(): Promise<KnowledgeCatalog> {
  const directory = resolve(import.meta.dir, "..", "content", "en");
  const files = (await readdir(directory)).filter((file) => file.endsWith(".yaml")).sort();
  const units: InterpretationUnit[] = [];

  for (const file of files) {
    const document: unknown = parse(await readFile(resolve(directory, file), "utf8"));
    if (!isRecord(document) || !Array.isArray(document.units)) {
      throw new Error(`${file} must contain a units array`);
    }
    for (const unit of document.units) {
      if (!isInterpretationUnit(unit)) throw new Error(`${file} contains an invalid unit`);
      units.push(unit);
    }
  }

  return createKnowledgeCatalog(units);
}

function assertValidUnits(units: InterpretationUnit[]): void {
  const ids = new Set<string>();
  for (const unit of units) {
    if (!unit.id || ids.has(unit.id)) throw new Error(`Duplicate or empty unit id: ${unit.id}`);
    ids.add(unit.id);
  }
}

const statuses = new Set(["draft", "approved", "rejected"]);

function isInterpretationUnit(value: unknown): value is InterpretationUnit {
  if (!isRecord(value) || !isRecord(value.copy) || !isRecord(value.editor)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.status === "string" &&
    statuses.has(value.status) &&
    value.tradition === "western-tropical" &&
    value.locale === "en" &&
    isStringRecord(value.factPattern) &&
    isStringArray(value.themes) &&
    isStringArray(value.supports) &&
    isStringArray(value.prohibitedClaims) &&
    typeof value.copy.insight === "string" &&
    typeof value.copy.reflectionQuestion === "string" &&
    typeof value.editor.role === "string" &&
    Array.isArray(value.sources) &&
    value.sources.length > 0 &&
    value.sources.every(
      (source) =>
        isRecord(source) && typeof source.type === "string" && typeof source.reference === "string",
    ) &&
    typeof value.reviewedAt === "string"
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isStringRecord(value: unknown): value is Record<string, string> {
  return isRecord(value) && Object.values(value).every((item) => typeof item === "string");
}
