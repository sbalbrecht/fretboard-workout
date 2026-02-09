import { useState } from "react";
import IntervalExercise from "./exercises/IntervalExercise";
import StepExercise from "./exercises/WholeHalfStepExercise";
import FretNoteExercise from "./exercises/FretNoteExercise";
import PlaceStepExercise from "./exercises/PlaceStepExercise";
import IdentifyNoteExercise from "./exercises/IdentifyNoteExercise";
import MajorScaleExercise from "./exercises/MajorScaleExercise";
import IdentifyIntervalExercise from "./exercises/IdentifyIntervalExercise";
import PlaceIntervalExercise from "./exercises/PlaceIntervalExercise";
import NameIntervalExercise from "./exercises/NameIntervalExercise";
import "./App.css";

const exercises = [
  { id: "identify-note", name: "9. Identify the note", component: IdentifyNoteExercise },
  { id: "fret-notes", name: "10. Find notes on a fret", component: FretNoteExercise },
  { id: "major-scale", name: "11. Find the major scale on a string", component: MajorScaleExercise },
  { id: "whole-half-steps", name: "12. Identify whole and half steps", component: StepExercise },
  { id: "place-steps", name: "13. Place whole and half steps", component: PlaceStepExercise },
  { id: "identify-interval", name: "16. Identify major and perfect intervals", component: IdentifyIntervalExercise },
  { id: "place-interval", name: "17. Place major and perfect intervals", component: PlaceIntervalExercise },
  { id: "interval", name: "18. Identify interval notes", component: IntervalExercise },
  { id: "name-interval", name: "19. Name the interval", component: NameIntervalExercise },
];

function App() {
  const [activeId, setActiveId] = useState(exercises[0].id);
  const ActiveComponent = exercises.find((e) => e.id === activeId).component;

  return (
    <div className="app-layout">
      <nav className="sidebar">
        <div className="sidebar-title">Fretboard Workout</div>
        <div className="sidebar-list">
          {exercises.map((ex) => (
            <div
              key={ex.id}
              onClick={() => setActiveId(ex.id)}
              className={`sidebar-button${activeId === ex.id ? " active" : ""}`}>
              {ex.name}
            </div>
          ))}
        </div>
      </nav>
      <main className="main-content">
        <ActiveComponent />
      </main>
    </div>
  );
}

export default App;
