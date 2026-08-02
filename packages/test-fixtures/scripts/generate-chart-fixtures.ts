import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { calculateNatalChart, hashFacts } from "../../astrology-engine/src/index";
import type { BirthInput } from "../../astrology-engine/src/contracts";
import type { GoldenChartFixture } from "../src/chart-catalog";

type LocationCase = {
  id: string;
  latitude: number;
  longitude: number;
  timeZone: string;
};

type DateCase = {
  id: string;
  localDate: string;
  localTime?: string;
  timeAccuracy: BirthInput["timeAccuracy"];
  tags: string[];
  dstLocations?: string[];
};

const locations: LocationCase[] = [
  location("new-york", 40.7128, -74.006, "America/New_York"),
  location("london", 51.5074, -0.1278, "Europe/London"),
  location("sydney", -33.8688, 151.2093, "Australia/Sydney"),
  location("cape-town", -33.9249, 18.4241, "Africa/Johannesburg"),
  location("tokyo", 35.6762, 139.6503, "Asia/Tokyo"),
  location("buenos-aires", -34.6037, -58.3816, "America/Argentina/Buenos_Aires"),
  location("reykjavik", 64.1466, -21.9426, "Atlantic/Reykjavik"),
  location("fairbanks", 64.8378, -147.7164, "America/Anchorage"),
  location("tromso", 69.6492, 18.9553, "Europe/Oslo"),
  location("ushuaia", -54.8019, -68.303, "America/Argentina/Ushuaia"),
  location("quito", -0.1807, -78.4678, "America/Guayaquil"),
  location("honolulu", 21.3099, -157.8581, "Pacific/Honolulu"),
];

const dates: DateCase[] = [
  date("1804-leap", "1804-02-29", "12:00", "exact", ["century-19", "leap-day"]),
  date("1850-midyear", "1850-06-15", "08:30", "exact", ["century-19"]),
  date("1899-year-end", "1899-12-31", "23:30", "approximate", ["century-19"]),
  date("1920-unknown", "1920-03-15", undefined, "unknown", ["century-20"]),
  date("1950-midyear", "1950-07-01", "06:15", "exact", ["century-20"]),
  date("1990-midyear", "1990-07-01", "12:00", "exact", ["century-20"]),
  date("2000-leap", "2000-02-29", "16:45", "exact", ["century-21", "leap-day"]),
  date("2024-dst-gap", "2024-03-10", "02:30", "approximate", ["century-21"], ["new-york"]),
  date("2024-dst-fold", "2024-10-27", "01:30", "approximate", ["century-21"], ["london"]),
  date("2024-aries-ingress", "2024-03-20", "03:06", "approximate", ["century-21", "sign-boundary"]),
  date("2096-unknown-leap", "2096-02-29", undefined, "unknown", ["century-21", "leap-day"]),
];

const chartsDirectory = resolve(import.meta.dir, "..", "src", "charts");
await mkdir(chartsDirectory, { recursive: true });

for (const dateCase of dates) {
  for (const locationCase of locations) {
    const input: BirthInput = {
      localDate: dateCase.localDate,
      timeAccuracy: dateCase.timeAccuracy,
      latitude: locationCase.latitude,
      longitude: locationCase.longitude,
      timeZone: locationCase.timeZone,
      ...(dateCase.localTime ? { localTime: dateCase.localTime } : {}),
    };
    const expected = calculateNatalChart(input);
    const id = `${dateCase.id}-${locationCase.id}`;
    const fixture: GoldenChartFixture = {
      id,
      matrixTags: matrixTags(dateCase, locationCase, expected.houseSystem),
      input,
      options: {},
      source: {
        positions: "Astronomy Engine 2.1.19",
        timeZones: "IANA tzdb through @js-temporal/polyfill 0.5.1",
        houses: "Astrogeek tropical Placidus with Whole Sign polar fallback",
        independentValidation:
          id === "1990-midyear-new-york"
            ? "Swiss Ephemeris 2.10.03 cusp comparison"
            : "Pending consulting astrologer fixture review",
        toleranceDegrees: 0.000001,
      },
      expected,
      expectedHash: hashFacts(expected),
    };
    await writeFile(
      resolve(chartsDirectory, `${id}.json`),
      `${JSON.stringify(fixture, null, 2)}\n`,
      "utf8",
    );
  }
}

process.stdout.write(`Generated ${dates.length * locations.length} golden chart fixtures\n`);

function location(id: string, latitude: number, longitude: number, timeZone: string): LocationCase {
  return { id, latitude, longitude, timeZone };
}

function date(
  id: string,
  localDate: string,
  localTime: string | undefined,
  timeAccuracy: BirthInput["timeAccuracy"],
  tags: string[],
  dstLocations?: string[],
): DateCase {
  return {
    id,
    localDate,
    ...(localTime ? { localTime } : {}),
    timeAccuracy,
    tags,
    ...(dstLocations ? { dstLocations } : {}),
  };
}

function matrixTags(
  dateCase: DateCase,
  locationCase: LocationCase,
  houseSystem: "placidus" | "whole-sign" | "none",
): string[] {
  const latitude = Math.abs(locationCase.latitude);
  const hemisphere =
    latitude < 5 ? "equatorial" : locationCase.latitude > 0 ? "northern" : "southern";
  return [
    ...dateCase.tags,
    hemisphere,
    ...(latitude >= 60 ? ["polar-adjacent"] : []),
    ...(dateCase.dstLocations?.includes(locationCase.id) ? ["dst-transition"] : []),
    `time-${dateCase.timeAccuracy}`,
    ...(houseSystem === "placidus" ? ["placidus"] : []),
    ...(houseSystem === "whole-sign" ? ["whole-sign-fallback"] : []),
  ];
}
