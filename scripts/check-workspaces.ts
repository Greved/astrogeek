import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dir, "..");

const requiredWorkspaces = [
  "apps/api",
  "apps/worker",
  "apps/web",
  "packages/ai-orchestration",
  "packages/analytics",
  "packages/astrology-engine",
  "packages/auth",
  "packages/billing",
  "packages/contracts",
  "packages/database",
  "packages/email",
  "packages/interpretation-knowledge",
  "packages/test-fixtures",
] as const;

const requiredFiles = [
  ".env.example",
  ".github/workflows/ci.yml",
  "bunfig.toml",
  "infra/docker-compose.yml",
  "tsconfig.base.json",
] as const;

async function readJson(path: string): Promise<Record<string, unknown>> {
  return JSON.parse(await readFile(path, "utf8")) as Record<string, unknown>;
}

async function validateFoundation(): Promise<void> {
  const rootPackage = await readJson(resolve(root, "package.json"));
  const scripts = rootPackage.scripts as Record<string, string> | undefined;
  const workspaces = rootPackage.workspaces as string[] | undefined;

  if (!workspaces?.includes("apps/*") || !workspaces.includes("packages/*")) {
    throw new Error("Root package must include apps/* and packages/* workspaces");
  }

  for (const script of [
    "build",
    "format:check",
    "lint",
    "test",
    "typecheck",
    "verify",
    "verify:phase1",
  ]) {
    if (!scripts?.[script]) {
      throw new Error(`Missing root script: ${script}`);
    }
  }

  for (const workspace of requiredWorkspaces) {
    const manifestPath = resolve(root, workspace, "package.json");
    const manifest = await readJson(manifestPath);
    if (typeof manifest.name !== "string" || !manifest.name.startsWith("@astrogeek/")) {
      throw new Error(`${workspace} must declare an @astrogeek/* package name`);
    }
  }

  for (const file of requiredFiles) {
    await access(resolve(root, file));
  }

  const environmentExample = await readFile(resolve(root, ".env.example"), "utf8");
  if (!environmentExample.includes("BILLING_ENABLED=false")) {
    throw new Error("Billing must default to disabled");
  }

  const compose = await readFile(resolve(root, "infra/docker-compose.yml"), "utf8");
  if (!compose.includes("healthcheck:") || !compose.includes("postgres:")) {
    throw new Error("Local PostgreSQL must define a health check");
  }
}

try {
  await validateFoundation();
  process.stdout.write("Astrogeek workspace foundation is valid\n");
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
