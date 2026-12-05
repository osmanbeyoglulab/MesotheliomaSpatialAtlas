import { useState } from 'react';
import { APA, BIBTEX, DOI_URL, MLA, PAPER_URL, RIS, siteUrl } from '../config.js';
import { useFeature } from '../features.js';
import { IconCheck, IconCopy, IconDownload } from '../components/Icons.jsx';

const BASE = import.meta.env.BASE_URL;

function CopyButton({ text, label = 'Copy' }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-ghost btn-sm"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1800);
        } catch {
          window.prompt('Copy this text:', text);
        }
      }}
    >
      {done ? <IconCheck width="16" height="16" /> : <IconCopy width="16" height="16" />}
      {done ? 'Copied' : label}
    </button>
  );
}

function CiteBlock({ id, label, text, file = `citations_${id}.txt`, code = false }) {
  const href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(text);
  return (
    <div className="cite-block">
      <div className="cite-head">
        <span className="cite-label">{label}</span>
        <div className="cite-actions">
          <CopyButton text={text} />
          <a className="btn btn-primary btn-sm" href={href} download={file}>
            <IconDownload width="16" height="16" /> {label}
          </a>
        </div>
      </div>
      {code ? <pre className="cite-text cite-code">{text}</pre> : <p className="cite-text">{text}</p>}
    </div>
  );
}

export default function Citation() {
  const url = siteUrl();
  const more = useFeature('citeFormats');
  return (
    <div className="container section">
      <header className="page-head">
        <h1>Citation guidelines for the Mesothelioma Spatial Atlas</h1>
        <p className="page-sub">
          While we encourage you to use these resources for your research and commercial purposes, we want to ensure that
          our content is given proper citation in all cases where it is used.
        </p>
      </header>

      <div className="citation-grid">
        <div className="prose">
          <h2>General citation for the Mesothelioma Spatial Atlas</h2>
          <p>
            If you cite, display, or reference this website in any format—print, web, presentations, grant applications,
            blogs, or other works—you must include the reference:
          </p>
          <div className="url-box">
            <code>{url}</code>
            <CopyButton text={url} label="Copy URL" />
          </div>

          <h2>Specific citation for image, channel or data</h2>
          <p>
            If you use images, or reference a specific image type, or other data downloaded from the site, in addition to
            citing the Mesothelioma Spatial Atlas, please also cite the specific image, or data used and the URL that links
            directly to that information in a manner that will allow a third party to navigate to that image or data on the
            site. (On the <a href="#data">Data</a> page, “Copy link to this image” gives you that URL.)
          </p>

          <h2>Citation</h2>
          <p>
            If you find the images or data from this website helpful, please cite the paper:{' '}
            <a href={PAPER_URL} target="_blank" rel="noopener" className="break">{PAPER_URL}</a>
          </p>
          <p className="muted">DOI: <a href={DOI_URL} target="_blank" rel="noopener">10.1158/2767-9764.CRC-23-0524</a></p>

          <h3 className="sub-h">Downloadable citation</h3>
          <CiteBlock id="apa" label="APA" text={APA} />
          <CiteBlock id="mla" label="MLA" text={MLA} />
          {more && (
            <>
              <CiteBlock id="bibtex" label="BibTeX" text={BIBTEX} file="ma2024spatial.bib" code />
              <CiteBlock id="ris" label="RIS" text={RIS} file="ma2024spatial.ris" code />
              <p className="muted cite-note">RIS imports into EndNote, Zotero and Mendeley; BibTeX into LaTeX and most reference managers.</p>
            </>
          )}
        </div>
        <aside className="citation-art" aria-hidden>
          <img src={`${BASE}img/lung-line-600.webp`} alt="" width="600" height="593" loading="lazy" decoding="async" />
        </aside>
      </div>
    </div>
  );
}
