export default function ExerciseLayout({ title, prompt, controls, feedback, children }) {
  return (
    <div style={{ padding: "20px", maxWidth: "1000px", margin: "auto" }}>
      <h1>{title}</h1>
      <div style={{ fontSize: "1.2em", marginBottom: "16px" }}>{prompt}</div>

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
