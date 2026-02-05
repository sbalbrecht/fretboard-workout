import { useRef, useState, useMemo, useCallback } from "react";
import { Fretboard } from "../components/Fretboard";
import {
  INTERVALS,
  getNoteAtFret,
  getIntervalNote,
  findNotePositions,
} from "../utils/music";

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const INTERVAL_KEYS = Object.keys(INTERVALS);

function generateExercise(fretMin, fretMax, fretCount) {
  for (let attempt = 0; attempt < 100; attempt++) {
    const string = getRandomInt(1, 6);
    const fret = getRandomInt(fretMin, fretMax);
    const intervalKey = INTERVAL_KEYS[getRandomInt(0, INTERVAL_KEYS.length - 1)];
    const direction = Math.random() < 0.5 ? "ascending" : "descending";

    const root = getNoteAtFret(string, fret);
    const target = getIntervalNote(root.note, root.octave, intervalKey, direction);

    const searchMin = Math.max(0, fret - 4);
    const searchMax = Math.min(fretCount, fret + 4);
    const correctPositions = findNotePositions(
      target.note, target.octave, searchMin, searchMax
    ).filter((p) => !(p.string === string && p.fret === fret));

    if (correctPositions.length > 0) {
      return {
        rootPosition: { string, fret },
        intervalKey,
        direction,
      };
    }
  }
  return {
    rootPosition: { string: 6, fret: 5 },
    intervalKey: "P5",
    direction: "ascending",
  };
}

export default function IntervalExercise() {
  const fretboardRef = useRef(null);
  const fretCount = 16;

  const [fretMin, setFretMin] = useState(3);
  const [fretMax, setFretMax] = useState(12);
  const [exercise, setExercise] = useState(() =>
    generateExercise(3, 12, fretCount)
  );
  const [placedNotes, setPlacedNotes] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [hoveredNote, setHoveredNote] = useState(null);

  const { rootPosition, intervalKey, direction } = exercise;

  const root = useMemo(
    () => getNoteAtFret(rootPosition.string, rootPosition.fret),
    [rootPosition]
  );

  const target = useMemo(
    () => getIntervalNote(root.note, root.octave, intervalKey, direction),
    [root, intervalKey, direction]
  );

  const correctPositions = useMemo(() => {
    const searchMin = Math.max(0, rootPosition.fret - 4);
    const searchMax = Math.min(fretCount, rootPosition.fret + 4);
    return findNotePositions(
      target.note, target.octave, searchMin, searchMax
    ).filter(
      (p) => !(p.string === rootPosition.string && p.fret === rootPosition.fret)
    );
  }, [target, rootPosition, fretCount]);

  const equalsNote = (p, q) => p?.fret === q?.fret && p?.string === q?.string;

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
      text: root.note,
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
  }, [submitted, rootPosition, root, placedNotes, correctPositions]);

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

      const placedNote = placedNotes.find((p) => equalsNote(p, pos));
      if (placedNote) {
        const updatedNotes = placedNotes.filter((p) => !equalsNote(p, pos));
        const newNote = { ...pos, isPreview: true };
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
    setExercise(generateExercise(fretMin, fretMax, fretCount));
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

  const fretboardOptions = useMemo(
    () => ({
      fretCount,
      showFretNumbers: true,
      dotFill: ({ isPreview, isRemovable, isPermanent, isRevealed, isCorrect, isWrong, isMissed }) => {
        if (isPermanent) return isRevealed ? "white" : "#222";
        if (isCorrect) return "limegreen";
        if (isWrong) return "tomato";
        if (isMissed) return "orange";
        if (isPreview) return "lightgreen";
        if (isRemovable) return "red";
        return "DeepSkyBlue";
      },
      dotStrokeColor: ({ isPreview, isRemovable, isPermanent, isCorrect, isWrong, isMissed }) => {
        if (isPermanent) return "#222";
        if (isCorrect) return "green";
        if (isWrong) return "darkred";
        if (isMissed) return "darkorange";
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

  const intervalName = INTERVALS[intervalKey].name;
  const prompt = `Find the ${direction} ${intervalName}`;

  return (
    <div style={{ padding: "20px", maxWidth: "1000px", margin: "auto" }}>
      <h1>Interval Exercise</h1>
      <p style={{ fontSize: "1.2em", marginBottom: "16px" }}>{prompt}</p>

      <Fretboard
        ref={fretboardRef}
        options={fretboardOptions}
        permanentNotes={permanentNotes}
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
        <label>
          Fret range:{" "}
          <input
            type="number"
            min={0}
            max={fretMax}
            value={fretMin}
            onChange={(e) => setFretMin(Number(e.target.value))}
            style={{ width: "50px" }}
          />{" "}
          to{" "}
          <input
            type="number"
            min={fretMin}
            max={fretCount}
            value={fretMax}
            onChange={(e) => setFretMax(Number(e.target.value))}
            style={{ width: "50px" }}
          />
        </label>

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
