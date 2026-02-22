import { useCallback, useMemo, useState } from 'react';

import ExerciseLayout from '../components/ExerciseLayout';
import { Fretboard } from '../components/Fretboard';
import { computePlacementFeedback } from '../utils/feedback';
import {
  absoluteSemitone,
  COMPOUND_INTERVALS,
  equalsNote,
  findNaturalPositions,
  findReachablePositions,
  getNoteAtFret,
  getRandomInt,
  MAX_FRET,
  noteFromAbsolute,
  QUALITY_OFFSETS,
} from '../utils/music';

const QUALITY_LABELS = { 'b': '\u266D', '#': '\u266F' };

function formatIntervalLabel(degree, quality) {
  const prefix = QUALITY_LABELS[quality] || '';
  return `${prefix}${degree}`;
}

function generateExercise() {
  const string = getRandomInt(1, 6);
  const fret = getRandomInt(0, MAX_FRET);
  const root = getNoteAtFret(string, fret);
  const rootAbs = absoluteSemitone(root.note, root.octave);
  const rootPos = { string, fret };

  const candidates = [];

  for (const interval of COMPOUND_INTERVALS) {
    for (const q of QUALITY_OFFSETS) {
      if (interval.degree === 15 && q.offset !== 0) continue;
      if (interval.degree === 14 && q.offset === 1) continue;

      const compoundAbs = rootAbs + interval.semitones + q.offset;
      const simpleAbs = compoundAbs - 12;

      const compound = noteFromAbsolute(compoundAbs);
      const simple = noteFromAbsolute(simpleAbs);

      const compoundPositions = findNaturalPositions(compound.note, compound.octave, rootPos, 0, MAX_FRET);
      if (compoundPositions.length === 0) continue;

      const allFrets = [fret, ...compoundPositions.map(p => p.fret)];
      const simplePositions = findReachablePositions(
        simple.note, simple.octave, rootPos, Math.min(...allFrets), Math.max(...allFrets)
      );

      if (simplePositions.length > 0) {
        candidates.push({
          degree: interval.degree,
          quality: q.value,
          simplePositions,
          compoundPositions,
        });
      }
    }
  }

  if (candidates.length === 0) return generateExercise();

  const pick = candidates[getRandomInt(0, candidates.length - 1)];

  return {
    rootPosition: rootPos,
    rootNote: root.note,
    degree: pick.degree,
    quality: pick.quality,
    simplePositions: pick.simplePositions,
    compoundPositions: pick.compoundPositions,
  };
}

export default function PlaceCompoundIntervalExercise() {
  const [exercise, setExercise] = useState(() => generateExercise());
  const [placedNotes, setPlacedNotes] = useState([]);
  const [submitted, setSubmitted] = useState(false);

  const { rootPosition, rootNote, degree, quality, simplePositions, compoundPositions } = exercise;
  const correctPositions = useMemo(
    () => [...simplePositions, ...compoundPositions],
    [simplePositions, compoundPositions]
  );

  const canPlace = useCallback(
    (pos) => !equalsNote(rootPosition, pos),
    [rootPosition]
  );

  const { feedbackDots, message: feedbackMessage } = useMemo(
    () => submitted ? computePlacementFeedback(placedNotes, correctPositions) : { feedbackDots: [], message: null },
    [submitted, placedNotes, correctPositions]
  );

  const fixedDots = useMemo(() => [
    { ...rootPosition, variant: 'fixed', ...(submitted && { text: rootNote, isRevealed: true }) },
    ...feedbackDots,
  ], [rootPosition, submitted, rootNote, feedbackDots]);

  const fretWindow = useMemo(
    () => ({ dots: [rootPosition, ...correctPositions] }),
    [rootPosition, correctPositions]
  );

  const intervalLabel = formatIntervalLabel(degree, quality);

  return (
    <ExerciseLayout
      title="Place compound intervals"
      prompt={<div className="content">
        <p>Place each possible compound interval <strong>{intervalLabel}</strong> within reach of the given note.</p>
        <p>Place the simple interval first, then its octave.</p>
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
