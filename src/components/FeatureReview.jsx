import { useState } from 'react';
import { FEATURES, REVIEW, isOn, resetFeatures, setFeature, useFeature } from '../features.js';

// Floating panel for trying the proposed features one by one. Shown only in review mode
// (local dev server, or ?review in the URL); never shown to visitors of the production site.
function Row({ f }) {
  const on = useFeature(f.id);
  return (
    <li className="fr-row">
      <label className="fr-label">
        <input type="checkbox" checked={on} onChange={(e) => setFeature(f.id, e.target.checked)} />
        <span className="fr-switch" aria-hidden />
        <span className="fr-title">{f.title}</span>
        {f.approved && <span className="fr-tag">approved</span>}
      </label>
      <p className="fr-summary">{f.summary}</p>
      {f.setup && <p className="fr-setup">{f.setup}</p>}
    </li>
  );
}

export default function FeatureReview() {
  const [open, setOpen] = useState(false);
  useFeature('visits'); // re-render the count when switches change
  if (!REVIEW) return null;
  const pending = FEATURES.filter((f) => !f.approved);
  const onCount = pending.filter((f) => isOn(f.id)).length;

  return (
    <div className="feature-review">
      {open && (
        <section className="fr-panel" role="dialog" aria-label="Review new features">
          <header className="fr-head">
            <div>
              <h2>Review new features</h2>
              <p>Turn each proposal on or off to compare. Visitors never see this panel.</p>
            </div>
            <button type="button" className="fr-close" aria-label="Close" onClick={() => setOpen(false)}>×</button>
          </header>
          <ul className="fr-list">
            {FEATURES.map((f) => <Row key={f.id} f={f} />)}
          </ul>
          <footer className="fr-foot">
            <button type="button" className="btn btn-ghost btn-sm" onClick={resetFeatures}>Reset to defaults</button>
          </footer>
        </section>
      )}
      <button type="button" className="fr-toggle" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="fr-dot" aria-hidden /> Review new features
        <span className="fr-count">{onCount}/{pending.length} on</span>
      </button>
    </div>
  );
}
