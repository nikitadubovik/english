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
  const bands = [[160,180,'B2'],[180,200,'C1'],[200,210,'C2']];
  function build(host, items) {
    host.replaceChildren();
    host.className = 'scale-panel';
    host.appendChild(el('h2','scale-heading','Cambridge English Scale'));
    host.appendChild(el('p','scale-caption','Estimated practice scores · 160–210 · not a certificate or overall exam grade'));
    const chart = el('div','scale-chart');
    const axis = el('div','scale-axis');
    axis.appendChild(el('div','scale-axis-title','CEFR'));
    const track = el('div','scale-axis-track');
    for (const [low,high,label] of bands) {
      const band = el('div','scale-band scale-band-'+label.toLowerCase(),label);
      band.style.bottom = (low-160)*2+'%';
      band.style.height = (high-low)*2+'%';
      track.appendChild(band);
    }
    for (let v=160; v<=210; v+=10) {
      const tick = el('span','scale-tick',v);
      tick.style.bottom = (v-160)*2+'%'; track.appendChild(tick);
    }
    axis.appendChild(track); chart.appendChild(axis);
    items.forEach(item => {
      const col = el('div','scale-column'); col.dataset.kind = item.kind;
      col.appendChild(el('div','scale-column-title',item.title));
      const tr = el('div','scale-track');
      [160,180,200,210].forEach(v=>{
        const line=el('span','scale-line');line.style.bottom=(v-160)*2+'%';tr.appendChild(line);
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
  function render(host, items) {
    if (!host) return;
    const layout = items.map(i=>i.kind).join(',');
    if (host.dataset.layout !== layout) {build(host, items);host.dataset.layout=layout;}
    items.forEach(item => {
      const col=host.querySelector('[data-kind="'+item.kind+'"]');
      const value=item.pending ? null : score(item.kind,item.raw);
      const display=item.pending?'—':value===null?'<160':String(value);
      const level=item.pending?(item.pendingText || 'Awaiting marks'):value===null?'Below table range':value>=200?'C2 range':value>=180?'C1 range':'B2 range';
      const pos=value===null?0:(value-160)*2;
      const marker=col.querySelector('.scale-marker');
      const fill=col.querySelector('.scale-fill');
      col.querySelector('.scale-raw').textContent=item.raw+' / '+item.max+' marks';
      col.querySelector('.scale-level').textContent=level;
      col.setAttribute('aria-label',item.title+': '+display+', '+level);
      const state=display+'|'+pos;
      if (col.dataset.state===state) return;
      col.dataset.state=state;
      marker.textContent=display;
      marker.classList.toggle('scale-pending',!!item.pending);
      // Initial position is zero. Keep the same element on rescoring so CSS eases to the new value.
      marker.style.setProperty('--target',pos+'%');
      fill.style.setProperty('--target',pos+'%');
      if (!col.classList.contains('scale-animated')) {
        marker.style.bottom='0%';fill.style.height='0%';
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          col.classList.add('scale-animated');marker.style.removeProperty('bottom');fill.style.removeProperty('height');
        }));
      }
    });
  }
  window.C1Scores={score,render};
})();
