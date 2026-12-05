import { useEffect, useState } from 'react';

// Switches between the new pearl design and the original navy ("classic") design.
// Pick a theme with the buttons, or with the URL: ?theme=classic or ?theme=pearl
// (e.g. http://localhost:5173/?theme=classic#about). The choice is remembered.
const THEMES = [
  ['pearl', 'Pearl'],
  ['classic', 'Original'],
];
const KEY = 'meso-theme';

function initialTheme() {
  const fromUrl = new URLSearchParams(window.location.search).get('theme');
  if (THEMES.some(([id]) => id === fromUrl)) return fromUrl;
  const saved = window.localStorage.getItem(KEY);
  return THEMES.some(([id]) => id === saved) ? saved : 'pearl';
}

export default function ThemeSwitch() {
  const [theme, setTheme] = useState(initialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle('theme-classic', theme === 'classic');
    window.localStorage.setItem(KEY, theme);
  }, [theme]);

  return (
    <div className="theme-switch" role="group" aria-label="Design theme">
      {THEMES.map(([id, label]) => (
        <button key={id} type="button" aria-pressed={theme === id} onClick={() => setTheme(id)}>
          {label}
        </button>
      ))}
    </div>
  );
}
