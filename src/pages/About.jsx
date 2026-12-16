import { PAPER_URL } from '../config.js';
import { IconArrow, IconDoc } from '../components/Icons.jsx';
import { HomeBody, HomeFacts } from './HomeV2.jsx';

const BASE = import.meta.env.BASE_URL;

export default function About() {
  return (
    <>
      <div className="home home-v2">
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
        {/* The study overview figure (its own title cropped off, since the h1 says it) */}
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

      <HomeFacts />
      <HomeBody />
      </div>
    </>
  );
}
