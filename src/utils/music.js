export const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const TUNING = ['E4', 'B3', 'G3', 'D3', 'A2', 'E2'];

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
  const absolute = rootOctave * 12 + rootIndex + (direction === 'ascending' ? semitones : -semitones);
  return {
    note: NOTES[((absolute % 12) + 12) % 12],
    octave: Math.floor(absolute / 12),
  };
}

export function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function equalsNote(p, q) {
  return p?.fret === q?.fret && p?.string === q?.string;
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
