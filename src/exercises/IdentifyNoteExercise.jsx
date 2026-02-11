import { useState, useMemo } from "react";
import { Fretboard } from "../components/Fretboard";
import ExerciseLayout from "../components/ExerciseLayout";
import FretRangeControl from "../components/FretRangeControl";
import ChoiceButtonGroup from "../components/ChoiceButtonGroup";
import { NOTES, getNoteAtFret, getRandomInt } from "../utils/music";

const noteOptions = NOTES.map((note) => ({ value: note, label: note }));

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
          <button className="button" onClick={handleNew}>New</button>
          <button className="button is-primary" onClick={handleSubmit} disabled={submitted}>Submit</button>
        </>
      }
    >
      <Fretboard options={fretboardOptions} permanentNotes={permanentNotes} />

      <div className="mt-4 is-flex is-align-items-center">
        <span className="mr-2 has-text-weight-bold">Note name:</span>
        <ChoiceButtonGroup
          options={noteOptions}
          selected={selectedNote}
          answer={noteName}
          submitted={submitted}
          onSelect={setSelectedNote}
        />
      </div>
    </ExerciseLayout>
  );
}
