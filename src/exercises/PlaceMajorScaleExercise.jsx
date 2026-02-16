import { useState, useMemo, useCallback } from "react";
import { Fretboard } from "../components/Fretboard";
import ExerciseLayout from "../components/ExerciseLayout";
import { getNoteAtFret, getRandomInt, equalsNote, getMajorScaleNoteNames, preferredScaleRoot } from "../utils/music";

const MAJOR_SCALE_SEMITONES = [2, 4, 5, 7, 9, 11, 12];

function generateExercise() {
  const string = getRandomInt(1, 6);
  const fret = getRandomInt(0, 4);
  const { note } = getNoteAtFret(string, fret);
  const rootNote = preferredScaleRoot(note);

  const scaleNames = getMajorScaleNoteNames(rootNote);

  const correctPositions = MAJOR_SCALE_SEMITONES.map((offset, i) => ({
    string,
    fret: fret + offset,
  }));

  // Map each fret to its scale-context note name
  // scaleNames[0] = root, scaleNames[1..6] = degrees 2-7, octave = root again
  const fretToScaleName = {};
  fretToScaleName[fret] = scaleNames[0];
  MAJOR_SCALE_SEMITONES.forEach((offset, i) => {
    fretToScaleName[fret + offset] = i < 6 ? scaleNames[i + 1] : scaleNames[0];
  });

  return {
    rootPosition: { string, fret },
    rootNote: scaleNames[0],
    correctPositions,
    fretToScaleName,
  };
}

export default function PlaceMajorScaleExercise() {
  const fretCount = 16;

  const [exercise, setExercise] = useState(() => generateExercise());
  const [placedNotes, setPlacedNotes] = useState([]);
  const [submitted, setSubmitted] = useState(false);

  const { rootPosition, rootNote, correctPositions, fretToScaleName } = exercise;

  const canPlace = useCallback(
    (pos) => pos.string === rootPosition.string && !equalsNote(rootPosition, pos),
    [rootPosition]
  );

  const permanentNotes = useMemo(() => {
    if (!submitted) {
      return [{
        string: rootPosition.string,
        fret: rootPosition.fret,
        text: rootNote,
        isPermanent: true,
      }];
    }

    const rootDot = {
      string: rootPosition.string,
      fret: rootPosition.fret,
      text: rootNote,
      isPermanent: true,
      isRevealed: true,
    };

    const feedbackDots = [];

    for (const note of placedNotes) {
      const isCorrect = correctPositions.some((c) => equalsNote(c, note));
      feedbackDots.push({
        ...note,
        text: isCorrect
          ? fretToScaleName[note.fret]
          : getNoteAtFret(note.string, note.fret).note,
        isCorrect,
        isWrong: !isCorrect,
      });
    }

    for (const pos of correctPositions) {
      const wasPlaced = placedNotes.some((p) => equalsNote(p, pos));
      if (!wasPlaced) {
        feedbackDots.push({
          ...pos,
          text: fretToScaleName[pos.fret],
          isMissed: true,
        });
      }
    }

    return [rootDot, ...feedbackDots];
  }, [submitted, rootPosition, rootNote, placedNotes, correctPositions, fretToScaleName]);

  const handleClear = () => {
    setPlacedNotes([]);
  };

  const handleSubmit = () => {
    if (placedNotes.length === 0) return;
    setSubmitted(true);
  };

  const handleNew = () => {
    setPlacedNotes([]);
    setSubmitted(false);
    setExercise(generateExercise());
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

    if (wrongCount === 0 && missedCount === 0) return "All correct!";
    const parts = [];
    if (correctCount > 0) parts.push(`${correctCount} correct`);
    if (wrongCount > 0) parts.push(`${wrongCount} wrong`);
    if (missedCount > 0) parts.push(`${missedCount} missed`);
    return parts.join(", ");
  }, [submitted, placedNotes, correctPositions]);

  const fretboardOptions = useMemo(
    () => ({ fretCount }),
    [fretCount]
  );

  return (
    <ExerciseLayout
      title="Place the major scale on a string"
      prompt={<>
        <p>Place each note of the <strong>{rootNote} major</strong> scale going up <strong>string {rootPosition.string}</strong>.</p>
        <p>Speak each note aloud as you place them. Remember to follow the <dfn title="All seven letters get used exactly once in a scale.">alphabet rule</dfn> when naming each note.</p>
      </>}
      feedback={feedbackMessage}
      onNew={handleNew}
      onSubmit={handleSubmit}
      controls={
        <button className="button" onClick={handleClear} disabled={submitted || !placedNotes.length}>Clear</button>
      }
    >
      <Fretboard
        options={fretboardOptions}
        permanentNotes={permanentNotes}
        interactive={{
          multi: true,
          canPlace,
          placedNotes,
          onPlacedNotesChange: setPlacedNotes,
          submitted,
        }}
      />
    </ExerciseLayout>
  );
}
