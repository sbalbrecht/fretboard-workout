import { useState, useMemo, useCallback } from "react";
import { Fretboard } from "../components/Fretboard";
import ExerciseLayout from "../components/ExerciseLayout";
import {
  INTERVALS,
  getNoteAtFret,
  getIntervalNote,
  findNotePositions,
  getRandomInt,
  equalsNote,
} from "../utils/music";
import { computePlacementFeedback } from "../utils/feedback";

const INTERVAL_KEYS = Object.keys(INTERVALS);
const FRET_COUNT = 8;

function generateExercise() {
  const string = getRandomInt(1, 6);
  const fret = getRandomInt(0, FRET_COUNT);
  const root = getNoteAtFret(string, fret);
  const searchMin = Math.max(0, fret - 4);
  const searchMax = Math.min(FRET_COUNT, fret + 4);

  const validChoices = [];
  for (const intervalKey of INTERVAL_KEYS) {
    for (const direction of ["ascending", "descending"]) {
      const target = getIntervalNote(root.note, root.octave, intervalKey, direction);
      const hasPosition = findNotePositions(
        target.note, target.octave, searchMin, searchMax
      ).some((p) => !(p.string === string && p.fret === fret));
      if (hasPosition) {
        validChoices.push({ intervalKey, direction });
      }
    }
  }

  const choice = validChoices[getRandomInt(0, validChoices.length - 1)];
  const target = getIntervalNote(root.note, root.octave, choice.intervalKey, choice.direction);
  const correctPositions = findNotePositions(
    target.note, target.octave, searchMin, searchMax
  ).filter((p) => !(p.string === string && p.fret === fret));
  return {
    rootPosition: { string, fret },
    rootNote: root.note,
    intervalKey: choice.intervalKey,
    direction: choice.direction,
    correctPositions,
  };
}

export default function PlaceAugDimIntervalExercise() {
  const [exercise, setExercise] = useState(() => generateExercise());
  const [placedNotes, setPlacedNotes] = useState([]);
  const [submitted, setSubmitted] = useState(false);

  const { rootPosition, rootNote, intervalKey, direction, correctPositions } = exercise;

  const canPlace = useCallback(
    (pos) => !equalsNote(rootPosition, pos),
    [rootPosition]
  );

  const { feedbackDots, message: feedbackMessage } = useMemo(
    () => submitted ? computePlacementFeedback(placedNotes, correctPositions) : { feedbackDots: [], message: null },
    [submitted, placedNotes, correctPositions]
  );

  const permanentNotes = useMemo(() => [
    { ...rootPosition, isPermanent: true, ...(submitted && { text: rootNote, isRevealed: true }) },
    ...feedbackDots,
  ], [rootPosition, submitted, rootNote, feedbackDots]);

  const fretWindow = useMemo(
    () => ({ dots: [rootPosition, ...correctPositions] }),
    [rootPosition, correctPositions]
  );

  const intervalName = INTERVALS[intervalKey].name;

  return (
    <ExerciseLayout
      title="Place augmented and diminished intervals"
      prompt={<>Place each possible <strong>{direction} {intervalName}</strong> within reach of the given note.</>}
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
        permanentNotes={permanentNotes}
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
