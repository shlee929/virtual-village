// Stations: minigames played at a place in the village (tour.json stages[].stations), opened from a pin in the scene.
//   wash : at the hand pump. Pump water, wet the hands, soap, rinse, cut the nails.
//   care : at the washing place. Brush the friend's teeth and comb the hair, in any order.
// A game is a list of phases; a phase is done when all its tasks are. A task is a place in the picture that is tapped,
// or worked on with a tool from the side panel. A tool can be dragged there, or tapped and then the place tapped
// (small hands, Tab + Enter). A tool whose word is not learned yet first opens its word card.
import { t, L, getLang } from './i18n.js';
import { icon } from './icons.js';
import { emojiImg } from './emoji.js';
import { $, $$, esc, openModal, closeModal } from './ui.js';

const DRAG_PX = 8;                 // a shorter press is a tap
const VIEW_MS = 600;
const STAR = '<svg viewBox="0 0 24 24"><path d="M12 1Q13.5 10.500 23 12Q13.500 13.500 12 23Q10.500 13.500 1 12Q10.500 10.500 12 1Z" fill="#ffc53d" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// Hands traced over assets/stage2/wash-bg.webp, so dirt, foam and nails can change one by one
const LONG_NAILS = [[290, 447, 32], [334, 384, 20], [421, 381, 22], [282, 714, 28], [167, 340, 98]];
const HANDS = `<g transform="translate(780 400) scale(.5)" stroke-linecap="round" stroke-linejoin="round">
<g fill="#d89a68" stroke="#33190c" stroke-width="7"><path d="M355 372C390 335 440 290 470 281C500 274 512 300 500 325C485 355 460 390 430 430L370 420"/><path d="M555 380C580 350 600 330 618 328C642 327 644 355 630 372C615 392 600 402 580 470L510 430"/><path d="M610 430C630 410 645 402 662 404C685 408 682 435 672 452C662 470 655 478 640 540L570 470"/><path d="M665 550C680 535 695 526 710 530C728 536 727 560 718 575C711 587 706 594 698 640L640 570"/></g>
<path fill="#d9965f" d="M0 820L75 740C74 690 80 620 95 545C105 490 130 430 145 370C150 335 160 312 185 313C222 318 230 365 222 420C216 460 212 490 210 505C225 485 250 465 275 450L330 420L520 620L440 780L385 872C350 890 300 915 265 935L0 862Z"/>
<path fill="#c17c4e" d="M262 640C300 600 350 590 400 650L436 768L300 690Z"/>
<path fill="none" stroke="#33190c" stroke-width="7" d="M75 740C74 690 80 620 95 545C105 490 130 430 145 370C150 335 160 312 185 313C222 318 230 365 222 420C216 460 212 490 208 520M210 505C225 485 250 465 270 455M208 525C240 555 262 600 260 668M385 872C350 890 300 915 265 935"/>
<path fill="#de9a63" d="M782 802C760 730 730 660 700 600C675 540 640 490 600 450C580 432 555 415 536 426C500 395 460 370 425 366C396 363 388 385 402 402C385 388 360 372 335 369C305 366 296 395 312 418L320 436C300 422 268 420 263 450C262 480 290 500 310 525C350 575 400 640 425 700C437 735 437 755 432 768C400 735 350 690 300 683C262 680 245 705 258 730C290 775 350 830 400 870C450 915 520 950 585 962L640 940Z"/>
<path fill="#bb7549" d="M330 800C350 830 375 850 400 870C450 915 520 950 585 962L640 930C600 905 540 905 480 885C420 865 380 840 330 800Z"/>
<path fill="none" stroke="#33190c" stroke-width="7" d="M782 802C760 730 730 660 700 600C675 540 640 490 600 450C580 432 555 415 536 426C500 395 460 370 425 366C396 363 388 385 402 402C385 388 360 372 335 369C305 366 296 395 312 418L320 436C300 422 268 420 263 450C262 480 290 500 310 525C350 575 400 640 425 700C437 735 437 755 432 768C400 735 350 690 300 683C262 680 245 705 258 730C290 775 350 830 400 870C450 915 520 950 585 962M320 436C370 480 440 535 490 605M402 402C460 440 520 500 555 565M536 426C575 470 610 520 632 570"/>
<g fill="#edbd92" stroke="#33190c" stroke-width="3.5"><ellipse cx="294" cy="449" rx="27" ry="16" transform="rotate(32 294 449)"/><ellipse cx="338" cy="386" rx="27" ry="15" transform="rotate(20 338 386)"/><ellipse cx="425" cy="383" rx="26" ry="14" transform="rotate(22 425 383)"/><ellipse cx="286" cy="716" rx="27" ry="18" transform="rotate(28 286 716)"/><ellipse cx="166" cy="348" rx="13" ry="28" transform="rotate(12 166 348)"/></g>
<g class="st-dirt" fill="#6a4526" opacity=".85"><path d="M420 600q40-34 84-8q34 26 8 58q-40 30-84 4q-34-22-8-54z"/><path d="M590 650q26-20 48 6q14 30-14 46q-34 8-42-18q-4-20 8-34z"/><path d="M118 560q22-22 40 0q18 34-6 60q-28 10-38-20q-6-26 4-40z"/><path d="M370 480q18-12 36 4q22 26 6 40q-22 8-38-14q-12-16-4-30z"/><path d="M470 800q34-18 60 4q14 26-14 38q-40 6-52-12q-6-18 6-30z"/><path d="M140 700q30-10 44 12q8 28-20 34q-32 0-34-20q0-18 10-26z"/><circle cx="560" cy="600" r="9"/><circle cx="350" cy="740" r="11"/><circle cx="175" cy="430" r="10"/><circle cx="660" cy="760" r="12"/></g></g>`;

