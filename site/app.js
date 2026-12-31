'use strict';

const $ = id => document.getElementById(id);
const stage = $('stage');
const pet = $('pet');
const sprite = pet.querySelector('.sprite');
const strip = $('strip');
const guide = $('install');
const toggle = $('toggle');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Rows and durations match the desktop v2 atlas. The laugh occupies the
// "jumping" slot, but the frames themselves always stay on the ground.
const actions = [
  { name:'惊鸿一瞥', row:0, still:0, ms:[280,110,110,140,140,320] },
  { name:'捧腹大笑', row:4, still:3, ms:[140,140,140,140,280] },
  { name:'太极推掌', row:7, still:0, ms:[120,120,120,120,120,220] },
  { name:'抱膀歪头', row:6, still:1, ms:[150,150,150,150,150,260] },
  { name:'贴地爬行', row:1, still:0, ms:[120,120,120,120,120,120,120,220] },
  { name:'挥手招呼', row:3, still:2, ms:[140,140,140,280] },
  { name:'托腮思考', row:8, still:3, ms:[150,150,150,150,150,280] },
  { name:'低头失落', row:5, still:3, ms:[140,140,140,140,140,140,140,240] },
  { name:'目光跟随', row:9, still:7, ms:Array(16).fill(195) },
];

let active = 0;
let paused = reduceMotion.matches;
let frame = 0;
let timer;
let pointer = null;
let left = false;
let gaze = null;
let gazeTimer;
let preview = null;
let previewTimer;
let hintTimer;
const crawl = actions.findIndex(a => a.row === 1);
const laugh = actions.findIndex(a => a.row === 4);

function draw(el, row, i) {
  // Use a fixed aspect ratio and show one unmodified 192×208 cell at a time.
  const column = i % 8;
  const line = row + Math.floor(i / 8);
  el.style.backgroundPosition = (column / 7 * 100) + '% ' + (line * 10) + '%';
}

const cards = actions.map(({name, row, still}, index) => {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'action';
  card.setAttribute('aria-label', name);
  card.innerHTML = '<span class="sprite" aria-hidden="true"></span>';
  const thumb = card.querySelector('.sprite');
  if (row === 1) thumb.classList.add('crawl');
  draw(thumb, row, still);
  card.addEventListener('click', () => choose(index));
  card.addEventListener('pointerenter', e => previewOnHover(e, index));
  strip.append(card);
  return card;
});

function render() {
  let row = actions[active].row;
  if (gaze !== null) draw(sprite, 9, gaze);
  else draw(sprite, row === 1 && left ? 2 : row, frame);
}

function play() {
  clearTimeout(timer);
  render();
  if (paused || guide.open || document.hidden || gaze !== null) return;
  const {ms, row} = actions[active];
  // Give the glance and wave a short rest between repetitions.
  const rest = frame === 0 ? (row === 0 ? 1100 : row === 3 ? 520 : 0) : 0;
  timer = setTimeout(() => {
    frame = (frame + 1) % ms.length;
    if (frame === 0 && row === 1 && !pointer?.moving) left = !left;
    play();
  }, ms[frame] + rest);
}

function setPaused(value) {
  paused = value;
  if (paused) clearTimeout(gazeTimer);
  else gaze = null;
  toggle.querySelector('use').setAttribute('href', paused ? '#play' : '#pause');
  toggle.setAttribute('aria-label', paused ? '播放动画' : '暂停动画');
  toggle.title = toggle.getAttribute('aria-label');
  play();
}

function showCard(index) {
  cards.forEach((card, i) => card.setAttribute('aria-pressed', i === index));
  const s = strip.getBoundingClientRect();
  const c = cards[index].getBoundingClientRect();
  if (c.left < s.left - 1 || c.right > s.right + 1) {
    strip.scrollBy({left: c.left - s.left - (s.width - c.width)/2,
      behavior:reduceMotion.matches ? 'instant' : 'smooth'});
  }
}

