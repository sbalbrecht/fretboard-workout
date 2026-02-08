import { useRef, useState, useMemo, useCallback } from "react";
import { Fretboard } from "../components/Fretboard";
import { getNoteAtFret } from "../utils/music";

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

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
  const fretCount = 12;
  const fretboardRef = useRef(null);

  const [exercise, setExercise] = useState(() => generateExercise());
  const [placedNotes, setPlacedNotes] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [hoveredNote, setHoveredNote] = useState(null);

  const { fret, noteName, correctPositions } = exercise;

  const equalsNote = (p, q) => p?.fret === q?.fret && p?.string === q?.string;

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

  const fretboardOptions = useMemo(
    () => ({
      fretCount,
      showFretNumbers: true,
      dotFill: ({ isPreview, isRemovable, isCorrect, isWrong, isMissed }) => {
        if (isCorrect) return "limegreen";
        if (isWrong) return "tomato";
        if (isMissed) return "orange";
        if (isPreview) return "lightgreen";
        if (isRemovable) return "red";
        return "DeepSkyBlue";
      },
      dotStrokeColor: ({ isPreview, isRemovable, isCorrect, isWrong, isMissed }) => {
        if (isCorrect) return "green";
        if (isWrong) return "darkred";
        if (isMissed) return "OrangeRed";
        if (isPreview) return "green";
        if (isRemovable) return "darkred";
        return "RoyalBlue";
      },
      dotText: (dot) => dot.text || "",
      dotTextSize: 12,
      width: 960,
    }),
    [fretCount]
  );

  return (
    <div style={{ padding: "20px", maxWidth: "1000px", margin: "auto" }}>
      <h1>Find notes on a fret</h1>
      <p style={{ fontSize: "1.2em", marginBottom: "16px" }}>
        Find all <strong>{noteName}</strong> notes on fret {fret}
      </p>

      <Fretboard
        ref={fretboardRef}
        options={fretboardOptions}
        permanentNotes={permanentNotes}
        highlightAreas={highlightAreas}
        onClick={onClick}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
      />

      <div
        style={{
          marginTop: "16px",
          display: "flex",
          alignItems: "center",
          gap: "16px",
          flexWrap: "wrap",
        }}
      >
        <button onClick={handleClear} disabled={submitted}>
          Clear
        </button>
        <button onClick={handleSubmit} disabled={submitted}>
          Submit
        </button>
        <button onClick={handleNew}>New</button>
      </div>

      {feedbackMessage && (
        <p style={{ marginTop: "12px", fontSize: "1.1em", fontWeight: "bold" }}>
          {feedbackMessage}
        </p>
      )}
    </div>
  );
}
