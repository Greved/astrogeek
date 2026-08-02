"use client";

import { useState } from "react";
import { createDemoAlphaApi, type AlphaApi, type ResolvedBirth } from "../lib/api";
import { messages } from "../lib/messages";
import { SampleInsight } from "./sample-insight";

type JourneyStep = "sample" | "birth" | "confirm" | "reading";

type AlphaJourneyProps = {
  initialStep?: JourneyStep;
  api?: AlphaApi;
};

export function AlphaJourney({
  initialStep = "sample",
  api = createDemoAlphaApi(),
}: AlphaJourneyProps) {
  const [step, setStep] = useState<JourneyStep>(initialStep);
  const [resolvedBirth, setResolvedBirth] = useState<ResolvedBirth | null>(null);

  if (step === "sample") return <SampleInsight onContinue={() => setStep("birth")} />;
  if (step === "birth") {
    return (
      <BirthForm
        api={api}
        onResolved={(birth) => {
          setResolvedBirth(birth);
          setStep("confirm");
        }}
      />
    );
  }
  if (step === "confirm") {
    return (
      <BirthConfirmation
        birth={resolvedBirth ?? demoResolvedBirth}
        onContinue={() => setStep("reading")}
      />
    );
  }
  return <ReadingExperience api={api} unknownTime={resolvedBirth?.timeAccuracy === "unknown"} />;
}

function BirthForm({
  api,
  onResolved,
}: {
  api: AlphaApi;
  onResolved: (birth: ResolvedBirth) => void;
}) {
  const [error, setError] = useState("");
  const [timeAccuracy, setTimeAccuracy] = useState<ResolvedBirth["timeAccuracy"]>("unknown");

  async function submit(formData: FormData) {
    setError("");
    try {
      const resolved = await api.resolveBirth({
        localDate: formText(formData, "localDate"),
        place: formText(formData, "place"),
        timeAccuracy,
        ...(timeAccuracy === "unknown" ? {} : { localTime: formText(formData, "localTime") }),
        ...(formText(formData, "currentFocus")
          ? {
              currentFocus: formText(formData, "currentFocus") as NonNullable<
                ResolvedBirth["currentFocus"]
              >,
            }
          : {}),
      });
      onResolved(resolved);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We could not continue.");
    }
  }

  return (
    <section className="journey-panel" aria-labelledby="birth-title">
      <header className="journey-heading">
        <p className="step-label">Your chart · 1 of 2</p>
        <h2 id="birth-title">Start with what you know</h2>
        <p>We use these details only to calculate your chart. You can correct them later.</p>
      </header>
      <form action={submit} className="birth-form">
        <label className="consent-row">
          <input name="adult" type="checkbox" required />
          <span>{messages.adultConsent}</span>
        </label>
        <div className="field-row">
          <label>
            <span>Birth date</span>
            <input aria-describedby="birth-date-help" name="localDate" type="date" required />
            <small id="birth-date-help">Used to place the planets in the zodiac.</small>
          </label>
          <label>
            <span>Birth place</span>
            <input
              name="place"
              type="text"
              autoComplete="off"
              placeholder="City, country"
              required
            />
            <small>We confirm coordinates and the historical timezone next.</small>
          </label>
        </div>
        <fieldset>
          <legend>How certain is your birth time?</legend>
          <label className="choice-row">
            <input
              name="timeAccuracy"
              type="radio"
              value="exact"
              checked={timeAccuracy === "exact"}
              onChange={() => setTimeAccuracy("exact")}
            />
            <span>{messages.exactTime}</span>
          </label>
          <label className="choice-row">
            <input
              name="timeAccuracy"
              type="radio"
              value="approximate"
              checked={timeAccuracy === "approximate"}
              onChange={() => setTimeAccuracy("approximate")}
            />
            <span>{messages.approximateTime}</span>
          </label>
          <label className="choice-row">
            <input
              name="timeAccuracy"
              type="radio"
              value="unknown"
              checked={timeAccuracy === "unknown"}
              onChange={() => setTimeAccuracy("unknown")}
            />
            <span>{messages.unknownTime}</span>
          </label>
        </fieldset>
        {timeAccuracy === "unknown" ? null : (
          <label>
            <span>Birth time</span>
            <input aria-label="Birth time" name="localTime" type="time" required />
            <small>
              {timeAccuracy === "approximate"
                ? "An estimate is useful; we will mark time-derived facts as less certain."
                : "Use the local time shown on your birth record."}
            </small>
          </label>
        )}
        <label>
          <span>Current focus (optional)</span>
          <select name="currentFocus" defaultValue="">
            <option value="">No focus for now</option>
            <option value="relationships">Relationships</option>
            <option value="career">Career</option>
            <option value="self">Self-understanding</option>
            <option value="reflection">Reflection</option>
          </select>
        </label>
        {error ? <p className="error-message">{error}</p> : null}
        <button className="primary-button" type="submit">
          Confirm place and continue
        </button>
      </form>
    </section>
  );
}

function BirthConfirmation({
  birth,
  onContinue,
}: {
  birth: ResolvedBirth;
  onContinue: () => void;
}) {
  return (
    <section className="journey-panel confirmation" aria-labelledby="confirm-title">
      <header className="journey-heading">
        <p className="step-label">Your chart · 2 of 2</p>
        <h2 id="confirm-title">Confirm how we understood it</h2>
      </header>
      <dl className="confirmation-list">
        <div>
          <dt>Place</dt>
          <dd>{birth.place}</dd>
        </div>
        <div>
          <dt>Timezone</dt>
          <dd className="tabular">{birth.timeZone}</dd>
        </div>
        <div>
          <dt>Coordinates</dt>
          <dd className="tabular">
            {birth.latitude.toFixed(4)}, {birth.longitude.toFixed(4)}
          </dd>
        </div>
      </dl>
      {birth.timeAccuracy === "unknown" ? (
        <p className="uncertainty-note">{messages.unknownExplanation}</p>
      ) : null}
      <button className="primary-button" type="button" onClick={onContinue}>
        Show my reading
      </button>
    </section>
  );
}

