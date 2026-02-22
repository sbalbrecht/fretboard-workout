import { useCallback, useMemo, useState } from 'react';

import ExerciseLayout from '../components/ExerciseLayout';
import { Fretboard } from '../components/Fretboard';
import { computePlacementFeedback } from '../utils/feedback';
import { getMajorScaleNoteNames, getNoteAtFret, getRandomInt, MAX_FRET, preferredScaleRoot } from '../utils/music';

const MAJOR_SCALE_SEMITONES = [2, 4, 5, 7, 9, 11, 12];

function generateExercise() {
  const string = getRandomInt(1, 6);
  const fret = getRandomInt(0, MAX_FRET - MAJOR_SCALE_SEMITONES.at(-1));
  const { note } = getNoteAtFret(string, fret);
  const rootNote = preferredScaleRoot(note);
  const scaleNames = getMajorScaleNoteNames(rootNote);
  const correctPositions = MAJOR_SCALE_SEMITONES.map(offset => ({ string, fret: fret + offset }));

  // Map each fret to its scale-context note name
  // scaleNames[0] = root, scaleNames[1..6] = degrees 2-7, octave = root again
  const fretToScaleName = {};
  fretToScaleName[fret] = scaleNames[0];
  MAJOR_SCALE_SEMITONES.forEach((offset, i) => {
    fretToScaleName[fret + offset] = i < 6 ? scaleNames[i + 1] : scaleNames[0];
  });

  return {
    rootPosition: { string, fret },
    rootNote: scaleNames[0],
    correctPositions,
    fretToScaleName,
  };
}

export default function PlaceMajorScaleExercise() {
  const [exercise, setExercise] = useState(() => generateExercise());
  const [placedNotes, setPlacedNotes] = useState([]);
  const [submitted, setSubmitted] = useState(false);

  const { rootPosition, rootNote, correctPositions, fretToScaleName } = exercise;

  const canPlace = useCallback(
    (pos) => pos.string === rootPosition.string && pos.fret !== rootPosition.fret,
    [rootPosition]
  );

  const getText = useCallback(
    (pos, type) => type === 'wrong' ? getNoteAtFret(pos.string, pos.fret).note : fretToScaleName[pos.fret],
    [fretToScaleName]
  );

  const { feedbackDots, message: feedbackMessage } = useMemo(
    () => submitted ? computePlacementFeedback(placedNotes, correctPositions, getText) : { feedbackDots: [], message: null },
    [submitted, placedNotes, correctPositions, getText]
  );

  const fixedDots = useMemo(() => [
    { ...rootPosition, text: rootNote, variant: 'fixed', ...(submitted && { isRevealed: true }) },
    ...feedbackDots,
  ], [rootPosition, rootNote, submitted, feedbackDots]);

  const fretWindow = useMemo(
    () => ({ dots: [rootPosition, ...correctPositions] }),
    [rootPosition, correctPositions]
  );

  return (
    <ExerciseLayout
      title="Place the major scale on a string"
      prompt={<div className="content">
        <p>Place each note of the <strong>{rootNote} major</strong> scale going up <strong>string {rootPosition.string}</strong>.</p>
        <p>Speak each note aloud as you place them. Remember to follow the <dfn title="All seven letters get used exactly once in a scale.">alphabet rule</dfn> when naming each note.</p>
      </div>}
      feedback={feedbackMessage}
      onNew={() => {
        setPlacedNotes([]);
        setSubmitted(false);
        setExercise(generateExercise());
      }}
      onSubmit={() => {
        if (placedNotes.length === 0) return;
        setSubmitted(true);
      }}
      controls={
        <button
          className="button"
          onClick={() => setPlacedNotes([])}
          disabled={submitted || !placedNotes.length}
        >
          Clear
        </button>
      }
    >
      <Fretboard
        fixedDots={fixedDots}
        fretWindow={fretWindow}
        interactive={{
          multi: true,
          canPlace,
          placedNotes,
          onPlacedNotesChange: setPlacedNotes,
          submitted,
        }}
      />
    </ExerciseLayout>
  );
}
