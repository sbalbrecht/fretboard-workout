import { useRef, useState, useMemo, useCallback } from "react";
import { Fretboard } from "../components/Fretboard";
import { NOTES, getNoteAtFret } from "../utils/music";

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function absoluteSemitone(note, octave) {
  return octave * 12 + NOTES.indexOf(note);
}

function generateExercise(fretMin, fretMax, fretCount) {
  const MAX_FRET_DISTANCE = 5;
  const string1 = getRandomInt(1, 6);
  const fret1 = getRandomInt(fretMin, fretMax);
  const isWhole = Math.random() < 0.5;
  const semitones = isWhole ? 2 : 1;
  const stepName = isWhole ? "whole" : "half";

  const note1 = getNoteAtFret(string1, fret1);
  const abs1 = absoluteSemitone(note1.note, note1.octave);

  const candidates = [];

  for (const direction of ["up", "down"]) {
    const targetAbs = direction === "up" ? abs1 + semitones : abs1 - semitones;

    // Same string
    const sameFret = direction === "up" ? fret1 + semitones : fret1 - semitones;
    if (sameFret >= 0 && sameFret <= fretCount) {
      candidates.push({ string: string1, fret: sameFret, isSameString: true, direction });
    }

    // Adjacent strings
    for (const s2 of [string1 - 1, string1 + 1]) {
      if (s2 < 1 || s2 > 6) continue;
      const open2 = getNoteAtFret(s2, 0);
      const openAbs2 = absoluteSemitone(open2.note, open2.octave);
      const f2 = targetAbs - openAbs2;
      if (f2 >= 0 && f2 <= fretCount && Math.abs(f2 - fret1) <= MAX_FRET_DISTANCE) {
        candidates.push({ string: s2, fret: f2, isSameString: false, direction });
      }
    }
  }

  const pick = candidates[getRandomInt(0, candidates.length - 1)];
  const targetNote = getNoteAtFret(pick.string, pick.fret);

  return {
    startPosition: { string: string1, fret: fret1 },
    targetString: pick.string,
    targetFret: pick.fret,
    targetNoteName: targetNote.note,
    stepName,
    direction: pick.direction,
    stringLabel: pick.isSameString ? "the same string" : `string ${pick.string}`,
  };
}

