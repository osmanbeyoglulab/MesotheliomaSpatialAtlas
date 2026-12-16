import { IconGitHub, IconScholar, IconX } from './Icons.jsx';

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
        <div className="footer-muted">
          <a className="footer-lab" href="https://www.osmanbeyoglulab.com/" target="_blank" rel="noopener">Osmanbeyoglu Lab</a>
          {' '}· UPMC Hillman Cancer Center · University of Pittsburgh
        </div>
      </div>
    </div>
  );
}

// Footer: who made the atlas (the lab name links to the lab website) and the social links.
// Nothing here repeats the top menu or the home page (paper and DOI are in the hero and the
// "Cite the atlas" card). The "Site visitors" page is not linked; it stays at #visitors.
export default function Footer() {
  return (
    <footer className="site-footer footer-v2">
      <div className="container footer-v2-row">
        <Brand />
        <Social />
      </div>
      <div className="container footer-copy">
        <span>© {new Date().getFullYear()} Osmanbeyoglulab.com. All rights reserved.</span>
      </div>
    </footer>
  );
}
