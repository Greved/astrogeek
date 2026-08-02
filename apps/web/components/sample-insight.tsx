"use client";

import { useState } from "react";
import { messages } from "../lib/messages";

type SampleInsightProps = {
  onContinue?: () => void;
};

export function SampleInsight({ onContinue }: SampleInsightProps) {
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  return (
    <section className="sample" aria-labelledby="sample-title">
      <div className="sample-copy">
        <p className="context-label">A complete sample · not your chart</p>
        <h2 id="sample-title">{messages.sampleTitle}</h2>
        <p className="reading-copy">{messages.sampleBody}</p>
        <div className="fact-line">
          <span className="planet-mark" aria-hidden="true">
            ♂
          </span>
          <span>{messages.sampleFact}</span>
        </div>
      </div>
      <div className="sample-actions">
        <button
          className="text-button"
          type="button"
          aria-expanded={evidenceOpen}
          onClick={() => setEvidenceOpen((open) => !open)}
        >
          {messages.whyInsight}
        </button>
        {onContinue ? (
          <button className="primary-button" type="button" onClick={onContinue}>
            {messages.seeChart}
          </button>
        ) : null}
      </div>
      {evidenceOpen ? (
        <p className="sample-evidence">
          This example uses a current Mars–Saturn aspect. Your version will name the exact chart
          fact and calculation version behind it.
        </p>
      ) : null}
    </section>
  );
}
