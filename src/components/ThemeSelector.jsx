import './ThemeSelector.css';

import { Monitor, Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';

const themeOptions = [
  { value: 'light', icon: (fill = 'transparent') => <Sun fill={fill} />, label: 'Light', background: 'warning' },
  { value: 'dark', icon: (fill = 'transparent') => <Moon fill={fill} />, label: 'Dark', background: 'link' },
  { value: 'system', icon: () => <Monitor />, label: 'System', background: 'primary' },
];

function getInitialTheme() {
  const stored = localStorage.getItem('theme');
  if (stored) applyTheme(stored);
  return stored || 'system';
}

function applyTheme(theme) {
  if (theme === 'system') {
    document.documentElement.removeAttribute('data-theme');
    localStorage.removeItem('theme');
  } else {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }
}

export default function ThemeSelector() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [isOpen, setOpen] = useState(false);
  const [systemDark, setSystemDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches);
  const effectiveTheme = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;

  useEffect(() => applyTheme(theme), [theme]);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const cfg = themeOptions.find((t) => t.value === effectiveTheme);
  return (
    <div className={`dropdown${isOpen ? ' is-active' : ''} ${effectiveTheme}`}>
      <div className="dropdown-trigger">
        <button className={`button has-text-${cfg.background} ${cfg.value}`} onClick={() => setOpen(!isOpen)}>
          <span className="icon is-small">{cfg.icon(getComputedStyle(document.documentElement).getPropertyValue(`--bulma-${cfg.background}`))}</span>
        </button>
      </div>
      <div className="dropdown-menu" role="menu">
        <div className="dropdown-content p-4">
          {themeOptions.map((t) => (
            <div
              key={t.value}
              className={`theme-item ${t.value} px-4 py-2 is-clickable${theme === t.value ? ` is-active has-background-${t.background}-${effectiveTheme} has-text-${t.background}-${effectiveTheme}-invert` : ''}`}
              onClick={() => { setTheme(t.value); setOpen(false); }}
            >
              <div className="is-flex is-align-items-center">
                <span className={`icon is-small mr-4 has-text-${t.background}`}>{t.icon(getComputedStyle(document.documentElement).getPropertyValue(`--bulma-${t.background}`))}</span>
                <span>{t.label}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
