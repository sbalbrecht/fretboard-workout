import { useState, useMemo, useCallback } from "react";
import { Fretboard } from "../components/Fretboard";
import ExerciseLayout from "../components/ExerciseLayout";
import { getNoteAtFret, getRandomInt, equalsNote, absoluteSemitone } from "../utils/music";
import { computePlacementFeedback } from "../utils/feedback";

const INTERVAL_OPTIONS = [
  { label: "P1", semitones: 0 },
  { label: "MA2", semitones: 2 },
  { label: "MA3", semitones: 4 },
  { label: "P4", semitones: 5 },
  { label: "P5", semitones: 7 },
  { label: "MA6", semitones: 9 },
  { label: "MA7", semitones: 11 },
  { label: "P8", semitones: 12 },
];

const FRET_COUNT = 8;

function findTargetPositions(targetAbs, rootString, rootFret, fretCount) {
  const MAX_FRET_DISTANCE = 4;
  const positions = [];
  for (let s = 1; s <= 6; s++) {
    const open = getNoteAtFret(s, 0);
    const openAbs = absoluteSemitone(open.note, open.octave);
    const f = targetAbs - openAbs;
    if (f < 0 || f > fretCount) continue;
    if (Math.abs(f - rootFret) > MAX_FRET_DISTANCE) continue;
    if (s === rootString && f === rootFret) continue;
    positions.push({ string: s, fret: f });
  }
  return positions;
}

function generateExercise() {
  const string = getRandomInt(1, 6);
  const fret = getRandomInt(0, FRET_COUNT);
  const root = getNoteAtFret(string, fret);
  const rootAbs = absoluteSemitone(root.note, root.octave);

  const validChoices = [];
  for (const interval of INTERVAL_OPTIONS) {
    const directions = interval.semitones === 0 ? [null] : ["ascending", "descending"];
    for (const direction of directions) {
      const offset = direction === "descending" ? -interval.semitones : interval.semitones;
      const targetAbs = rootAbs + offset;
      const positions = findTargetPositions(targetAbs, string, fret, FRET_COUNT);
      if (positions.length > 0) {
        validChoices.push({ interval, direction });
      }
    }
  }

  const choice = validChoices[getRandomInt(0, validChoices.length - 1)];
  const offset = choice.direction === "descending" ? -choice.interval.semitones : choice.interval.semitones;
  const correctPositions = findTargetPositions(rootAbs + offset, string, fret, FRET_COUNT);
  return {
    rootPosition: { string, fret },
    rootNote: root.note,
    interval: choice.interval,
    direction: choice.direction,
    correctPositions,
  };
}

export default function PlaceMajorIntervalExercise() {
  const [exercise, setExercise] = useState(() => generateExercise());
  const [placedNotes, setPlacedNotes] = useState([]);
  const [submitted, setSubmitted] = useState(false);

  const { rootPosition, rootNote, interval, direction, correctPositions } = exercise;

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

  return (
    <ExerciseLayout
      title="Place major and perfect intervals"
      prompt={<>Place each possible way to play the <strong>{direction ? `${direction} ` : ""}{interval.label}</strong> from the starting note.</>}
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
