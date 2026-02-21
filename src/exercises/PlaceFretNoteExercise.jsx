import { useState, useMemo, useCallback } from "react";
import { Fretboard } from "../components/Fretboard";
import ExerciseLayout from "../components/ExerciseLayout";
import { getNoteAtFret, getRandomInt } from "../utils/music";
import { computePlacementFeedback } from "../utils/feedback";

function generateExercise() {
  const fret = getRandomInt(1, 12);

  const noteMap = {};
  for (let string = 1; string <= 6; string++) {
    const { note } = getNoteAtFret(string, fret);
    if (!noteMap[note]) noteMap[note] = [];
    noteMap[note].push(string);
  }

  const entries = Object.entries(noteMap);
  const filtered = entries.filter(([, strings]) => strings.length < 6);
  const candidates = filtered.length > 0 ? filtered : entries;
  const [noteName, correctStrings] = candidates[getRandomInt(0, candidates.length - 1)];

  return {
    fret,
    noteName,
    correctPositions: correctStrings.map((s) => ({ string: s, fret })),
  };
}

export default function PlaceFretNoteExercise() {
  const [exercise, setExercise] = useState(() => generateExercise());
  const [placedNotes, setPlacedNotes] = useState([]);
  const [submitted, setSubmitted] = useState(false);

  const { fret, noteName, correctPositions } = exercise;

  const canPlace = useCallback(
    (pos) => pos.fret === fret,
    [fret]
  );

  const highlightAreas = useMemo(
    () => [[{ string: 1, fret }, { string: 6, fret }]],
    [fret]
  );

  const { feedbackDots: permanentNotes, message: feedbackMessage } = useMemo(
    () => submitted ? computePlacementFeedback(placedNotes, correctPositions) : { feedbackDots: [], message: null },
    [submitted, placedNotes, correctPositions]
  );

  const fretWindow = useMemo(
    () => ({ dots: correctPositions }),
    [correctPositions]
  );

  return (
    <ExerciseLayout
      title="Place notes on a fret"
      prompt={<>Place all <strong>{noteName}</strong> notes on fret {fret}</>}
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
        highlightAreas={highlightAreas}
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
