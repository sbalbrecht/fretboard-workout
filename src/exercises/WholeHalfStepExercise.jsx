import { useState, useMemo } from "react";
import { Fretboard } from "../components/Fretboard";
import ExerciseLayout from "../components/ExerciseLayout";
import FretRangeControl from "../components/FretRangeControl";
import ChoiceButtonGroup from "../components/ChoiceButtonGroup";
import { NOTES, getNoteAtFret, getRandomInt } from "../utils/music";

const stepOptions = [
  { value: "whole", label: "Whole" },
  { value: "half", label: "Half" },
];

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

  const [fretMin, setFretMin] = useState(0);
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
      dotText: (dot) => dot.text || "",
      dotTextSize: 12,
      width: 960,
    }),
    [fretCount]
  );

  const handleSubmit = () => {
    if (!userAnswer) return;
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
    <ExerciseLayout
      title="Identify whole and half steps"
      prompt={<>Is this a <strong>Whole</strong> step or a <strong>Half</strong> step?</>}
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
        <>
          <button className="button" onClick={handleNew}>New</button>
          <button className="button is-primary" onClick={handleSubmit} disabled={submitted || !userAnswer}>
            Submit
          </button>
        </>
      }
    >
      <Fretboard options={fretboardOptions} permanentNotes={permanentNotes} />

      <div className="mt-4 is-flex is-align-items-center">
        <span className="mr-1 has-text-weight-bold">Step:</span>
        <ChoiceButtonGroup
          options={stepOptions}
          selected={userAnswer}
          answer={answer}
          submitted={submitted}
          onSelect={setUserAnswer}
        />
      </div>
    </ExerciseLayout>
  );
}
