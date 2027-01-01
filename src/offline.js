// Offline use (with sw.js). The app files (~21 MB) are saved on their own on the first online visit; the 3DGS
// splats (~141 MB) only when a teacher presses the save button on the landing screen. A spot whose splat is
// not saved shows its 360 photo offline (main.js already falls back to the photo when a splat fails to load).
import { t, getLang, toDeva } from './i18n.js';
import { icon } from './icons.js';
import { emojiCode } from './emoji.js';

const CORE = 'vv-core';
const SPLATS = 'vv-splats';
const abs = (u, base = location.href) => new URL(u, base).href;

/** Every file the app may load except the splats, found from the page, its modules and tour.json. */
async function coreUrls(tour) {
  const urls = new Set([abs('./'), abs('assets/tour.json')]);
  document.querySelectorAll('link[href], script[src]').forEach((el) => urls.add(el.href || el.src));
  const modules = Object.values(JSON.parse(document.querySelector('script[type=importmap]').textContent).imports).map((u) => abs(u));
  modules.forEach((u) => urls.add(u));
  for (const sheet of document.styleSheets) {
    for (const r of sheet.cssRules) {
      const m = r instanceof CSSFontFaceRule && /url\("?([^")]+)/.exec(r.style.getPropertyValue('src'));
      if (m) urls.add(abs(m[1], sheet.href));
    }
  }
  try { (await (await fetch('manifest.webmanifest')).json()).icons.forEach((i) => urls.add(abs(i.src))); } catch { /* no manifest */ }
  // asset paths and emoji pictures named in tour.json and in the code (activities draw some emoji themselves)
  const texts = [JSON.stringify(tour)];
  for (const u of modules) texts.push(await (await fetch(u)).text());
  const seg = new Intl.Segmenter();
  for (const text of texts) {
    for (const [p] of text.matchAll(/assets\/[\w\-./]+\.\w+/g)) if (!p.endsWith('.sog') && !p.endsWith('.ply')) urls.add(abs(p));
    for (const { segment } of seg.segment(text)) if (/\p{Extended_Pictographic}/u.test(segment)) urls.add(abs(`assets/emoji/${emojiCode(segment)}.webp`));
  }
  // photo cards: only words a stage shows as a picture (spots in learn.js, game cards in activities.js)
  const shown = tour.stages.flatMap((s) => [...s.spots, ...(s.activity?.targets || []), ...(s.activity?.pieces || [])].map((x) => x.item));
  for (const id of new Set(shown)) { const w = tour.words[id]; if (w && !w.pic && !w.emoji) urls.add(abs(`assets/cards/${id}.jpg`)); }
  return urls;
}

/**
 * Save what is missing; drop files of older deploys (?v= stamps). Names that do not exist (404) are skipped.
 * @param {(done: number, total: number) => void} onStep
 * @returns {Promise<{ added: number, failed: number }>}  failed: files that could not be fetched (no internet)
 */
async function saveCore(tour, onStep) {
  const urls = await coreUrls(tour);
  const cache = await caches.open(CORE);
  let done = 0, added = 0, failed = 0;
  await Promise.all([...urls].map(async (u) => {
    if (!(await cache.match(u))) {
      try {
        const res = await fetch(u);
        if (res.ok) { await cache.put(u, res); added++; } else if (res.status !== 404) failed++;
      } catch { failed++; }
    }
    onStep(++done, urls.size);
  }));
  for (const req of await cache.keys()) if (req.url.includes('?v=') && !urls.has(req.url)) await cache.delete(req);
  return { added, failed };
}

