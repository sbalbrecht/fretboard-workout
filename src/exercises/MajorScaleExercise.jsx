import { useRef, useState, useMemo, useCallback } from "react";
import { Fretboard } from "../components/Fretboard";
import ExerciseLayout from "../components/ExerciseLayout";
import { getNoteAtFret, getRandomInt, equalsNote } from "../utils/music";

const MAJOR_SCALE_SEMITONES = [2, 4, 5, 7, 9, 11, 12];

function generateExercise() {
  const string = getRandomInt(1, 6);
  const fret = getRandomInt(0, 4);
  const { note: rootNote } = getNoteAtFret(string, fret);

  const correctPositions = MAJOR_SCALE_SEMITONES.map((offset) => ({
    string,
    fret: fret + offset,
  }));

  return {
    rootPosition: { string, fret },
    rootNote,
    correctPositions,
  };
}

export default function MajorScaleExercise() {
  const fretCount = 16;
  const fretboardRef = useRef(null);

  const [exercise, setExercise] = useState(() => generateExercise());
  const [placedNotes, setPlacedNotes] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [hoveredNote, setHoveredNote] = useState(null);

  const { rootPosition, rootNote, correctPositions } = exercise;

  const permanentNotes = useMemo(() => {
    if (!submitted) {
      return [{
        string: rootPosition.string,
        fret: rootPosition.fret,
        text: rootNote,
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
      if (note.string !== rootPosition.string) {
        fretboardRef.current?.setDots(placedNotes);
        setHoveredNote(null);
        return;
      }
      if (equalsNote(rootPosition, note)) {
        fretboardRef.current?.setDots(placedNotes);
        setHoveredNote(null);
        return;
      }
      if (equalsNote(hoveredNote, note)) return;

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
      if (pos.string !== rootPosition.string) return;
      if (equalsNote(rootPosition, pos)) return;

      if (placedNotes.find((p) => equalsNote(p, pos))) {
        const newNote = { ...pos, isPreview: true };
        const updatedNotes = placedNotes.filter((p) => !equalsNote(p, pos));
        fretboardRef.current?.setDots([...updatedNotes, newNote]);
        setPlacedNotes(updatedNotes);
        setHoveredNote(newNote);
      } else {
        const newNote = { ...pos };
        const newHoveredNote = { ...pos, isRemovable: true };
        fretboardRef.current?.addDots([newNote, newHoveredNote]);
        setPlacedNotes((prev) => [...prev, newNote]);
        setHoveredNote(newHoveredNote);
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

  return (
    <ExerciseLayout
      title="Find the major scale on a string"
      prompt={<>Place the <strong>{rootNote} major</strong> scale going up on <strong>string {rootPosition.string}</strong></>}
      feedback={feedbackMessage}
      controls={
        <>
          <button onClick={handleClear} disabled={submitted}>
            Clear
          </button>
          <button onClick={handleSubmit} disabled={submitted}>
            Submit
          </button>
          <button onClick={handleNew}>New</button>
        </>
      }
    >
      <Fretboard
        ref={fretboardRef}
        options={fretboardOptions}
        permanentNotes={permanentNotes}
        onClick={onClick}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
      />
    </ExerciseLayout>
  );
}
