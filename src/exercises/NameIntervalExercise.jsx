import { useState } from "react";
import ExerciseLayout from "../components/ExerciseLayout";
import { getRandomInt } from "../utils/music";

const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const LETTER_PITCHES = [0, 2, 4, 5, 7, 9, 11];
const DEGREE_SEMITONES = [0, 2, 4, 5, 7, 9, 11];
const ACCIDENTAL_OPTIONS = [
  { label: "bb", offset: -2 },
  { label: "b", offset: -1 },
  { label: "♮", offset: 0 },
  { label: "#", offset: 1 },
  { label: "𝄪", offset: 2 },
];
const ABBREVIATIONS = [
  { semitones: 0, name: 'Perfect 1st', symbol: '1' },
  { semitones: 1, name: 'Minor 2nd', symbol: '♭2' },
  { semitones: 2, name: 'Major 2nd', symbol: '2' },
  { semitones: 3, name: 'Augmented 2nd', symbol: '♯2' },
  { semitones: 3, name: 'Minor 3rd', symbol: '♭3' },
  { semitones: 4, name: 'Major 3rd', symbol: '3' },
  { semitones: 5, name: 'Perfect 4th', symbol: '4' },
  { semitones: 6, name: 'Augmented 4th', symbol: '♯4' },
  { semitones: 6, name: 'Diminished 5th', symbol: '𝄫5' },
  { semitones: 7, name: 'Perfect 5th', symbol: '5' },
  { semitones: 8, name: 'Augmented 5th', symbol: '♯5' },
  { semitones: 8, name: 'Minor 6th', symbol: '♭6' },
  { semitones: 9, name: 'Major 6th', symbol: '6' },
  { semitones: 9, name: 'Diminished 7th', symbol: '𝄫7' },
  { semitones: 10, name: 'Minor 7th', symbol: '♭7' },
  { semitones: 11, name: 'Major 7th', symbol: '7' },
  { semitones: 12, name: 'Perfect 8th', symbol: '8' },
];

const DEGREE_OPTIONS = [2, 3, 4, 5, 6, 7];

function formatNoteAcc(offset) {
  if (offset === 0) return "";
  if (offset >= 2) return "𝄪";
  if (offset === 1) return "#";
  if (offset === -1) return "b";
  return "bb";
}

function formatIntervalName(degree, offset) {
  const acc = offset === -2 ? "bb" : offset === -1 ? "b" : offset === 1 ? "#" : offset === 2 ? "𝄪" : "";
  return acc + degree;
}

function generateExercise() {
  for (let attempt = 0; attempt < 200; attempt++) {
    const bottomLetterIdx = getRandomInt(0, 6);
    const bottomAcc = getRandomInt(-1, 1);
    const degree = DEGREE_OPTIONS[getRandomInt(0, DEGREE_OPTIONS.length - 1)];

    const isPerfect = degree === 4 || degree === 5;
    const minOffset = isPerfect ? -1 : -2;
    const offset = getRandomInt(minOffset, 1);

    const actualSemitones = DEGREE_SEMITONES[degree - 1] + offset;
    if (actualSemitones < 1 || actualSemitones > 12) continue;

    const topLetterIdx = (bottomLetterIdx + degree - 1) % 7;
    const bottomPitch = (LETTER_PITCHES[bottomLetterIdx] + bottomAcc + 12) % 12;
    const topPitch = (bottomPitch + actualSemitones) % 12;

    let topAcc = ((topPitch - LETTER_PITCHES[topLetterIdx]) % 12 + 12) % 12;
    if (topAcc > 6) topAcc -= 12;
    if (topAcc < -2 || topAcc > 2) continue;

    const bottomNote = LETTERS[bottomLetterIdx] + formatNoteAcc(bottomAcc);
    const topNote = LETTERS[topLetterIdx] + formatNoteAcc(topAcc);

    return { bottomNote, topNote, answerDegree: degree, answerOffset: offset };
  }
  return { bottomNote: "C", topNote: "E", answerDegree: 3, answerOffset: 0 };
}

