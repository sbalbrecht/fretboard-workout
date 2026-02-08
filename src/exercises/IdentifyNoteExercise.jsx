import { useState, useMemo } from "react";
import { Fretboard } from "../components/Fretboard";
import ExerciseLayout from "../components/ExerciseLayout";
import FretRangeControl from "../components/FretRangeControl";
import { NOTES, getNoteAtFret, getRandomInt } from "../utils/music";

function generateExercise(fretMin, fretMax) {
  const string = getRandomInt(1, 6);
  const fret = getRandomInt(fretMin, fretMax);
  const { note } = getNoteAtFret(string, fret);
  return { string, fret, noteName: note };
}

export default function IdentifyNoteExercise() {
  const fretCount = 16;

  const [fretMin, setFretMin] = useState(0);
  const [fretMax, setFretMax] = useState(12);
  const [exercise, setExercise] = useState(() => generateExercise(1, 12));
  const [selectedNote, setSelectedNote] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const { string, fret, noteName } = exercise;
  const isCorrect = selectedNote === noteName;

  const permanentNotes = useMemo(() => {
    const dot = { string, fret, isPermanent: true };
    if (!submitted) return [dot];
    return [{
      ...dot,
      text: noteName,
      isRevealed: true,
      isCorrect,
      isWrong: !isCorrect,
    }];
  }, [string, fret, noteName, submitted, isCorrect]);

  const fretboardOptions = useMemo(
    () => ({
      fretCount,
      showFretNumbers: true,
      dotText: (dot) => dot.text || "",
      dotTextSize: 12,
      width: 960,
    }),
    [fretCount]
  );

  const handleSubmit = () => {
    if (!selectedNote) return;
    setSubmitted(true);
  };

  const handleNew = () => {
    setSelectedNote(null);
    setSubmitted(false);
    setExercise(generateExercise(fretMin, fretMax));
  };

  const feedbackMessage = submitted
    ? isCorrect
      ? "Correct!"
      : `Wrong — it was ${noteName}`
    : null;

  const getNoteButtonStyle = (note) => {
    const base = {
      padding: "6px 10px",
      minWidth: "40px",
      borderRadius: "4px",
      cursor: submitted ? "default" : "pointer",
      fontWeight: "normal",
      fontSize: "0.9em",
    };

    if (submitted) {
      const isCorrectNote = note === noteName;
      const isUserSelection = note === selectedNote;
      const userWasCorrect = selectedNote === noteName;

      if (isCorrectNote && isUserSelection) {
        return { ...base, backgroundColor: "limegreen", color: "white", border: "2px solid green", fontWeight: "bold" };
      }
      if (isUserSelection && !userWasCorrect) {
        return { ...base, backgroundColor: "tomato", color: "white", border: "2px solid darkred", fontWeight: "bold" };
      }
      if (isCorrectNote && !userWasCorrect) {
        return { ...base, backgroundColor: "limegreen", color: "white", border: "2px solid green", fontWeight: "bold" };
      }
      return { ...base, backgroundColor: "#f0f0f0", color: "#aaa", border: "1px solid #ddd" };
    }

    if (note === selectedNote) {
      return { ...base, backgroundColor: "DeepSkyBlue", color: "white", border: "2px solid RoyalBlue", fontWeight: "bold" };
    }

    return { ...base, backgroundColor: "#f0f0f0", color: "#333", border: "1px solid #ccc" };
  };

  return (
    <ExerciseLayout
      title="Identify the note"
      prompt={<>What note is on <strong>string {string}</strong>, <strong>fret {fret}</strong>?</>}
      feedback={feedbackMessage}
      settings={
        <FretRangeControl
          min={fretMin}
          max={fretMax}
          fretCount={fretCount}
          onMinChange={setFretMin}
          onMaxChange={setFretMax}
        />
      }
      controls={
        <>
          <button onClick={handleSubmit} disabled={submitted || !selectedNote}>
            Submit
          </button>
          <button onClick={handleNew}>New</button>
        </>
      }
    >
      <Fretboard options={fretboardOptions} permanentNotes={permanentNotes} />

      <div
        style={{
          marginTop: "16px",
          display: "flex",
          alignItems: "center",
          gap: "6px",
          flexWrap: "wrap",
        }}
      >
        <span style={{ fontWeight: "bold", marginRight: "4px" }}>Note name:</span>
        {NOTES.map((note) => (
          <button
            key={note}
            onClick={() => !submitted && setSelectedNote(note)}
            disabled={submitted}
            style={getNoteButtonStyle(note)}
          >
            {note}
          </button>
        ))}
      </div>
    </ExerciseLayout>
  );
}
