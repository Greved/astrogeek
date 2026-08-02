import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { BirthInput, ChartFacts } from "../../astrology-engine/src/contracts";

export type GoldenChartFixture = {
  id: string;
  matrixTags: string[];
  input: BirthInput;
  options: { houseSystem?: "placidus" | "whole-sign" };
  source: {
    positions: string;
    timeZones: string;
    houses: string;
    independentValidation: string;
    toleranceDegrees: number;
  };
  expected: ChartFacts;
  expectedHash: string;
};

export async function loadChartCatalog(): Promise<GoldenChartFixture[]> {
  const chartsDirectory = resolve(import.meta.dir, "charts");
  const files = (await readdir(chartsDirectory)).filter((file) => file.endsWith(".json")).sort();

  return Promise.all(
    files.map(async (file) => {
      const content = await readFile(resolve(chartsDirectory, file), "utf8");
      return JSON.parse(content) as GoldenChartFixture;
    }),
  );
}
