import { useState, useEffect } from "react";
import useCssReady from "./hooks/useCssReady";
import PlaceAugDimIntervalExercise from "./exercises/PlaceAugDimIntervalExercise";
import IdentifyWholeHalfStepExercise from "./exercises/IdentifyWholeHalfStepExercise";
import FretNoteExercise from "./exercises/FretNoteExercise";
import PlaceStepExercise from "./exercises/PlaceStepExercise";
import IdentifyNoteExercise from "./exercises/IdentifyNoteExercise";
import PlaceMajorScaleExercise from "./exercises/PlaceMajorScaleExercise";
import IdentifyIntervalExercise from "./exercises/IdentifyIntervalExercise";
import PlaceMajorIntervalExercise from "./exercises/PlaceMajorIntervalExercise";
import NameIntervalExercise from "./exercises/NameIntervalExercise";
import ThemeSelector from "./components/ThemeSelector";
import "./App.css";

const exercises = [
  { id: "identify-note", name: "9. Identify the note", component: IdentifyNoteExercise },
  { id: "fret-notes", name: "10. Find notes on a fret", component: FretNoteExercise },
  { id: "major-scale", name: "11. Place the major scale on a string", component: PlaceMajorScaleExercise },
  { id: "whole-half-steps", name: "12. Identify whole and half steps", component: IdentifyWholeHalfStepExercise },
  { id: "place-steps", name: "13. Place whole and half steps", component: PlaceStepExercise },
  { id: "identify-interval", name: "16. Identify major and perfect intervals", component: IdentifyIntervalExercise },
  { id: "place-interval", name: "17. Place major and perfect intervals", component: PlaceMajorIntervalExercise },
  { id: "interval", name: "18. Place augmented and diminished intervals", component: PlaceAugDimIntervalExercise },
  { id: "name-interval", name: "19. Name the interval", component: NameIntervalExercise },
];

function getIdFromHash() {
  const hash = window.location.hash.slice(1);
  return exercises.find((e) => e.id === hash) ? hash : exercises[0].id;
}

function App() {
  const cssReady = useCssReady();
  const [activeId, setActiveId] = useState(getIdFromHash);
  const [menuOpen, setMenuOpen] = useState(false);
  const ActiveComponent = exercises.find((e) => e.id === activeId).component;

  useEffect(() => {
    const onHashChange = () => setActiveId(getIdFromHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const navigate = (id) => {
    window.location.hash = id;
    setMenuOpen(false);
  };

  if (!cssReady) return null;

  return <>
    <nav className="navbar" role="navigation" aria-label="main navigation">
      <div className="navbar-brand">
        <div className="pl-5 pr-0 is-flex is-align-items-center">Fretboard Workout</div>
        <div className="navbar-item">
          <ThemeSelector />
        </div>
        <button
          className={`navbar-burger${menuOpen ? ' is-active' : ''}`}
          aria-label="menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span aria-hidden="true"></span>
          <span aria-hidden="true"></span>
          <span aria-hidden="true"></span>
          <span aria-hidden="true"></span>
        </button>
      </div>
      <div className={`navbar-menu is-hidden-desktop${menuOpen ? ' is-active' : ''}`} style={{ position: 'absolute', width: '100%' }}>
        <div className="navbar-start">
          {exercises.map((ex) => (
            <div
              key={ex.id}
              href={`#${ex.id}`}
              onClick={(e) => { e.preventDefault(); navigate(ex.id); }}
              className={`navbar-item${activeId === ex.id ? ' is-active has-background-link has-text-link-invert' : ''}`}
            >
              {ex.name}
            </div>
          ))}
        </div>
      </div>
    </nav>
    <div className="is-flex">
      <aside className="menu p-5 is-hidden-touch">
        <p className="menu-label">Exercises</p>
        <ul className="menu-list">
          {exercises.map((ex) => (
            <li key={ex.id}>
              <a
                href={`#${ex.id}`}
                onClick={(e) => { e.preventDefault(); navigate(ex.id); }}
                className={activeId === ex.id ? 'is-active' : undefined}>
                {ex.name}
              </a>
            </li>
          ))}
        </ul>
      </aside>
      <main className="p-5 container" style={{ maxWidth: '960px' }}>
        <ActiveComponent />
      </main>
    </div>
  </>;
}

export default App;
