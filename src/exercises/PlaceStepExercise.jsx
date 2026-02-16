import { useRef, useState, useMemo, useCallback } from "react";
import { Fretboard } from "../components/Fretboard";
import ExerciseLayout from "../components/ExerciseLayout";
import { NOTES, getNoteAtFret, getRandomInt, equalsNote } from "../utils/music";
import { canHover } from "../utils/device";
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
  const fretboardRef = useRef(null);

  const [exercise, setExercise] = useState(() => generateExercise());
  const [placedNote, setPlacedNote] = useState(null);
  const [selectedNote, setSelectedNote] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [hoveredNote, setHoveredNote] = useState(null);

  const { startPosition, correctPosition, targetNoteName, stepName, direction, stringLabel } = exercise;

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
      const isPositionCorrect = placedNote.fret === correctPosition.fret && placedNote.string === correctPosition.string;
      feedbackDots.push({
        ...placedNote,
        text: getNoteAtFret(placedNote.string, placedNote.fret).note,
        isCorrect: isPositionCorrect,
        isWrong: !isPositionCorrect,
      });
    }

    // Show missed position if wrong or not placed
    if (!placedNote || placedNote.fret !== correctPosition.fret || placedNote.string !== correctPosition.string) {
      feedbackDots.push({
        string: correctPosition.string,
        fret: correctPosition.fret,
        text: targetNoteName,
        isMissed: true,
      });
    }

    return feedbackDots;
  }, [submitted, startPosition, placedNote, correctPosition, targetNoteName]);

  const onMouseMove = useCallback(
    (note) => {
      if (submitted) return;
      if (note.string !== correctPosition.string) {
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
    [submitted, hoveredNote, correctPosition, startPosition, placedNote]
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
      if (pos.string !== correctPosition.string) return;
      if (equalsNote(startPosition, pos)) return;

      if (placedNote && equalsNote(placedNote, pos)) {
        if (canHover) {
          const previewNote = { ...pos, isPreview: true };
          fretboardRef.current?.setDots([previewNote]);
          setHoveredNote(previewNote);
        } else {
          fretboardRef.current?.setDots([]);
        }
        setPlacedNote(null);
      } else {
        const newNote = { ...pos };
        if (canHover) {
          const hoverNote = { ...pos, isRemovable: true };
          fretboardRef.current?.setDots([newNote, hoverNote]);
          setHoveredNote(hoverNote);
        } else {
          fretboardRef.current?.setDots([newNote]);
        }
        setPlacedNote(newNote);
      }
    },
    [submitted, correctPosition, startPosition, placedNote]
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
    setExercise(generateExercise());
  };

  const feedbackMessage = useMemo(() => {
    if (!submitted) return null;

    const positionCorrect = placedNote && placedNote.fret === correctPosition.fret && placedNote.string === correctPosition.string;
    const noteCorrect = selectedNote === targetNoteName;

    if (positionCorrect && noteCorrect) return "Correct!";

    const parts = [];
    if (!positionCorrect) parts.push(`wrong position — the correct fret was ${correctPosition.fret}`);
    if (!noteCorrect) parts.push(`wrong note name — it was ${targetNoteName}`);
    return parts.map((p, i) => (i === 0 ? p.charAt(0).toUpperCase() + p.slice(1) : p)).join("; ");
  }, [submitted, placedNote, correctPosition, selectedNote, targetNoteName]);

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
        <button className="button" onClick={handleClear} disabled={submitted || (!placedNote && !selectedNote)}>Clear</button>
      }
    >
      <Fretboard
        ref={fretboardRef}
        permanentNotes={permanentNotes}
        fretWindow={fretWindow}
        onClick={onClick}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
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
