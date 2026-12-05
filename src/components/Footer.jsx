import { IconGitHub, IconScholar, IconX } from './Icons.jsx';
import { DOI_URL, PAPER_URL } from '../config.js';
import { useVisitCount } from '../analytics.js';
import { REVIEW, useFeature } from '../features.js';

function VisitCounter() {
  const visits = useVisitCount();
  if (!visits) return null;
  if (!visits.configured) {
    return REVIEW ? (
      <span className="visit-counter is-placeholder" title="Set ANALYTICS.goatcounter in src/config.js">
        <span className="visit-dot" aria-hidden /> Visits: counter appears here once GoatCounter is set up
      </span>
    ) : null;
  }
  if (!visits.count) return null;
  return (
    <a className="visit-counter" href="#visitors" title="Visitor statistics">
      <span className="visit-dot" aria-hidden /> {visits.count} visits
    </a>
  );
}

const SEAL = 'https://upload.wikimedia.org/wikipedia/en/thumb/f/fb/University_of_Pittsburgh_seal.svg/330px-University_of_Pittsburgh_seal.svg.png';

function Social() {
  return (
    <div className="footer-social">
      <a href="https://github.com/osmanbeyoglulab" aria-label="Osmanbeyoglu Lab on GitHub" title="GitHub"><IconGitHub /></a>
      <a href="https://twitter.com/hosmanbeyoglu?lang=en" aria-label="Hatice Osmanbeyoglu on X (Twitter)" title="X (Twitter)"><IconX /></a>
      <a href="https://scholar.google.com/citations?user=YzCsmdgAAAAJ&hl=en&inst=7044483460239389945" aria-label="Google Scholar" title="Google Scholar"><IconScholar /></a>
    </div>
  );
}

function Brand() {
  return (
    <div className="footer-brand">
      <a href="https://www.pitt.edu/" className="pitt-link" aria-label="University of Pittsburgh">
        <img src={SEAL} alt="University of Pittsburgh seal" width="44" height="44" loading="lazy" />
      </a>
      <div>
        <div className="footer-title">Mesothelioma Spatial Atlas</div>
        <div className="footer-muted">Osmanbeyoglu Lab · UPMC Hillman Cancer Center · University of Pittsburgh</div>
      </div>
    </div>
  );
}

// Redesign (feature "homeV2"): no repeat of the top menu; only links that are not
// in it (the publication and the lab), under two headings. The "Site visitors"
// page and the visit counter are not linked here; the page stays reachable at #visitors.
function FooterV2() {
  return (
    <footer className="site-footer footer-v2">
      <div className="container footer-v2-grid">
        <div className="footer-v2-about">
          <Brand />
          <Social />
        </div>
        <nav aria-labelledby="ft-pub">
          <h2 id="ft-pub">Publication</h2>
          <a href={PAPER_URL} target="_blank" rel="noopener">Paper · <em>Cancer Res Commun</em> 2024</a>
          <a href={DOI_URL} target="_blank" rel="noopener">DOI {DOI_URL.replace('https://doi.org/', '')}</a>
        </nav>
        <nav aria-labelledby="ft-lab">
          <h2 id="ft-lab">Lab</h2>
          <a href="https://www.osmanbeyoglulab.com/" target="_blank" rel="noopener">Osmanbeyoglu Lab</a>
        </nav>
      </div>
      <div className="container footer-copy">
        <span>© {new Date().getFullYear()} Osmanbeyoglulab.com. All rights reserved.</span>
      </div>
    </footer>
  );
}

export default function Footer() {
  const v2 = useFeature('homeV2');
  const visits = useFeature('visits');
  if (v2) return <FooterV2 />;
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <Brand />
        <nav className="footer-links" aria-label="Footer">
          <a href="#about">About</a>
          <a href="#data">Data</a>
          <a href="#contact">Contact</a>
          <a href="#citation">Citation</a>
          {visits && <a href="#visitors">Site visitors</a>}
          <a href={PAPER_URL} target="_blank" rel="noopener">Paper</a>
        </nav>
        <Social />
      </div>
      <div className="container footer-copy">
        <span>© {new Date().getFullYear()} Osmanbeyoglulab.com. All rights reserved.</span>
        <VisitCounter />
      </div>
    </footer>
  );
}
