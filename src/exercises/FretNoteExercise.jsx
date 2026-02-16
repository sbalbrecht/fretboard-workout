import { useRef, useState, useMemo, useCallback } from "react";
import { Fretboard } from "../components/Fretboard";
import ExerciseLayout from "../components/ExerciseLayout";
import { getNoteAtFret, getRandomInt, equalsNote } from "../utils/music";
import { canHover } from "../utils/device";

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

export default function FretNoteExercise() {
  const fretboardRef = useRef(null);

  const [exercise, setExercise] = useState(() => generateExercise());
  const [placedNotes, setPlacedNotes] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [hoveredNote, setHoveredNote] = useState(null);

  const { fret, noteName, correctPositions } = exercise;

  const highlightAreas = useMemo(
    () => [[{ string: 1, fret }, { string: 6, fret }]],
    [fret]
  );

  const permanentNotes = useMemo(() => {
    if (!submitted) return [];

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

    return feedbackDots;
  }, [submitted, placedNotes, correctPositions]);

  const onMouseMove = useCallback(
    (note) => {
      if (submitted) return;
      if (note.fret !== fret) {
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
    [submitted, hoveredNote, fret, placedNotes]
  );

  const onMouseLeave = useCallback(() => {
    if (submitted) return;
    fretboardRef.current?.setDots(placedNotes);
    setHoveredNote(null);
  }, [submitted, placedNotes]);

  const onClick = useCallback(
    (pos) => {
      if (submitted) return;
      if (pos.fret !== fret) return;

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
    [submitted, fret, placedNotes]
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
    () => ({ dots: correctPositions }),
    [correctPositions]
  );

  return (
    <ExerciseLayout
      title="Find notes on a fret"
      prompt={<>Find all <strong>{noteName}</strong> notes on fret {fret}</>}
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
        highlightAreas={highlightAreas}
        fretWindow={fretWindow}
        onClick={onClick}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
      />
    </ExerciseLayout>
  );
}
