import { useState } from "react";
import { RotateCw, Settings, X } from "lucide-react";

export default function ExerciseLayout({ title, prompt, settings, controls, feedback, children, onNew, onSubmit }) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const submitted = feedback !== null && feedback !== undefined;

  return (
    <div>
      <div className="is-flex is-justify-content-space-between is-align-items-center">
        <h1 className="title mb-0 is-5 is-size-3-tablet">{title}</h1>
      </div>
      <div className="mb-4 mt-3">{prompt}</div>

      {children}

      <div className="level is-mobile mt-2">
        <div className="level-left">
          <div className="level-item">
            <div className="field is-grouped">
              {controls}
              <div className="control">
                {submitted ? (
                  <button className="button is-link" onClick={onNew}>
                    <span className="icon is-small">
                      <RotateCw />
                    </span>
                    <span>Next</span>
                  </button>
                ) : (
                  <button className="button is-link" onClick={onSubmit}>
                    Submit
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="level-right">
          <div className="level-item">
            <div className="field is-grouped">
              <div className="control">
                <button
                  className="button"
                  onClick={onNew}
                  title="New exercise"
                >
                  <span className="icon is-small"><RotateCw /></span>
                </button>
              </div>
              {settings && (
                <div className="control">
                  <button
                    className="button"
                    onClick={() => setSettingsOpen((v) => !v)}
                  >
                    <span className="icon">
                      {settingsOpen ? <X /> : <Settings />}
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {feedback && (
        <p className="mt-3 has-text-weight-bold">
          {feedback}
        </p>
      )}

      {settings && settingsOpen && (
        <div className="mb-3">
          <div
            className="box mt-2 is-flex is-align-items-center is-flex-wrap-wrap is-gap-3">
            {settings}
          </div>
        </div>
      )}
    </div>
  );
}
