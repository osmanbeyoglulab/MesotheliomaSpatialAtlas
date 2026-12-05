import { useMemo } from 'react';
import { PAPER_TITLE, PAPER_URL, TYPES } from '../config.js';
import { useCores } from '../hooks/useCores.js';
import { IconArrow, IconDoc } from '../components/Icons.jsx';
import { useFeature } from '../features.js';
import { HomeBody, HomeFacts } from './HomeV2.jsx';

const BASE = import.meta.env.BASE_URL;

function Stats() {
  const { cores } = useCores();
  const stats = useMemo(() => {
    if (!cores) return null;
    const count = (f, v) => cores.filter((c) => c[f] === v).length;
    return [
      [cores.length, 'TMA cores'],
      [new Set(cores.map((c) => c.Institute)).size, 'Contributing institutes'],
      [count('CaseType', 'Pleural'), 'Pleural cores'],
      [count('CaseType', 'Peritoneal'), 'Peritoneal cores'],
      [TYPES.filter((t) => t.panel > 0 && !t.dir.startsWith('multi')).length, 'mIF protein markers'],
    ];
  }, [cores]);

  return (
    <dl className="stats" aria-busy={!stats}>
      {(stats || Array.from({ length: 5 }, () => ['—', ''])).map(([n, l], i) => (
        <div className="stat" key={i}>
          <dt>{l || ' '}</dt>
          <dd>{n}</dd>
        </div>
      ))}
    </dl>
  );
}

const markers = (panel) => TYPES.filter((t) => t.panel === panel && !t.dir.startsWith('multi')).map((t) => t.label);

export default function About() {
  const v2 = useFeature('homeV2');
  return (
    <>
      <div className={`home${v2 ? ' home-v2' : ''}`}>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
          <p className="eyebrow">Multiplex immunofluorescence · H&amp;E · Tissue microarrays</p>
          <h1>The Human Spatial Atlas of <span className="nowrap-md">Malignant Mesothelioma</span></h1>
          <p className="hero-lead">
            Interactive mIF and H&amp;E images of malignant pleural and peritoneal mesothelioma tumor samples,
            for exploring the spatial distribution of major immune cell populations in the tumor immune microenvironment.
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary btn-lg" href="#data">
              Explore the data <IconArrow />
            </a>
            <a className="btn btn-on-dark btn-lg" href={PAPER_URL} target="_blank" rel="noopener">
              <IconDoc /> Read the paper
            </a>
          </div>
          </div>
        <figure className="hero-figure" style={{ margin: 0 }}>
          <img className="hero-ribbon" src={`${BASE}img/pearl-ribbon-cut.png`} width="228" height="395" alt="Pearl awareness ribbon for mesothelioma" />
          <figcaption className="ribbon-note">Pearl · Mesothelioma awareness</figcaption>
        </figure>
        {/* Pearl theme: the study overview figure (its own title cropped off, since the h1 says it).
            CSS shows either this or the ribbon, depending on the theme. */}
        <figure className="hero-overview">
          <img
            src={`${BASE}img/overview-960.webp`}
            srcSet={`${BASE}img/overview-960.webp 960w, ${BASE}img/overview-1920.webp 1920w`}
            sizes="(max-width: 1100px) 100vw, 620px"
            width="1920"
            height="1224"
            decoding="async"
            alt="Study overview: pleural and peritoneal mesothelioma samples from PITT, UPENN and RPCI tissue microarrays undergo 7-color multiplex staining, followed by downstream analysis of cell type phenotypes, association with clinical features, and cell-cell contact."
            />
        </figure>
      </div>
      </section>

      {v2 ? (
        <>
          <HomeFacts />
          <HomeBody />
        </>
      ) : (
        <>
      <div className="container stats-wrap">
        <Stats />
      </div>

      <section className="container section overview-section">
        <figure className="card figure-card">
          <img
            src={`${BASE}img/overview-960.webp`}
            srcSet={`${BASE}img/overview-960.webp 960w, ${BASE}img/overview-1920.webp 1920w`}
            sizes="(max-width: 920px) 100vw, 880px"
            width="1920"
            height="1224"
            decoding="async"
            alt="Mesothelioma Spatial Atlas overview: pleural and peritoneal mesothelioma samples from PITT, UPENN and RPCI tissue microarrays undergo 7-color multiplex staining, followed by downstream analysis of cell type phenotypes, association with clinical features, and cell-cell contact."
          />
        </figure>
      </section>

      <section className="container section about-grid">
        <div className="prose">
          <h2>About the resource</h2>
          <p className="lead">
            To support the research community in investigating our malignant mesothelioma multiplex immunofluorescence (mIF)
            dataset, we created the web resource providing interactive visualizations mIF and hematoxylin and eosin (H&amp;E)
            images of tumor samples. More specifically, our interactive web resource includes mIF images from tissue
            microarrays (TMAs, n=3) of samples from patients with malignant peritoneal and pleural mesothelioma (MPeM and MPM,
            respectively) to elucidate the spatial distributions of major immune cell populations and their association with
            LAG3, BAP1, NF2, and MTAP expression, the latter as a proxy for CDKN2A/B. Our web resource provides unique and
            valuable data for testing hypotheses about malignant mesothelioma tumor immune microenvironment that could
            facilitate the understanding of pathogenesis and identify novel therapies.
          </p>
          <p>
            Read our paper:{' '}
            <a href={PAPER_URL} target="_blank" rel="noopener">{PAPER_TITLE}</a>
          </p>
        </div>
        <aside className="card panels-card" aria-labelledby="panels-h">
          <h3 id="panels-h">Imaging panels</h3>
          <div className="panel-row">
            <div className="panel-name">Panel-Marker</div>
            <ul className="chips">{markers(1).map((m) => <li key={m}>{m}</li>)}<li className="chip-dapi">DAPI</li></ul>
          </div>
          <div className="panel-row">
            <div className="panel-name">Panel-Protein</div>
            <ul className="chips">{markers(2).map((m) => <li key={m}>{m}</li>)}<li className="chip-dapi">DAPI</li></ul>
          </div>
          <div className="panel-row">
            <div className="panel-name">Histology</div>
            <ul className="chips"><li>H&amp;E</li></ul>
          </div>
          <a href="#data" className="text-link">Browse cores by clinical features <IconArrow width="16" height="16" /></a>
        </aside>
      </section>
        </>
      )}
      </div>
    </>
  );
}
