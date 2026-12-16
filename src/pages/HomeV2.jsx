import { useMemo } from 'react';
import { DOI_URL, FILTERS, PAPER_TITLE, PAPER_URL, TYPES } from '../config.js';
import { useCores } from '../hooks/useCores.js';
import { IconArrow, IconChart, IconLayers, IconQuote } from '../components/Icons.jsx';

// Body of the home page, below the hero (see About.jsx): key numbers, what you can do,
// and the About text.

const INSTITUTES = [
  ['Pitt', 'University of Pittsburgh'],
  ['Penn', 'University of Pennsylvania'],
  ['RPCI', 'Roswell Park Comprehensive Cancer Center'],
];
const markers = (panel) => TYPES.filter((t) => t.panel === panel && !t.dir.startsWith('multi')).map((t) => t.label);

function useFacts() {
  const { cores } = useCores();
  return useMemo(() => {
    if (!cores) return null;
    const count = (f, v) => cores.filter((c) => c[f] === v).length;
    return {
      cores: cores.length,
      institutes: new Set(cores.map((c) => c.Institute)).size,
      pleural: count('CaseType', 'Pleural'),
      peritoneal: count('CaseType', 'Peritoneal'),
      byInstitute: Object.fromEntries(INSTITUTES.map(([k]) => [k, count('Institute', k)])),
      markers: markers(1).length + markers(2).length,
    };
  }, [cores]);
}

/* Key numbers: a plain row with hairlines, directly under the hero */
export function HomeFacts() {
  const f = useFacts();
  const items = [
    [f?.cores, 'TMA cores'],
    [f?.institutes, 'Contributing institutes'],
    [f?.pleural, 'Pleural cores'],
    [f?.peritoneal, 'Peritoneal cores'],
    [f?.markers, 'mIF protein markers'],
  ];
  return (
    <section className="v2-facts" aria-label="The atlas in numbers">
      <dl className="container v2-facts-row" aria-busy={!f}>
        {items.map(([n, l]) => (
          <div key={l}>
            <dt>{l}</dt>
            <dd>{n ?? '—'}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function HomeBody() {
  const f = useFacts();
  return (
    <>
      <section className="container v2-section" aria-labelledby="v2-explore">
        <h2 id="v2-explore" className="v2-h2">Explore the atlas</h2>
        <div className="v2-cards">
          <a className="v2-card v2-card-link" href="#data?view=stats">
            <span className="v2-icon" aria-hidden><IconChart /></span>
            <h3>Explore the statistics</h3>
            <p>
              See how the {f ? `${f.cores} ` : ''}cores break down by {FILTERS.length} clinical and pathological features
              (institute, case type, subtype, grade, age, asbestos exposure and more), with cell counts and survival.
              Click any bar to narrow the selection and view those cores’ images.
            </p>
            <span className="v2-more">Open the statistics <IconArrow width="16" height="16" /></span>
          </a>

          <div className="v2-card">
            <span className="v2-icon" aria-hidden><IconLayers /></span>
            <h3>Imaging panels</h3>
            <p className="v2-panel-name">Panel 1 · immune markers</p>
            <ul className="chips">{markers(1).map((m) => <li key={m}>{m}</li>)}<li className="chip-dapi">DAPI</li></ul>
            <p className="v2-panel-name">Panel 2 · tumor and immune proteins</p>
            <ul className="chips">{markers(2).map((m) => <li key={m}>{m}</li>)}<li className="chip-dapi">DAPI</li></ul>
            <p className="v2-panel-name">Histology</p>
            <ul className="chips"><li>H&amp;E</li></ul>
          </div>

          <div className="v2-card">
            <span className="v2-icon" aria-hidden><IconQuote /></span>
            <h3>Cite the atlas</h3>
            <p className="v2-cite">
              <a href={PAPER_URL} target="_blank" rel="noopener">{PAPER_TITLE}</a>.{' '}
              <em>Cancer Research Communications</em> 2024;4(8):2133–2146.
            </p>
            <p className="v2-doi">
              DOI <a href={DOI_URL} target="_blank" rel="noopener">{DOI_URL.replace('https://doi.org/', '')}</a>
            </p>
            <a className="v2-more" href="#citation">Citation formats <IconArrow width="16" height="16" /></a>
          </div>
        </div>
      </section>

      <section className="container v2-section v2-about" aria-labelledby="v2-about-h">
        <div className="v2-prose">
          <h2 id="v2-about-h" className="v2-h2">About the resource</h2>
          <p>
            To support the research community in investigating our malignant mesothelioma multiplex immunofluorescence
            (mIF) dataset, we created this web resource, which provides interactive visualizations of mIF and hematoxylin
            and eosin (H&amp;E) images of tumor samples.
          </p>
          <p>
            It includes mIF images from tissue microarrays (TMAs, n=3) of samples from patients with malignant peritoneal
            and pleural mesothelioma (MPeM and MPM), to elucidate the spatial distributions of major immune cell
            populations and their association with LAG3, BAP1, NF2 and MTAP expression, the latter as a proxy for
            CDKN2A/B.
          </p>
          <p>
            The resource provides unique data for testing hypotheses about the mesothelioma tumor immune
            microenvironment, which could help to understand its pathogenesis and to identify novel therapies.
          </p>
        </div>
        <aside className="v2-glance" aria-labelledby="v2-glance-h">
          <h3 id="v2-glance-h">At a glance</h3>
          <dl>
            <dt>Samples</dt>
            <dd>{f ? `${f.cores} tissue microarray cores` : 'Tissue microarray cores'}</dd>
            <dt>Institutes</dt>
            <dd>
              {INSTITUTES.map(([k, name]) => (
                <span key={k} className="v2-inst">{name}{f ? ` · ${f.byInstitute[k]}` : ''}</span>
              ))}
            </dd>
            <dt>Tumor sites</dt>
            <dd>{f ? `Pleural ${f.pleural} · Peritoneal ${f.peritoneal}` : 'Pleural, peritoneal'}</dd>
            <dt>Imaging</dt>
            <dd>7-color mIF, two panels · H&amp;E</dd>
            <dt>Clinical data</dt>
            <dd>{FILTERS.length} fields per core, e.g. subtype, grade, age, asbestos exposure, smoking</dd>
          </dl>
        </aside>
      </section>
    </>
  );
}
