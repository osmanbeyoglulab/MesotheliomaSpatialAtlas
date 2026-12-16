import { useEffect, useState } from 'react';
import { IconClose, IconMenu } from './Icons.jsx';

// The first item is the home page (route #about), so it is called Home.
const NAV = [
  ['about', 'Home'],
  ['data', 'Data'],
  ['citation', 'Citation'],
  ['contact', 'Contact'],
];

export default function Header({ page }) {
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [page]);

  return (
    <header className="site-header">
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>
        Skip to content
      </a>
      <div className="container header-inner">
        <a href="#about" className="brand" aria-label="Mesothelioma Spatial Atlas — home">
          <span className="brand-logo"><img src={`${import.meta.env.BASE_URL}img/pearl-ribbon-cut.png`} alt="" width="16" height="28" /></span>
          <span className="brand-text">
            <span className="brand-title">Mesothelioma Spatial Atlas</span>
            <span className="brand-sub">Osmanbeyoglu Lab · University of Pittsburgh</span>
          </span>
        </a>
        <button
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="primary-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <IconClose /> : <IconMenu />}
        </button>
        <nav id="primary-nav" className={`primary-nav${open ? ' open' : ''}`} aria-label="Primary">
          {NAV.map(([id, label]) => (
            <a key={id} href={`#${id}`} aria-current={page === id ? 'page' : undefined}>
              {label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
