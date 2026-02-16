import { useState, useMemo } from "react";
import { Fretboard } from "../components/Fretboard";
import ExerciseLayout from "../components/ExerciseLayout";
import ChoiceButtonGroup from "../components/ChoiceButtonGroup";
import { NOTES, getNoteAtFret, getRandomInt } from "../utils/music";

const noteOptions = NOTES.map((note) => ({ value: note, label: note }));
const FRET_COUNT = 12;

function generateExercise() {
  const string = getRandomInt(1, 6);
  const fret = getRandomInt(0, FRET_COUNT);
  const { note } = getNoteAtFret(string, fret);
  return { string, fret, noteName: note };
}

export default function IdentifyNoteExercise() {
  const [exercise, setExercise] = useState(() => generateExercise());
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

  const fretWindow = useMemo(
    () => ({ dots: [{ string, fret }], minFrets: 5 }),
    [string, fret]
  );

  const handleSubmit = () => {
    if (!selectedNote) return;
    setSubmitted(true);
  };

  const handleNew = () => {
    setSelectedNote(null);
    setSubmitted(false);
    setExercise(generateExercise());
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
      onNew={handleNew}
      onSubmit={handleSubmit}
    >
      <Fretboard permanentNotes={permanentNotes} fretWindow={fretWindow} />

      <div className="field">
        <label className="label">Select the note's name</label>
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
