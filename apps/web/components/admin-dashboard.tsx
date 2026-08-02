"use client";

import { useState } from "react";

type SupportRecord = {
  reading: {
    id: string;
    status: string;
    chartFactsHash: string;
    engineVersion: string;
    knowledgeVersion: string;
    promptVersion: string;
    modelRoute: string;
    safetyResult: unknown;
  };
  feedback: Array<{ usefulness: number | null; reaction: string | null; createdAt: string }>;
};

export function AdminDashboard() {
  const [record, setRecord] = useState<SupportRecord | null>(null);
  const [status, setStatus] = useState("");

  return (
    <section className="admin-shell" aria-labelledby="admin-title">
      <header>
        <p className="step-label">Audited founder tool</p>
        <h1 id="admin-title">Founder support</h1>
        <p>
          Reproduce a reading from versioned facts and safety metadata. Private reflections and
          email addresses are never shown here.
        </p>
      </header>
      <form
        className="admin-lookup"
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          const value = formData.get("readingId");
          const readingId = typeof value === "string" ? value.trim() : "";
          setStatus("Looking up…");
          void fetch(`/api/v1/admin/readings/${encodeURIComponent(readingId)}`)
            .then(async (response) => {
              if (!response.ok) throw new Error("Lookup denied or unavailable");
              return (await response.json()) as SupportRecord;
            })
            .then((result) => {
              setRecord(result);
              setStatus("Lookup complete");
            })
            .catch((error: unknown) => {
              setRecord(null);
              setStatus(error instanceof Error ? error.message : "Lookup unavailable");
            });
        }}
      >
        <label>
          <span>Reading ID</span>
          <input name="readingId" type="text" required />
        </label>
        <button className="primary-button" type="submit">
          Look up reading
        </button>
        <span className="status-message" aria-live="polite">
          {status}
        </span>
      </form>
      {record ? (
        <div className="support-record">
          <h2>Reproducibility</h2>
          <dl>
            <div>
              <dt>Chart facts hash</dt>
              <dd className="hash">{record.reading.chartFactsHash}</dd>
            </div>
            <div>
              <dt>Versions</dt>
              <dd>
                {record.reading.engineVersion} · {record.reading.knowledgeVersion} ·
                {record.reading.promptVersion}
              </dd>
            </div>
            <div>
              <dt>Model route</dt>
              <dd>{record.reading.modelRoute}</dd>
            </div>
            <div>
              <dt>Safety result</dt>
              <dd className="hash">{JSON.stringify(record.reading.safetyResult)}</dd>
            </div>
          </dl>
          <h2>Feedback</h2>
          <p>{record.feedback.length} redacted feedback records.</p>
        </div>
      ) : null}
    </section>
  );
}
