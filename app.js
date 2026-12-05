// Mesothelioma Spatial Atlas — static (GitHub Pages) version of the Streamlit app.
// Data: cores.json (built from the app's CSVs by tools/build_data.py).
// Thumbnails come from the Streamlit app's repo; full-size images from the data repo.

const REPO_HE  = 'https://raw.githubusercontent.com/xim2016/MesotheliomaSpatialAtlas_data/main/H%26E_level1';
const REPO_TMA = 'https://raw.githubusercontent.com/xim2016/MesotheliomaSpatialAtlas_data/main';
// Thumbnails are read from the Streamlit app's repo (data/core_image), so this site stays small
const THUMBS = 'https://raw.githubusercontent.com/osmanbeyoglulab/MesotheliomaSpatialAtlas_webapp/main/data/core_image';

// Filter dropdowns, in the same order and with the same options as the Streamlit app
const FILTERS = [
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

// Image types: key, label, panel (0 = H&E, 1 = panel 1, 2 = panel 2), folder name
const TYPES = [
  ['H&E', 'H&E', 0, null],
  ['mIF', 'mIF', 1, 'multi'], ['CD4', 'CD4', 1, 'CD4'], ['CD8', 'CD8', 1, 'CD8'],
  ['CD20', 'CD20', 1, 'CD20'], ['CD68', 'CD68', 1, 'CD68'], ['FOXP3', 'FOXP3', 1, 'FOXP3'],
  ['panCK', 'panCK', 1, 'panCK'],
  ['mIF2', 'mIF', 2, 'multi2'], ['CD56', 'CD56', 2, 'CD56'], ['CD11c', 'CD11c', 2, 'CD11c'],
  ['BAP1', 'BAP1', 2, 'BAP1'], ['NF2', 'NF2', 2, 'NF2'], ['MTAP', 'MTAP', 2, 'MTAP'],
  ['LAG3', 'LAG3', 2, 'LAG3'],
];
const PANEL_DIR = { 1: 'panel1', 2: 'panel2' };

const APA = 'Ma, X., Lembersky, D., Kim, E. S., Becich, M. J., Testa, J. R., Bruno, T. C., & Osmanbeyoglu, H. U. (2024). Spatial Landscape of Malignant Pleural and Peritoneal Mesothelioma Tumor Immune Microenvironments. Cancer research communications, 4(8), 2133–2146. https://doi.org/10.1158/2767-9764.CRC-23-0524';
const MLA = 'Ma, Xiaojun et al. “Spatial Landscape of Malignant Pleural and Peritoneal Mesothelioma Tumor Immune Microenvironments.” Cancer research communications vol. 4,8 (2024): 2133-2146. doi:10.1158/2767-9764.CRC-23-0524';

const $ = (id) => document.getElementById(id);
const enc = encodeURIComponent;
let CORES = [];
const state = { filters: {}, core: null, type: 'H&E' };

// ---------- helpers ----------
function thumbUrl(core, t) {
  const [, , panel, dir] = t;
  if (panel === 0) return `${THUMBS}/H%26E_logo/${enc(core.he)}.jpg`;
  const has = panel === 1 ? core.t1 : core.t2;
  if (!has.includes(dir)) return 'logo_NA.png';
  const id = panel === 1 ? core.a1 : core.a2;
  return `${THUMBS}/${PANEL_DIR[panel]}_logo4/${dir}/${enc(id)}.jpg`;
}
function fullImage(core, t) {
  const [, , panel, dir] = t;
  if (panel === 0) return { url: `${REPO_HE}/${enc(core.he)}.jpg`, name: `${core.he}.jpg` };
  const id = panel === 1 ? core.a1 : core.a2;
  const name = `${id}_composite_image.jpg`;
  return { url: `${REPO_TMA}/${PANEL_DIR[panel]}/${dir}/${enc(name)}`, name };
}
const typeByKey = (k) => TYPES.find((t) => t[0] === k) || TYPES[0];
function filtered() {
  return CORES.filter((c) => FILTERS.every(([id]) => state.filters[id] === 'All' || c[id] === state.filters[id]));
}
function esc(s) {
  return String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
}

// ---------- tabs ----------
function showTab() {
  const [tab, query] = location.hash.slice(1).split('?');
  const name = ['about', 'data', 'contact', 'citation'].includes(tab) ? tab : 'about';
  document.querySelectorAll('.tab').forEach((s) => s.classList.toggle('active', s.id === `tab-${name}`));
  document.querySelectorAll('.topnav a').forEach((a) => a.classList.toggle('active', a.dataset.tab === name));
  if (name === 'data' && query) {
    // Deep link, e.g. #data?core=MESO_TMA4_img_0&image=CD8
    const p = new URLSearchParams(query);
    const core = CORES.find((c) => c.he === p.get('core'));
    if (core) {
      FILTERS.forEach(([id]) => { state.filters[id] = 'All'; $(`f-${id}`).value = 'All'; });
      state.core = core;
    }
    if (p.get('image')) state.type = typeByKey(p.get('image'))[0];
    renderData();
  }
}

// ---------- data page ----------
function buildFilters() {
  $('filters').innerHTML = FILTERS.map(([id, label, opts]) => `
    <div><label for="f-${id}">${label}</label>
    <select id="f-${id}">${opts.map((o) => `<option>${esc(o)}</option>`).join('')}</select></div>`).join('');
  FILTERS.forEach(([id]) => {
    state.filters[id] = 'All';
    $(`f-${id}`).addEventListener('change', (e) => { state.filters[id] = e.target.value; renderData(); });
  });
}

function buildTypes() {
  const group = (title, panel) => `<div class="group">${title}</div>` + TYPES.filter((t) => t[2] === panel).map(([k, label]) =>
    `<label><input type="radio" name="imgtype" value="${esc(k)}"> ${esc(label)}</label>`).join('');
  $('types').innerHTML = group('H&amp;E', 0) + group('Panel-Marker', 1) + group('Panel-Protein', 2);
  $('types').addEventListener('change', (e) => { state.type = e.target.value; renderCore(); });
}

function renderData() {
  const list = filtered();
  const has = list.length > 0;
  $('viewer').style.display = has ? '' : 'none';
  $('viewer-empty').style.display = has ? 'none' : 'block';
  $('picker-title').textContent = has ? 'Please select a core.' : 'No core for current selection.';
  $('picker-count').textContent = has ? `${list.length} core${list.length > 1 ? 's' : ''}` : '';
  if (!has) { $('picker').innerHTML = ''; return; }
  if (!state.core || !list.includes(state.core)) state.core = list[0];

  $('picker').innerHTML = list.map((c, i) =>
    `<img loading="lazy" data-i="${i}" src="${THUMBS}/H%26E_logo/${enc(c.he)}.jpg" title="${esc(c.he)}" alt="${esc(c.he)}">`).join('');
  $('picker').onclick = (e) => {
    if (e.target.dataset.i === undefined) return;
    state.core = list[+e.target.dataset.i];
    renderCore();
    if (window.innerWidth <= 900) $('viewer').scrollIntoView({ behavior: 'smooth' });
  };
  renderCore();
}

function renderCore() {
  const c = state.core;
  const t = typeByKey(state.type);
  document.querySelectorAll('#picker img').forEach((img) => img.classList.toggle('sel', img.title === c.he));
  document.querySelectorAll('input[name=imgtype]').forEach((r) => { r.checked = r.value === t[0]; });

  // 15-image strip; clicking a thumbnail picks that image type
  $('strip').innerHTML = TYPES.map((tt) => `
    <figure data-k="${esc(tt[0])}" class="${tt[0] === t[0] ? 'sel' : ''}">
      <img src="${thumbUrl(c, tt)}" alt="${esc(tt[1])}"><figcaption>${esc(tt[1])}</figcaption>
    </figure>`).join('');
  $('strip').onclick = (e) => {
    const fig = e.target.closest('figure');
    if (fig) { state.type = fig.dataset.k; renderCore(); }
  };

  // Large image
  const { url, name } = fullImage(c, t);
  const img = $('big-img');
  $('big-status').textContent = 'Loading image…';
  $('big-actions').style.display = 'none';
  img.style.display = '';
  img.onload = () => { $('big-status').textContent = ''; $('big-actions').style.display = ''; };
  img.onerror = () => {
    img.style.display = 'none';
    $('big-status').innerHTML = '<p style="font-size:16px;font-weight:bold;text-align:center">Image data is not available for this core.</p>';
  };
  img.src = url;
  img.alt = `${t[1]} image of core ${c.he}`;
  $('big-link').href = url;
  $('full-link').href = url;
  $('download').onclick = async () => {
    const btn = $('download');
    btn.disabled = true; btn.textContent = 'Downloading…';
    try {
      const blob = await (await fetch(url)).blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch { window.open(url, '_blank'); }
    btn.disabled = false; btn.textContent = '⬇ Download image';
  };
  const link = `${location.origin}${location.pathname}#data?core=${enc(c.he)}&image=${enc(t[0])}`;
  $('copy-link').onclick = async () => {
    try { await navigator.clipboard.writeText(link); $('copy-link').textContent = '✓ Link copied'; }
    catch { prompt('Copy this link:', link); }
    setTimeout(() => { $('copy-link').textContent = '🔗 Copy link to this image'; }, 2000);
  };

  // Core features. Cell count follows the Streamlit app: H&E and the panel-2 composite show
  // "cell count 2"; every other image type shows "cell count 1".
  const count = (t[0] === 'H&E' || t[0] === 'mIF2') ? c.n2 : c.n1;
  const rows = FILTERS.map(([id, label]) => `<p><b>${label}</b> : ${esc(c[id])}</p>`).join('');
  $('features').innerHTML = rows +
    `<p><b>Survival period</b> : ${esc(c.SurvivalPeriod)} months</p>` +
    `<p><b>Number of cells</b> : ${count ?? 'N/A'}</p>` +
    (t[2] !== 0 ? '<p class="note"><b>DAPI in <span style="color:#1c83e1">blue color</span></b></p>' : '');
}

// ---------- start ----------
function initCitation() {
  $('site-url').textContent = location.origin + location.pathname;
  $('apa').href = 'data:text/plain;charset=utf-8,' + enc(APA);
  $('mla').href = 'data:text/plain;charset=utf-8,' + enc(MLA);
}

async function init() {
  initCitation();
  buildFilters();
  buildTypes();
  CORES = await (await fetch('cores.json')).json();
  renderData();
  window.addEventListener('hashchange', showTab);
  showTab();
}
init();
