import { useState, useMemo, useCallback } from "react";
import { Fretboard } from "../components/Fretboard";
import ExerciseLayout from "../components/ExerciseLayout";
import { NOTES, getNoteAtFret, getRandomInt, equalsNote } from "../utils/music";
import ChoiceButtonGroup from "../components/ChoiceButtonGroup";

const noteOptions = NOTES.map(note => ({ value: note, label: note }));

const FRET_COUNT = 12;

function absoluteSemitone(note, octave) {
  return octave * 12 + NOTES.indexOf(note);
}

function generateExercise() {
  const MAX_FRET_DISTANCE = 5;
  const string1 = getRandomInt(1, 6);
  const fret1 = getRandomInt(0, FRET_COUNT);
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
    if (sameFret >= 0 && sameFret <= FRET_COUNT) {
      candidates.push({ string: string1, fret: sameFret, isSameString: true, direction });
    }

    // Adjacent strings
    for (const s2 of [string1 - 1, string1 + 1]) {
      if (s2 < 1 || s2 > 6) continue;
      const open2 = getNoteAtFret(s2, 0);
      const openAbs2 = absoluteSemitone(open2.note, open2.octave);
      const f2 = targetAbs - openAbs2;
      if (f2 >= 0 && f2 <= FRET_COUNT && Math.abs(f2 - fret1) <= MAX_FRET_DISTANCE) {
        candidates.push({ string: s2, fret: f2, isSameString: false, direction });
      }
    }
  }

  const pick = candidates[getRandomInt(0, candidates.length - 1)];
  const targetNote = getNoteAtFret(pick.string, pick.fret);

  return {
    startPosition: { string: string1, fret: fret1 },
    correctPosition: { string: pick.string, fret: pick.fret },
    targetNoteName: targetNote.note,
    stepName,
    direction: pick.direction,
    stringLabel: pick.isSameString ? "the same string" : `string ${pick.string}`,
  };
}

export default function PlaceStepExercise() {
  const [exercise, setExercise] = useState(() => generateExercise());
  const [placedNotes, setPlacedNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const { startPosition, correctPosition, targetNoteName, stepName, direction, stringLabel } = exercise;

  const canPlace = useCallback(
    (pos) => pos.string === correctPosition.string && !equalsNote(startPosition, pos),
    [correctPosition, startPosition]
  );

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

    const placed = placedNotes[0];
    if (placed) {
      const isPositionCorrect = placed.fret === correctPosition.fret && placed.string === correctPosition.string;
      feedbackDots.push({
        ...placed,
        text: getNoteAtFret(placed.string, placed.fret).note,
        isCorrect: isPositionCorrect,
        isWrong: !isPositionCorrect,
      });
    }

    // Show missed position if wrong or not placed
    if (!placed || placed.fret !== correctPosition.fret || placed.string !== correctPosition.string) {
      feedbackDots.push({
        string: correctPosition.string,
        fret: correctPosition.fret,
        text: targetNoteName,
        isMissed: true,
      });
    }

    return feedbackDots;
  }, [submitted, startPosition, placedNotes, correctPosition, targetNoteName]);

  const handleClear = () => {
    setPlacedNotes([]);
    setSelectedNote(null);
  };

  const handleSubmit = () => {
    if (placedNotes.length === 0 || !selectedNote) return;
    setSubmitted(true);
  };

  const handleNew = () => {
    setPlacedNotes([]);
    setSelectedNote(null);
    setSubmitted(false);
    setExercise(generateExercise());
  };

  const feedbackMessage = useMemo(() => {
    if (!submitted) return null;

    const placed = placedNotes[0];
    const positionCorrect = placed && placed.fret === correctPosition.fret && placed.string === correctPosition.string;
    const noteCorrect = selectedNote === targetNoteName;

    if (positionCorrect && noteCorrect) return "Correct!";

    const parts = [];
    if (!positionCorrect) parts.push(`wrong position — the correct fret was ${correctPosition.fret}`);
    if (!noteCorrect) parts.push(`wrong note name — it was ${targetNoteName}`);
    return parts.map((p, i) => (i === 0 ? p.charAt(0).toUpperCase() + p.slice(1) : p)).join("; ");
  }, [submitted, placedNotes, correctPosition, selectedNote, targetNoteName]);

  const fretWindow = useMemo(
    () => ({ dots: [startPosition, correctPosition] }),
    [startPosition, correctPosition]
  );

  return (
    <ExerciseLayout
      title="Place whole and half steps"
      prompt={<>Place a <strong>{stepName}</strong> step <strong>{direction}</strong> on <strong>{stringLabel}</strong></>}
      feedback={feedbackMessage}
      onNew={handleNew}
      onSubmit={handleSubmit}
      controls={
        <button className="button" onClick={handleClear} disabled={submitted || (placedNotes.length === 0 && !selectedNote)}>Clear</button>
      }
    >
      <Fretboard
        permanentNotes={permanentNotes}
        fretWindow={fretWindow}
        interactive={{
          multi: false,
          canPlace,
          placedNotes,
          onPlacedNotesChange: setPlacedNotes,
          submitted,
        }}
      />

      <div className="field">
        <label className="label">Select the note's name</label>
        <ChoiceButtonGroup
          options={noteOptions}
          selected={selectedNote}
          answer={targetNoteName}
          submitted={submitted}
          onSelect={setSelectedNote}
        />
      </div>
    </ExerciseLayout>
  );
}
