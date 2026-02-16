import { useRef, useState, useMemo, useCallback } from "react";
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
import { canHover } from "../utils/device";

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
  const fretboardRef = useRef(null);

  const [exercise, setExercise] = useState(() => generateExercise());
  const [placedNotes, setPlacedNotes] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [hoveredNote, setHoveredNote] = useState(null);

  const { rootPosition, rootNote, intervalKey, direction, correctPositions } = exercise;

  const permanentNotes = useMemo(() => {
    if (!submitted) {
      return [
        {
          string: rootPosition.string,
          fret: rootPosition.fret,
          isPermanent: true,
        },
      ];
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
    pos => {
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

    if (wrongCount === 0 && missedCount === 0) {
      return "All correct!";
    }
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

  const intervalName = INTERVALS[intervalKey].name;

  return (
    <ExerciseLayout
      title="Place augmented and diminished intervals"
      prompt={<>Place each possible <strong>{direction} {intervalName}</strong> within reach of the given note.</>}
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
