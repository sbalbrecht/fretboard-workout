export const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const TUNING = ['E4', 'B3', 'G3', 'D3', 'A2', 'E2'];
export const INTERVALS = {
  m2: { name: 'Minor 2nd', semitones: 1 },
  M2: { name: 'Major 2nd', semitones: 2 },
  m3: { name: 'Minor 3rd', semitones: 3 },
  M3: { name: 'Major 3rd', semitones: 4 },
  P4: { name: 'Perfect 4th', semitones: 5 },
  A4: { name: 'Augmented 4th', semitones: 6 },
  P5: { name: 'Perfect 5th', semitones: 7 },
  m6: { name: 'Minor 6th', semitones: 8 },
  M6: { name: 'Major 6th', semitones: 9 },
  m7: { name: 'Minor 7th', semitones: 10 },
  M7: { name: 'Major 7th', semitones: 11 },
  P8: { name: 'Octave', semitones: 12 },
};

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
