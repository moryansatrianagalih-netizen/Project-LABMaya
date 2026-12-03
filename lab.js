/* LAB MAYA PIPAS – Praktik Interaktif (Tahap 1, Tahap 2, Pencucian)
   Dimuat SETELAH script.js. Menyisipkan panel praktik di setiap halaman proses. */
(() => {
'use strict';

const TOOLS = {
  oil:   { e:'🫙', n:'Minyak',        c:'#d9a521' },
  meoh:  { e:'⚗️', n:'Metanol',       c:'#bfdbfe' },
  acid:  { e:'🧪', n:'Katalis H₂SO₄', c:'#fde68a' },
  koh:   { e:'🧂', n:'KOH',           c:'#d8b4fe' },
  water: { e:'💧', n:'Air hangat',    c:'#7dd3fc' },
};
const hx = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16));
const mixC = parts => {
  let t = 0; const r = [0, 0, 0];
  parts.forEach(([c, w]) => { t += w; hx(c).forEach((v, i) => r[i] += v * w); });
  return t ? '#' + r.map(v => Math.round(v / t).toString(16).padStart(2, '0')).join('') : '#dddddd';
};

// temp: [min, max, optimalDari, optimalSampai] · stir: [optimalDari, optimalSampai] (slider 0–100)
const PH = [10.4, 8.8, 7.8, 7.1], CLR = ['#d8a516', '#eab920', '#f5c93a'];
function washSteps() {
  const s = [];
  for (let k = 0; k < 3; k++) s.push(
    { t:'add', tool:'water', lv:25, label:`Cuci ${k+1}: tuang air hangat`, ok:'Air melarutkan sabun, sisa KOH & gliserol.' },
    { t:'react', label:`Cuci ${k+1}: aduk lembut`, temp:[20,70,40,50], stir:[15,45],
      m:{ l:'pH air cucian', a:PH[k], b:PH[k+1], max:11 }, ok:'Kontaminan sudah larut ke dalam air.' },
    { t:'drain', label:`Cuci ${k+1}: buang air cucian`, g:25, name:'air cucian', gc:'#7dd3fc', after:CLR[k] });
  s.push({ t:'react', label:'Pengeringan biodiesel', temp:[40,90,65,70], stir:null,
    m:{ l:'Kadar air', a:0.3, b:0.04, max:0.3, u:'%' }, after:'#fbd34a', ok:'Kadar air < 0,05% – sesuai SNI.' });
  return s;
}

const STAGES = {
  t1: { sec:'tahap1', next:'tahap2', fc:'fc1', title:'Lab Esterifikasi',
    tools:['oil','meoh','acid','koh'],
    bad:{ koh:'KOH itu katalis basa untuk Tahap 2. Esterifikasi memakai katalis asam (H₂SO₄).' },
    steps:[
      { t:'add', tool:'oil',  lv:30, label:'Tuang minyak jelantah ke reaktor', ok:'Minyak jelantah dengan FFA tinggi sudah masuk.' },
      { t:'add', tool:'meoh', lv:10, label:'Tambahkan metanol', ok:'Metanol akan bereaksi dengan FFA membentuk ester.' },
      { t:'add', tool:'acid', lv:3,  label:'Teteskan katalis asam H₂SO₄', ok:'Katalis mempercepat reaksi tanpa ikut habis.' },
      { t:'react', label:'Atur suhu & pengadukan', temp:[25,90,55,65], stir:[40,80],
        m:{ l:'Kadar FFA', a:6, b:1.5, max:6, u:'%' }, after:'#a3d98f', ok:'FFA turun di bawah 2% ✅' }],
    done:'FFA turun di bawah 2%. Minyak siap untuk Tahap 2!' },
  t2: { sec:'tahap2', next:'pencucian', fc:'fc2', title:'Lab Transesterifikasi',
    tools:['meoh','koh','oil','acid'],
    bad:{ acid:'Tahap 2 memakai katalis basa (KOH), bukan asam.' },
    steps:[
      { t:'add', tool:'meoh', lv:10, label:'Masukkan metanol ke wadah', ok:'Metanol siap sebagai reaktan.' },
      { t:'add', tool:'koh',  lv:3,  label:'Larutkan KOH ke dalam metanol', ok:'KOH + metanol membentuk kalium metoksida yang sangat reaktif.' },
      { t:'add', tool:'oil',  lv:30, label:'Campurkan larutan ke minyak FFA rendah', ok:'Trigliserida bertemu kalium metoksida.' },
      { t:'react', label:'Atur suhu & pengadukan', temp:[25,90,55,65], stir:[40,80],
        m:{ l:'Konversi ke metil ester', a:0, b:96, max:100, u:'%' }, after:'#e7c94a', ok:'Trigliserida berubah menjadi metil ester + gliserol ✅' },
      { t:'drain', label:'Diamkan & kuras gliserol', g:18, name:'gliserol', gc:'#b9935a' }],
    done:'Biodiesel terpisah dari gliserol. Selanjutnya: pencucian!' },
  cuci: { sec:'pencucian', next:'hasil', title:'Lab Pencucian',
    tools:['water','meoh'], init:['#b98a10', 40],
    bad:{ meoh:'Metanol bukan pencuci – justru perlu dihilangkan. Gunakan air hangat.' },
    steps:washSteps(),
    done:'Biodiesel jernih, pH ≈ 7 dan kering. Siap diuji kualitasnya!' },
};

