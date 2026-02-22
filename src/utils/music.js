export const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const TUNING = ['E4', 'B3', 'G3', 'D3', 'A2', 'E2'];
export const MAX_FRET = 21;

function baseSemitones(degree) {
  const MAJOR_SCALE_STEPS = [2, 2, 1, 2, 2, 2, 1];
  let sum = 0;
  for (let i = 0; i < degree - 1; i++) sum += MAJOR_SCALE_STEPS[i];
  return sum;
}

function ordinal(n) {
  if (n === 8) return 'Octave';
  if (n === 2) return '2nd';
  if (n === 3) return '3rd';
  return `${n}th`;
}

function buildIntervals() {
  const intervals = {};
  for (const degree of [2, 3, 4, 5, 6, 7, 8]) {
    const base = baseSemitones(degree);
    const isPerfect = degree === 4 || degree === 5 || degree === 8;
    const name = ordinal(degree);
    if (degree === 8) {
      intervals.P8 = { name: 'Octave', semitones: base };
    } else {
      const qualities = isPerfect
        ? [['d', 'Diminished', -1], ['P', 'Perfect', 0], ['A', 'Augmented', 1]]
        : [['d', 'Diminished', -2], ['m', 'Minor', -1], ['M', 'Major', 0], ['A', 'Augmented', 1]];
      for (const [abbrev, label, offset] of qualities) {
        const key = `${abbrev}${degree}`;
        const qualifiedName = key === 'P8' ? 'Octave' : `${label} ${name}`;
        intervals[key] = { name: qualifiedName, semitones: base + offset };
      }
    }
  }
  return intervals;
}

export const INTERVALS = buildIntervals();

function parseTuningNote(noteStr) {
  return {
    note: noteStr.slice(0, -1),
    octave: parseInt(noteStr.slice(-1)),
  };
}

export function getNoteAtFret(string, fret) {
  const { note: openNote, octave: openOctave } = parseTuningNote(TUNING[string - 1]);
  const openIndex = NOTES.indexOf(openNote);
  const total = openIndex + fret;
  return {
    note: NOTES[total % 12],
    octave: openOctave + Math.floor(total / 12),
  };
}

export function getIntervalNote(rootNote, rootOctave, intervalKey, direction) {
  const semitones = INTERVALS[intervalKey].semitones;
  const rootIndex = NOTES.indexOf(rootNote);
  return noteFromAbsolute(rootOctave * 12 + rootIndex + (direction === 'ascending' ? semitones : -semitones));
}

const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const LETTER_SEMITONES = [0, 2, 4, 5, 7, 9, 11];

function parseNoteLetter(note) {
  const letter = note[0];
  let accidentalOffset = 0;
  for (let i = 1; i < note.length; i++) {
    if (note[i] === '#') accidentalOffset++;
    else if (note[i] === 'b') accidentalOffset--;
  }
  return { letter, accidentalOffset };
}

function formatAccidental(offset) {
  if (offset === 0) return '';
  if (offset > 0) return offset >= 2 ? '𝄪' : '#';
  return 'b'.repeat(-offset);
}

export function getMajorScaleNoteNames(rootNote) {
  const MAJOR_SCALE = [0, 2, 4, 5, 7, 9, 11];
  const { letter: rootLetter, accidentalOffset: rootAccidental } = parseNoteLetter(rootNote);
  const rootLetterIndex = LETTERS.indexOf(rootLetter);
  const rootPitch = LETTER_SEMITONES[rootLetterIndex] + rootAccidental;

  return MAJOR_SCALE.map((semitones, degree) => {
    const letterIndex = (rootLetterIndex + degree) % 7;
    const targetNaturalPitch = LETTER_SEMITONES[letterIndex];
    const targetPitch = rootPitch + semitones;
    let accidental = ((targetPitch - targetNaturalPitch) % 12 + 12) % 12;
    if (accidental > 6) accidental -= 12;
    return LETTERS[letterIndex] + formatAccidental(accidental);
  });
}

const ENHARMONIC_FLAT = {
  'C#': 'Db',
  'D#': 'Eb',
  'F#': 'Gb',
  'G#': 'Ab',
  'A#': 'Bb',
};

export function preferredScaleRoot(note) {
  const scaleNames = getMajorScaleNoteNames(note);
  const accidentalCount = scaleNames.filter(n => n.length > 1).length;
  if (accidentalCount < 7) return note;
  return ENHARMONIC_FLAT[note] || note;
}

export function absoluteSemitone(note, octave) {
  return octave * 12 + NOTES.indexOf(note);
}

export function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function equalsNote(p, q) {
  return p?.fret === q?.fret && p?.string === q?.string;
}

export function noteFromAbsolute(abs) {
  return { note: NOTES[((abs % 12) + 12) % 12], octave: Math.floor(abs / 12) };
}

export function findNotePositions(note, octave, minFret, maxFret) {
  const positions = [];
  for (let string = 1; string <= 6; string++) {
    for (let fret = minFret; fret <= maxFret; fret++) {
      const n = getNoteAtFret(string, fret);
      if (n.note === note && n.octave === octave) {
        positions.push({ string, fret });
      }
    }
  }
  return positions;
}

export const isReachable = (pos1, pos2, maxStretch = 4) =>
  Math.abs(pos1.fret - pos2.fret) <= maxStretch;

export const findReachablePositions = (note, octave, fromPos, minFret, maxFret, maxStretch = 4) =>
  findNotePositions(note, octave, minFret, maxFret)
    .filter(p => isReachable(p, fromPos, maxStretch) && !equalsNote(p, fromPos));

export function findNaturalPositions(note, octave, fromPos, minFret, maxFret, maxStretch = 4) {
  const reachable = findReachablePositions(note, octave, fromPos, minFret, maxFret, maxStretch);
  if (reachable.length === 0) return [];
  const minDist = Math.min(...reachable.map(p => Math.abs(p.fret - fromPos.fret)));
  return reachable.filter(p => Math.abs(p.fret - fromPos.fret) <= minDist + 1);
}

export const COMPOUND_INTERVALS = [
  { degree: 9, semitones: 14 },
  { degree: 10, semitones: 16 },
  { degree: 11, semitones: 17 },
  { degree: 12, semitones: 19 },
  { degree: 13, semitones: 21 },
  { degree: 14, semitones: 23 },
  { degree: 15, semitones: 24 },
];

export const QUALITY_OFFSETS = [
  { value: 'b', offset: -1 },
  { value: '', offset: 0 },
  { value: '#', offset: 1 },
];

export function applyAccidental(noteName, offset) {
  const { letter, accidentalOffset } = parseNoteLetter(noteName);
  return letter + formatAccidental(accidentalOffset + offset);
}
