import { useState } from "react";
import RefreshIcon from "./RefreshIcon";

export default function ExerciseLayout({ title, prompt, settings, controls, feedback, children, onNew, onSubmit, submitDisabled }) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const submitted = feedback !== null && feedback !== undefined;

  return (
    <div style={{ maxWidth: '960px' }}>
      <div className="is-flex is-justify-content-space-between is-align-items-center">
        <h1 className="title mb-0">{title}</h1>
        <div className="is-flex is-align-items-center" style={{ gap: "8px" }}>
          {settings && (
            <button
              className="button is-small"
              onClick={() => setSettingsOpen((v) => !v)}
            >
              {settingsOpen ? "Hide settings" : "Settings"}
            </button>
          )}
          <button
            className="button is-small"
            onClick={onNew}
            title="New exercise"
          >
            <span className="icon is-small"><RefreshIcon /></span>
          </button>
        </div>
      </div>
      <div className="mb-4 mt-3" style={{ fontSize: "1.2em" }}>{prompt}</div>

      {settings && settingsOpen && (
        <div className="mb-3">
          <div
            className="box mt-2 is-flex is-align-items-center is-flex-wrap-wrap"
            style={{ gap: "16px" }}
          >
            {settings}
          </div>
        </div>
      )}

      {children}

      <div className="mt-4 is-flex is-align-items-center is-flex-wrap-wrap" style={{ gap: "16px" }}>
        {controls}
        {submitted ? (
          <button className="button is-primary" onClick={onNew}>
            <span className="icon is-small mr-1">
              <RefreshIcon />
            </span>
            Next
          </button>
        ) : (
          <button className="button is-primary" onClick={onSubmit} disabled={submitDisabled}>
            Submit
          </button>
        )}
      </div>

      {feedback && (
        <p style={{ marginTop: "12px", fontSize: "1.1em", fontWeight: "bold" }}>
          {feedback}
        </p>
      )}
    </div>
  );
}
