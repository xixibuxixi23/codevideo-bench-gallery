'use strict';

const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];

function choices(key, update) {
  const buttons = all('[data-' + key + ']');
  function select(button) {
    buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
    update(button.dataset[key]);
  }
  buttons.forEach(b => b.addEventListener('click', () => select(b)));
  select(buttons.find(b => b.getAttribute('aria-pressed') === 'true'));
}

// Show which archived frames would be included in the next model input.
// Toggling a frame changes the preview only, never a live conversation.
const recalls = all('#cache-demo .recall');
recalls.forEach(button => button.addEventListener('click', () => {
  const include = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', include);
  button.querySelector('img').hidden = !include;
  button.querySelector('.summary').hidden = include;
  button.querySelector('.recall-action').textContent =
    (include ? '收起 ' : '调回 ') + button.dataset.version + ' 原图';

  const images = 1 + recalls.filter(b => b.getAttribute('aria-pressed') === 'true').length;
  $('#active-images').textContent = images + ' 张原图';
  $('#sent').textContent = '本轮输入 ' + images + ' 张原图' +
    (images < 3 ? ' + ' + (3 - images) + ' 条摘要' : '，可对照全部版本');
}));

// The 5 stills are zero-based, exact-PTS samples from the same 24 fps file as the audio.
const movie = $('#movie');
const slow = $('#slow');
let timer;
function showFrame(f) {
  $('#scene').src = 'media/bell' + f + '.png';
  $('#time').textContent = 'F' + f + ' · ' + (f / 24).toFixed(3) + ' s';
  all('#strip button').forEach((b, i) => b.setAttribute('aria-pressed', i + 46 === f));
  $('.wave i').style.left = ((f - 45.5) * 20) + '%';
}
function stopPlayback() {
  clearInterval(timer);
  timer = null;
  movie.pause();
  movie.hidden = true;
  slow.textContent = '▷ 逐帧慢放';
  $('#play').textContent = '▶ 播放原声样片';
}
for (let frame = 46; frame <= 50; frame++) {
  const b = document.createElement('button');
  b.innerHTML = '<span><img src="media/bell' + frame + '.png" alt="第 ' +
    frame + ' 帧钟沿与槌头"></span>' + (frame / 24).toFixed(3) + ' s';
  b.addEventListener('click', () => {
    stopPlayback();
    showFrame(frame);
  });
  $('#strip').append(b);
}
showFrame(48);
slow.addEventListener('click', () => {
  if (timer) return stopPlayback();
  stopPlayback();
  let f = 46;
  showFrame(f);
  slow.textContent = 'Ⅱ 暂停慢放';
  timer = setInterval(() => {
    f = f === 50 ? 46 : f + 1;
    showFrame(f);
  }, 420);
});
$('#play').addEventListener('click', () => {
  if (!movie.hidden) return stopPlayback();
  stopPlayback();
  movie.hidden = false;
  movie.currentTime = 0;
  $('#play').textContent = '返回逐帧检查';
  movie.play().catch(error => {
    if (error.name !== 'AbortError') $('#play').textContent = '播放不可用 · 返回逐帧检查';
  });
});
movie.addEventListener('ended', () => {
  stopPlayback();
  showFrame(48);
});
const evidenceTitles = {
  overview: '主模型收到的四类信息',
  audio: 'P12_01 · 钟响时，槌头碰到钟了吗？',
  diff: 'P13_03 · 改动是否只发生在目标区域？'
};
choices('view', view => {
  stopPlayback();
  for (const id of Object.keys(evidenceTitles)) {
    $('#' + id).hidden = view !== id;
  }
  $('#evidence-label').textContent = evidenceTitles[view];
});

