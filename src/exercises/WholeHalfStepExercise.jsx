import { useState, useMemo } from "react";
import { Fretboard } from "../components/Fretboard";
import { NOTES, getNoteAtFret } from "../utils/music";

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function absoluteSemitone(note, octave) {
  return octave * 12 + NOTES.indexOf(note);
}

function generateExercise(fretMin, fretMax, fretCount) {
  const string1 = getRandomInt(1, 6);
  const fret1 = getRandomInt(fretMin, fretMax);
  const isWhole = Math.random() < 0.5;
  const semitones = isWhole ? 2 : 1;
  const answer = isWhole ? "whole" : "half";

  const note1 = getNoteAtFret(string1, fret1);
  const abs1 = absoluteSemitone(note1.note, note1.octave);

  const candidates = [];

  const fret2same = fret1 + semitones;
  if (fret2same <= fretCount) {
    candidates.push({ string: string1, fret: fret2same });
  }

  for (const s2 of [string1 - 1, string1 + 1]) {
    if (s2 < 1 || s2 > 6) continue;
    const scanMin = Math.max(0, fret1 - 5);
    const scanMax = Math.min(fretCount, fret1 + 5);
    for (let f = scanMin; f <= scanMax; f++) {
      if (s2 === string1 && f === fret1) continue;
      const n2 = getNoteAtFret(s2, f);
      const abs2 = absoluteSemitone(n2.note, n2.octave);
      if (Math.abs(abs2 - abs1) === semitones) {
        candidates.push({ string: s2, fret: f });
      }
    }
  }

  if (candidates.length === 0) {
    const fallbackFret = fret1 + semitones <= fretCount ? fret1 + semitones : fret1 - semitones;
    candidates.push({ string: string1, fret: fallbackFret });
  }

  const pick = candidates[getRandomInt(0, candidates.length - 1)];
  return {
    note1: { string: string1, fret: fret1 },
    note2: { string: pick.string, fret: pick.fret },
    answer,
  };
}

export default function StepExercise() {
  const fretCount = 16;

  const [fretMin, setFretMin] = useState(3);
  const [fretMax, setFretMax] = useState(12);
  const [exercise, setExercise] = useState(() => generateExercise(3, 12, fretCount));
  const [submitted, setSubmitted] = useState(false);
  const [userAnswer, setUserAnswer] = useState(null);

  const { note1, note2, answer } = exercise;

  const isCorrect = userAnswer === answer;

  const permanentNotes = useMemo(() => {
    if (!submitted) {
      return [
        { string: note1.string, fret: note1.fret, isPermanent: true },
        { string: note2.string, fret: note2.fret, isPermanent: true },
      ];
    }

    const n1 = getNoteAtFret(note1.string, note1.fret);
    const n2 = getNoteAtFret(note2.string, note2.fret);

    return [
      {
        string: note1.string,
        fret: note1.fret,
        text: n1.note,
        isPermanent: true,
        isRevealed: true,
        isCorrect,
        isWrong: !isCorrect,
      },
      {
        string: note2.string,
        fret: note2.fret,
        text: n2.note,
        isPermanent: true,
        isRevealed: true,
        isCorrect,
        isWrong: !isCorrect,
      },
    ];
  }, [submitted, note1, note2, isCorrect]);

  const fretboardOptions = useMemo(
    () => ({
      fretCount,
      showFretNumbers: true,
      dotFill: ({ isPermanent, isRevealed, isCorrect, isWrong }) => {
        if (isPermanent && !isRevealed) return "#222";
        if (isCorrect) return "limegreen";
        if (isWrong) return "tomato";
        return "#222";
      },
      dotStrokeColor: ({ isPermanent, isRevealed, isCorrect, isWrong }) => {
        if (isPermanent && !isRevealed) return "#222";
        if (isCorrect) return "green";
        if (isWrong) return "darkred";
        return "#222";
      },
      dotText: (dot) => dot.text || "",
      dotTextSize: 12,
      width: 960,
    }),
    [fretCount]
  );

  const handleAnswer = (choice) => {
    setUserAnswer(choice);
    setSubmitted(true);
  };

  const handleNew = () => {
    setSubmitted(false);
    setUserAnswer(null);
    setExercise(generateExercise(fretMin, fretMax, fretCount));
  };

  const feedbackMessage = submitted
    ? isCorrect
      ? "Correct!"
      : `Wrong — it was a ${answer} step`
    : null;

  return (
    <div style={{ padding: "20px", maxWidth: "1000px", margin: "auto" }}>
      <h1>Identify whole and half steps</h1>
      <p style={{ fontSize: "1.2em", marginBottom: "16px" }}>
        Is this a <span style={{ fontWeight: 'bold' }}>Whole</span> step or a <span style={{ fontWeight: 'bold' }}>half</span> step?
      </p>

      <Fretboard options={fretboardOptions} permanentNotes={permanentNotes} />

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

        <button onClick={() => handleAnswer("whole")} disabled={submitted}>
          W
        </button>
        <button onClick={() => handleAnswer("half")} disabled={submitted}>
          h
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
