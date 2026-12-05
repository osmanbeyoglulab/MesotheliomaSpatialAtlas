import { useEffect, useState } from 'react';
import { IconClose, IconMenu } from './Icons.jsx';
import { useFeature } from '../features.js';

const NAV = [
  ['about', 'About'],
  ['data', 'Data'],
  ['contact', 'Contact'],
  ['citation', 'Citation'],
];

export default function Header({ page }) {
  const [open, setOpen] = useState(false);
  // Redesign (feature "homeV2"): the first item is the home page, so call it Home;
  // order: Home · Data · Citation · Contact
  const v2 = useFeature('homeV2');
  const nav = v2 ? [['about', 'Home'], ['data', 'Data'], ['citation', 'Citation'], ['contact', 'Contact']] : NAV;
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
          {nav.map(([id, label]) => (
            <a key={id} href={`#${id}`} aria-current={page === id ? 'page' : undefined}>
              {label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