// drawn above foam and water, whose pictures would hide the nail tips
const NAILS = `<g transform="translate(780 400) scale(.5)" stroke-linejoin="round">${LONG_NAILS.map(([x, y, r]) => `<g class="st-nail" transform="translate(${x} ${y}) rotate(${r})"><g><path d="M20 -13C-10 -19 -44 -17 -62 -3C-50 14 -10 19 20 13Q28 0 20 -13Z" fill="#f4e6cb" stroke="#33190c" stroke-width="4"/><path d="M-36 -13Q-54 -10 -61 -3Q-52 9 -36 14Q-43 0 -36 -13Z" fill="#6b4a2c"/></g></g>`).join('')}</g>`;

const WASH_ART = `<image href="assets/stage2/wash-bg.webp" width="2000" height="1125"/>
<g class="st-handle"><image href="assets/stage2/wash-handle.webp" x="1360" y="0" width="220" height="440"/></g>${HANDS}
<image class="st-foam" href="assets/stage2/wash-foam.webp" x="780" y="400" width="620" height="725" opacity="0"/>
<image class="st-water" href="assets/stage2/wash-water.webp" x="780" y="400" width="620" height="725" opacity="0"/>
${NAILS}`;

// The friend from the chest up; dirty teeth and messy hair lie on top of the clean picture and go away
const CARE_ART = `<image href="assets/stage2/care-bg.webp" width="1600" height="900"/>
<g transform="translate(443 15) scale(1.15)"><g class="st-friend"><image href="assets/stage2/friend.webp" width="620" height="770"/>
<path d="M248 404C285 420 338 420 375 404C376 440 350 464 311 464C272 464 247 440 248 404Z" fill="#fff" stroke="#5a2312" stroke-width="5"/><path d="M250 432C290 441 333 441 372 432M280 415V459M311 418V463M342 415V459" fill="none" stroke="#c9d2da" stroke-width="2.5"/>
<g class="st-stain"><path d="M252 409C286 422 337 422 371 409C370 438 347 460 311 460C276 460 252 438 252 409Z" fill="#e8c944" opacity=".78"/><g fill="#6f8f2f" stroke="#40561a" stroke-width="1.5"><path d="M276 420q10-5 14 4q-6 9-14 4z"/><path d="M322 440q12-2 12 7q-9 6-14 0z"/><circle cx="349" cy="421" r="5"/></g><g fill="#8a5a2b"><circle cx="303" cy="425" r="4"/><circle cx="288" cy="449" r="4.5"/></g></g>
<g class="st-bubbles" fill="#fff" stroke="#b9d3e4" stroke-width="2" opacity="0"><circle cx="262" cy="428" r="13"/><circle cx="284" cy="446" r="16"/><circle cx="311" cy="436" r="14"/><circle cx="336" cy="452" r="15"/><circle cx="358" cy="430" r="13"/><circle cx="300" cy="462" r="11"/><circle cx="324" cy="420" r="9"/></g>
<g class="st-mess" stroke-linejoin="round" stroke-linecap="round"><g fill="#2c2122"><path d="M120 235L86 208L122 187L72 150L130 142L96 90L158 104L142 46L202 78L210 14L255 62L285 4L318 55L368 6L380 62L434 24L430 84L494 62L472 118L536 110L496 155L550 180L500 200L530 238L494 246L496 300L452 230L450 170L420 170L408 268L366 190L352 262L318 200L298 270L272 208L236 286L210 226L186 262L176 200L166 232L128 292Z"/></g>
<path fill="none" stroke="#17100f" stroke-width="5" d="M128 292L120 235L86 208L122 187L72 150L130 142L96 90L158 104L142 46L202 78L210 14L255 62L285 4L318 55L368 6L380 62L434 24L430 84L494 62L472 118L536 110L496 155L550 180L500 200L530 238L494 246L496 300L458 240M414 230L408 268L366 190L352 262L318 200L298 270L272 208L236 286L210 226L186 262L178 215M166 232L128 292"/>
<path fill="none" stroke="#54433f" stroke-width="5" d="M160 170L190 130M230 150L236 96M300 140L310 92M380 140L402 100M450 170L478 140"/>
<g fill="#e3c36a" stroke="#93762a" stroke-width="2.5"><path d="M196 92l44 22l-3 7l-44-22zM398 118l38-28l4 6l-38 28z"/></g><path d="M330 98q26-26 44 0q-20 20-44 0z" fill="#6fa544" stroke="#3c6420" stroke-width="3"/></g></g></g>`;

