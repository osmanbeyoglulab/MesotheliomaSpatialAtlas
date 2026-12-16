import { IconGitHub, IconScholar, IconX } from './Icons.jsx';
import { DOI_URL, PAPER_URL } from '../config.js';

const SEAL = 'https://upload.wikimedia.org/wikipedia/en/thumb/f/fb/University_of_Pittsburgh_seal.svg/330px-University_of_Pittsburgh_seal.svg.png';

function Social() {
  return (
    <div className="footer-social">
      <a href="https://github.com/osmanbeyoglulab" target="_blank" rel="noopener" aria-label="Osmanbeyoglu Lab on GitHub, opens in a new tab" title="GitHub"><IconGitHub /></a>
      <a href="https://twitter.com/hosmanbeyoglu?lang=en" target="_blank" rel="noopener" aria-label="Hatice Osmanbeyoglu on X (formerly Twitter), opens in a new tab" title="X (formerly Twitter)"><IconX /></a>
      <a href="https://scholar.google.com/citations?user=YzCsmdgAAAAJ&hl=en&inst=7044483460239389945" target="_blank" rel="noopener" aria-label="Google Scholar profile, opens in a new tab" title="Google Scholar"><IconScholar /></a>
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

// Footer: no repeat of the top menu; only links that are not in it (the publication
// and the lab), under two headings. The "Site visitors" page is not linked here; it
// stays reachable at #visitors.
export default function Footer() {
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
