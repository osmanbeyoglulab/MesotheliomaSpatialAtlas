// Data sources and constants, unchanged from the original static site (app.js).

export const REPO_HE = 'https://raw.githubusercontent.com/xim2016/MesotheliomaSpatialAtlas_data/main/H%26E_level1';
export const REPO_TMA = 'https://raw.githubusercontent.com/xim2016/MesotheliomaSpatialAtlas_data/main';
// Thumbnails are read from the Streamlit app's repo (data/core_image), so this site stays small
export const THUMBS = 'https://raw.githubusercontent.com/osmanbeyoglulab/MesotheliomaSpatialAtlas_webapp/main/data/core_image';

export const PAPER_URL =
  'https://aacrjournals.org/cancerrescommun/article/4/8/2133/747011/Spatial-Landscape-of-Malignant-Pleural-and';
export const PAPER_TITLE =
  'Spatial Landscape of Malignant Pleural and Peritoneal Mesothelioma Tumor Immune Microenvironments';
export const DOI_URL = 'https://doi.org/10.1158/2767-9764.CRC-23-0524';

// Filter dropdowns: [field, label, options] — same order and options as the original app
export const FILTERS = [
  ['Institute', 'Institute', ['All', 'Pitt', 'RPCI', 'Penn']],
  ['Classification', 'Classification', ['All', 'Malignant', 'Benign', 'Not Specified']],
  ['CaseType', 'Case type', ['All', 'Pleural', 'Peritoneal', 'Other']],
  ['subtype', 'Subtype', ['All', 'Epithelioid', 'Biphasic', 'Papillary', 'Sarcomatoid', 'Desmoplastic', 'Benign Fibrous', 'Fibrocystic', 'Multicystic', 'Not specified']],
  ['Grade', 'Tumor grade', ['All', 'High', 'Intermediate', 'Low', 'Not Specified']],
  ['Gender', 'Gender', ['All', 'Male', 'Female', 'Unknown']],
  ['DiagnosisAge', 'Diagnosis age', ['All', '81-90', '71-80', '61-70', '51-60', '41-50', '31-40']],
  ['AsbestosExposure', 'Asbestos exposure', ['All', 'Yes', 'No', 'Unknown']],
  ['Race', 'Race', ['All', 'White', 'Black', 'Asian', 'American Indian Aleutian Eskimo', 'Unknown']],
  ['smoking', 'Smoking', ['All', 'Non-smoker', 'Current smoker', 'Previous smoker', 'Smoker (current or previous)', 'Unknown']],
];

// Image types: { key, label, panel (0 = H&E, 1 = panel 1, 2 = panel 2), dir }
export const TYPES = [
  ['H&E', 'H&E', 0, null],
  ['mIF', 'mIF', 1, 'multi'], ['CD4', 'CD4', 1, 'CD4'], ['CD8', 'CD8', 1, 'CD8'],
  ['CD20', 'CD20', 1, 'CD20'], ['CD68', 'CD68', 1, 'CD68'], ['FOXP3', 'FOXP3', 1, 'FOXP3'],
  ['panCK', 'panCK', 1, 'panCK'],
  ['mIF2', 'mIF', 2, 'multi2'], ['CD56', 'CD56', 2, 'CD56'], ['CD11c', 'CD11c', 2, 'CD11c'],
  ['BAP1', 'BAP1', 2, 'BAP1'], ['NF2', 'NF2', 2, 'NF2'], ['MTAP', 'MTAP', 2, 'MTAP'],
  ['LAG3', 'LAG3', 2, 'LAG3'],
].map(([key, label, panel, dir]) => ({ key, label, panel, dir }));

export const PANELS = [
  { id: 0, name: 'H&E', short: 'H&E' },
  { id: 1, name: 'Panel-Marker', short: 'Panel 1' },
  { id: 2, name: 'Panel-Protein', short: 'Panel 2' },
];

const PANEL_DIR = { 1: 'panel1', 2: 'panel2' };
const enc = encodeURIComponent;

export const typeByKey = (k) => TYPES.find((t) => t.key === k) || TYPES[0];