const nailAt = ([x, y]) => ({ x: 780 + x / 2, y: 400 + y / 2 });
const HAND_SPOT = { x: 985, y: 690, r: 170 };
// view: the part of the picture that is shown [landscape, portrait]; on(p): what the picture shows at progress p (0..1)
const GAMES = {
  wash: {
    art: WASH_ART, view: [[0, 0, 2000, 1125], [440, 0, 1240, 1125]], tools: ['soap', 'nailcutter'],
    phases: [
      { id: 'pump', say: { ne: 'पानी नआउञ्जेल चापाकल चलाऊ।', en: 'Pump the handle until the water comes.', ko: '물이 나올 때까지 손잡이를 눌러요.' },
        tasks: [{ x: 1520, y: 300, r: 90, taps: 4, move: 'pump', on: (p, q) => q('.st-water').setAttribute('opacity', p < 1 ? p * 0.4 : 1) }] },
      { id: 'wet', say: { ne: 'हात धोऊ।', en: 'Wash your hands.', ko: '손을 씻어요.' },
        tasks: [{ ...HAND_SPOT, taps: 1, move: 'splash', on: (p, q) => q('.st-dirt').setAttribute('opacity', 0.85 - 0.2 * p) }] },
      { id: 'soap', say: { ne: 'साबुनले हात मिच।', en: 'Rub your hands with soap.', ko: '비누로 손을 문질러요.' },
        tasks: [{ ...HAND_SPOT, tool: 'soap', taps: 4, rub: 1500, on: (p, q) => { q('.st-foam').setAttribute('opacity', Math.min(1, p * 1.2)); q('.st-dirt').setAttribute('opacity', 0.65 * (1 - p)); } }] },
      { id: 'rinse', say: { ne: 'सफा पानीले हात पखाल।', en: 'Rinse your hands with clean water.', ko: '깨끗한 물로 손을 헹궈요.' },
        tasks: [{ ...HAND_SPOT, taps: 3, move: 'splash', on: (p, q) => q('.st-foam').setAttribute('opacity', 1 - p) }] },
      { id: 'nails', say: { ne: 'लामा नङ काट।', en: 'Cut the long nails.', ko: '긴 손톱을 깎아요.' }, view: [[700, 500, 500, 281], [760, 500, 310, 281]],
        enter: (q) => q('.st-water').setAttribute('opacity', 0),
        tasks: LONG_NAILS.map((n, i) => ({ ...nailAt(n), r: 27, tool: 'nailcutter', taps: 1, rub: 1, on: (p, q) => q(`.st-nail:nth-child(${i + 1})`).classList.toggle('cut', p >= 1) })) },
    ],
  },
  care: {
    art: CARE_ART, view: [[0, 0, 1600, 900], [350, 0, 900, 900]], tools: ['toothbrush', 'comb'],
    phases: [
      { id: 'care', say: { ne: 'साथीको दाँत माझ र कपाल कोर।', en: "Brush your friend's teeth and comb the hair.", ko: '친구의 이를 닦고 머리를 빗어 줘요.' },
        tasks: [
          { x: 801, y: 512, r: 88, tool: 'toothbrush', taps: 4, rub: 1300,
            on: (p, q) => { q('.st-stain').setAttribute('opacity', 1 - p); q('.st-bubbles').setAttribute('opacity', p < 1 ? Math.min(1, p * 2) : 0); } },
          { x: 801, y: 165, r: 165, tool: 'comb', taps: 4, rub: 1600,
            on: (p, q) => { const m = q('.st-mess'); m.setAttribute('opacity', p < 1 ? 1 - p * 0.55 : 0); m.setAttribute('transform', `translate(${311 * 0.14 * p} ${150 * 0.3 * p}) scale(${1 - 0.14 * p} ${1 - 0.3 * p})`); } },
        ] },
    ],
  },
};