function ReadingExperience({ api, unknownTime = true }: { api: AlphaApi; unknownTime?: boolean }) {
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const [simpleExplanation, setSimpleExplanation] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [reaction, setReaction] = useState<"helpful" | "not-helpful" | null>(null);
  const [reflectionSaved, setReflectionSaved] = useState(false);

  return (
    <section className="reading-layout" aria-labelledby="reading-title">
      <div className="reading-main">
        <p className="date-label">Sunday, 2 August</p>
        <h2 id="reading-title">Make the next move smaller</h2>
        <p className="reading-copy">
          Today’s Mars–Saturn harmony favors effort with a container. Pick the commitment that
          matters, define its next visible action, and let finishing be more persuasive than speed.
        </p>
        <div className="fact-strip" aria-label="Chart facts used">
          <span>Current transit</span>
          <strong>Mars trine natal Saturn</strong>
          <span className="tabular">1.2° orb</span>
        </div>
        {unknownTime ? <p className="uncertainty-note">{messages.unknownExplanation}</p> : null}
        <button
          className="evidence-toggle"
          type="button"
          aria-expanded={evidenceOpen}
          aria-controls="reading-evidence"
          onClick={() => setEvidenceOpen((open) => !open)}
        >
          <span>{messages.whyInsight}</span>
          <span aria-hidden="true">{evidenceOpen ? "−" : "+"}</span>
        </button>
        {evidenceOpen ? (
          <div className="evidence-panel" id="reading-evidence">
            <h3>Evidence and limits</h3>
            <dl>
              <div>
                <dt>Chart fact</dt>
                <dd>Mars at 12.4° Gemini forms a trine to natal Saturn at 11.2° Aquarius.</dd>
              </div>
              <div>
                <dt>Chart facts hash</dt>
                <dd className="hash">62e7a9…19bd</dd>
              </div>
              <div>
                <dt>Explanation</dt>
                <dd>Generated explanation · approved knowledge v1 · prompt reading-v1</dd>
              </div>
            </dl>
            <p>{messages.disclosure}</p>
          </div>
        ) : null}
        <div className="follow-up" aria-labelledby="follow-up-title">
          <h3 id="follow-up-title">Go one step deeper</h3>
          <div className="chip-row">
            <button type="button" onClick={() => setSimpleExplanation(true)}>
              Explain simply
            </button>
            <button type="button" onClick={() => setEvidenceOpen(true)}>
              Show the evidence
            </button>
            <button type="button">Give me a reflection prompt</button>
          </div>
          {simpleExplanation ? (
            <p className="follow-up-answer" aria-live="polite">
              <strong>In simpler words:</strong> steady effort is more useful than rushing today.
            </p>
          ) : null}
        </div>
        <div className="reflection-area">
          <label htmlFor="reflection">Your reflection</label>
          <textarea
            id="reflection"
            rows={3}
            placeholder="What would a smaller next move look like?"
          />
          <button
            className="secondary-button"
            type="button"
            onClick={() => {
              const input = document.querySelector<HTMLTextAreaElement>("#reflection");
              void api.saveReflection(input?.value ?? "").then(() => setReflectionSaved(true));
            }}
          >
            Save reflection
          </button>
          <span className="status-message" aria-live="polite">
            {reflectionSaved ? "Reflection saved." : ""}
          </span>
        </div>
      </div>
      <aside className="chart-summary" aria-label="Your chart summary">
        <div>
          <p className="step-label">Your chart</p>
          <h3>Big Three</h3>
        </div>
        <dl className="big-three">
          <div>
            <dt>Sun</dt>
            <dd>Cancer</dd>
          </div>
          <div>
            <dt>Moon</dt>
            <dd>Libra</dd>
          </div>
          <div>
            <dt>Rising</dt>
            <dd>{unknownTime ? "Not calculated" : "Scorpio"}</dd>
          </div>
        </dl>
        <p className="chart-note">Tropical zodiac · deterministic engine v1.0.0</p>
        <div className="reading-actions">
          <button className="primary-button" type="button" onClick={() => setSaveOpen(true)}>
            Save this reading
          </button>
          <div className="reaction-group" aria-label="Was this useful?">
            <span>Was this useful?</span>
            <button
              type="button"
              aria-pressed={reaction === "helpful"}
              onClick={() => setReaction("helpful")}
            >
              Helpful
            </button>
            <button
              type="button"
              aria-pressed={reaction === "not-helpful"}
              onClick={() => setReaction("not-helpful")}
            >
              Not helpful
            </button>
          </div>
        </div>
        {saveOpen ? <MagicLinkForm api={api} /> : null}
      </aside>
    </section>
  );
}

function MagicLinkForm({ api }: { api: AlphaApi }) {
  const [sent, setSent] = useState(false);
  return (
    <form
      className="magic-link-form"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        void api.saveReading(formText(formData, "email")).then(() => setSent(true));
      }}
    >
      <label>
        <span>Email for your magic link</span>
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <button className="secondary-button" type="submit">
        Email my link
      </button>
      <span className="status-message" aria-live="polite">
        {sent ? "Magic link sent." : "No password needed."}
      </span>
    </form>
  );
}

const demoResolvedBirth: ResolvedBirth = {
  localDate: "1990-07-01",
  place: "London, United Kingdom",
  timeAccuracy: "unknown",
  latitude: 51.5074,
  longitude: -0.1278,
  timeZone: "Europe/London",
};

function formText(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}
