import { useRef, useState, useMemo, useCallback } from "react";
import { Fretboard } from "../components/Fretboard";
import ExerciseLayout from "../components/ExerciseLayout";
import { NOTES, getNoteAtFret, getRandomInt, equalsNote } from "../utils/music";
import { canHover } from "../utils/device";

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

function absoluteSemitone(note, octave) {
  return octave * 12 + NOTES.indexOf(note);
}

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
  const fretboardRef = useRef(null);

  const [exercise, setExercise] = useState(() => generateExercise());
  const [placedNotes, setPlacedNotes] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [hoveredNote, setHoveredNote] = useState(null);

  const { rootPosition, rootNote, interval, direction, correctPositions } = exercise;

  const permanentNotes = useMemo(() => {
    if (!submitted) {
      return [{
        string: rootPosition.string,
        fret: rootPosition.fret,
        isPermanent: true,
      }];
    }

    const rootDot = {
      string: rootPosition.string,
      fret: rootPosition.fret,
      text: rootNote,
      isPermanent: true,
      isRevealed: true,
    };

    const feedbackDots = [];

    for (const note of placedNotes) {
      const isCorrect = correctPositions.some((c) => equalsNote(c, note));
      feedbackDots.push({
        ...note,
        text: getNoteAtFret(note.string, note.fret).note,
        isCorrect,
        isWrong: !isCorrect,
      });
    }

    for (const pos of correctPositions) {
      const wasPlaced = placedNotes.some((p) => equalsNote(p, pos));
      if (!wasPlaced) {
        feedbackDots.push({
          ...pos,
          text: getNoteAtFret(pos.string, pos.fret).note,
          isMissed: true,
        });
      }
    }

    return [rootDot, ...feedbackDots];
  }, [submitted, rootPosition, rootNote, placedNotes, correctPositions]);

  const onMouseMove = useCallback(
    (note) => {
      if (submitted) return;
      if (equalsNote(hoveredNote, note)) return;
      if (equalsNote(rootPosition, note)) {
        fretboardRef.current?.setDots(placedNotes);
        setHoveredNote(null);
        return;
      }

      const isPlacedNote = placedNotes.some((p) => equalsNote(p, note));
      const newHoveredNote = {
        fret: note.fret,
        string: note.string,
        isRemovable: isPlacedNote,
        isPreview: !isPlacedNote,
      };
      fretboardRef.current?.setDots([...placedNotes, newHoveredNote]);
      setHoveredNote(newHoveredNote);
    },
    [submitted, hoveredNote, rootPosition, placedNotes]
  );

  const onMouseLeave = useCallback(() => {
    if (submitted) return;
    fretboardRef.current?.setDots(placedNotes);
    setHoveredNote(null);
  }, [submitted, placedNotes]);

  const onClick = useCallback(
    (pos) => {
      if (submitted) return;
      if (equalsNote(rootPosition, pos)) return;

      if (placedNotes.find((p) => equalsNote(p, pos))) {
        const updatedNotes = placedNotes.filter((p) => !equalsNote(p, pos));
        if (canHover) {
          const previewNote = { ...pos, isPreview: true };
          fretboardRef.current?.setDots([...updatedNotes, previewNote]);
          setHoveredNote(previewNote);
        } else {
          fretboardRef.current?.setDots(updatedNotes);
        }
        setPlacedNotes(updatedNotes);
      } else {
        const newNote = { ...pos };
        if (canHover) {
          const hoverNote = { ...pos, isRemovable: true };
          fretboardRef.current?.addDots([newNote, hoverNote]);
          setHoveredNote(hoverNote);
        } else {
          fretboardRef.current?.addDots([newNote]);
        }
        setPlacedNotes((prev) => [...prev, newNote]);
      }
    },
    [submitted, rootPosition, placedNotes]
  );

  const handleClear = () => {
    fretboardRef.current?.clear();
    setPlacedNotes([]);
    setHoveredNote(null);
  };

  const handleSubmit = () => {
    if (placedNotes.length === 0) return;
    fretboardRef.current?.clear();
    setHoveredNote(null);
    setSubmitted(true);
  };

  const handleNew = () => {
    fretboardRef.current?.clear();
    setPlacedNotes([]);
    setHoveredNote(null);
    setSubmitted(false);
    setExercise(generateExercise());
  };

  const feedbackMessage = useMemo(() => {
    if (!submitted) return null;
    const correctCount = placedNotes.filter((p) =>
      correctPositions.some((c) => equalsNote(c, p))
    ).length;
    const wrongCount = placedNotes.length - correctCount;
    const missedCount = correctPositions.filter(
      (c) => !placedNotes.some((p) => equalsNote(p, c))
    ).length;

    if (wrongCount === 0 && missedCount === 0) return "All correct!";
    const parts = [];
    if (correctCount > 0) parts.push(`${correctCount} correct`);
    if (wrongCount > 0) parts.push(`${wrongCount} wrong`);
    if (missedCount > 0) parts.push(`${missedCount} missed`);
    return parts.join(", ");
  }, [submitted, placedNotes, correctPositions]);

  const fretWindow = useMemo(
    () => ({ dots: [rootPosition, ...correctPositions] }),
    [rootPosition, correctPositions]
  );

  return (
    <ExerciseLayout
      title="Place major and perfect intervals"
      prompt={<>Place each possible way to play the <strong>{direction ? `${direction} ` : ""}{interval.label}</strong> from the starting note.</>}
      feedback={feedbackMessage}
      onNew={handleNew}
      onSubmit={handleSubmit}
      controls={
        <button className="button" onClick={handleClear} disabled={submitted || !placedNotes.length}>Clear</button>
      }
    >
      <Fretboard
        ref={fretboardRef}
        permanentNotes={permanentNotes}
        fretWindow={fretWindow}
        onClick={onClick}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
      />
    </ExerciseLayout>
  );
}
