import { useMemo, useState } from 'react';

import ChoiceButtonGroup from '../components/ChoiceButtonGroup';
import ExerciseLayout from '../components/ExerciseLayout';
import { Fretboard } from '../components/Fretboard';
import { getNoteAtFret, getRandomInt, MAX_FRET, NOTES } from '../utils/music';

const noteOptions = NOTES.map((note) => ({ value: note, label: note }));

function generateExercise() {
  const string = getRandomInt(1, 6);
  const fret = getRandomInt(0, MAX_FRET);
  const { note } = getNoteAtFret(string, fret);
  return { string, fret, noteName: note };
}

export default function IdentifyNoteExercise() {
  const [exercise, setExercise] = useState(() => generateExercise());
  const [selectedNote, setSelectedNote] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const { string, fret, noteName } = exercise;
  const isCorrect = selectedNote === noteName;

  const fixedDots = useMemo(() => {
    const dot = { string, fret, variant: 'fixed' };
    if (!submitted) return [dot];
    return [{
      ...dot,
      text: noteName,
      isRevealed: true,
      variant: isCorrect ? 'correct' : 'wrong',
    }];
  }, [string, fret, noteName, submitted, isCorrect]);

  const fretWindow = useMemo(
    () => ({ dots: [{ string, fret }], minFrets: 5 }),
    [string, fret]
  );

  const feedbackMessage = submitted
    ? isCorrect
      ? 'Correct!'
      : `Wrong — it was ${noteName}`
    : null;

  return (
    <ExerciseLayout
      title="Identify the note"
      prompt={<>What note is on <strong>string {string}</strong>, <strong>fret {fret}</strong>?</>}
      feedback={feedbackMessage}
      onNew={() => {
        setSelectedNote(null);
        setSubmitted(false);
        setExercise(generateExercise());
      }}
      onSubmit={() => {
        if (!selectedNote) return;
        setSubmitted(true);
      }}
    >
      <Fretboard fixedDots={fixedDots} fretWindow={fretWindow} />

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
