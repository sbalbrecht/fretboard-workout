import { useState } from "react";

export default function ExerciseLayout({ title, prompt, settings, controls, feedback, children }) {
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div style={{ padding: "20px", maxWidth: "1000px", margin: "auto" }}>
      <h1>{title}</h1>
      <div style={{ fontSize: "1.2em", marginBottom: "16px" }}>{prompt}</div>

      {settings && (
        <div style={{ marginBottom: "12px" }}>
          <div style={{ display: 'flex', justifyContent: 'end' }}>
            <button
              onClick={() => setSettingsOpen((v) => !v)}
              style={{
                background: "none",
                border: "1px solid #ccc",
                borderRadius: "4px",
                padding: "4px 10px",
                cursor: "pointer",
                fontSize: "0.85em",
                color: "#555",
              }}
            >
              {settingsOpen ? "Hide settings" : "Settings"}
            </button>
          </div>
          {settingsOpen && (
            <div
              style={{
                marginTop: "8px",
                padding: "10px 14px",
                border: "1px solid #ddd",
                borderRadius: "6px",
                backgroundColor: "#fafafa",
                display: "flex",
                alignItems: "center",
                gap: "16px",
                flexWrap: "wrap",
              }}
            >
              {settings}
            </div>
          )}
        </div>
      )}

      {children}

      <div
        style={{
          marginTop: "16px",
          display: "flex",
          alignItems: "center",
          gap: "16px",
          flexWrap: "wrap",
        }}
      >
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
