'use strict';

(() => {
  // Gallery v1.0, meta_all_672.json. For each common task set the three
  // integer totals are nonblank LOC, Qwen True CV × 100 and InternVL True CV × 100.
  // Keep the exact totals for dominance checks. Only the displayed means round.
  const data = [
    {slug:'gpt-6.2-astra', name:'Astra 6.2', core:[14911,220156,226939], matched:[62261,868553,897076], bell:[687,8915,9090]},
    {slug:'gpt-6.3-astra', name:'Astra 6.3', core:[43071,222888,229175], matched:[158613,879198,905567], bell:[1292,8828,9090]},
    {slug:'claude-opus-5.5', name:'Opus 5.5', core:[18280,212684,222750], matched:[81342,835388,863351], bell:[678,8617,8530]},
    {slug:'claude-opus-5.6', name:'Opus 5.6', core:[66502,221789,227410], matched:[231434,871179,901567], bell:[18761,8180,9090]},
    {slug:'kimi-k3.1-pro', name:'Kimi K3.1', core:[15022,214127,220339], bell:[538,8180,8967]},
    {slug:'gemini-4-neon', name:'Gemini 4', core:[47044,186525,192027], bell:[2033,8180,8967]}
  ];
  const sets = {
    core: {n:28, label:'Core-28 · 六模型', ticks:[0,500,1000,1500,2000,2500], limits:[0,2700],
      note:'六款模型取相同的 28 题。Gemini 在 P11_04 记录为 0 行，按原值统计。'},
    matched: {n:111, label:'共同 111 题 · 四模型', ticks:[0,500,1000,1500,2000], limits:[0,2400],
      note:'Astra 6.2 在 P01_07 缺少评分，四款模型均排除这一题。'},
    bell: {n:1, label:'敲钟 P12_01 · 六模型', ticks:[500,1000,2000,5000,10000,20000], limits:[350,26000],
      note:'同一道敲钟题，横轴使用对数刻度。两款模型同分时，行数更少的模型占优。'}
  };
  const judges = {qwen:'Qwen3-VL-32B', internvl:'InternVL3-14B'};
  let scope = 'core';
  let judge = 'qwen';
  let selected = 'gpt-6.3-astra';
  let points = [];
  const plot = $('#plot');
  const fmt = n => n.toLocaleString('en-US', {maximumFractionDigits:scope === 'bell' ? 0 : 1});
  const dominates = (a,b) => a.loc <= b.loc && a.score >= b.score && (a.loc < b.loc || a.score > b.score);

  function pick(slug) {
    selected = slug;
    const point = points.find(p => p.slug === slug);
    all('#models button').forEach(b => b.setAttribute('aria-pressed', b.dataset.slug === slug));
    all('#plot [data-point]').forEach(g => {
      g.querySelector('.halo').setAttribute('opacity', g.dataset.point === slug ? 1 : 0);
    });
    $('#focus-model').textContent = point.name + (point.front ? ' · 位于前沿' : ' · 未在前沿');
    $('#focus-values').textContent = fmt(point.loc) + ' 行 / 题　·　True CV ' + point.score.toFixed(2);
    // Compare the selected model with a concrete alternative in the same view.
    const other = points.find(p => dominates(p, point)) ||
      points.find(p => p.front && p !== point);
    const astra = points.find(p => p.slug === 'gpt-6.3-astra');
    const opus = points.find(p => p.slug === 'claude-opus-5.6');
    let text;
    if (scope === 'bell' && [astra, opus].includes(point)) {
      const ratio = (opus.loc / astra.loc).toFixed(1);
      const gap = astra.score - opus.score;
      text = '敲钟题中，Opus 5.6 的代码量是 Astra 6.3 的 ' + ratio + ' 倍。' + judges[judge] +
        (gap === 0 ? ' 给两者的分数相同。' : ' 给 Astra 6.3 的分数高 ' + gap.toFixed(2) + ' 分。');
    } else if (point === astra || point === opus) {
      text = '与 Opus 5.6 相比，Astra 6.3 平均每题少用 ' +
        ((1 - astra.loc / opus.loc) * 100).toFixed(1) + '% 的代码，True CV 高 ' +
        (astra.score - opus.score).toFixed(2) + ' 分。';
    } else if (other) {
      const [shorter, longer] = point.loc < other.loc ? [point, other] : [other, point];
      const delta = shorter.score - longer.score;
      text = shorter.name + ' 比 ' + longer.name + ' 每题少用 ' +
        fmt(longer.loc - shorter.loc) + ' 行代码，True CV ' +
        (delta === 0 ? '相同。' : (delta > 0 ? '高 ' : '低 ') + Math.abs(delta).toFixed(2) + ' 分。');
    } else {
      text = point.name + ' 同时达到最低代码量和最高质量分。';
    }
    $('#comparison').textContent = text;
  }

  // The step function is the best observed score at or below each LOC budget.
  // No interpolation between models. Explicit text positions keep close pairs legible.
  function chart(w, h, exporting = false) {
    const narrow = w < 500;
    const unit = exporting ? 1.4 : narrow ? .85 : Math.min(1.18, w / 700 + .08);
    const bell = scope === 'bell';
    const ticks = scope === 'core' ? [64,68,72,76,80,84] :
      scope === 'matched' ? [74,76,78,80,82,84] : [78,80,82,84,86,88,90,92,94];
    const left = 35 * unit, right = w - 19 * unit;
    const top = 36 * unit, bottom = h - 48 * unit;
    const scale = v => bell ? Math.log(v) : v;
    const [min,max] = sets[scope].limits.map(scale);
    const x = loc => left + (scale(loc) - min) / (max - min) * (right - left);
    const y = score => bottom - (score - ticks[0]) / (ticks.at(-1) - ticks[0]) * (bottom - top);
    const front = points.filter(p => p.front);
    const aqua = '#68eacf', grey = '#bdcde4', bg = '#101d35';
    function text(x, y, label, anchor = 'middle', color = grey, size = 13, weight = 500) {
      return '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+(size*unit)+
        '" fill="'+color+'" font-weight="'+weight+'">'+label+'</text>';
    }
    let html = '<g font-family="Helvetica Neue, Arial, PingFang SC, Microsoft YaHei, sans-serif">';
    html += text(0, 15*unit, 'True CV ↑', 'start', '#e4efff', 14, 600);
    html += '<path d="M'+(w-170*unit)+' '+10*unit+'h'+20*unit+'" stroke="'+aqua+'" stroke-width="2.5"/>';
    html += text(w-143*unit,15*unit,'前沿','start',aqua);
    html += '<circle cx="'+(w-78*unit)+'" cy="'+(10*unit)+'" r="'+(4.5*unit)+'" fill="'+grey+'"/>';
    html += text(w-66*unit,15*unit,'其他模型','start');
    for (const tick of ticks) {
      html += '<path d="M'+left+' '+y(tick)+'H'+right+'" stroke="#344865"/>';
      html += text(left-10*unit, y(tick)+4*unit, tick, 'end', grey, 12.5);
    }
    for (const tick of sets[scope].ticks) {
      html += '<path d="M'+x(tick)+' '+top+'V'+bottom+'" stroke="#344865" stroke-dasharray="3 5"/>';
      html += text(x(tick), bottom + 19*unit, narrow && tick >= 1000 ? tick / 1000 + 'k' : tick.toLocaleString('en-US'), 'middle', grey, 12.5);
    }
    html += text((left+right)/2, h-3*unit, bell ? '代码量 LOC（行，对数刻度）' : '平均代码量 LOC（行 / 题）', 'middle', '#e4efff', 14, 600);

    const path = front.map((p,i) => (i ? 'H' : 'M') + x(p.loc) + (i ? 'V' : ' ') + y(p.score)).join('') + 'H' + right;
    html += '<path d="'+path+'" stroke="'+aqua+'" stroke-width="'+2.5*unit+'" fill="none" stroke-linejoin="round"/>';
    for (const p of points) {
      const cx = x(p.loc), cy = y(p.score);
      // [relative x, relative y, text anchor], in unscaled type units.
      const offset = {
        'Astra 6.2': [0,-15,'middle'],
        'Astra 6.3': bell ? [15,judge === 'internvl' ? -15 : 10,'start'] : [0,-15,'middle'],
        'Opus 5.5': [13,5,'start'],
        'Opus 5.6': [-2,25,'end'],
        'Kimi K3.1': bell ? [0,26,'middle'] : narrow ? [-10,34,'middle'] : [-13,6,'end'],
        'Gemini 4': bell ? [6,judge === 'internvl' ? 18 : -15,'start'] : [0,-15,'middle']
      }[p.name];
      const [dx,dy,anchor] = offset;
      const color = p.front ? aqua : grey;
      const labelX = anchor === 'middle' ? Math.max(34*unit, cx + dx*unit) : cx + dx*unit;
      html += '<g data-point="'+p.slug+'"><title>'+p.name+' · '+fmt(p.loc)+' LOC · '+p.score.toFixed(2)+' True CV</title>';
      html += '<circle class="halo" cx="'+cx+'" cy="'+cy+'" r="'+12*unit+'" fill="none" stroke="white" opacity="'+(!exporting && selected===p.slug ? 1 : 0)+'"/>';
      html += '<circle class="mark" cx="'+cx+'" cy="'+cy+'" r="'+(p.front?7:5.7)*unit+'" fill="'+color+'" stroke="'+bg+'" stroke-width="2"/>';
      html += text(labelX,cy+dy*unit,p.name,anchor,color,14,p.front?700:550)+'</g>';
    }
    return html + '</g>';
  }

  function draw() {
    const w = plot.clientWidth, h = plot.clientHeight;
    if (!w || !h) return;
    const desc = sets[scope].label + '，' + judges[judge] + ' 评估。位于前沿的模型有' +
      points.filter(p => p.front).map(p => p.name).join('、');
    plot.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+desc+
      '" viewBox="0 0 '+w+' '+h+'">'+chart(w,h)+'</svg>';
  }

  function update() {
    const n = sets[scope].n;
    points = data.filter(model => model[scope]).map(model => ({
      slug:model.slug, name:model.name, loc:model[scope][0]/n,
      score:model[scope][judge === 'qwen' ? 1 : 2]/(n*100)
    })).sort((a,b) => a.loc-b.loc || b.score-a.score);
    for (const p of points) p.front = !points.some(other => dominates(other,p));
    $('#models').innerHTML = points.map(p =>
      '<button data-slug="'+p.slug+'" data-loc="'+p.loc+'" data-score="'+p.score+'" data-front="'+p.front+
      '" aria-label="'+p.name+'，'+fmt(p.loc)+' 行，'+p.score.toFixed(2)+' 分，'+(p.front?'位于前沿':'未在前沿')+'">'+
      '<span>'+p.name+'</span><span>'+fmt(p.loc)+'</span><b>'+p.score.toFixed(2)+'</b></button>'
    ).join('');
    $('#loc-col').textContent = n === 1 ? 'LOC ↓' : '均 LOC ↓';
    $('#plot-note').textContent = sets[scope].note;
    if (!points.some(p => p.slug === selected)) selected = 'gpt-6.3-astra';
    draw();
    pick(selected);
  }

  choices('scope', value => { scope = value; selected = 'gpt-6.3-astra'; update(); });
  choices('judge', value => { judge = value; update(); });
  new ResizeObserver(draw).observe(plot);
  plot.addEventListener('click', event => {
    const hit = event.target.closest('[data-point]');
    if (hit) pick(hit.dataset.point);
  });
  $('#models').addEventListener('click', event => {
    const row = event.target.closest('button');
    if (row) pick(row.dataset.slug);
  });
  $('#loc-info').addEventListener('click', () => $('#loc-rules').showModal());
  $('#loc-rules .dismiss').addEventListener('click', () => $('#loc-rules').close());

  // A self-contained, editable vector figure for slides, with scope and judge included.
  $('#export-chart').addEventListener('click', () => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="700" viewBox="0 0 1200 700">'+
      '<rect width="1200" height="700" fill="#101d35"/>'+
      '<g fill="white" font-family="Helvetica Neue, Arial, PingFang SC, Microsoft YaHei, sans-serif">'+
      '<text x="52" y="61" font-size="32" font-weight="700">视频质量与代码量的 Pareto 前沿</text>'+
      '<text x="52" y="99" font-size="20" fill="#bdcde4">CodeVideo-ACL-112　·　'+sets[scope].label+'　·　Eval v1.0　·　'+judges[judge]+'</text>'+
      '<g transform="translate(52 134)">'+chart(1096,460,true)+'</g>'+
      '<text x="52" y="643" font-size="18" fill="#bdcde4">LOC 为代码文件的非空行数，含注释与辅助脚本。代码量不计入质量分。</text>'+
      '<text x="52" y="672" font-size="18" fill="#bdcde4">'+sets[scope].note+'</text></g></svg>';
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([svg], {type:'image/svg+xml;charset=utf-8'}));
    link.download = 'CodeVideo-Pareto-'+scope+'-'+judge+'.svg';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  });
})();
