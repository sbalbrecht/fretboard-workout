import { useState, useMemo } from "react";
import { Fretboard } from "../components/Fretboard";
import ExerciseLayout from "../components/ExerciseLayout";
import ChoiceButtonGroup from "../components/ChoiceButtonGroup";
import { MAX_FRET, getNoteAtFret, getRandomInt, absoluteSemitone, noteFromAbsolute, findNaturalPositions } from "../utils/music";

const stepOptions = [
  { value: "whole", label: "Whole" },
  { value: "half", label: "Half" },
];

function generateExercise() {
  const string1 = getRandomInt(1, 6);
  const fret1 = getRandomInt(0, MAX_FRET);
  const isWhole = Math.random() < 0.5;
  const semitones = isWhole ? 2 : 1;
  const answer = isWhole ? "whole" : "half";

  const note1 = getNoteAtFret(string1, fret1);
  const abs1 = absoluteSemitone(note1.note, note1.octave);
  const startPos = { string: string1, fret: fret1 };

  const candidates = [];

  const fret2same = fret1 + semitones;
  if (fret2same <= MAX_FRET) {
    candidates.push({ string: string1, fret: fret2same });
  }

  const target = noteFromAbsolute(abs1 + semitones);
  for (const pos of findNaturalPositions(target.note, target.octave, startPos, 0, MAX_FRET)) {
    if (Math.abs(pos.string - string1) === 1) {
      candidates.push(pos);
    }
  }

  if (candidates.length === 0) {
    const fallbackFret = fret1 + semitones <= MAX_FRET ? fret1 + semitones : fret1 - semitones;
    candidates.push({ string: string1, fret: fallbackFret });
  }

  const pick = candidates[getRandomInt(0, candidates.length - 1)];
  return {
    note1: { string: string1, fret: fret1 },
    note2: { string: pick.string, fret: pick.fret },
    answer,
  };
}

export default function IdentifyWholeHalfStepExercise() {
  const [exercise, setExercise] = useState(() => generateExercise());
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

  const fretWindow = useMemo(
    () => ({ dots: [note1, note2] }),
    [note1, note2]
  );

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
      onNew={() => {
        setSubmitted(false);
        setUserAnswer(null);
        setExercise(generateExercise());
      }}
      onSubmit={() => {
        if (!userAnswer) return;
        setSubmitted(true);
      }}
    >
      <Fretboard permanentNotes={permanentNotes} fretWindow={fretWindow} />

      <div className="field">
        <label className="label">Select the step</label>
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
