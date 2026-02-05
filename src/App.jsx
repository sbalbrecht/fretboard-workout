import { useRef, useState } from "react";
import { Fretboard } from "./components/Fretboard";
import "./App.css";

function App() {
  const fretboardRef = useRef(null);
  const [hoveredNote, setHoveredNote] = useState(null);
  const [placedNotes, setPlacedNotes] = useState([]);
  const [permanentNotes, setPermanentNotes] = useState([
    { string: 5, fret: 8, isPermanent: true },
    { string: 2, fret: 6, isPermanent: true },
  ]);

  const equalsNote = (p, q) => p?.fret === q?.fret && p?.string === q?.string;

  const onMouseMove = note => {
    if (equalsNote(hoveredNote, note)) return;
    const isPlacedNote = placedNotes.find(p => equalsNote(p, note)) != null;
    const isPermanent = permanentNotes.find(p => equalsNote(p, note)) != null;
    const newHoveredNote = {
      fret: note.fret,
      string: note.string,
      isPermanent: isPermanent,
      isRemovable: isPlacedNote,
      isPreview: !isPlacedNote && !isPermanent,
    };
    fretboardRef.current?.setDots([...placedNotes, newHoveredNote]);
    setHoveredNote(newHoveredNote);
  }

  const onMouseLeave = () => {
    fretboardRef.current?.setDots(placedNotes);
    setHoveredNote(null);
  }

  const onClick = (pos) => {
    if (permanentNotes.find(p => equalsNote(p, pos))) return;
    const placedNote = placedNotes.find(p => equalsNote(p, pos));
    if (placedNote) {
      const updatedNotes = placedNotes.filter(p => !equalsNote(p, pos));
      const newNote = { ...pos, isPreview: true };
      fretboardRef.current?.setDots([...updatedNotes, newNote]);
      setPlacedNotes(updatedNotes);
      setHoveredNote(newNote);
    } else {
      const newNote = { ...pos };
      const newHoveredNote = { ...pos, isRemovable: true };
      fretboardRef.current?.addDots([newNote, newHoveredNote]);
      setPlacedNotes((prev) => [...prev, newNote]);
      setHoveredNote(newHoveredNote);
    }
  };

  const handleClear = () => {
    fretboardRef.current?.clear();
    setPlacedNotes([]);
  };

  const handleSubmit = () => {
    console.table(placedNotes);
  }

  const handleNew = () => {
    function getRandomIntInclusive(min, max) {
      min = Math.ceil(min);
      max = Math.floor(max);
      return Math.floor(Math.random() * (max - min + 1)) + min;
    }
    handleClear();
    setPermanentNotes([
      { fret: getRandomIntInclusive(5, 8), string: getRandomIntInclusive(1, 6), isPermanent: true }
    ]);
  }

  return (
    <div style={{ padding: "20px", maxWidth: '960px', margin: 'auto' }}>
      <h1>Fretboard Exercise</h1>

      <Fretboard
        ref={fretboardRef}
        options={{
          startFret: 5,
          fretCount: 12,
          showFretNumbers: true,
          dotFill: ({ isPreview, isRemovable, isPermanent }) => {
            if (isPreview) return 'lightgreen';
            if (isPermanent) return '#222';
            if (isRemovable) return 'red';
            return 'DeepSkyBlue';
          },
          dotStrokeColor: ({ isPreview, isRemovable, isPermanent }) => {
            if (isPreview) return 'green';
            if (isPermanent) return '#222';
            if (isRemovable) return 'darkred';
            return 'RoyalBlue';
          },
          width: 800,
        }}
        permanentNotes={permanentNotes}
        onClick={onClick}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
      />

      <div style={{ marginTop: "20px" }}>
        <button onClick={handleClear}>Clear</button>
        <button onClick={handleSubmit}>Submit</button>
        <button onClick={handleNew}>New</button>
      </div>
    </div>
  );
}

export default App;
