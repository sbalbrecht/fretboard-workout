import { useState } from "react";

export default function ExerciseLayout({ title, prompt, settings, controls, feedback, children }) {
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div style={{ maxWidth: '960px' }}>
      <h1 className="title">{title}</h1>
      <div className="mb-4" style={{ fontSize: "1.2em" }}>{prompt}</div>

      {settings && (
        <div className="mb-3">
          <div className="is-flex is-justify-content-end">
            <button
              className="button is-small"
              onClick={() => setSettingsOpen((v) => !v)}
            >
              {settingsOpen ? "Hide settings" : "Settings"}
            </button>
          </div>
          {settingsOpen && (
            <div
              className="box mt-2 is-flex is-align-items-center is-flex-wrap-wrap"
              style={{ gap: "16px" }}
            >
              {settings}
            </div>
          )}
        </div>
      )}

      {children}

      <div className="mt-4 is-flex is-align-items-center is-flex-wrap-wrap" style={{ gap: "16px" }}>
        {controls}
      </div>

      {feedback && (
        <p style={{ marginTop: "12px", fontSize: "1.1em", fontWeight: "bold" }}>
          {feedback}
        </p>
      )}
    </div>
  );
}