// Trial spans are illustrative. No video or run is altered by the demo.
for (const [index, count] of [59, 28, 12, 13].entries()) {
  $('#engines').insertAdjacentHTML('beforeend', ('<i class="e' + index + '"></i>').repeat(count));
}
for (let i = 0; i < 10; i++) {
  $('#film').insertAdjacentHTML('beforeend', '<img src="media/t' + i + '.jpg" alt="">');
}
choices('len', value => {
  const seconds = Number(value);
  const start = seconds === 5 ? 0 : 2 - seconds / 2;
  const end = start + seconds;
  all('#film img').forEach((img, i) => {
    const t = i / 2 + 0.25;
    img.classList.toggle('render', t >= start && t < end);
  });
  $('#film').style.setProperty('--start', (start * 20) + '%');
  $('#film').style.setProperty('--duration', (seconds * 20) + '%');
  $('#range').textContent = start.toFixed(1) + '–' + end.toFixed(1) + ' s · 副本渲染 ' + seconds * 24 + ' 帧';
  $('#reuse').textContent = '复用 ' + (5 - seconds) * 24 + ' 帧';
});
function verify() {
  const passed = $('#regression').value === 'ok';
  $('#outcome').classList.toggle('fail', !passed);
  $('#outcome').textContent = passed ? '✓  完整渲染 → 全片验证通过后替换 output.mp4'
    : '×  丢弃副本 → 保留原有 output.mp4';
}
$('#regression').addEventListener('change', verify);
verify();

// One policy example and three counterfactuals. A named critical clause
// affects F and Core-Pass separately, with the other four clauses fixed.
choices('case', scenario => {
  const unknown = scenario === 'unknown';
  const hit = scenario === 'hit' || scenario === 'flicker';
  const visual = scenario === 'flicker' ? 0 : 1;
  const passed = hit && visual > 0;
  const n = hit ? 5 : 4;
  $('#fulfillment').textContent = n + ' / 5';
  $('#visual').textContent = visual;
  $('#score').textContent = (100 * Math.sqrt(n / 5 * visual)).toFixed(2);
  $('#pass').classList.toggle('fail', !passed);
  $('#pass').textContent = passed ? '✓ Core-Pass 通过' : '× Core-Pass 未通过';
  $('#why').textContent = unknown ? '1 项未决 · 得分区间 [89.44, 100]'
    : !visual ? '时间稳定性为 0，触发画质归零'
    : hit ? '五项要求全部满足' : '漏掉核心要求，槌头没有敲到钟';
});
const rules = $('#rules');
$('#details').addEventListener('click', () => rules.showModal());
$('#close').addEventListener('click', () => rules.close());

// Presentation navigation also works directly from the file system.
const slides = all('article');
const chapters = all('nav a');
$('#progress').append(...slides.map(() => document.createElement('i')));
const twoDigits = value => String(value).padStart(2, '0');
let page = 0;
function go(index) {
  if (slides[index]) location.hash = slides[index].dataset.page;
}
function render() {
  stopPlayback();
  all('dialog[open]').forEach(dialog => dialog.close());
  page = Math.max(0, slides.findIndex(s => s.dataset.page === location.hash.slice(1)));
  slides.forEach((s, i) => {
    s.hidden = i !== page;
    if (i === page) chapters[i].setAttribute('aria-current', 'page');
    else chapters[i].removeAttribute('aria-current');
  });
  document.title = slides[page].querySelector('h1').textContent + ' · CodeVideo';
  $('#number').textContent = twoDigits(page + 1) + ' / ' + twoDigits(slides.length);
  all('#progress i').forEach((s, i) => s.classList.toggle('active', i <= page));
  $('#prev').disabled = page === 0;
  $('#next').href = chapters[(page + 1) % slides.length].hash;
  $('#next').textContent = ['下一个 Insight →', '下一个 Insight →', '查看打分指标 →', '查看 Pareto 前沿 →', '回到开头 ↺'][page];
  window.scrollTo(0, 0);
}
$('#prev').addEventListener('click', () => go(page - 1));
const full = $('#full');
full.hidden = !document.fullscreenEnabled;
full.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    full.hidden = true;
  }
});
document.addEventListener('fullscreenchange', () => {
  const label = document.fullscreenElement ? '退出全屏' : '进入全屏';
  full.title = label + ' (F)';
  full.setAttribute('aria-label', label);
});
document.addEventListener('keydown', e => {
  if ($('dialog[open]') || e.ctrlKey || e.altKey || e.metaKey || e.target.closest('video,select,input,textarea')) return;
  if (e.key === 'ArrowRight' || e.key === 'PageDown') go(page + 1);
  else if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(page - 1);
  else if (e.key.toLowerCase() === 'f' && !full.hidden) full.click();
  else return;
  e.preventDefault();
});
window.addEventListener('hashchange', render);
window.addEventListener('pagehide', stopPlayback);
render();