export default function PlaceStepExercise() {
  const fretCount = 16;
  const fretboardRef = useRef(null);

  const [fretMin, setFretMin] = useState(1);
  const [fretMax, setFretMax] = useState(12);
  const [exercise, setExercise] = useState(() => generateExercise(1, 12, fretCount));
  const [placedNote, setPlacedNote] = useState(null);
  const [selectedNote, setSelectedNote] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [hoveredNote, setHoveredNote] = useState(null);

  const { startPosition, targetString, targetFret, targetNoteName, stepName, direction, stringLabel } = exercise;

  const equalsNote = (p, q) => p?.fret === q?.fret && p?.string === q?.string;

  const permanentNotes = useMemo(() => {
    const startDot = {
      string: startPosition.string,
      fret: startPosition.fret,
      isPermanent: true,
    };

    if (!submitted) return [startDot];

    const startNoteInfo = getNoteAtFret(startPosition.string, startPosition.fret);
    const revealedStart = {
      ...startDot,
      text: startNoteInfo.note,
      isRevealed: true,
    };

    const feedbackDots = [revealedStart];

    if (placedNote) {
      const isPositionCorrect = placedNote.fret === targetFret;
      feedbackDots.push({
        ...placedNote,
        text: getNoteAtFret(placedNote.string, placedNote.fret).note,
        isCorrect: isPositionCorrect,
        isWrong: !isPositionCorrect,
      });
    }

    // Show missed position if wrong or not placed
    if (!placedNote || placedNote.fret !== targetFret) {
      feedbackDots.push({
        string: targetString,
        fret: targetFret,
        text: targetNoteName,
        isMissed: true,
      });
    }

    return feedbackDots;
  }, [submitted, startPosition, placedNote, targetFret, targetString, targetNoteName]);

  const onMouseMove = useCallback(
    (note) => {
      if (submitted) return;
      if (note.string !== targetString) {
        const dots = placedNote ? [placedNote] : [];
        fretboardRef.current?.setDots(dots);
        setHoveredNote(null);
        return;
      }
      if (equalsNote(startPosition, note)) {
        const dots = placedNote ? [placedNote] : [];
        fretboardRef.current?.setDots(dots);
        setHoveredNote(null);
        return;
      }
      if (equalsNote(hoveredNote, note)) return;

      const isPlaced = placedNote && equalsNote(placedNote, note);
      const newHoveredNote = {
        fret: note.fret,
        string: note.string,
        isRemovable: isPlaced,
        isPreview: !isPlaced,
      };
      const dots = [];
      if (placedNote && !isPlaced) dots.push(placedNote);
      dots.push(newHoveredNote);
      fretboardRef.current?.setDots(dots);
      setHoveredNote(newHoveredNote);
    },
    [submitted, hoveredNote, targetString, startPosition, placedNote]
  );

  const onMouseLeave = useCallback(() => {
    if (submitted) return;
    const dots = placedNote ? [placedNote] : [];
    fretboardRef.current?.setDots(dots);
    setHoveredNote(null);
  }, [submitted, placedNote]);

  const onClick = useCallback(
    (pos) => {
      if (submitted) return;
      if (pos.string !== targetString) return;
      if (equalsNote(startPosition, pos)) return;

      if (placedNote && equalsNote(placedNote, pos)) {
        // Remove
        const newHoveredNote = { ...pos, isPreview: true };
        fretboardRef.current?.setDots([newHoveredNote]);
        setPlacedNote(null);
        setHoveredNote(newHoveredNote);
      } else {
        // Place (replacing any existing)
        const newNote = { ...pos };
        const newHoveredNote = { ...pos, isRemovable: true };
        fretboardRef.current?.setDots([newNote, newHoveredNote]);
        setPlacedNote(newNote);
        setHoveredNote(newHoveredNote);
      }
    },
    [submitted, targetString, startPosition, placedNote]
  );

  const handleClear = () => {
    fretboardRef.current?.clear();
    setPlacedNote(null);
    setSelectedNote(null);
    setHoveredNote(null);
  };

  const handleSubmit = () => {
    if (!placedNote || !selectedNote) return;
    fretboardRef.current?.clear();
    setHoveredNote(null);
    setSubmitted(true);
  };

  const handleNew = () => {
    fretboardRef.current?.clear();
    setPlacedNote(null);
    setSelectedNote(null);
    setHoveredNote(null);
    setSubmitted(false);
    setExercise(generateExercise(fretMin, fretMax, fretCount));
  };

  const feedbackMessage = useMemo(() => {
    if (!submitted) return null;

    const positionCorrect = placedNote && placedNote.fret === targetFret;
    const noteCorrect = selectedNote === targetNoteName;

    if (positionCorrect && noteCorrect) return "Correct!";

    const parts = [];
    if (!positionCorrect) parts.push(`wrong position — the correct fret was ${targetFret}`);
    if (!noteCorrect) parts.push(`wrong note name — it was ${targetNoteName}`);
    return parts.map((p, i) => (i === 0 ? p.charAt(0).toUpperCase() + p.slice(1) : p)).join("; ");
  }, [submitted, placedNote, targetFret, selectedNote, targetNoteName]);

  const fretboardOptions = useMemo(
    () => ({
      fretCount,
      showFretNumbers: true,
      dotFill: ({ isPermanent, isRevealed, isPreview, isRemovable, isCorrect, isWrong, isMissed }) => {
        if (isPermanent) return isRevealed ? "white" : "#222";
        if (isCorrect) return "limegreen";
        if (isWrong) return "tomato";
        if (isMissed) return "orange";
        if (isPreview) return "lightgreen";
        if (isRemovable) return "red";
        return "DeepSkyBlue";
      },
      dotStrokeColor: ({ isPermanent, isPreview, isRemovable, isCorrect, isWrong, isMissed }) => {
        if (isPermanent) return "#222";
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

  const getNoteButtonStyle = (note) => {
    const base = {
      padding: "6px 10px",
      minWidth: "40px",
      borderRadius: "4px",
      cursor: submitted ? "default" : "pointer",
      fontWeight: "normal",
      fontSize: "0.9em",
    };

    if (submitted) {
      const isCorrectNote = note === targetNoteName;
      const isUserSelection = note === selectedNote;
      const userWasCorrect = selectedNote === targetNoteName;

      if (isCorrectNote && isUserSelection) {
        return { ...base, backgroundColor: "limegreen", color: "white", border: "2px solid green", fontWeight: "bold" };
      }
      if (isUserSelection && !userWasCorrect) {
        return { ...base, backgroundColor: "tomato", color: "white", border: "2px solid darkred", fontWeight: "bold" };
      }
      if (isCorrectNote && !userWasCorrect) {
        return { ...base, backgroundColor: "limegreen", color: "white", border: "2px solid green", fontWeight: "bold" };
      }
      return { ...base, backgroundColor: "#f0f0f0", color: "#aaa", border: "1px solid #ddd" };
    }

    if (note === selectedNote) {
      return { ...base, backgroundColor: "DeepSkyBlue", color: "white", border: "2px solid RoyalBlue", fontWeight: "bold" };
    }

    return { ...base, backgroundColor: "#f0f0f0", color: "#333", border: "1px solid #ccc" };
  };

  return (
    <div style={{ padding: "20px", maxWidth: "1000px", margin: "auto" }}>
      <h1>Place whole and half steps</h1>
      <p style={{ fontSize: "1.2em", marginBottom: "16px" }}>
        Place a <strong>{stepName}</strong> step <strong>{direction}</strong> on <strong>{stringLabel}</strong>
      </p>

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
          gap: "6px",
          flexWrap: "wrap",
        }}
      >
        <span style={{ fontWeight: "bold", marginRight: "4px" }}>Note name:</span>
        {NOTES.map((note) => (
          <button
            key={note}
            onClick={() => !submitted && setSelectedNote(note)}
            disabled={submitted}
            style={getNoteButtonStyle(note)}
          >
            {note}
          </button>
        ))}
      </div>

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
            min={1}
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
        <button onClick={handleSubmit} disabled={submitted || !placedNote || !selectedNote}>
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
