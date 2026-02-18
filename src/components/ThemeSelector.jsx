import { useState, useEffect } from "react";

const themeOptions = [
  { value: "light", icon: "☀️", label: "Light" },
  { value: "dark", icon: "🌙", label: "Dark" },
  { value: "system", icon: "🖥️", label: "System" },
];

function getInitialTheme() {
  const stored = localStorage.getItem("theme");
  if (stored) applyTheme(stored);
  return stored || "system";
}

function applyTheme(theme) {
  if (theme === "system") {
    document.documentElement.removeAttribute("data-theme");
    localStorage.removeItem("theme");
  } else {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }
}

export default function ThemeSelector() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [isOpen, setOpen] = useState(false);
  const [systemDark, setSystemDark] = useState(() => window.matchMedia("(prefers-color-scheme: dark)").matches);
  const effectiveTheme = theme === "system" ? (systemDark ? "dark" : "light") : theme;

  useEffect(() => applyTheme(theme), [theme]);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e) => setSystemDark(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return (
    <div className={`dropdown${isOpen ? " is-active" : ""}`}>
      <div className="dropdown-trigger">
        <button className="button" style={{ border: 'none', boxShadow: 'none' }} onClick={() => setOpen(!isOpen)}>
          {themeOptions.find((t) => t.value === effectiveTheme).icon}
        </button>
      </div>
      <div className="dropdown-menu" role="menu">
        <div className="dropdown-content">
          {themeOptions.map((t) => (
            <a
              key={t.value}
              className={`dropdown-item${theme === t.value ? " is-active" : ""}`}
              onClick={() => { setTheme(t.value); setOpen(false); }}
            >
              <span className="icon">{t.icon}</span><span className="ml-2">{t.label}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
