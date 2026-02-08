import { useState } from "react";
import IntervalExercise from "./exercises/IntervalExercise";
import StepExercise from "./exercises/WholeHalfStepExercise";
import "./App.css";

const exercises = [
  { id: "whole-half-steps", name: "12. Identify whole and half steps", component: StepExercise },
  { id: "interval", name: "18. Identify interval notes", component: IntervalExercise },
];

function App() {
  const [activeId, setActiveId] = useState(exercises[0].id);
  const ActiveComponent = exercises.find((e) => e.id === activeId).component;

  return (
    <div className="app-layout">
      <nav className="sidebar">
        <div className="sidebar-title">Fretmaster</div>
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
