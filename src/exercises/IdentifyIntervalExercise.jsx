import { useState, useMemo } from "react";
import { Fretboard } from "../components/Fretboard";
import ExerciseLayout from "../components/ExerciseLayout";
import FretRangeControl from "../components/FretRangeControl";
import { NOTES, getNoteAtFret, getRandomInt } from "../utils/music";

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

function generateExercise(fretMin, fretMax, fretCount) {
  const MAX_FRET_DISTANCE = 4;
  const string1 = getRandomInt(1, 6);
  const fret1 = getRandomInt(fretMin, fretMax);
  const note1 = getNoteAtFret(string1, fret1);
  const abs1 = absoluteSemitone(note1.note, note1.octave);

  const candidates = [];

  for (const interval of INTERVAL_OPTIONS) {
    const targetAbs = abs1 + interval.semitones;

    for (let s2 = 1; s2 <= 6; s2++) {
      const open2 = getNoteAtFret(s2, 0);
      const openAbs2 = absoluteSemitone(open2.note, open2.octave);
      const f2 = targetAbs - openAbs2;
      if (f2 < 0 || f2 > fretCount) continue;
      if (Math.abs(f2 - fret1) > MAX_FRET_DISTANCE) continue;
      if (s2 === string1 && f2 === fret1) continue;
      candidates.push({ interval, string: s2, fret: f2 });
    }
  }

  const pick = candidates[getRandomInt(0, candidates.length - 1)];

  return {
    note1: { string: string1, fret: fret1 },
    note2: { string: pick.string, fret: pick.fret },
    answer: pick.interval.label,
  };
}

export default function IdentifyIntervalExercise() {
  const fretCount = 16;

  const [fretMin, setFretMin] = useState(0);
  const [fretMax, setFretMax] = useState(12);
  const [exercise, setExercise] = useState(() => generateExercise(0, 12, fretCount));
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
      : `Wrong — it was a ${answer}`
    : null;

  const getButtonStyle = (label) => {
    const base = {
      padding: "6px 10px",
      minWidth: "40px",
      borderRadius: "4px",
      cursor: submitted ? "default" : "pointer",
      fontWeight: "normal",
      fontSize: "0.9em",
    };

    if (submitted) {
      const isCorrectChoice = label === answer;
      const isUserSelection = label === userAnswer;
      const userWasCorrect = userAnswer === answer;

      if (isCorrectChoice && isUserSelection) {
        return { ...base, backgroundColor: "limegreen", color: "white", border: "2px solid green", fontWeight: "bold" };
      }
      if (isUserSelection && !userWasCorrect) {
        return { ...base, backgroundColor: "tomato", color: "white", border: "2px solid darkred", fontWeight: "bold" };
      }
      if (isCorrectChoice && !userWasCorrect) {
        return { ...base, backgroundColor: "limegreen", color: "white", border: "2px solid green", fontWeight: "bold" };
      }
      return { ...base, backgroundColor: "#f0f0f0", color: "#aaa", border: "1px solid #ddd" };
    }

    if (label === userAnswer) {
      return { ...base, backgroundColor: "DeepSkyBlue", color: "white", border: "2px solid RoyalBlue", fontWeight: "bold" };
    }

    return { ...base, backgroundColor: "#f0f0f0", color: "#333", border: "1px solid #ccc" };
  };

  return (
    <ExerciseLayout
      title="Identify the interval"
      prompt={<>Identify the interval between the two notes by using the major scale counting method.</>}
      feedback={feedbackMessage}
      settings={
        <FretRangeControl
          min={fretMin}
          max={fretMax}
          fretCount={fretCount}
          onMinChange={setFretMin}
          onMaxChange={setFretMax}
        />
      }
      controls={
        <button onClick={handleNew}>New</button>
      }
    >
      <Fretboard options={fretboardOptions} permanentNotes={permanentNotes} />

      <div
        style={{
          marginTop: "16px",
          display: "flex",
          alignItems: "center",
          gap: "6px",
          flexWrap: "wrap",
        }}
      >
        <span style={{ fontWeight: "bold", marginRight: "4px" }}>Interval:</span>
        {INTERVAL_OPTIONS.map(({ label }) => (
          <button
            key={label}
            onClick={() => !submitted && handleAnswer(label)}
            disabled={submitted}
            style={getButtonStyle(label)}
          >
            {label}
          </button>
        ))}
      </div>
    </ExerciseLayout>
  );
}
