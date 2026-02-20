import { useState, useMemo } from "react";
import { Fretboard } from "../components/Fretboard";
import ExerciseLayout from "../components/ExerciseLayout";
import ChoiceButtonGroup from "../components/ChoiceButtonGroup";
import {
  MAX_FRET,
  getNoteAtFret,
  getRandomInt,
  absoluteSemitone,
  noteFromAbsolute,
  findNaturalPositions,
  preferredScaleRoot,
  getMajorScaleNoteNames,
  applyAccidental,
} from "../utils/music";

const COMPOUND_INTERVALS = [
  { degree: 9, simpleDegree: 2, baseSemitones: 14 },
  { degree: 10, simpleDegree: 3, baseSemitones: 16 },
  { degree: 11, simpleDegree: 4, baseSemitones: 17 },
  { degree: 12, simpleDegree: 5, baseSemitones: 19 },
  { degree: 13, simpleDegree: 6, baseSemitones: 21 },
  { degree: 14, simpleDegree: 7, baseSemitones: 23 },
  { degree: 15, simpleDegree: 8, baseSemitones: 24 },
];

const qualityOptions = [
  { value: "b", label: "\u266D" },
  { value: "", label: "\u266E" },
  { value: "#", label: "\u266F" },
];

const degreeOptions = COMPOUND_INTERVALS.map(({ degree }) => ({
  value: String(degree),
  label: String(degree),
}));

const QUALITY_OFFSETS = [
  { value: "b", offset: -1 },
  { value: "", offset: 0 },
  { value: "#", offset: 1 },
];

const QUALITY_LABELS = { "b": "\u266D", "": "\u266E", "#": "\u266F" };

function generateExercise() {
  const rootString = getRandomInt(1, 6);
  const rootFret = getRandomInt(0, MAX_FRET);
  const rootNote = getNoteAtFret(rootString, rootFret);
  const rootAbs = absoluteSemitone(rootNote.note, rootNote.octave);
  const rootPos = { string: rootString, fret: rootFret };
  const rootDisplayName = preferredScaleRoot(rootNote.note);
  const scaleNames = getMajorScaleNoteNames(rootDisplayName);

  const candidates = [];

  for (const interval of COMPOUND_INTERVALS) {
    const scaleNote = scaleNames[(interval.simpleDegree - 1) % 7];

    for (const q of QUALITY_OFFSETS) {
      if (interval.degree === 15 && q.offset !== 0) continue;
      if (interval.degree === 14 && q.offset === 1) continue;

      const targetDisplayName = applyAccidental(scaleNote, q.offset);
      if (targetDisplayName.length > 2) continue;

      const targetAbs = rootAbs + interval.baseSemitones + q.offset;
      const target = noteFromAbsolute(targetAbs);
      const positions = findNaturalPositions(target.note, target.octave, rootPos, 0, MAX_FRET);

      for (const pos of positions) {
        candidates.push({
          degree: String(interval.degree),
          quality: q.value,
          targetDisplayName,
          targetPos: pos,
        });
      }
    }
  }

  if (candidates.length === 0) return generateExercise();

  const pick = candidates[getRandomInt(0, candidates.length - 1)];

  return {
    rootPos,
    rootDisplayName,
    targetPos: pick.targetPos,
    targetDisplayName: pick.targetDisplayName,
    degreeAnswer: pick.degree,
    qualityAnswer: pick.quality,
  };
}

export default function NameCompoundIntervalExercise() {
  const [exercise, setExercise] = useState(() => generateExercise());
  const [submitted, setSubmitted] = useState(false);
  const [selectedDegree, setSelectedDegree] = useState(null);
  const [selectedQuality, setSelectedQuality] = useState(null);

  const { rootPos, rootDisplayName, targetPos, targetDisplayName, degreeAnswer, qualityAnswer } = exercise;
  const isCorrect = selectedDegree === degreeAnswer && selectedQuality === qualityAnswer;

  const permanentNotes = useMemo(() => [
    {
      ...rootPos,
      text: rootDisplayName,
      isPermanent: true,
      isRevealed: true,
      ...(submitted && { isCorrect, isWrong: !isCorrect }),
    },
    {
      ...targetPos,
      text: targetDisplayName,
      isPermanent: true,
      isRevealed: true,
      ...(submitted && { isCorrect, isWrong: !isCorrect }),
    },
  ], [rootPos, rootDisplayName, targetPos, targetDisplayName, submitted, isCorrect]);

  const fretWindow = useMemo(
    () => ({ dots: [rootPos, targetPos] }),
    [rootPos, targetPos]
  );

  const answerLabel = `${QUALITY_LABELS[qualityAnswer]}${degreeAnswer}`;
  const feedbackMessage = submitted
    ? isCorrect
      ? "Correct!"
      : `Wrong \u2014 it was ${answerLabel}`
    : null;

  return (
    <ExerciseLayout
      title="Name the compound interval"
      prompt={<>Identify the <strong>compound interval</strong> between the two notes.</>}
      feedback={feedbackMessage}
      onNew={() => {
        setSubmitted(false);
        setSelectedDegree(null);
        setSelectedQuality(null);
        setExercise(generateExercise());
      }}
      onSubmit={() => {
        if (selectedDegree === null || selectedQuality === null) return;
        setSubmitted(true);
      }}
    >
      <Fretboard permanentNotes={permanentNotes} fretWindow={fretWindow} />

      <div className="field">
        <label className="label">Quality</label>
        <ChoiceButtonGroup
          options={qualityOptions}
          selected={selectedQuality}
          answer={qualityAnswer}
          submitted={submitted}
          onSelect={setSelectedQuality}
        />
      </div>

      <div className="field">
        <label className="label">Degree</label>
        <ChoiceButtonGroup
          options={degreeOptions}
          selected={selectedDegree}
          answer={degreeAnswer}
          submitted={submitted}
          onSelect={setSelectedDegree}
        />
      </div>
    </ExerciseLayout>
  );
}
