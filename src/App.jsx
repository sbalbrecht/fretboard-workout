import './App.css';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';

import ThemeSelector from './components/ThemeSelector';
import IdentifyIntervalExercise from './exercises/IdentifyIntervalExercise';
import IdentifyNoteExercise from './exercises/IdentifyNoteExercise';
import IdentifyWholeHalfStepExercise from './exercises/IdentifyWholeHalfStepExercise';
import NameCompoundIntervalExercise from './exercises/NameCompoundIntervalExercise';
import NameSimpleIntervalExercise from './exercises/NameSimpleIntervalExercise';
import PlaceAugDimIntervalExercise from './exercises/PlaceAugDimIntervalExercise';
import PlaceCompoundIntervalExercise from './exercises/PlaceCompoundIntervalExercise';
import PlaceFretNoteExercise from './exercises/PlaceFretNoteExercise';
import PlaceMajorIntervalExercise from './exercises/PlaceMajorIntervalExercise';
import PlaceMajorScaleExercise from './exercises/PlaceMajorScaleExercise';
import PlaceStepExercise from './exercises/PlaceStepExercise';
import useCssReady from './hooks/useCssReady';

const exercises = [
  { id: 'identify-note', number: 9, name: 'Identify the note', component: IdentifyNoteExercise },
  { id: 'fret-notes', number: 10, name: 'Place notes on a fret', component: PlaceFretNoteExercise },
  { id: 'major-scale', number: 11, name: 'Place the major scale on a string', component: PlaceMajorScaleExercise },
  { id: 'whole-half-steps', number: 12, name: 'Identify whole and half steps', component: IdentifyWholeHalfStepExercise },
  { id: 'place-steps', number: 13, name: 'Place whole and half steps', component: PlaceStepExercise },
  { id: 'identify-interval', number: 16, name: 'Identify major and perfect intervals', component: IdentifyIntervalExercise },
  { id: 'place-interval', number: 17, name: 'Place major and perfect intervals', component: PlaceMajorIntervalExercise },
  { id: 'interval', number: 18, name: 'Place augmented and diminished intervals', component: PlaceAugDimIntervalExercise },
  { id: 'name-interval', number: 19, name: 'Name the interval', component: NameSimpleIntervalExercise },
  { id: 'place-compound-interval', number: 20, name: 'Place compound intervals', component: PlaceCompoundIntervalExercise },
  { id: 'name-compound-interval', number: 21, name: 'Name the compound interval', component: NameCompoundIntervalExercise },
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
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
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
        <div className="is-flex is-justify-content-space-between mt-5">
          {activeId !== exercises[0].id &&
            <button className="button" onClick={() => navigate(exercises[exercises.findIndex((e) => e.id === activeId) - 1].id)}>
              <span className="icon is-small"><ChevronLeft /></span><span>Previous Exercise</span>
            </button>
          }
          <span />
          {activeId !== exercises.at(-1).id &&
            <button className="button" onClick={() => navigate(exercises[exercises.findIndex((e) => e.id === activeId) + 1].id)}>
              <span>Next Exercise</span>
              <span className="icon is-small"><ChevronRight /></span>
            </button>
          }
        </div>
      </main>
    </div>
  </>;
}

export default App;