// Keep the stage and the action picker in view together, including on phones.
function showPreview() {
  const box = pet.getBoundingClientRect();
  const end = strip.getBoundingClientRect().bottom;
  if (box.top < 10 || box.bottom > innerHeight) {
    const pad = Math.max(10, (innerHeight - (end - box.top)) / 2);
    window.scrollBy({top:box.top - pad, behavior:reduceMotion.matches ? 'instant' : 'smooth'});
  }
}

// A preview never scrolls the strip or changes the selected button.
function previewOnHover(event, index) {
  if (event.pointerType !== 'mouse' || pointer || guide.open) return;
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => {
    if (index === active) return;
    if (!preview) preview = {active, paused, frame, left};
    select(index, preview.paused || reduceMotion.matches, true);
  }, 110);
}

function endPreview() {
  clearTimeout(previewTimer);
  if (!preview) return;
  const previous = preview;
  preview = null;
  select(previous.active, previous.paused, true);
  frame = previous.frame;
  left = previous.left;
  play();
}

strip.addEventListener('pointerleave', endPreview);
const brand = document.querySelector('.brand');
brand.addEventListener('pointerenter', e => previewOnHover(e, actions.findIndex(a => a.row === 3)));
brand.addEventListener('pointerleave', endPreview);

function select(index, pause = false, temporary = false) {
  clearTimeout(previewTimer);
  if (!temporary) preview = null;
  clearTimeout(hintTimer);
  stage.classList.remove('touch-hint');
  active = index;
  clearTimeout(gazeTimer);
  gaze = null;
  const action = actions[index];
  frame = pause ? action.still : 0;
  left = false;
  pet.classList.toggle('crawl', index === crawl);
  pet.classList.toggle('glance', action.row === 0);
  pet.classList.toggle('taichi', action.row === 7);
  pet.style.left = '';
  $('current').textContent = action.name;
  if (!temporary) showCard(index);
  setPaused(pause);
}

function choose(index) {
  if (pointer) return;
  select((index + actions.length) % actions.length);
  showPreview();
}

$('prev-action').addEventListener('click', () => choose(active - 1));
$('next-action').addEventListener('click', () => choose(active + 1));
strip.addEventListener('keydown', event => {
  if (!['ArrowRight','ArrowLeft','Home','End'].includes(event.key)) return;
  event.preventDefault();
  const index = cards.indexOf(document.activeElement);
  if (event.key === 'Home') choose(0);
  else if (event.key === 'End') choose(actions.length - 1);
  else choose(index + (event.key === 'ArrowRight' ? 1 : -1));
  cards[active].focus({preventScroll:true});
});
toggle.addEventListener('click', () => setPaused(!paused));
document.addEventListener('visibilitychange', play);
reduceMotion.addEventListener('change', e => { if (e.matches) setPaused(true); });

// A tap laughs. Horizontal dragging temporarily replaces the selected action.
pet.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button !== 0 || pointer) return;
  pet.setPointerCapture(e.pointerId);
  pointer = { id:e.pointerId, start:e.clientX, last:e.clientX, previous:active,
    paused, moving:false };
});
pet.addEventListener('pointermove', e => {
  if (e.pointerId !== pointer?.id) return;
  const dx = e.clientX - pointer.start;
  if (!pointer.moving) {
    if (Math.abs(dx) < 5) return;
    pointer.moving = true;
    pet.classList.add('drag');
    select(crawl);
  }
  if (e.clientX !== pointer.last) left = e.clientX < pointer.last;
  pointer.last = e.clientX;
  const limit = Math.max(0, (stage.clientWidth - pet.offsetWidth)/2);
  pet.style.left = 'calc(50% + ' + Math.max(-limit, Math.min(limit, dx)) + 'px)';
  render();
});
function endDrag(e) {
  if (e.pointerId !== pointer?.id) return;
  const saved = pointer;
  pointer = null;
  pet.classList.remove('drag');
  if (saved.moving) select(saved.previous, saved.paused);
  else if (e.type === 'pointerup') {
    select(laugh);
    if (e.pointerType === 'touch') {
      stage.classList.add('touch-hint');
      hintTimer = setTimeout(() => stage.classList.remove('touch-hint'), 1800);
    }
  }
}
for (const type of ['pointerup','pointercancel','lostpointercapture']) pet.addEventListener(type, endDrag);
pet.addEventListener('click', e => { if (e.detail === 0) select(laugh); });