export default function NameIntervalExercise() {
  const [exercise, setExercise] = useState(() => generateExercise());
  const [selectedDegree, setSelectedDegree] = useState(null);
  const [selectedOffset, setSelectedOffset] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const { bottomNote, topNote, answerDegree, answerOffset } = exercise;
  const degreeCorrect = selectedDegree === answerDegree;
  const offsetCorrect = selectedOffset === answerOffset;
  const isCorrect = degreeCorrect && offsetCorrect;

  const handleSubmit = () => {
    if (selectedDegree === null || selectedOffset === null) return;
    setSubmitted(true);
  };

  const handleNew = () => {
    setSubmitted(false);
    setSelectedDegree(null);
    setSelectedOffset(null);
    setExercise(generateExercise());
  };

  const feedbackMessage = submitted
    ? isCorrect
      ? "Correct!"
      : `Wrong — it was ${formatIntervalName(answerDegree, answerOffset)}`
    : null;

  const getButtonStyle = (isSelected, isCorrectAnswer) => {
    const base = {
      padding: "6px 10px",
      minWidth: "40px",
      borderRadius: "4px",
      cursor: submitted ? "default" : "pointer",
      fontWeight: "normal",
      fontSize: "0.9em",
    };

    if (submitted) {
      if (isCorrectAnswer && isSelected) {
        return { ...base, backgroundColor: "limegreen", color: "white", border: "2px solid green", fontWeight: "bold" };
      }
      if (isSelected) {
        return { ...base, backgroundColor: "tomato", color: "white", border: "2px solid darkred", fontWeight: "bold" };
      }
      if (isCorrectAnswer) {
        return { ...base, backgroundColor: "limegreen", color: "white", border: "2px solid green", fontWeight: "bold" };
      }
      return { ...base, backgroundColor: "#f0f0f0", color: "#aaa", border: "1px solid #ddd" };
    }

    if (isSelected) {
      return { ...base, backgroundColor: "DeepSkyBlue", color: "white", border: "2px solid RoyalBlue", fontWeight: "bold" };
    }

    return { ...base, backgroundColor: "#f0f0f0", color: "#333", border: "1px solid #ccc" };
  };

  return (
    <ExerciseLayout
      title="Name the interval"
      prompt={<>What is the ascending interval from <strong>{bottomNote}</strong> to <strong>{topNote}</strong>?</>}
      feedback={feedbackMessage}
      controls={
        <>
          <button onClick={handleSubmit} disabled={submitted || selectedDegree === null || selectedOffset === null}>
            Submit
          </button>
          <button onClick={handleNew}>New</button>
        </>
      }
    >
      <details style={{ paddingBottom: '2rem' }}>
        <summary style={{ cursor: 'pointer' }}>Interval Quality Abbreviations</summary>
        <table>
          {ABBREVIATIONS.map(abbr => (
            <tr>
              <th style={{ textAlign: 'left' }}>{abbr.name}</th>
              <td style={{ textAlign: 'right', minWidth: '3rem' }}>{abbr.symbol}</td>
            </tr>
          ))}
        </table>
      </details>
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
          <span style={{ fontWeight: "bold", marginRight: "4px" }}>Quality:</span>
          {ACCIDENTAL_OPTIONS.map(({ label, offset }) => (
            <button
              key={offset}
              onClick={() => !submitted && setSelectedOffset(offset)}
              disabled={submitted}
              style={getButtonStyle(selectedOffset === offset, answerOffset === offset)}
            >
              {label}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
          <span style={{ fontWeight: "bold", marginRight: "4px" }}>Degree:</span>
          {DEGREE_OPTIONS.map((deg) => (
            <button
              key={deg}
              onClick={() => !submitted && setSelectedDegree(deg)}
              disabled={submitted}
              style={getButtonStyle(selectedDegree === deg, answerDegree === deg)}
            >
              {deg}
            </button>
          ))}
        </div>
      </div>
    </ExerciseLayout>
  );
}
