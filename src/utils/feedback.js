import { getNoteAtFret, equalsNote } from "./music";

function defaultGetText(pos) {
  return getNoteAtFret(pos.string, pos.fret).note;
}

export function computePlacementFeedback(placedNotes, correctPositions, getText = defaultGetText) {
  const feedbackDots = [];
  let correctCount = 0;

  for (const note of placedNotes) {
    const isCorrect = correctPositions.some((c) => equalsNote(c, note));
    if (isCorrect) correctCount++;
    feedbackDots.push({
      ...note,
      text: getText(note, isCorrect ? "correct" : "wrong"),
      variant: isCorrect ? 'correct' : 'wrong',
    });
  }

  let missedCount = 0;
  for (const pos of correctPositions) {
    if (!placedNotes.some((p) => equalsNote(p, pos))) {
      missedCount++;
      feedbackDots.push({
        ...pos,
        text: getText(pos, "missed"),
        variant: 'missed',
      });
    }
  }

  const wrongCount = placedNotes.length - correctCount;

  let message;
  if (wrongCount === 0 && missedCount === 0) {
    message = "All correct!";
  } else {
    const parts = [];
    if (correctCount > 0) parts.push(`${correctCount} correct`);
    if (wrongCount > 0) parts.push(`${wrongCount} wrong`);
    if (missedCount > 0) parts.push(`${missedCount} missed`);
    message = parts.join(", ");
  }

  return { feedbackDots, message };
}
