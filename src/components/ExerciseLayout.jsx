import { useState } from "react";
import RefreshIcon from "./RefreshIcon";

export default function ExerciseLayout({ title, prompt, settings, controls, feedback, children, onNew, onSubmit }) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const submitted = feedback !== null && feedback !== undefined;

  return (
    <div style={{ maxWidth: '960px' }}>
      <div className="is-flex is-justify-content-space-between is-align-items-center">
        <h1 className="title mb-0 is-5 is-size-3-tablet">{title}</h1>
        <div className="is-flex is-align-items-center is-gap-1">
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
      <div className="mb-4 mt-3">{prompt}</div>

      {settings && settingsOpen && (
        <div className="mb-3">
          <div
            className="box mt-2 is-flex is-align-items-center is-flex-wrap-wrap is-gap-3">
            {settings}
          </div>
        </div>
      )}

      {children}

      <div className="mt-4 is-flex is-align-items-center is-flex-wrap-wrap is-gap-1.5">

        {controls}

        <div className="field is-grouped">
          <div className="control">
            {submitted ? (
              <button className="button is-link" onClick={onNew}>
                <span className="icon is-small mr-1">
                  <RefreshIcon />
                </span>
                Next
              </button>
            ) : (
              <button className="button is-link" onClick={onSubmit}>
                Submit
              </button>
            )}
          </div>
        </div>
      </div>

      {feedback && (
        <p className="mt-3 has-text-weight-bold">
          {feedback}
        </p>
      )}
    </div>
  );
}