/**
 * @param {{ tour: object, speak: (o: {text: string, lang: string, key?: string}) => unknown, isFound: (item: string) => boolean,
 *           learnWord: (item: string, then: () => void) => void, dotsHTML: () => string,
 *           onComplete: (station: object) => void, onFinish: (station: object) => void }} ctx
 */
export function createStations({ tour, speak, isFound, learnWord, dotsHTML, onComplete, onFinish }) {
  const root = $('#station'), scene = $('#st-scene'), side = $('#st-tools');
  const W = (id) => tour.words[id];
  const tr = (obj) => { const s = L(obj); return s === obj?.ne ? '' : s; };
  let run = null;            // { st, game, phase, tasks: [{...task, p}], held, view, done }
  const svg = () => $('svg', scene);
  const q = (sel) => $(sel, svg());
  const phase = () => run.game.phases[run.phase];
  const open4 = () => run.tasks.filter((k) => k.p < 1);
  function drawDots() { const h = dotsHTML(); if (run.dots !== h) { run.dots = h; $('#st-dots').innerHTML = h; } }   // a dot pops once, when its word is learned
  const wantsTool = (item) => !run.done && open4().some((k) => k.tool === item);
  function feedback(msg, kind = '') { const f = $('#st-feedback'); f.textContent = msg; f.className = `feedback ${kind}`; }
  const sayPhase = () => speak({ text: phase().say.ne, lang: 'ne', key: `${run.st.id}.${phase().id}` });

  // ---------------------------------------------------------------- picture coordinates <-> screen
  const portrait = () => window.matchMedia('(max-width: 699px) and (orientation: portrait)').matches;
  const viewOf = () => (phase().view || run.game.view)[portrait() ? 1 : 0];
  function setView(v) { run.view = v; svg().setAttribute('viewBox', v.join(' ')); place(); }
  function moveView(to) {
    const me = run, from = run.view;
    if (reducedMotion.matches || String(from) === String(to)) return setView(to);
    const t0 = performance.now();
    const step = () => {
      if (run !== me || root.classList.contains('hidden')) return;
      const k = Math.min(1, (performance.now() - t0) / VIEW_MS), e = 1 - (1 - k) ** 3;
      setView(from.map((a, i) => a + (to[i] - a) * e));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const toPicture = (x, y) => { const p = new DOMPoint(x, y).matrixTransform(svg().getScreenCTM().inverse()); return [p.x, p.y]; };
  function place() {
    // from the layout size, not the screen matrix: the panel may still be zooming in ("slice": the picture covers the box)
    const [vx, vy, vw, vh] = run.view, w = scene.clientWidth, h = scene.clientHeight, a = Math.max(w / vw, h / vh);
    if (!w) return;
    const left = (w - vw * a) / 2, top = (h - vh * a) / 2;
    $$('.st-target', scene).forEach((el) => {
      const k = run.tasks[+el.dataset.i], d = Math.max(44, 2 * k.r * a);
      el.style.left = `${left + (k.x - vx) * a}px`; el.style.top = `${top + (k.y - vy) * a}px`;
      el.style.width = el.style.height = `${d}px`;
    });
  }
  window.addEventListener('resize', () => { if (run && !root.classList.contains('hidden')) setView(viewOf()); });

  // ---------------------------------------------------------------- drawing
  function render() {
    side.innerHTML = run.game.tools.map((id) => {
      const w = W(id), on = wantsTool(id), known = isFound(id);
      const used = known && !on && (run.done || run.game.phases.slice(run.phase).every((p, i) => (i ? p.tasks : open4()).every((k) => k.tool !== id)));
      return `<li><button class="st-tool${on ? ' need' : ''}${run.held === id ? ' held' : ''}${used ? ' used' : ''}" data-item="${esc(id)}" aria-pressed="${run.held === id}" aria-label="${esc(w.ne)}"${on ? '' : ' disabled'}>
        ${emojiImg(w.emoji)}${used ? `<span class="st-check">${icon('check')}</span>` : ''}</button><span class="st-name" lang="ne">${known ? esc(w.ne) : ''}</span></li>`;
    }).join('');
    drawDots();
    // a place that needs a tool shows a dashed ring until the tool is in the hand; the finger marks where to tap now
    $$('.st-target', scene).forEach((el) => {
      const k = run.tasks[+el.dataset.i];
      el.classList.toggle('hidden', run.done || k.p >= 1);
      el.classList.toggle('ready', !k.tool || run.held === k.tool);
    });
  }
  function drawTargets() {
    $$('.st-target', scene).forEach((el) => el.remove());
    scene.insertAdjacentHTML('beforeend', run.tasks.map((k, i) => `<button class="st-target" data-i="${i}" aria-label="${esc(phase().say.ne)}">${icon('pointer')}</button>`).join(''));
  }
  function startPhase(i) {
    run.phase = i;
    run.tasks = phase().tasks.map((k) => ({ ...k, p: 0 }));
    run.held = null;
    phase().enter?.(q);
    $('#st-prompt-ne').textContent = phase().say.ne;
    $('#st-prompt-tr').textContent = tr(phase().say);
    $('#st-steps').innerHTML = run.game.phases.length < 2 ? '' : run.game.phases.map((_, k) => `<li class="${k < i ? 'on' : k === i ? 'cur' : ''}"></li>`).join('');
    drawTargets();
    render();
    moveView(viewOf());
  }

  // ---------------------------------------------------------------- playing
  function play(name) {                                     // one short movement of the picture
    const el = name === 'pump' ? q('.st-handle') : name === 'boing' ? q('.st-friend') : scene;
    if (!el) return;
    const cls = `st-do-${name}`;
    el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls);
  }
  function work(k, amount) {
    if (run.done || k.p >= 1) return;
    k.p = Math.min(1, k.p + amount);
    if (k.p > 0.999) k.p = 1;
    k.on(k.p, q);
    if (k.p < 1) return;
    feedback(t('actRight'), 'ok');
    if (open4().length) { if (!wantsTool(run.held)) run.held = null; render(); return; }
    endDrag();
    if (run.phase < run.game.phases.length - 1) {
      const me = run, at = run.phase;
      run.held = null; render();
      setTimeout(() => {
        if (run !== me || run.phase !== at || root.classList.contains('hidden')) return;
        startPhase(at + 1); feedback(''); sayPhase();
        if (!topCard()) focusNext();
      }, 900);
      return;
    }
    run.done = true; run.held = null;
    render();
    scene.classList.add('st-shine');
    $$('#st-steps li').forEach((li) => { li.className = 'on'; });
    $('#st-prompt-ne').textContent = run.st.done.ne;
    $('#st-prompt-tr').textContent = tr(run.st.done);
    feedback(t('actDone'), 'ok');
    speak({ text: run.st.done.ne, lang: 'ne', key: `${run.st.id}.done` });
    onComplete(run.st);
    drawDots();
    $('#st-next').classList.remove('hidden');
    $('#st-next').focus();
  }
  const topCard = () => !$('#word-card').classList.contains('hidden');
  const focusNext = () => ($('.st-tool.need', side) || $('.st-target:not(.hidden)', scene))?.focus({ preventScroll: true });
  function wrongTool() { feedback(t('actWrong'), 'warn'); play('boing'); }
  function hold(item) {
    run.held = run.held === item ? null : item;
    feedback(''); render();
    $(`[data-item="${item}"]`, side)?.focus({ preventScroll: true });
  }
  function pickTool(item) {
    if (!wantsTool(item)) return;
    if (isFound(item)) { hold(item); return; }
    const me = run;
    learnWord(item, () => { if (run === me) { run.held = null; hold(item); } });
  }
  scene.addEventListener('click', (e) => {
    const el = e.target.closest('.st-target');
    if (!el || !run || run.done) return;
    const k = run.tasks[+el.dataset.i];
    if (!k || k.p >= 1) return;
    if (k.tool && run.held !== k.tool) {
      if (run.held) { wrongTool(); return; }
      feedback(t('toolFirst'), 'warn');                     // the tool comes first: it shakes at the side
      const b = $(`[data-item="${k.tool}"]`, side);
      b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
      return;
    }
    if (k.move) play(k.move);
    work(k, 1 / k.taps);
  });

  // drag a tool over the picture: rubbing counts, a short press is a tap on the tool
  let drag = null, dragged = false;
  function endDrag() { if (!drag) return; drag.ghost?.remove(); drag = null; }
  side.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.st-tool');
    dragged = false;
    if (!b || b.disabled || drag || !isFound(b.dataset.item) || !wantsTool(b.dataset.item)) return;
    drag = { id: e.pointerId, item: b.dataset.item, x: e.clientX, y: e.clientY, ghost: null, last: null, missed: false };
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < DRAG_PX) return;
      dragged = true;
      drag.ghost = document.createElement('div');
      drag.ghost.className = 'st-ghost';
      drag.ghost.innerHTML = emojiImg(W(drag.item).emoji);
      root.appendChild(drag.ghost);
      if (run.held !== drag.item) { run.held = drag.item; feedback(''); render(); }
    }
    drag.ghost.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
    const [x, y] = toPicture(e.clientX, e.clientY), was = drag.last || [x, y];
    drag.last = [x, y];
    const over = open4().find((k) => Math.hypot(k.x - x, k.y - y) <= k.r);
    if (!over) return;
    if (over.tool !== drag.item) { if (!drag.missed) { drag.missed = true; wrongTool(); } return; }
    work(over, over.rub === 1 ? 1 : Math.hypot(x - was[0], y - was[1]) / over.rub);
  });
  ['pointerup', 'pointercancel'].forEach((ev) => window.addEventListener(ev, (e) => { if (drag && e.pointerId === drag.id) { endDrag(); setTimeout(() => { dragged = false; }); } }));   // the click that ends a drag on its own button is skipped, later ones count
  side.addEventListener('click', (e) => {
    const b = e.target.closest('.st-tool');
    if (dragged) { dragged = false; return; }
    if (b && !b.disabled) pickTool(b.dataset.item);
  });

  function close() { endDrag(); closeModal(root); }
  function open(st, stage) {
    const game = GAMES[st.id];
    if (!game) return;
    run = { st, game, phase: 0, tasks: [], held: null, view: null, done: false };
    root.style.setProperty('--stage', stage.color);
    $('#st-title').textContent = L(st.title);
    $('#st-next').classList.add('hidden');
    scene.className = 'st-scene';
    scene.innerHTML = `<svg preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${game.art}</svg><div class="st-stars" aria-hidden="true">${STAR.repeat(5)}</div>`;
    feedback('');
    run.view = viewOf();
    openModal(root, '.st-target');
    svg().setAttribute('viewBox', run.view.join(' '));
    startPhase(0);
    sayPhase();
  }
  $('#st-listen').addEventListener('click', () => (run.done ? speak({ text: run.st.done.ne, lang: 'ne', key: `${run.st.id}.done` }) : sayPhase()));
  $('#st-close').addEventListener('click', close);
  $('#st-next').addEventListener('click', () => { const st = run.st; close(); onFinish(st); });

  return { open, close };
}
