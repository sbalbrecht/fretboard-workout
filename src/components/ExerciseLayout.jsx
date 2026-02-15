import { useState } from "react";
import RefreshIcon from "./RefreshIcon";

export default function ExerciseLayout({ title, prompt, settings, controls, feedback, children, onNew, onSubmit }) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const submitted = feedback !== null && feedback !== undefined;

  return (
    <div style={{ maxWidth: '960px' }}>
      <div className="is-flex is-justify-content-space-between is-align-items-center">
        <h1 className="title mb-0 is-5 is-size-3-tablet">{title}</h1>
      </div>
      <div className="mb-4 mt-3">{prompt}</div>

      {children}

      <div className="level is-mobile">
        <div className="level-left">
          <div className="level-item">
            <div className="field is-grouped">
              {controls}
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
                  <span className="icon"><RefreshIcon /></span>
                </button>
              </div>
              <div className="control">
                {settings && (
                  <button
                    className="button"
                    onClick={() => setSettingsOpen((v) => !v)}
                  >
                    {settingsOpen
                      ?
                      <span className="icon">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-x-lg" viewBox="0 0 16 16">
                          <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z" />
                        </svg>
                      </span>
                      :
                      <span className="icon">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-gear-fill" viewBox="0 0 16 16">
                          <path d="M9.405 1.05c-.413-1.4-2.397-1.4-2.81 0l-.1.34a1.464 1.464 0 0 1-2.105.872l-.31-.17c-1.283-.698-2.686.705-1.987 1.987l.169.311c.446.82.023 1.841-.872 2.105l-.34.1c-1.4.413-1.4 2.397 0 2.81l.34.1a1.464 1.464 0 0 1 .872 2.105l-.17.31c-.698 1.283.705 2.686 1.987 1.987l.311-.169a1.464 1.464 0 0 1 2.105.872l.1.34c.413 1.4 2.397 1.4 2.81 0l.1-.34a1.464 1.464 0 0 1 2.105-.872l.31.17c1.283.698 2.686-.705 1.987-1.987l-.169-.311a1.464 1.464 0 0 1 .872-2.105l.34-.1c1.4-.413 1.4-2.397 0-2.81l-.34-.1a1.464 1.464 0 0 1-.872-2.105l.17-.31c.698-1.283-.705-2.686-1.987-1.987l-.311.169a1.464 1.464 0 0 1-2.105-.872zM8 10.93a2.929 2.929 0 1 1 0-5.86 2.929 2.929 0 0 1 0 5.858z" />
                        </svg>
                      </span>
                    }
                  </button>
                )}
              </div>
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