export function thumbUrl(core, t) {
  if (t.panel === 0) return `${THUMBS}/H%26E_logo/${enc(core.he)}.jpg`;
  const has = t.panel === 1 ? core.t1 : core.t2;
  if (!has.includes(t.dir)) return null; // not available
  const id = t.panel === 1 ? core.a1 : core.a2;
  return `${THUMBS}/${PANEL_DIR[t.panel]}_logo4/${t.dir}/${enc(id)}.jpg`;
}

export function fullImage(core, t) {
  if (t.panel === 0) return { url: `${REPO_HE}/${enc(core.he)}.jpg`, name: `${core.he}.jpg` };
  const id = t.panel === 1 ? core.a1 : core.a2;
  const name = `${id}_composite_image.jpg`;
  return { url: `${REPO_TMA}/${PANEL_DIR[t.panel]}/${t.dir}/${enc(name)}`, name };
}

// Cell count follows the original app: H&E and the panel-2 composite show "cell count 2";
// every other image type shows "cell count 1".
export const cellCount = (core, t) => (t.key === 'H&E' || t.key === 'mIF2' ? core.n2 : core.n1);

export const APA =
  'Ma, X., Lembersky, D., Kim, E. S., Becich, M. J., Testa, J. R., Bruno, T. C., & Osmanbeyoglu, H. U. (2024). Spatial Landscape of Malignant Pleural and Peritoneal Mesothelioma Tumor Immune Microenvironments. Cancer research communications, 4(8), 2133–2146. https://doi.org/10.1158/2767-9764.CRC-23-0524';
export const MLA =
  'Ma, Xiaojun et al. “Spatial Landscape of Malignant Pleural and Peritoneal Mesothelioma Tumor Immune Microenvironments.” Cancer research communications vol. 4,8 (2024): 2133-2146. doi:10.1158/2767-9764.CRC-23-0524';

export const siteUrl = () => window.location.origin + window.location.pathname;

// Visitor statistics (feature "visits"). GoatCounter is free for non-commercial sites, uses no cookies
// and stores no personal data. To turn it on:
//   1. Create an account at https://www.goatcounter.com/signup and pick a code, e.g. "meso-atlas"
//      (your dashboard is then https://meso-atlas.goatcounter.com).
//   2. In its Settings, tick "Allow adding visitor counts on your website" (for the public counter).
//   3. Put the code here.
export const ANALYTICS = {
  goatcounter: 'osmanbeyoglulab', // dashboard: https://osmanbeyoglulab.goatcounter.com (sign in)
};

// Extra citation formats (feature "citeFormats"), same reference as APA / MLA above.
export const BIBTEX = `@article{ma2024spatial,
  title   = {Spatial Landscape of Malignant Pleural and Peritoneal Mesothelioma Tumor Immune Microenvironments},
  author  = {Ma, X. and Lembersky, D. and Kim, E. S. and Becich, M. J. and Testa, J. R. and Bruno, T. C. and Osmanbeyoglu, H. U.},
  journal = {Cancer Research Communications},
  volume  = {4},
  number  = {8},
  pages   = {2133--2146},
  year    = {2024},
  doi     = {10.1158/2767-9764.CRC-23-0524}
}`;
export const RIS = [
  'TY  - JOUR',
  'TI  - Spatial Landscape of Malignant Pleural and Peritoneal Mesothelioma Tumor Immune Microenvironments',
  'AU  - Ma, X.',
  'AU  - Lembersky, D.',
  'AU  - Kim, E. S.',
  'AU  - Becich, M. J.',
  'AU  - Testa, J. R.',
  'AU  - Bruno, T. C.',
  'AU  - Osmanbeyoglu, H. U.',
  'JO  - Cancer Research Communications',
  'VL  - 4',
  'IS  - 8',
  'SP  - 2133',
  'EP  - 2146',
  'PY  - 2024',
  'DO  - 10.1158/2767-9764.CRC-23-0524',
  'UR  - https://doi.org/10.1158/2767-9764.CRC-23-0524',
  'ER  - ',
].join('\n');
