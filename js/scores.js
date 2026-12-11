// Practice-test conversion values from lomanye_linii.xlsx (not official results).
(function () {
  'use strict';
  const tables = {
  "reading": {
    "from": 23,
    "scores": [
      160,
      162,
      164,
      167,
      169,
      171,
      173,
      176,
      178,
      180,
      182,
      184,
      186,
      189,
      191,
      193,
      194,
      196,
      197,
      199,
      200,
      201,
      203,
      204,
      206,
      207,
      209,
      210
    ]
  },
  "use": {
    "from": 11,
    "scores": [
      160,
      164,
      168,
      172,
      176,
      180,
      183,
      186,
      190,
      193,
      195,
      198,
      200,
      202,
      204,
      206,
      208,
      210
    ]
  },
  "writing": {
    "from": 16,
    "scores": [
      160,
      162,
      165,
      168,
      170,
      172,
      175,
      178,
      180,
      182,
      184,
      186,
      189,
      191,
      193,
      195,
      196,
      198,
      200,
      202,
      203,
      205,
      207,
      208,
      210
    ]
  },
  "listening": {
    "from": 13,
    "scores": [
      160,
      164,
      168,
      172,
      176,
      180,
      183,
      186,
      190,
      193,
      195,
      196,
      198,
      200,
      202,
      205,
      208,
      210
    ]
  }
};
  function score(kind, raw) {
    const t = tables[kind];
    if (!t || !Number.isInteger(raw) || raw < t.from || raw >= t.from + t.scores.length) return null;
    return t.scores[raw - t.from];
  }
  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  const MIN = 160, MAX = 210;
  const pct = value => (value - MIN) * 100 / (MAX - MIN);
  const bands = [[160,180,'B2'],[180,200,'C1'],[200,210,'C2']];
  const grades = [[160,180,'Below C1'],[180,193,'Grade C'],[193,200,'Grade B'],[200,210,'Grade A']];
  const motions = new Map();
  function grade(value) {
    return value === null || value < 180 ? 'Below C1' : value < 193 ? 'Grade C' : value < 200 ? 'Grade B' : 'Grade A';
  }
  function labelColumn(chart, cls, title, intervals) {
    const col = el('div', 'scale-label-column '+cls);
    col.appendChild(el('div','scale-axis-title',title));
    const tr = el('div','scale-axis-track');
    for (const [low, high, label] of intervals) {
      const band = el('div','scale-band',label);
      band.style.bottom = pct(low)+'%'; band.style.height = (pct(high)-pct(low))+'%';
      tr.appendChild(band);
    }
    col.appendChild(tr); chart.appendChild(col);
  }
  function build(host, items) {
    host.replaceChildren();
    host.className = 'scale-panel';
    host.appendChild(el('h2','scale-heading','Cambridge English Scale'));
    host.appendChild(el('p','scale-caption','Estimated practice scores · not an official exam grade'));
    const chart = el('div','scale-chart');
    labelColumn(chart,'scale-cefr','CEFR',bands);
    const axis = el('div','scale-label-column scale-ruler');
    axis.appendChild(el('div','scale-axis-title','Cambridge English Scale'));
    const ruler = el('div','scale-axis-track');
    for (let v=MIN; v<=MAX; v++) {
      const tick = el('span','scale-tick'+(v%10===0?' major':v%5===0?' middle':''));
      tick.style.bottom = pct(v)+'%';
      if (v%10===0) tick.appendChild(el('span','scale-tick-value',String(v)));
      ruler.appendChild(tick);
    }
    axis.appendChild(ruler); chart.appendChild(axis);
    labelColumn(chart,'scale-grades','Grades',grades);
    items.forEach(item => {
      const col = el('div','scale-column'); col.dataset.kind = item.kind;
      col.appendChild(el('div','scale-column-title',item.title));
      const tr = el('div','scale-track');
      [160,180,193,200,210].forEach(v=>{
        const line=el('span','scale-line');line.style.bottom=pct(v)+'%';tr.appendChild(line);
      });
      tr.appendChild(el('div','scale-fill'));
      tr.appendChild(el('div','scale-marker','—'));
      col.appendChild(tr);
      col.appendChild(el('div','scale-raw'));
      col.appendChild(el('div','scale-level'));
      chart.appendChild(col);
    });
    host.appendChild(chart);
  }
  function cancel(col) {
    const m=motions.get(col);
    if (!m) return;
    if (m.frame) cancelAnimationFrame(m.frame);
    if (m.observer) m.observer.disconnect();
    motions.delete(col);
  }
  function reset(host) {
    if (!host) return;
    host.querySelectorAll('.scale-column').forEach(cancel);
    host.replaceChildren(); delete host.dataset.layout;
  }
  function draw(col, pos, text) {
    col.style.setProperty('--target', pos+'%');
    col.dataset.position = String(pos);
    col.querySelector('.scale-marker').textContent=text;
  }
  function animate(col, value, pending) {
    cancel(col);
    const marker=col.querySelector('.scale-marker');
    marker.classList.toggle('scale-pending',!!pending);
    const target=value===null?0:pct(value);
    const finalText=pending?'—':value===null?'<160':String(value);
    col.dataset.finalPosition=String(target);
    col.dataset.finalText=finalText;
    const from=Number(col.dataset.position || 0);
    if (pending || value===null || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      draw(col,target,finalText);return;
    }
    const motion={frame:0,observer:null};motions.set(col,motion);
    draw(col,from,String(Math.round(MIN+from*(MAX-MIN)/100)));
    function start() {
      if (motion.observer) { motion.observer.disconnect(); motion.observer=null; }
      let startAt=null;
      function step(now) {
        if (motions.get(col)!==motion) return;
        if (startAt===null) startAt=now;
        const progress=Math.min(1,Math.max(0,(now-startAt-220)/1900));
        const eased=1-Math.pow(1-progress,3);
        const pos=from+(target-from)*eased;
        draw(col,pos,String(Math.round(MIN+pos*(MAX-MIN)/100)));
        if (progress<1) motion.frame=requestAnimationFrame(step);
        else {draw(col,target,finalText);motions.delete(col);}
      }
      motion.frame=requestAnimationFrame(step);
    }
    // Do not spend the animation while results are hidden or below the scrollport.
    if ('IntersectionObserver' in window) {
      motion.observer=new IntersectionObserver(entries=>{
        if(entries.some(entry=>entry.isIntersecting)) start();
      },{threshold:0.25});
      motion.observer.observe(col.querySelector('.scale-track'));
    } else start();
  }
  function render(host, items) {
    if (!host) return;
    const layout = items.map(i=>i.kind).join(',');
    if (host.dataset.layout !== layout) {reset(host);build(host, items);host.dataset.layout=layout;}
    items.forEach(item => {
      const col=host.querySelector('[data-kind="'+item.kind+'"]');
      const value=item.pending ? null : score(item.kind,item.raw);
      const display=item.pending?'—':value===null?'<160':String(value);
      const level=item.pending?(item.pendingText || 'Awaiting marks'):grade(value);
      col.querySelector('.scale-raw').textContent=item.raw+' / '+item.max+' marks';
      col.querySelector('.scale-level').textContent=level;
      col.setAttribute('aria-label',item.title+': '+display+', '+level);
      const state=display+'|'+!!item.pending;
      if (col.dataset.state===state) return;
      col.dataset.state=state;
      animate(col,value,item.pending);
    });
  }
  // Printing must capture final scores even during animation or before scrolling.
  window.addEventListener('beforeprint',()=>{
    document.querySelectorAll('.scale-column[data-final-position]').forEach(col=>{
      cancel(col);draw(col,Number(col.dataset.finalPosition),col.dataset.finalText);
    });
  });
  window.C1Scores={score,render,reset};
})();