const labs = {};

function Lab(key) {
  const cfg = STAGES[key], sec = document.getElementById('sec-' + cfg.sec);
  const anchor = sec && sec.querySelector('.proc-illustration-wrap');
  if (!anchor) return null;
  const el = document.createElement('div');
  el.className = 'lab'; el.id = 'lab-' + key;
  el.innerHTML = `
  <div class="lab-head"><h2><i class="fas fa-vial"></i> Praktik Interaktif · ${cfg.title}</h2><span class="lab-stars"></span></div>
  <div class="lab-body">
    <div class="lab-stage">
      <svg viewBox="0 0 240 280" class="lab-svg">
        <defs><clipPath id="lc-${key}"><path d="M40 20 L30 240 Q30 258 48 258 L192 258 Q210 258 210 240 L200 20 Z"/></clipPath></defs>
        <rect y="262" width="240" height="18" fill="#c8dfd2"/>
        <text class="flame" x="120" y="277" text-anchor="middle" font-size="22">🔥</text>
        <g clip-path="url(#lc-${key})">
          <rect class="lq-b" x="20" width="200"/><rect class="lq-t" x="20" width="200"/>
          <g class="bubbles">${[55,85,115,145,175].map((x, i) => `<circle cx="${x}" cy="250" r="${4 + i % 3 * 2}" style="animation-delay:${i * .35}s"/>`).join('')}</g>
        </g>
        <path d="M40 20 L30 240 Q30 258 48 258 L192 258 Q210 258 210 240 L200 20" fill="none" stroke="#7a6a4a" stroke-width="4" stroke-linejoin="round"/>
        <line class="stirrer" x1="120" y1="-5" x2="120" y2="210"/>
        <rect class="stream" x="116" y="0" width="8" height="100" rx="4"/>
        <ellipse class="drip" cx="120" cy="270" rx="5" ry="7"/>
      </svg>
      <div class="lab-meter"><b></b><div class="mt-bar"><i></i></div><span></span></div>
    </div>
    <div class="lab-panel">
      <ol class="lab-steps"></ol>
      <div class="lab-tools">${cfg.tools.map(id => `<button class="tool" draggable="true" data-t="${id}" style="--c:${TOOLS[id].c}"><span>${TOOLS[id].e}</span>${TOOLS[id].n}</button>`).join('')}</div>
      <div class="lab-ctrl"></div>
      <div class="lab-msg info"></div>
    </div>
  </div>`;
  anchor.after(el);

  const q = s => el.querySelector(s), svg = q('.lab-svg');
  let S, timer, lastMsg = '';
  const cur = () => cfg.steps[S.i];
  const say = (t, k = 'info') => { const m = q('.lab-msg'); m.textContent = t; m.className = 'lab-msg ' + k; };
  const badge = () => { q('.lab-stars').textContent = `⚠️ Kesalahan: ${S.mist}`; };

  function reset() {
    clearInterval(timer);
    S = { on:false, i:-1, parts: cfg.init ? [cfg.init.slice()] : [], lv: cfg.init ? cfg.init[1] : 0,
      col: cfg.init ? cfg.init[0] : null, mist:0, temp:30, stir:0, run:false, p:0, m:null,
      settled:false, sepAnim:false, sep:0, gh:0, th:0, gc:null, holding:false, lost:0, badT:0, flag:0 };
    el.classList.remove('live');
    say('Tekan “Mulai Praktik” untuk memulai.');
    ctrl(); steps(); meter(); draw();
  }

  function begin() { reset(); S.on = true; el.classList.add('live'); badge(); next(); timer = setInterval(tick, 50); }

  function next() {
    S.i++; S.run = false; S.settled = false; S.sepAnim = false; S.sep = 0; S.lost = 0; S.badT = 0; S.flag = 0; S.gh = 0;
    const st = cur();
    if (!st) return complete();
    if (st.t === 'react') { S.p = 0; S.m = st.m; S.temp = Math.max(st.temp[0], 30); S.stir = 0; }
    else if (S.m) S.p = 100;
    if (st.t === 'drain') { S.gc = st.gc; S.th = S.lv; }
    ctrl(); steps(); meter(); draw();
  }

  function steps() {
    q('.lab-steps').innerHTML = cfg.steps.map((s, i) =>
      `<li class="${i < S.i ? 'done' : i === S.i ? 'act' : ''}"><span>${i < S.i ? '✓' : i + 1}</span>${s.label}</li>`).join('');
    const st = cur(), canAdd = S.on && st && st.t === 'add';
    el.querySelectorAll('.tool').forEach(b => b.classList.toggle('off', !canAdd));
    const act = q('.lab-steps .act'); if (act) act.scrollIntoView({ block:'nearest' });
  }

  function ctrl() {
    const c = q('.lab-ctrl'), st = cur();
    if (!S.on) {
      c.innerHTML = `<p class="lab-hint">Kamu yang meracik prosesnya: pilih bahan dengan urutan yang benar, atur suhu &amp; pengadukan, lalu amati hasilnya. Pasang APD dulu ya!</p>
        <button class="btn-action green" data-a="start"><i class="fas fa-hard-hat"></i> Mulai Praktik</button>`;
    } else if (!st) {
      return;
    } else if (st.t === 'add') {
      c.innerHTML = `<p class="lab-hint">👆 Klik atau seret bahan yang tepat ke gelas reaksi.</p>`;
    } else if (st.t === 'react') {
      const [mn, mx, lo, hi] = st.temp, pc = v => ((v - mn) / (mx - mn) * 100).toFixed(0);
      c.innerHTML = `<label>🌡️ Suhu <b class="v-t">${S.temp}</b> °C</label>
        <input type="range" class="rng" data-k="temp" min="${mn}" max="${mx}" value="${S.temp}" style="--lo:${pc(lo)}%;--hi:${pc(hi)}%">` +
        (st.stir ? `<label>🌀 Pengadukan <b class="v-s">0</b>%</label>
        <input type="range" class="rng" data-k="stir" min="0" max="100" value="0" style="--lo:${st.stir[0]}%;--hi:${st.stir[1]}%">` : '') +
        `<small class="lab-hint">Pita hijau pada slider = rentang optimal.</small>
        <button class="btn-action blue" data-a="run"><i class="fas fa-play"></i> Mulai reaksi</button>`;
      say('Atur suhu' + (st.stir ? ' & pengadukan' : '') + ', lalu tekan Mulai reaksi.');
    } else if (st.t === 'drain') {
      c.innerHTML = `<button class="btn-action amber" data-a="settle">⏳ Diamkan agar terpisah</button>
        <button class="btn-action teal hold" disabled>🚰 Tahan untuk menguras ${st.name}</button>
        <small class="lab-hint">Lepas tepat saat ${st.name} habis. Jangan sampai biodiesel ikut terbuang!</small>`;
      say('Diamkan dulu sampai lapisan terpisah.');
    }
  }

  function meter() {
    const m = S.m, box = q('.lab-meter'); box.style.display = m ? 'flex' : 'none';
    if (!m) return;
    const v = m.a + (m.b - m.a) * S.p / 100;
    q('.lab-meter b').textContent = m.l;
    q('.mt-bar i').style.width = Math.min(100, v / m.max * 100) + '%';
    q('.lab-meter span').textContent = v.toFixed(m.max < 1 ? 2 : 1) + (m.u || '');
  }

  function draw() {
    const st = cur(), H = 2.2, gh = S.settled ? S.gh : 0, th = S.settled ? S.th : S.lv;
    const b = q('.lq-b'), t = q('.lq-t');
    b.setAttribute('y', 258 - gh * H); b.setAttribute('height', gh * H); b.setAttribute('fill', S.gc || '#b9935a');
    t.setAttribute('y', 258 - (gh + th) * H); t.setAttribute('height', th * H); t.setAttribute('fill', S.col || '#dddddd');
    const react = !!(st && st.t === 'react');
    svg.classList.toggle('reacting', react && S.run);
    svg.style.setProperty('--rise', -Math.max(20, S.lv * 2.2 - 12) + 'px');
    q('.flame').style.opacity = react ? Math.min(1, Math.max(0, (S.temp - 30) / 40)) : 0;
    const sp = q('.stirrer'), spin = react && S.run && S.stir > 0;
    sp.style.opacity = react && st.stir ? 1 : 0;
    sp.style.animationPlayState = spin ? 'running' : 'paused';
    sp.style.animationDuration = Math.max(.15, 1.1 - S.stir / 100) + 's';
    const dr = q('.drip');
    dr.classList.toggle('on', !!(S.holding && S.settled && !S.sepAnim));
    dr.style.fill = S.gh > 0 ? (S.gc || '#b9935a') : (S.col || '#dddddd');
  }

  function tick() {
    const st = cur(); if (!st) return;
    if (st.t === 'react' && S.run) {
      const [, , lo, hi] = st.temp, tOK = S.temp >= lo && S.temp <= hi;
      const sOK = !st.stir || (S.stir >= st.stir[0] && S.stir <= st.stir[1]);
      S.p = Math.min(100, S.p + 14 * (tOK ? 1 : S.temp < lo ? .2 : .08) * (sOK ? 1 : .25) * .05);
      const msg = !tOK ? (S.temp < lo ? '🥶 Suhu terlalu rendah – reaksi lambat.' : '🔥 Terlalu panas – metanol menguap, reaksi tidak efisien.')
        : !sOK ? (S.stir < st.stir[0] ? '🌀 Pengadukan kurang – bahan kurang bercampur.'
          : '🌪️ Pengadukan terlalu kencang' + (key === 'cuci' ? ' – terbentuk emulsi sabun!' : '.'))
        : '✅ Kondisi optimal – reaksi berjalan cepat.';
      if (msg !== lastMsg) { lastMsg = msg; say(msg, tOK && sOK ? 'ok' : 'bad'); }
      if (!(tOK && sOK)) { S.badT += .05; if (S.badT > 2 && !S.flag) { S.flag = 1; S.mist++; badge(); } }
      meter();
      if (S.p >= 100) {
        S.run = false; S.col = st.after || S.col; S.parts = [[S.col, S.lv]];
        say(st.ok || 'Reaksi selesai ✅', 'ok'); lastMsg = ''; next(); return;
      }
    }
    if (st.t === 'drain' && S.sepAnim) {
      S.sep = Math.min(1, S.sep + .04); S.gh = st.g * S.sep; S.th = S.lv - S.gh;
      if (S.sep >= 1) {
        S.sepAnim = false; const h = q('.hold'); if (h) h.disabled = false;
        say(`Terpisah! Tahan tombol kuras, lepas saat ${st.name} habis.`, 'ok');
      }
    }
    if (st.t === 'drain' && S.holding && S.settled && !S.sepAnim) {
      if (S.gh > 0) S.gh = Math.max(0, S.gh - .5);
      else { S.th = Math.max(0, S.th - .5); S.lost += .5; }
    }
    draw();
  }

  function release() {
    if (!S || !S.holding) return;
    S.holding = false;
    const st = cur(); if (!st || st.t !== 'drain') return;
    if (S.gh > 3) { say(`Masih ada ${st.name}. Tahan lagi.`, 'info'); draw(); return; }
    if (S.lost > 3) { S.mist++; badge(); say(`Biodiesel ikut terbuang ±${Math.round(S.lost)}%. Lepas lebih cepat!`, 'bad'); }
    else say('Pemisahan bersih ✔', 'ok');
    S.lv = S.th; S.parts = [[S.col, S.lv]]; if (st.after) S.col = st.after;
    next();
  }

  function addTool(id) {
    const st = cur(); if (!S.on || !st || st.t !== 'add' || !TOOLS[id]) return;
    if (id === st.tool) {
      const sm = q('.stream'); sm.setAttribute('height', Math.max(10, 258 - S.lv * 2.2));
      sm.style.fill = TOOLS[id].c; sm.classList.add('on'); setTimeout(() => sm.classList.remove('on'), 650);
      S.parts.push([TOOLS[id].c, st.lv]); S.lv += st.lv; S.col = mixC(S.parts);
      say(st.ok || 'Benar ✔', 'ok'); next();
    } else {
      S.mist++; badge();
      say(cfg.bad[id] || `Belum waktunya ${TOOLS[id].n}. Sekarang: ${st.label}.`, 'bad');
      el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
    }
  }

  function complete() {
    clearInterval(timer); S.on = false; S.m && (S.p = 100);
    const stars = S.mist <= 1 ? 3 : S.mist <= 4 ? 2 : 1;
    q('.lab-ctrl').innerHTML = `<div class="lab-result"><div class="big">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
      <p>${cfg.done}</p><small>${S.mist} kesalahan selama praktik</small>
      <div class="lab-btns"><button class="btn-sec" data-a="again"><i class="fas fa-redo"></i> Ulangi</button>
      <button class="btn-action green" data-a="next">Lanjut <i class="fas fa-arrow-right"></i></button></div></div>`;
    say('🎉 Praktik selesai!', 'ok'); steps(); draw();
    if (key === 't1') { appState.t1Done = true; activateFlowchart('fc1'); }
    else if (key === 't2') { appState.t2Done = true; activateFlowchart('fc2'); }
    else appState.visited.pencucian = true;
    updateProgress();
    showToast(`🎉 ${cfg.title} selesai! ${'⭐'.repeat(stars)}`);
  }

  // ---- event ----
  q('.lab-tools').addEventListener('click', e => { const b = e.target.closest('.tool'); if (b && !b.classList.contains('off')) addTool(b.dataset.t); });
  el.addEventListener('dragstart', e => { const b = e.target.closest('.tool'); if (b && !b.classList.contains('off')) e.dataTransfer.setData('text', b.dataset.t); else e.preventDefault(); });
  const stage = q('.lab-stage');
  stage.addEventListener('dragover', e => { e.preventDefault(); stage.classList.add('over'); });
  stage.addEventListener('dragleave', () => stage.classList.remove('over'));
  stage.addEventListener('drop', e => { e.preventDefault(); stage.classList.remove('over'); addTool(e.dataTransfer.getData('text')); });
  q('.lab-ctrl').addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'start') checkAPD(key);
    else if (a === 'again') begin();
    else if (a === 'next') showSection(cfg.next);
    else if (a === 'run') { S.run = !S.run; lastMsg = ''; b.innerHTML = S.run ? '<i class="fas fa-pause"></i> Jeda' : '<i class="fas fa-play"></i> Lanjutkan'; if (!S.run) say('Dijeda. Atur ulang lalu lanjutkan.'); }
    else if (a === 'settle') { S.settled = true; S.sepAnim = true; b.disabled = true; say('Lapisan mulai terpisah…'); }
  });
  q('.lab-ctrl').addEventListener('input', e => {
    const r = e.target.closest('.rng'); if (!r) return;
    S[r.dataset.k] = +r.value;
    const v = q(r.dataset.k === 'temp' ? '.v-t' : '.v-s'); if (v) v.textContent = r.value;
    draw();
  });
  q('.lab-ctrl').addEventListener('pointerdown', e => { const h = e.target.closest('.hold'); if (h && !h.disabled) { S.holding = true; e.preventDefault(); } });
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);

  reset();
  return { el, begin };
}

Object.keys(STAGES).forEach(k => { labs[k] = Lab(k); });

// Tombol lama "Mulai Tahap…" (setelah cek APD) kini membuka praktik interaktif
window.startProcess = type => {
  const L = labs[type]; if (!L) return;
  L.begin();
  setTimeout(() => L.el.scrollIntoView({ behavior:'smooth', block:'start' }), 450);
};
})();