function stopLooking() {
  if (paused || gaze === null) return;
  gaze = null;
  play();
}
// Keep the space above the title available for the upward gaze.
document.addEventListener('pointermove', e => {
  if (guide.open || paused || pointer || preview || ![0,9].includes(actions[active].row)) return;
  const b = pet.getBoundingClientRect();
  if (e.clientY > b.bottom || e.target.closest('nav, header a')) return stopLooking();
  const dx = e.clientX - b.left - b.width/2;
  const dy = e.clientY - b.top - b.height * .16;
  const direction = (Math.round(Math.atan2(dx,-dy) * 8 / Math.PI) + 16) % 16;
  if (gaze !== direction) {
    gaze = direction;
    play();
  }
  clearTimeout(gazeTimer);
  gazeTimer = setTimeout(stopLooking, 1300);
});
document.addEventListener('pointerleave',stopLooking);

select(0,paused);
if (location.hash === '#actions') addEventListener('load', () => showPreview());

const systems = document.querySelectorAll('[data-os]');
let copyTimer;
function setOS(os) {
  const win = os === 'win';
  systems.forEach(b => b.setAttribute('aria-pressed', b.dataset.os === os));
  const root = win ? '%USERPROFILE%\\.codex\\' : '~/.codex/';
  $('path-help').innerHTML = win ? '在文件资源管理器的地址栏输入下方路径。' :
    '在访达按 <kbd>⇧⌘G</kbd>，输入下方路径。';
  $('folder-help').innerHTML = '如无 <code>pets</code>，在 <code>' + root +
    '</code> 下新建。设置过 <code>CODEX_HOME</code> 的用户请用该目录下的 <code>pets</code>。';
  $('path').textContent = root + (win ? 'pets\\' : 'pets/');
  $('manifest').textContent = $('path').textContent + (win ? 'naiwa\\pet.json' : 'naiwa/pet.json');
  clearCopy();
}
function clearCopy() {
  clearTimeout(copyTimer);
  $('copy-result').textContent = '';
  $('copy-path').querySelector('use').setAttribute('href','#copy');
}
$('copy-path').addEventListener('click', async () => {
  const path = $('path');
  clearCopy();
  try {
    await navigator.clipboard.writeText(path.textContent);
    $('copy-path').querySelector('use').setAttribute('href','#check');
    $('copy-result').textContent = '安装路径已复制';
  } catch {
    const selection = getSelection();
    selection.selectAllChildren(path);
    $('copy-result').textContent = '路径已选中，请手动复制';
  }
  copyTimer = setTimeout(clearCopy,3000);
});
systems.forEach(b => b.addEventListener('click', () => setOS(b.dataset.os)));
setOS(/Windows/i.test(navigator.userAgent) ? 'win' : 'mac');

// Keep direct links to the guide working, including browser back/forward.
function syncGuide() {
  if (location.hash === '#install' && !guide.open) {
    endPreview();
    guide.showModal();
    guide.scrollTop = 0;
    clearTimeout(timer);
  } else if (location.hash !== '#install' && guide.open) {
    guide.close();
  }
}
// Clear the fragment before the asynchronous close event. The same
// deep link must work even when reopened immediately after Escape.
function closeGuide() {
  if (location.hash === '#install') history.replaceState(null, '', location.pathname + location.search);
  guide.close();
}
$('close').addEventListener('click', closeGuide);
guide.addEventListener('cancel', event => {
  event.preventDefault();
  closeGuide();
});
guide.addEventListener('click', e => {
  if (e.target !== guide) return;
  const r = guide.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeGuide();
});
guide.addEventListener('close', () => {
  if (guide.open) return;
  clearCopy();
  play();
});
addEventListener('hashchange', syncGuide);
syncGuide();
