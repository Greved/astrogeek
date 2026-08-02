import { Temporal } from "@js-temporal/polyfill";
import type { BirthInput, TimeConfidence } from "./contracts";

export function resolveBirthInstant(input: BirthInput): {
  instantUtc: string;
  timeConfidence: TimeConfidence;
  hasReliableTime: boolean;
} {
  if (input.timeAccuracy !== "unknown" && !input.localTime) {
    throw new Error("Birth time is required unless time accuracy is unknown");
  }
  if (input.timeAccuracy === "unknown" && input.localTime) {
    throw new Error("Unknown birth time must not include a local time");
  }

  try {
    const date = Temporal.PlainDate.from(input.localDate);
    const time = Temporal.PlainTime.from(input.localTime ?? "12:00");
    const zoned = Temporal.ZonedDateTime.from(
      {
        timeZone: input.timeZone,
        year: date.year,
        month: date.month,
        day: date.day,
        hour: time.hour,
        minute: time.minute,
        second: time.second,
      },
      { disambiguation: input.timeAccuracy === "exact" ? "reject" : "compatible" },
    );
    const instant = zoned.toInstant();
    const timeConfidence: TimeConfidence =
      input.timeAccuracy === "exact"
        ? "high"
        : input.timeAccuracy === "approximate"
          ? "medium"
          : "low";

    return {
      instantUtc: new Date(Number(instant.epochMilliseconds)).toISOString().replace(".000Z", "Z"),
      timeConfidence,
      hasReliableTime: input.timeAccuracy !== "unknown",
    };
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Birth time")) {
      throw error;
    }
    throw new Error("Birth time does not identify one valid civil instant", { cause: error });
  }
}