export function setupOffline({ tour, toast }) {
  const btn = document.querySelector('#btn-offline');
  // no offline support: in-app browsers (KakaoTalk on iPhone), private windows, http://, old browsers.
  // The button stays, greyed out, and says why, so a teacher knows to open the page in Chrome or Safari.
  if (!('serviceWorker' in navigator) || !window.caches) {
    const show = () => { btn.innerHTML = icon('download'); btn.classList.add('off'); btn.setAttribute('aria-label', t('offlineNoSupport')); btn.title = t('offlineNoSupport'); };
    btn.addEventListener('click', () => toast(t('offlineNoSupport')));
    show();
    return { render: show };
  }

  // the app files first (automatic); the button shows their progress, then offers the 3D save
  let core = 'saving';          // saving | ok | failed
  let coreP = 0;
  async function runCore() {
    core = 'saving'; coreP = 0; render();
    try {
      await navigator.serviceWorker.register('sw.js');
      await navigator.serviceWorker.ready;
      const { added, failed } = await saveCore(tour, (d, n) => { coreP = Math.floor((d / n) * 100); render(); });
      core = failed ? 'failed' : 'ok';
      if (core === 'ok' && added) toast(t('offlineCoreDone'), 'ok');
    } catch (e) {
      console.warn('offline core', e);
      core = 'failed';
    }
    render();
  }

  const used = new Set(tour.stages.flatMap((s) => s.nodes));      // a spot no stage uses is not worth the download
  const nodes = tour.nodes.filter((n) => n.splat && n.splatBytes && used.has(n.id));
  const total = nodes.reduce((s, n) => s + n.splatBytes, 0);
  const saved = new Set();
  let state = 'idle';           // idle | busy | done | failed
  let got = 0;                  // bytes of the splat being downloaded

  const num = (n) => (getLang() === 'ne' ? toDeva(n) : String(n));
  const mb = (b) => `${num(Math.max(1, Math.round(b / 1e6)))} MB`;
  const setLabel = (s) => { btn.setAttribute('aria-label', s); btn.title = s; };
  const left = () => nodes.filter((n) => !saved.has(n.id)).reduce((s, n) => s + n.splatBytes, 0);
  function render() {
    if (core !== 'ok') {
      const saving = core === 'saving';
      btn.innerHTML = `${icon(saving ? 'download' : 'restart')}<span>${saving ? `${num(coreP)}%` : ''}</span>`;
      setLabel(t(saving ? 'offlineCore' : 'offlineCoreRetry'));
      btn.classList.toggle('busy', saving);
      btn.classList.remove('ready');
      btn.style.setProperty('--p', String(coreP));
      return;
    }
    if (saved.size === nodes.length) state = 'done';
    const done = total - left() + got;
    const ic = { idle: 'download', busy: 'download', done: 'check', failed: 'restart' }[state];
    const text = state === 'busy' ? `${num(Math.floor((done / total) * 100))}%` : state === 'done' ? '' : mb(left());
    btn.innerHTML = `${icon(ic)}${text ? `<span>${text}</span>` : ''}`;
    setLabel(t({ idle: 'offlineSave', busy: 'offlineSaving', done: 'offlineReady', failed: 'offlineRetry' }[state]));
    btn.classList.toggle('ready', state === 'done');
    btn.classList.toggle('busy', state === 'busy');
    btn.style.setProperty('--p', String(Math.floor((done / total) * 100)));
  }

  async function download() {
    if (core === 'saving') { toast(t('offlineCore')); return; }
    if (core === 'failed') { runCore(); return; }
    if (state === 'busy' || state === 'done') { if (state === 'done') toast(t('offlineReady'), 'ok'); return; }
    state = 'busy'; render();
    navigator.storage?.persist?.().catch(() => {});      // ask the browser not to clear the files when space runs low
    const cache = await caches.open(SPLATS);
    try {
      for (const n of nodes) {
        if (saved.has(n.id)) continue;
        const res = await fetch(n.splat, { cache: 'no-cache' });
        if (res.status !== 200) throw new Error(`${n.splat}: HTTP ${res.status}`);
        const reader = res.body.getReader();
        const parts = [];
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          parts.push(value); got += value.length; render();
        }
        const blob = new Blob(parts);
        await cache.put(n.splat, new Response(blob, { headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': String(blob.size) } }));
        got = 0; saved.add(n.id); render();
      }
      toast(t('offlineReady'), 'ok');
    } catch (e) {
      console.warn('offline save stopped', e);
      got = 0; state = 'failed'; render();
      toast(t('offlineRetry'));
    }
  }

  // which splats are already on this device (a changed file has a different size and is downloaded again)
  caches.open(SPLATS).then(async (cache) => {
    for (const n of nodes) {
      const hit = await cache.match(n.splat);
      if (hit && Number(hit.headers.get('Content-Length')) === n.splatBytes) saved.add(n.id);
      else if (hit) await cache.delete(n.splat);
    }
    render();
  });
  btn.addEventListener('click', download);
  runCore();
  return { render };
}
