// Learning layer for the six Grade 2 stages (Family / Body & hygiene / Daily life / Animals / Plants / Market).
//
// Flow per stage (stage select -> intro -> explore -> game -> stamp):
//   find every hotspot of the stage (the panel shows the picture and Nepali name of one; the hint gives the Tharu word)
//   -> each opens a word card: Tharu (mother tongue) -> Nepali (target) -> English, picture, sentence, facts;
//      the word counts as found (check mark) once its Nepali word and sentence have been listened to
//   -> the stage's game (activities.js) -> a stamp in the Village Passport as soon as the game is finished.
// Any stage can be played in any order. Progress is shown as dots and stamps, not as a score.
// Shown text is kept to a minimum: Nepali words, plus their meaning when the UI is English or Korean.
import { t, L, getLang, toDeva } from './i18n.js';
import { icon } from './icons.js';
import { $, $$, esc, openModal, closeModal } from './ui.js';
import { say, sayList, stopVoice } from './audio.js';
const MP4_TEST = new URLSearchParams(location.search).get('mp4');   // ?mp4=<path> tries a clip; read now, main.js rewrites the URL
import { emojiImg, figHead } from './emoji.js';
import { createActivities } from './activities.js';
import { createStations } from './stations.js';

const KEY = 'vv.progress';
const fresh = () => ({ found: {}, done: [], acts: {}, games: {}, skip: 0 });
const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
// stored progress is untrusted (older builds, hand edits): keep only well-formed fields
function loadProgress() {
  let raw = {};
  try { raw = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { /* storage blocked or corrupt */ }
  if (!isObj(raw)) raw = {};
  const found = {};
  if (isObj(raw.found)) for (const [k, v] of Object.entries(raw.found)) if (Array.isArray(v)) found[k] = v.filter((x) => typeof x === 'string');
  const acts = {};
  if (isObj(raw.acts)) for (const [k, v] of Object.entries(raw.acts)) if (isObj(v) && Number.isFinite(v.correct) && Number.isFinite(v.total)) acts[k] = v;
  const games = {};              // stations (minigames in the scene) finished: {stage: [station ids]}
  if (isObj(raw.games)) for (const [k, v] of Object.entries(raw.games)) if (Array.isArray(v)) games[k] = v.filter((x) => typeof x === 'string');
  return { found, acts, games, done: Array.isArray(raw.done) ? raw.done.filter((x) => typeof x === 'string') : [], skip: 0 };
}
const CONTENT_LANGS = ['thr', 'ne', 'en'];
// word-card facts get a picture instead of a text label (the label stays as a tooltip)
const FACT_ICON = { baby: '🍼', food: '🍽️', home: '🏠', sound: '🔊', move: '🐾', group: '🥗', unit: '⚖️', days: '📅', posture: '🧍', water: '💧', clay: '🏺', carry: '🤲🏽', car: '🚗', read: '📖', school: '🎒' };
const PILOT_INTRO_LOCK_MS = 1000;   // the pilot intro ignores taps this long, so its voice is not cut off at once

/**
 * @param {{ tour: object, refresh: () => void, toast: (msg: string, kind?: string) => void,
 *           onPickStage: (id: string) => void, onLeaveStage: () => void,
 *           models: { open: (el: Element, url: string) => Promise<boolean>, close: () => void },
 *           onWordOpen: (item: string) => void, onWordClose: () => void, onIntroDone: () => void }} ctx
 * Stages with "pilot": true get the new flow from the UI/UX proposal (intro with voice, Tharu -> Nepali autoplay,
 * the card beside the person, story, 3D object, culture window). The other stages keep the old flow.
 */
export function createLearning({ tour, refresh, toast, onPickStage, onLeaveStage, models, onWordOpen, onWordClose, onIntroDone }) {
  let P = loadProgress();
  let S = null;                 // current stage
  let hint = false;
  let newStamp = null;          // the stage whose stamp was just earned in the open game
  let viewing = null;           // pilot: the word whose card is open ("now viewing" hotspot)
  let quest = null;             // pilot: after the culture window, the one thing to find again in the scene
  let introAt = 0;
  let afterCard = null;         // runs once the open word card is closed, if its word has been learned
  const cultureSeen = new Set();   // pilot: clips watched this visit (their scene pin stops glowing)
  const pilot = () => !!S?.pilot;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch { /* ignore */ } };
  const W = (id) => tour.words[id];
  const stageById = (id) => tour.stages.find((s) => s.id === id) || null;
  const num = (n) => (getLang() === 'ne' ? toDeva(n) : String(n));
  const tr = (obj) => { const s = L(obj); return s === obj?.ne ? '' : s; };      // meaning line (empty in the Nepali UI)
  const trLine = (obj) => (tr(obj) ? `<span class="tr-line">${esc(tr(obj))}</span>` : '');
  // the picture of a word: its 2D sticker, or the photo cut-out for real objects in the 360 photo
  const pic = (id) => {
    const w = W(id);
    return w.pic ? `<img src="${esc(w.pic)}" alt="">` : w.figure ? figHead(w.figure) : w.emoji ? emojiImg(w.emoji) : `<img src="assets/cards/${esc(id)}.jpg" alt="">`;
  };

  const items = (s = S) => s.spots.map((sp) => sp.item);
  const foundIn = (s = S) => (P.found[s.id] || []).filter((i) => items(s).includes(i));
  const isFound = (item, s = S) => (P.found[s.id] || []).includes(item);
  const isDone = (s = S) => P.done.includes(s.id);
  const allFound = (s = S) => items(s).every((i) => isFound(i, s));
  const remaining = () => items().filter((i) => !isFound(i));
  const target = () => { const l = remaining(); return l.length ? l[P.skip % l.length] : null; };
  // stages with stations: the quiz opens when every word is learned and every minigame is finished
  const stations = () => S?.stations || [];
  const gameDone = (id) => (P.games[S.id] || []).includes(id);
  const nextStation = () => stations().find((st) => !gameDone(st.id)) || null;
  const ready = () => allFound() && (isDone() || !nextStation());
  /** what the scene should point to: {item, game, node}; a stage with stations always guides, the others on the hint button */
  function hintTarget() {
    if (!S || !(S.stations || hint)) return null;
    const tg = target();
    if (tg) { const sp = S.spots.find((x) => x.item === tg); return { item: tg, game: sp.game, node: sp.node }; }
    const st = ready() ? null : nextStation();
    return st && { item: null, game: st.id, node: st.node };
  }
  const spotIndex = (item) => { const sp = S.spots.find((x) => x.item === item); return sp ? S.nodes.indexOf(sp.node) + 1 : 0; };
  const statusOf = (s) => (isDone(s) ? t('done') : foundIn(s).length ? t('inProgress', num(foundIn(s).length), num(items(s).length)) : t('notStarted'));
  const dotsLine = (s) => `<span class="dots-line" aria-hidden="true">${items(s).map((i) => `<i class="${isFound(i, s) ? 'on' : ''}"></i>`).join('')}</span>`;

  // ---------------------------------------------------------------- voice (recorded file > browser TTS)
  // Nothing speaks on its own: the voice plays only when a 🔊 button or the picture in the panel is pressed
  // (and, inside a game, in answer to a tap).
  function speak({ text, lang, key }, { quiet = true } = {}) {
    const how = say({ text, lang, key });
    if (!how && !quiet) toast(t('noVoice', L(tour.langs[lang])), 'warn');
    return how;
  }
  const askLine = (w) => (w.person ? `${w.ne} कहाँ हुनुहुन्छ?` : `${w.ne} कहाँ छ?`);
  function sayTarget({ quiet = true } = {}) {
    const tg = S && target();
    if (tg) speak({ text: askLine(W(tg)), lang: 'ne', key: `${tg}.ask` }, { quiet });
  }

  // ---------------------------------------------------------------- stage panel: dots, the word to find, hint
  function render() {
    if (!S) return;
    $('#mission').style.setProperty('--stage', S.color);
    $('#m-emoji').innerHTML = emojiImg(S.emoji);
    $('#m-title').textContent = L(S.title);
    const tg = quest || target();
    // pilot story: each person met puts one dish on the feast table (doc 12.1), so the dots need no explanation
    const dishes = pilot() && S.story?.dishes;
    $('#m-dots').classList.toggle('feast', !!dishes);
    $('#m-dots').innerHTML = items().map((id, i) => {
      const f = isFound(id);
      return `<li class="${f ? 'found' : id === tg ? 'current' : ''}">${f ? (dishes ? emojiImg(dishes[i % dishes.length]) : pic(id)) : ''}</li>`;
    }).join('');
    const st = tg || ready() ? null : nextStation();      // every word learned, but a minigame is still open
    $('#m-find').textContent = pilot() && tg ? t(quest ? 'findSeen' : S.stations ? 'findThing' : 'findPerson') : '';
    $('#m-dots').setAttribute('aria-label', t('inProgress', num(foundIn().length), num(items().length)));
    $('#btn-act').classList.toggle('hidden', !ready());
    $('#btn-hint').classList.toggle('hidden', !tg || !!quest);
    $('#btn-other').classList.toggle('hidden', !tg || !!quest);
    $('#btn-other').disabled = remaining().length < 2;
    // the picture is the word to find; once everything is found it gives way to a sentence (the play button is below)
    $('#btn-listen').classList.toggle('hidden', !tg);
    if (st) {
      $('#m-word').innerHTML = `<span class="m-done">${esc(L(st.title))}</span>`;
      $('#m-hint').classList.add('hidden');
    } else if (!tg) {
      $('#m-word').innerHTML = `<span class="m-done">${esc(L(S.foundAll))}</span>`;
      $('#m-hint').classList.add('hidden');
    } else {
      const w = W(tg);
      $('#m-pic').innerHTML = pic(tg);
      $('#m-word').innerHTML = `<span class="w" lang="ne">${esc(w.ne)}</span>${trLine(w)}`;
      const spot = S.nodes.length > 1 ? `<span class="spot">${icon('pin')}${esc(num(spotIndex(tg)))}</span>` : '';
      $('#m-hint').innerHTML = `<span class="tag">${esc(t('thrLabel'))}</span><b lang="thr">${esc(w.thr)}</b>${spot}`;
      $('#m-hint').classList.toggle('hidden', !hint);
    }
    $('#pp-count').textContent = `${num(P.done.length)}/${num(tour.stages.length)}`;
  }

  // ---------------------------------------------------------------- hotspots (called by the viewer)
  const itemState = (item) => (!S || !items().includes(item) ? 'hidden' : isFound(item) ? 'found' : 'active');
  function tapItem(item) {
    if (itemState(item) === 'hidden') return;
    if (quest) {                       // the one question after the culture window
      if (item === quest) { quest = null; toast(t('actRight'), 'ok'); render(); refresh(); }
      else toast(t('actWrong'), 'warn');
      return;
    }
    const st = stations().find((x) => x.item === item);      // e.g. the hand pump: first its word, then its minigame
    if (st && isFound(item)) { openStation(st.id); return; }
    showWord(item);
    if (st) afterCard = () => openStation(st.id);
  }
  const viewingItem = () => viewing;
  function markFound(item) {
    if (!S || isFound(item)) return;
    P.found = { ...P.found, [S.id]: [...(P.found[S.id] || []), item] };
    P.skip = 0; hint = false; save();
    render(); refresh();
  }
  const pendingNodeIds = () => (S ? [...S.spots.filter((sp) => !isFound(sp.item)), ...stations().filter((st) => !gameDone(st.id))].map((x) => x.node) : []);

  // ---------------------------------------------------------------- word card: picture | Tharu -> Nepali -> English
  // Pilot: the card opens beside the person (the view turns to them, main.js), without the picture (the person is
  // in view), Tharu big -> Nepali, English small, Korean folded; every voice waits for its listen button.
  function showWord(item) {
    const w = W(item), pl = pilot();
    viewing = item;
    const card = $('#word-card');
    card.style.setProperty('--stage', S?.color || 'var(--coral)');
    card.classList.toggle('pilot', pl);
    setMode('');
    $('#wc-media').innerHTML = w.figure ? `<img class="wc-figure" src="${esc(w.figure)}" alt="">`
      : w.pic ? `<img class="wc-img" src="${esc(w.pic)}" alt="">`
      : w.emoji ? `<div class="wc-sticker" aria-hidden="true">${emojiImg(w.emoji)}</div>`
        : `<img class="wc-img" src="assets/cards/${esc(item)}.jpg" alt="" width="480" height="360">`;
    const gloss = getLang() === 'ko' && w.ko ? (pl ? ` <details class="ko-fold"><summary>한</summary>${esc(w.ko)}</details>` : ` <small>${esc(w.ko)}</small>`) : '';
    $('#wc-story').innerHTML = pl && w.story ? `<p lang="ne">${esc(w.story.ne)}</p>${trLine(w.story)}` : '';
    $('#wc-tri').innerHTML = CONTENT_LANGS.map((lg) => `<div class="tri-row tri-${lg}">
        <span class="tag">${esc(t(`${lg}Label`))}</span>
        ${lg === 'ne' ? `<h3 id="wc-ne" class="tri-word" lang="ne">${esc(w.ne)}</h3>`
          : `<span class="tri-word" lang="${lg}">${esc(w[lg])}${lg === 'en' ? gloss : ''}</span>`}
        <button class="icon-btn" data-say="${lg}" aria-label="${esc(`${t('listen')}: ${L(tour.langs[lg])}`)}">${icon('volume')}</button></div>`).join('');
    $('#wc-say').innerHTML = !w.say ? '' : pl
      ? `<button class="pill-btn" data-say="sentence">${icon('volume')}<span>${esc(t('saySentence'))}</span></button><div class="wc-say-text"><p lang="ne">${esc(w.say.ne)}</p>${trLine(w.say)}</div>`
      : `<p lang="ne">${esc(w.say.ne)}</p>
        <button class="icon-btn" data-say="sentence" aria-label="${esc(t('listen'))}">${icon('volume')}</button>${trLine(w.say)}`;
    $('#wc-facts').innerHTML = (w.facts || []).map((f) => `<li title="${esc(t('fact')[f.k] || f.k)}">
        <span class="emo" aria-hidden="true">${FACT_ICON[f.k] ? emojiImg(FACT_ICON[f.k]) : '•'}</span><span lang="ne">${esc(f.v.ne)}</span>${tr(f.v) ? `<small>${esc(tr(f.v))}</small>` : ''}</li>`).join('');
    openModal(card, isFound(item) ? '#wc-ok' : '.need');
    if (pl) { onWordOpen(item); refresh(); }
    wireListening(item, w);              // after openModal: its autoplay must not be cut by anything opening later
  }
  // The check mark ("next") appears once the needed voices have been heard: the Nepali word and its sentence, or in
  // the pilot Tharu and Nepali (each pressed once). A press counts even when the device has
  // no voice for it, so a child is never stuck.
  function wireListening(item, w) {
    const toHear = new Set(isFound(item) ? [] : pilot() ? ['thr', 'ne'] : ['ne', ...(w.say ? ['sentence'] : [])]);
    const button = (id) => $(`[data-say="${id}"]`, $('#word-card'));
    toHear.forEach((id) => button(id).classList.add('need'));
    $('#wc-ok').classList.toggle('hidden', toHear.size > 0);
    const heard = (id) => {
      if (viewing !== item || !toHear.delete(id)) return;
      button(id).classList.replace('need', 'heard');
      if (toHear.size) return;
      markFound(item);
      $('#wc-ok').classList.remove('hidden');
      $('#wc-ok').focus();                       // also scrolls it into view and announces it
    };
    const onSay = (e) => {
      const id = e.target.closest('[data-say]')?.dataset.say;
      if (!id) return;
      speak(id === 'sentence' ? { text: w.say.ne, lang: 'ne', key: `${item}.say` } : { text: w[id], lang: id, key: item }, { quiet: false });
      heard(id);
    };
    $('#wc-tri').onclick = onSay;
    $('#wc-say').onclick = onSay;
    $('#wc-story').onclick = () => w.story && speak({ text: w.story.ne, lang: 'ne', key: `${item}.story` }, { quiet: false });
  }
  function closeWord() {
    stopVoice();
    setMode('');
    const was = viewing, then = afterCard;
    viewing = null; afterCard = null;
    closeModal($('#word-card'));
    if (!was || !pilot()) return;
    onWordClose();
    refresh();
    if (then && S && isFound(was)) then();
  }

  // ---------------------------------------------------------------- pilot: 3D object and culture window inside the card
  function setMode(mode) {
    const card = $('#word-card');
    if (card.dataset.mode === 'model') models.close();
    card.dataset.mode = mode;
    if (!mode) $('#wc-pane').innerHTML = '';
  }
  // A scanned object in the scene (tour.json stages[].props, its own 3D pin in main.js): the card opens straight
  // into the turnable model; the card's X closes it (no "back": the object has no word card to go back to).
  function openObject(item) {
    const m = W(item)?.model;
    if (!m) return;
    showWord(item);
    openModel(m);
  }
  function openModel(m) {
    setMode('model');
    const thing = W(m.item);
    $('#wc-pane').innerHTML = `<div class="wc-model" aria-label="${esc(L(m.label))}"><span class="wc-model-wait" aria-hidden="true">${pic(m.item)}</span></div>
      <div class="model-side">
        <p class="model-name"><b lang="ne">${esc(thing.ne)}</b><span lang="thr">${esc(thing.thr)}</span></p>
        <button class="icon-btn go" data-say-thing aria-label="${esc(t('listen'))}">${icon('volume')}</button>
        <ul class="model-facts">${(m.facts || []).slice(0, 3).map((f, i) => `<li><button class="fact-btn" data-fact="${i}" aria-label="${esc(L(f.v))}">${emojiImg(FACT_ICON[f.k])}</button></li>`).join('')}</ul>
        <p class="model-fact" aria-live="polite"></p>
      </div>`;
    const pane = $('#wc-pane');
    pane.onclick = (e) => {
      if (e.target.closest('[data-say-thing]')) return sayList([{ text: thing.thr, lang: 'thr', key: m.item }, { text: thing.ne, lang: 'ne', key: m.item }]);
      const b = e.target.closest('[data-fact]');
      if (!b) return;
      const f = m.facts[+b.dataset.fact];
      $$('.fact-btn', pane).forEach((x) => x.classList.toggle('on', x === b));
      $('.model-fact', pane).innerHTML = `${emojiImg(FACT_ICON[f.k])} <span lang="ne">${esc(f.v.ne)}</span>${trLine(f.v)}`;
      speak({ text: f.v.ne, lang: 'ne', key: `${m.item}.fact${b.dataset.fact}` }, { quiet: false });   // Tharu once it is written
    };
    const view = $('.wc-model', pane);
    models.open(view, m.glb).then((ok) => { if (ok && view.isConnected) view.classList.add('ready'); });
  }
  // Culture window (doc 12.2), opened from its own pin beside the person once they are met (main.js): a local MP4
  // (works offline: the offline save stores it, sw.js answers its range requests), optionally start..end, or a photo
  // and one sentence when there is no clip yet. When it ends: one question, find it in the scene.
  function openCultureOf(item) {
    const c = W(item).culture;
    if (!c) return;
    cultureSeen.add(item);
    showWord(item);
    openCulture(item, c);           // still inside the tap, so the clip may start with sound
  }
  function openCulture(item, c) {
    setMode('culture');
    stopVoice();
    const src = MP4_TEST || c.mp4;
    const pane = $('#wc-pane');
    const fallback = () => {
      if ($('#word-card').dataset.mode !== 'culture') return;
      // no clip yet: a still that reads as a video (play mark + "coming soon"), so the slot is visible in the prototype
      $('.wc-culture', pane).innerHTML = `<div class="wc-poster${c.cover ? ' cover' : ''}" aria-hidden="true"><img src="${esc(c.photo)}" alt="">
        <span class="wc-play">${icon('play')}</span><span class="wc-soon">${icon('video')}${esc(t('videoSoon'))}</span></div><p lang="ne">${esc(c.caption.ne)} <button class="icon-btn" data-say-cap aria-label="${esc(t('listen'))}">${icon('volume')}</button></p>${trLine(c.caption)}`;
    };
    pane.innerHTML = '<div class="wc-culture"></div>';   // closed with the card's own X, which ends the clip (wc-close below)
    pane.onclick = (e) => { if (e.target.closest('[data-say-cap]')) speak({ text: c.caption.ne, lang: 'ne', key: `${item}.culture` }, { quiet: false }); };
    if (!src) return fallback();
    const v = document.createElement('video');
    Object.assign(v, { src: c.start ? `${src}#t=${c.start}` : src, controls: true, playsInline: true, disablePictureInPicture: true });
    v.setAttribute('controlslist', 'nodownload nofullscreen noplaybackrate');
    let done = false;
    const end = () => { if (!done && v.isConnected) { done = true; endCulture(item); } };
    v.addEventListener('ended', end);
    v.addEventListener('timeupdate', () => { if (c.end && v.currentTime >= c.end) end(); });
    v.addEventListener('error', fallback);
    $('.wc-culture', pane).appendChild(v);
    v.play().catch(() => {});        // blocked autoplay: the play button is there
  }
  function endCulture(item) {
    if (W(item).person) quest = item;      // a thing seen in a clip needs no search
    closeWord();
    render(); refresh();
  }

  // ---------------------------------------------------------------- stations: the minigames in the scene (stations.js)
  const stationGames = createStations({
    tour, speak: (o) => speak(o), isFound: (item) => isFound(item),
    learnWord: (item, then) => { showWord(item); afterCard = then; },
    dotsHTML: () => items().map((id) => `<li class="${isFound(id) ? 'found' : ''}">${isFound(id) ? pic(id) : ''}</li>`).join(''),
    onComplete: (st) => {
      if (!gameDone(st.id)) P.games = { ...P.games, [S.id]: [...(P.games[S.id] || []), st.id] };
      save(); render(); refresh();
    },
    onFinish: () => { if (ready()) $('#btn-act').focus(); },
  });
  function openStation(id) {
    const st = stations().find((x) => x.id === id);
    if (st) stationGames.open(st, S);
  }

  // ---------------------------------------------------------------- stage game -> stamp
  const activities = createActivities({
    tour,
    speak: (o) => speak(o),
    // the stamp counts the moment the game is finished, however its window is closed afterwards
    onComplete: (stage, result) => {
      const prev = P.acts[stage.id];
      P.acts = { ...P.acts, [stage.id]: !prev || result.correct > prev.correct ? result : prev };   // a replay keeps the best try
      newStamp = P.done.includes(stage.id) ? null : stage;
      if (newStamp) P.done = [...P.done, stage.id];
      save();
      render(); refresh();
    },
    onFinish: () => openPassport({ stamped: newStamp, back: true }),
  });
  function openActivity() { if (S && ready()) activities.open(S); }

  // ---------------------------------------------------------------- passport: stamps + the words found so far
  function openPassport({ stamped = null, back = false } = {}) {
    $('#pp-stamps').innerHTML = tour.stages.map((s) => {
      const cls = isDone(s) ? 'done' : foundIn(s).length ? 'open' : '';
      return `<li class="stamp ${cls}${stamped?.id === s.id ? ' fresh' : ''}" style="--stage:${esc(s.color)}" title="${esc(`${L(s.title)} · ${statusOf(s)}`)}">
        <span class="stamp-ring"><span class="emo" aria-hidden="true">${emojiImg(s.emoji)}</span></span>
        <span class="sr-only">${esc(`${L(s.title)}: ${statusOf(s)}`)}</span>${dotsLine(s)}</li>`;
    }).join('');
    const allDone = tour.stages.every((s) => P.done.includes(s.id));
    const msg = stamped ? `${stamped.story ? `${L(stamped.story.thanks)} ` : ''}${t('stampGot', L(stamped.title))} ${allDone ? t('allDone') : ''}` : '';
    $('#pp-msg').textContent = msg;
    $('#pp-msg').classList.toggle('hidden', !msg);
    const words = tour.stages.flatMap((s) => foundIn(s));
    $('#pp-words').innerHTML = words.map((id) => `<li><button class="word-chip" data-id="${esc(id)}" aria-label="${esc(`${W(id).ne} · ${t('listen')}`)}">
        <span class="emo" aria-hidden="true">${pic(id)}</span><span lang="ne">${esc(W(id).ne)}</span>${tr(W(id)) ? `<small>${esc(tr(W(id)))}</small>` : ''}</button></li>`).join('');
    $('#pp-words').onclick = (e) => { const b = e.target.closest('.word-chip'); if (b) speak({ text: W(b.dataset.id).ne, lang: 'ne', key: b.dataset.id }, { quiet: false }); };
    $('#pp-stages').classList.toggle('hidden', !back);
    openModal($('#passport'), back ? '#pp-stages' : '#pp-close');
  }

  // ---------------------------------------------------------------- stage select (landing)
  function renderLanding() {
    $('#stage-grid').innerHTML = tour.stages.map((s) => `<li>
      <button class="stage-card${isDone(s) ? ' is-done' : ''}" data-stage="${esc(s.id)}" style="--stage:${esc(s.color)}"
        aria-label="${esc(`${t('stageN', num(s.n))}: ${L(s.title)} · ${statusOf(s)}`)}">
        <span class="sc-art"><span class="sc-num">${esc(num(s.n))}</span>
          <span class="sc-emoji" aria-hidden="true">${emojiImg(s.emoji)}</span>${isDone(s) ? `<span class="sc-stamp">${icon('award')}</span>` : ''}</span>
        <span class="sc-body"><span class="sc-title" lang="ne">${esc(s.title.ne)}</span>${tr(s.title) ? `<span class="sc-tr">${esc(tr(s.title))}</span>` : ''}${dotsLine(s)}</span>
      </button></li>`).join('');
    const started = P.done.length || Object.values(P.found).some((l) => l.length);
    $('#btn-reset').classList.toggle('hidden', !started);
    $('#land-pp-count').textContent = `${num(P.done.length)}/${num(tour.stages.length)}`;
  }
  $('#stage-grid').addEventListener('click', (e) => { const b = e.target.closest('.stage-card'); if (b) onPickStage(b.dataset.stage); });

  // ---------------------------------------------------------------- stage intro: picture, title, what to find
  function showIntro() {
    if (!S) return;
    $('#stage-intro').style.setProperty('--stage', S.color);
    $('#si-emoji').innerHTML = emojiImg(S.emoji);
    // pilot (doc 4 + 12.1): the story's request is the one-line goal, three pictures say how, the stamp says why;
    // the request is read aloud, and a tap anywhere starts (after a short lock so the voice is not cut off at once)
    const ask = pilot() && S.story?.ask;
    $('#stage-intro').classList.toggle('pilot', !!ask);
    $('#si-title').textContent = ask ? ask.ne : S.title.ne;
    $('#si-tr').textContent = tr(ask || S.title);
    $('[data-i18n="howTap"]').textContent = t(S.stations ? 'howTapThing' : 'howTap');
    $('[data-i18n="howWhy"]').textContent = t(S.stations ? 'howWhyThing' : 'howWhy');
    $('#si-items').innerHTML = items().map((id) => `<li>${pic(id)}</li>`).join('');
    openModal($('#stage-intro'), '#si-start');
    introAt = performance.now();
  }
  function startFromIntro() {
    closeModal($('#stage-intro'));
    if (!pilot()) return;
    onIntroDone();
  }
  $('#si-start').addEventListener('click', startFromIntro);
  $('#stage-intro').addEventListener('click', (e) => {
    if (!pilot() || e.target.closest('#si-start, #si-back') || performance.now() - introAt < PILOT_INTRO_LOCK_MS) return;
    startFromIntro();
  });
  $('#si-say').addEventListener('click', (e) => {
    e.stopPropagation();
    if (S?.story) speak({ text: S.story.ask.ne, lang: 'ne', key: `${S.id}.ask` }, { quiet: false });
  });
  $('#si-back').addEventListener('click', () => { closeModal($('#stage-intro')); onLeaveStage(); });

  function setStage(id) { S = stageById(id); hint = false; quest = null; afterCard = null; P.skip = 0; render(); }
  function reset() { P = fresh(); hint = false; save(); render(); renderLanding(); }
  // another tab changed or cleared the progress: follow it, so this tab does not write its older copy back later
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY && e.key !== null) return;
    P = loadProgress(); hint = false;
    render(); renderLanding();
    if (S) refresh();
  });

  // ---------------------------------------------------------------- wiring
  $('#btn-listen').addEventListener('click', () => sayTarget({ quiet: false }));      // "where is ...?" in Nepali
  $('#btn-hint').addEventListener('click', () => {
    const tg = target();
    if (!tg) return;
    hint = true; render(); refresh();
    if (!pilot()) speak({ text: W(tg).thr, lang: 'thr', key: tg }, { quiet: false });   // pilot: voices only from listen buttons
  });
  $('#btn-other').addEventListener('click', () => { P.skip++; hint = false; save(); render(); refresh(); });
  $('#btn-act').addEventListener('click', openActivity);
  $('#wc-ok').addEventListener('click', closeWord);
  $('#wc-close').addEventListener('click', () => ($('#word-card').dataset.mode === 'culture' ? endCulture(viewing) : closeWord()));
  $('#pp-close').addEventListener('click', () => closeModal($('#passport')));
  $('#pp-stages').addEventListener('click', () => { closeModal($('#passport')); onLeaveStage(); });

  return {
    render, renderLanding, itemState, tapItem, hintTarget, pendingNodeIds, openStation, stationDone: (id) => gameDone(id), openPassport, closeWord, viewingItem,
    openCulture: openCultureOf, cultureSeen: (item) => cultureSeen.has(item), openObject,
    showIntro, setStage, reset, stage: () => S,
  };
}
