import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { parse } from "yaml";
import { z } from "zod";

const sourceSchema = z.object({
  name: z.string().min(1),
  url: z
    .string()
    .url()
    .refine((value) => value.startsWith("https://"), "Source must use HTTPS"),
  accessed: z.iso.date(),
});

const claimSchema = z.object({
  id: z.string().regex(/^[a-z0-9.-]+$/),
  text: z.string().min(1),
  reviewStatus: z.literal("approved"),
  sources: z.array(sourceSchema).min(1),
});

const productSchema = z.object({
  version: z.string().min(1),
  product: z.literal("astrogeek"),
  audience: z.object({ ageMinimum: z.literal(18), markets: z.array(z.string()).min(1) }),
  channels: z.array(z.string()).min(1),
  approvedClaims: z.array(z.string()).min(1),
  privateUserFields: z.array(z.string()).max(0),
});

const brandSchema = z.object({
  version: z.string().min(1),
  personality: z.array(z.string()).length(3),
  headline: z.string().min(1),
  voice: z.array(z.string()).min(1),
  visual: z.object({
    primary: z.string().startsWith("oklch("),
    background: z.string().startsWith("oklch("),
  }),
});

const safetySchema = z.object({
  version: z.string().min(1),
  positioning: z.array(z.string()).min(1),
  prohibitedClaims: z.array(z.string()).min(1),
  excludedMarkets: z.array(z.string()).min(1),
  excludedChannels: z.array(z.string()).min(1),
});

const marketSchema = z.object({
  version: z.string().min(1),
  market: z.literal("en-global"),
  locales: z.array(z.string()).min(1),
  sources: z.array(sourceSchema).min(1),
});

export type MarketingBundle = {
  product: unknown;
  claims: unknown;
  brand: unknown;
  safety: unknown;
  market: unknown;
};

export function validateMarketingBundle(bundle: MarketingBundle) {
  rejectForbiddenDistribution(bundle);
  rejectPrivateFields(bundle);
  const product = productSchema.parse(bundle.product);
  const claims = z
    .object({ version: z.string().min(1), claims: z.array(claimSchema).min(1) })
    .parse(bundle.claims);
  const brand = brandSchema.parse(bundle.brand);
  const safety = safetySchema.parse(bundle.safety);
  const market = marketSchema.parse(bundle.market);
  const definedClaims = new Set(claims.claims.map(({ id }) => id));
  for (const claim of product.approvedClaims) {
    if (!definedClaims.has(claim)) throw new Error(`Unsupported claim: ${claim}`);
  }
  return { product, claims, brand, safety, market };
}

export async function loadMarketingBundle(root: string): Promise<MarketingBundle> {
  const readYaml = async (path: string) =>
    parse(await readFile(resolve(root, path), "utf8")) as unknown;
  return {
    product: await readYaml("product-pack.yaml"),
    claims: await readYaml("claims.yaml"),
    brand: await readYaml("brand.yaml"),
    safety: await readYaml("safety.yaml"),
    market: await readYaml("market-packs/en-global.yaml"),
  };
}

function rejectForbiddenDistribution(value: unknown): void {
  const serialized = JSON.stringify(value);
  if (/telegram/i.test(serialized)) throw new Error("Telegram is excluded");
  if (/russia|russian federation|\.ru\b/i.test(serialized)) throw new Error("Russia is excluded");
}

function rejectPrivateFields(value: unknown): void {
  const prohibited = new Set([
    "email",
    "phone",
    "birthdate",
    "birthtime",
    "latitude",
    "longitude",
    "journalcontent",
    "privatequestion",
  ]);
  visit(value, (key) => {
    if (prohibited.has(key.replace(/[^a-z]/gi, "").toLowerCase())) {
      throw new Error(`Private user field is forbidden: ${key}`);
    }
  });
}

function visit(value: unknown, inspectKey: (key: string) => void): void {
  if (Array.isArray(value)) {
    value.forEach((item) => visit(item, inspectKey));
  } else if (value && typeof value === "object") {
    Object.entries(value).forEach(([key, child]) => {
      inspectKey(key);
      visit(child, inspectKey);
    });
  }
}
