/* Logika antarmuka: memilih file, menjalankan jalur transkripsi, menampilkan & menyimpan hasil. */
'use strict';

(() => {
  const $ = U.$;
  const OVERLAP = 10;       // jalur diputar 10 dtk melewati batasnya agar kalimat di sambungan selesai
  const PRE = 10;           // jalur berikutnya mulai 10 dtk sebelum batas
  const MIN_LANE = 60;      // panjang minimum satu jalur (detik)
  const STORE = 'transkrip-video:';

  const S = {
    file: null,
    url: null,
    duration: 0,
    items: [],     // transkrip yang sudah final (dari proses sebelumnya / impor / pemulihan)
    run: null,     // proses yang sedang berjalan
    saved: null,   // data tersimpan yang bisa dipulihkan
    offline: 'unsupported',
  };

  const el = {
    file: $('#file'), drop: $('#drop'), fileInfo: $('#file-info'), preview: $('#preview'),
    lang: $('#lang'), mode: $('#mode'), speed: $('#speed'), lanes: $('#lanes'),
    tStart: $('#t-start'), tEnd: $('#t-end'),
    offlineStatus: $('#offline-status'), btnInstall: $('#btn-install'),
    btnStart: $('#btn-start'), btnPause: $('#btn-pause'), btnStop: $('#btn-stop'),
    bar: $('#progress-bar'), ptext: $('#progress-text'), laneList: $('#lane-list'),
    msg: $('#msg'), list: $('#transcript'), empty: $('#empty'), live: $('#live'),
    search: $('#search'), count: $('#count'), exportFormat: $('#export-format'),
    restoreBanner: $('#restore-banner'), restoreText: $('#restore-text'),
    engineBadge: $('#engine-badge'), netBadge: $('#net-badge'),
  };

  /* ---------------- pesan & konfirmasi ---------------- */

  function message(text, kind = 'info') {
    el.msg.hidden = !text;
    el.msg.className = 'msg ' + kind;
    el.msg.textContent = text || '';
  }

  function ask(text) {
    const box = $('#confirm');
    $('#confirm-text').textContent = text;
    box.hidden = false;
    return new Promise((resolve) => {
      const end = (v) => { box.hidden = true; yes.onclick = no.onclick = null; resolve(v); };
      const yes = $('#btn-confirm-yes'), no = $('#btn-confirm-no');
      yes.onclick = () => end(true);
      no.onclick = () => end(false);
    });
  }

  /* ---------------- status Chrome, jaringan, paket offline ---------------- */

  function showSupport() {
    const s = Engine.support();
    if (!s.ok) {
      el.engineBadge.textContent = 'Tidak didukung';
      el.engineBadge.className = 'badge bad';
      message(s.reason, 'error');
      return false;
    }
    el.engineBadge.textContent = `Chrome ${s.version || ''} ✓`;
    el.engineBadge.className = 'badge ok';
    return true;
  }

  function showNet() {
    const on = navigator.onLine;
    el.netBadge.textContent = on ? 'Online' : 'Offline';
    el.netBadge.className = 'badge ' + (on ? 'ok' : 'warn');
  }

  let pollTimer = null;
  async function refreshOffline() {
    const lang = el.lang.value;
    const st = await Engine.localStatus(lang);
    S.offline = st;
    const label = {
      available: ['✓ Paket offline aktif: bisa jalan tanpa internet.', 'ok'],
      downloadable: ['Paket offline belum aktif. Otomatis disiapkan saat Mulai (unduh sekali bila belum pernah).', 'warn'],
      downloading: ['Paket offline sedang diunduh…', 'warn'],
      unavailable: ['Bahasa ini tidak punya versi offline di Chrome: perlu internet.', 'bad'],
      unsupported: ['Chrome ini belum mendukung pengenalan offline: perlu internet.', 'bad'],
    }[st] || [`Status offline: ${st}`, 'warn'];
    el.offlineStatus.textContent = label[0];
    el.offlineStatus.className = 'status ' + label[1];
    el.btnInstall.hidden = st !== 'downloadable';
    clearTimeout(pollTimer);
    if (st === 'downloading') pollTimer = setTimeout(refreshOffline, 3000);
  }

  el.btnInstall.addEventListener('click', async () => {
    el.btnInstall.disabled = true;
    el.offlineStatus.textContent = 'Mengunduh paket offline…';
    try {
      const ok = await Engine.installLocal(el.lang.value);
      message(ok ? 'Paket offline berhasil dipasang.' : 'Paket offline gagal dipasang. Coba lagi saat online.', ok ? 'ok' : 'error');
    } catch (e) {
      message('Gagal memasang paket offline: ' + e.message, 'error');
    }
    el.btnInstall.disabled = false;
    refreshOffline();
  });

  /* ---------------- file ---------------- */

  function storeKey(file) { return STORE + file.name + ':' + file.size; }

  async function loadFile(file) {
    if (!file) return;
    if (S.run) { message('Hentikan proses yang sedang berjalan sebelum mengganti file.', 'warn'); return; }
    if (S.url) URL.revokeObjectURL(S.url);
    S.file = file;
    S.url = URL.createObjectURL(file);
    S.items = [];
    S.duration = 0;
    render();
    message('');

    el.preview.hidden = false;
    el.preview.src = S.url;
    try {
      await new Promise((res, rej) => {
        el.preview.onloadedmetadata = res;
        el.preview.onerror = () => rej(new Error('Format file tidak bisa diputar oleh Chrome.'));
      });
    } catch (e) {
      el.preview.hidden = true;
      el.btnStart.disabled = true;
      message(e.message + ' Coba konversi dulu ke mp4/m4a/webm.', 'error');
      return;
    }
    S.duration = el.preview.duration;
    if (!isFinite(S.duration)) S.duration = 0;
    el.fileInfo.hidden = false;
    el.fileInfo.innerHTML = '';
    el.fileInfo.append(
      Object.assign(document.createElement('strong'), { textContent: file.name }),
      document.createTextNode(` · ${U.fmt(S.duration)} · ${(file.size / 1048576).toFixed(1)} MB`));
    el.tStart.value = '';
    el.tEnd.value = '';
    el.btnStart.disabled = !Engine.support().ok;

    // Ada transkrip tersimpan untuk file ini?
    S.saved = null;
    el.restoreBanner.hidden = true;
    try {
      const saved = JSON.parse(localStorage.getItem(storeKey(file)) || 'null');
      if (saved && saved.items && saved.items.length) {
        S.saved = saved;
        el.restoreText.textContent =
          `Ada transkrip tersimpan untuk file ini (${saved.items.length} baris, ${new Date(saved.savedAt).toLocaleString('id-ID')}).`;
        el.restoreBanner.hidden = false;
      }
    } catch (_) {}
  }

  el.file.addEventListener('change', () => loadFile(el.file.files[0]));
  ['dragenter', 'dragover'].forEach((t) => el.drop.addEventListener(t, (e) => { e.preventDefault(); el.drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((t) => el.drop.addEventListener(t, (e) => { e.preventDefault(); el.drop.classList.remove('over'); }));
  el.drop.addEventListener('drop', (e) => loadFile(e.dataTransfer.files[0]));

  $('#btn-restore').addEventListener('click', () => {
    if (!S.saved) return;
    S.items = S.saved.items;
    if (S.saved.lang) el.lang.value = S.saved.lang;
    el.restoreBanner.hidden = true;
    const last = S.items.reduce((m, it) => Math.max(m, it.t1), 0);
    if (S.duration && last < S.duration - 5) el.tStart.value = U.fmt(last);
    render();
    message(`Transkrip dipulihkan. Untuk melanjutkan, "Mulai dari" sudah diisi ${U.fmt(last)}.`, 'ok');
  });
  $('#btn-restore-skip').addEventListener('click', () => { el.restoreBanner.hidden = true; });

  /* ---------------- data transkrip ---------------- */

  function allItems() {
    const list = S.run ? S.items.concat(Engine.merge(S.run.lanes)) : S.items.slice();
    return list.sort((x, y) => x.t0 - y.t0);
  }

  function findItem(id) {
    for (const it of S.items) if (it.id === id) return { it, arr: S.items };
    if (S.run) for (const l of S.run.lanes) for (const it of l.results) if (it.id === id) return { it, arr: l.results };
    return null;
  }

  const save = U.debounce(() => {
    if (!S.file) return;
    const items = allItems();
    try {
      if (items.length) {
        localStorage.setItem(storeKey(S.file), JSON.stringify({
          name: S.file.name, duration: S.duration, lang: el.lang.value, savedAt: Date.now(), items,
        }));
      } else {
        localStorage.removeItem(storeKey(S.file));
      }
    } catch (e) {
      console.warn('Gagal menyimpan ke localStorage', e);
    }
  }, 1500);

  /* ---------------- tampilan transkrip ---------------- */

  const nodes = new Map(); // id -> <li>

  function makeNode(it) {
    const li = document.createElement('li');
    li.dataset.id = it.id;
    const ts = document.createElement('button');
    ts.className = 'ts';
    ts.title = 'Putar video dari sini';
    const txt = document.createElement('div');
    txt.className = 'txt';
    txt.contentEditable = 'plaintext-only';
    txt.spellcheck = false;
    const del = document.createElement('button');
    del.className = 'del';
    del.title = 'Hapus baris';
    del.textContent = '×';
    li.append(ts, txt, del);
    return li;
  }

  function render() {
    const items = allItems();
    const keep = new Set(items.map((i) => i.id));
    for (const [id, li] of nodes) if (!keep.has(id)) { li.remove(); nodes.delete(id); }

    const nearBottom = el.list.scrollHeight - el.list.scrollTop - el.list.clientHeight < 80;
    let prev = null;
    for (const it of items) {
      let li = nodes.get(it.id);
      if (!li) { li = makeNode(it); nodes.set(it.id, li); }
      const ts = li.firstChild, txt = li.children[1];
      const tsText = `[${U.fmt(it.t0)}]`;
      if (ts.textContent !== tsText) ts.textContent = tsText;
      if (document.activeElement !== txt && txt.textContent !== it.text) txt.textContent = it.text;
      li.classList.toggle('unsure', it.final === false);
      const want = prev ? prev.nextSibling : el.list.firstChild;
      if (li !== want) el.list.insertBefore(li, want);
      prev = li;
    }
    applySearch();
    el.empty.hidden = items.length > 0;
    if (nearBottom && S.run && S.run.lanes.length === 1) el.list.scrollTop = el.list.scrollHeight;
    renderLive();
  }

  function renderLive() {
    if (!S.run) { el.live.textContent = ''; return; }
    el.live.innerHTML = '';
    for (const l of S.run.lanes) {
      if (!l.interim) continue;
      const row = document.createElement('div');
      row.textContent = `${S.run.lanes.length > 1 ? 'Jalur ' + (l.idx + 1) + ' · ' : ''}${U.fmt(l.pos)} … ${l.interim}`;
      el.live.append(row);
    }
  }

  function applySearch() {
    const q = el.search.value.trim().toLowerCase();
    let shown = 0;
    for (const li of nodes.values()) {
      const hit = !q || li.children[1].textContent.toLowerCase().includes(q);
      li.hidden = !hit;
      if (hit) shown++;
    }
    el.count.textContent = q ? `${shown} / ${nodes.size} baris` : `${nodes.size} baris`;
  }
  el.search.addEventListener('input', applySearch);

  el.list.addEventListener('click', (e) => {
    const li = e.target.closest('li');
    if (!li) return;
    const found = findItem(li.dataset.id);
    if (!found) return;
    if (e.target.classList.contains('ts')) {
      el.preview.currentTime = found.it.t0;
      el.preview.play().catch(() => {});
    } else if (e.target.classList.contains('del')) {
      found.arr.splice(found.arr.indexOf(found.it), 1);
      render();
      save();
    }
  });

  el.list.addEventListener('input', (e) => {
    if (!e.target.classList.contains('txt')) return;
    const found = findItem(e.target.parentNode.dataset.id);
    if (found) { found.it.text = e.target.textContent; found.it.edited = true; save(); }
  });

  // Sorot baris yang sedang diputar di video pratinjau.
  let lastHi = null;
  el.preview.addEventListener('timeupdate', () => {
    const t = el.preview.currentTime;
    let cur = null;
    for (const it of allItems()) { if (it.t0 <= t + 0.2) cur = it; else break; }
    const li = cur && nodes.get(cur.id);
    if (li === lastHi) return;
    lastHi?.classList.remove('playing');
    li?.classList.add('playing');
    lastHi = li;
    if (li && !el.preview.paused && !li.contains(document.activeElement)) li.scrollIntoView({ block: 'nearest' });
  });

  /* ---------------- menjalankan transkripsi ---------------- */

  el.btnStart.addEventListener('click', start);
  el.btnPause.addEventListener('click', togglePause);
  el.btnStop.addEventListener('click', stop);

  async function start() {
    if (!S.file || S.run) return;
    if (!showSupport()) return;
    const lang = el.lang.value, mode = el.mode.value;

    // Tentukan mesin: offline (on-device) atau online.
    // Chrome mengaktifkan paket offline per halaman; halaman file:// dianggap baru tiap kali dibuka,
    // jadi paket diaktifkan di sini (instan bila sudah pernah diunduh, ±30 dtk + internet bila belum).
    el.btnStart.disabled = true;
    await refreshOffline();
    if (mode !== 'cloud' && S.offline === 'downloadable') {
      message('Menyiapkan paket offline… (pertama kali perlu internet, ± 30 detik)', 'info');
      try { await Engine.installLocal(lang); } catch (e) { console.warn('install gagal', e); }
      await refreshOffline();
    }
    el.btnStart.disabled = false;
    let local;
    if (mode === 'local') {
      if (S.offline !== 'available') {
        message('Mode offline belum bisa dipakai: paket bahasa ini belum pernah diunduh (butuh internet sekali), atau Chrome tidak menyediakannya. ' + el.offlineStatus.textContent, 'error');
        return;
      }
      local = true;
    } else {
      local = mode === 'auto' && S.offline === 'available';
    }
    if (!local && !navigator.onLine) {
      message('Tidak ada internet, dan paket offline untuk bahasa ini belum terpasang. Sambungkan internet atau unduh paket offline dulu.', 'error');
      return;
    }

    // Rentang waktu.
    const dur = S.duration;
    let a = U.parseTime(el.tStart.value), b = U.parseTime(el.tEnd.value);
    if (Number.isNaN(a) || Number.isNaN(b)) { message('Format waktu salah. Contoh: 12:30 atau 1:02:00', 'error'); return; }
    a = a ?? 0;
    b = Math.min(b ?? dur, dur);
    if (b - a < 1) { message('Rentang waktu terlalu pendek.', 'error'); return; }

    // Baris lama di rentang ini?
    const overlap = S.items.filter((it) => it.t0 >= a && it.t0 < b);
    if (overlap.length) {
      const ok = await ask(`Rentang ${U.fmt(a)}–${U.fmt(b)} sudah punya ${overlap.length} baris transkrip. Ganti dengan hasil baru?`);
      if (!ok) return;
      S.items = S.items.filter((it) => !overlap.includes(it));
    }

    const n = Math.max(1, Math.min(+el.lanes.value, Math.floor((b - a) / MIN_LANE)));
    const speed = +el.speed.value;
    const ctx = new AudioContext();
    const part = (b - a) / n;
    const lanes = [];
    for (let i = 0; i < n; i++) {
      const la = a + i * part, lb = i === n - 1 ? b : a + (i + 1) * part;
      lanes.push(new Engine.Lane({
        idx: i, url: S.url, ctx, a: la, b: lb,
        playStart: i === 0 ? la : Math.max(0, la - PRE),
        playEnd: Math.min(i === n - 1 ? lb : lb + OVERLAP, dur),
        speed, lang, local, onChange, onFatal,
      }));
    }

    S.run = { lanes, ctx, local, speed, a, b, startedAt: Date.now(), paused: false, warnedSilent: false };
    setRunning(true);
    message(`Memproses dengan mesin ${local ? 'OFFLINE (on-device)' : 'ONLINE (server Google)'} · ${n} jalur · ${speed}×.`, 'info');

    try {
      await Promise.all(lanes.map((l) => l.init()));
      await ctx.resume();
      await Promise.all(lanes.map((l) => l.start()));
    } catch (e) {
      message('Gagal memulai: ' + e.message, 'error');
      lanes.forEach((l) => l.abort());
    }
    S.run.timer = setInterval(tick, 500);
    tick();
  }

  function onChange() {
    render();
    save();
  }

  function onFatal(lane, code, text) {
    if (!S.run || S.run.paused) return;
    if (code === 'network') {
      pauseAll();
      message(text + ' Proses dijeda. Klik "Lanjutkan" setelah koneksi kembali.', 'error');
    } else {
      message(text, 'error');
      stop();
    }
  }

  function pauseAll() {
    S.run.paused = true;
    S.run.lanes.forEach((l) => l.pause());
    el.btnPause.textContent = '▶ Lanjutkan';
  }

  async function togglePause() {
    if (!S.run) return;
    if (!S.run.paused) {
      pauseAll();
      message('Dijeda.', 'info');
    } else {
      if (!S.run.local && !navigator.onLine) { message('Masih offline. Sambungkan internet dulu.', 'error'); return; }
      S.run.paused = false;
      el.btnPause.textContent = '⏸ Jeda';
      await S.run.ctx.resume();
      await Promise.all(S.run.lanes.map((l) => l.resume()));
      message('Dilanjutkan.', 'info');
    }
  }

  function stop() {
    if (!S.run) return;
    S.run.stopping = true;
    S.run.lanes.forEach((l) => (l.state === 'paused' ? l.markDone() : l.abort()));
    el.btnPause.disabled = el.btnStop.disabled = true;
    message('Menghentikan… menunggu hasil terakhir.', 'info');
  }

  function tick() {
    const run = S.run;
    if (!run) return;
    let doneSec = 0, total = 0, remain = 0;
    el.laneList.innerHTML = '';
    for (const l of run.lanes) {
      l.watchdog();
      const level = l.state === 'running' ? l.meter() : 0;
      const span = l.playEnd - l.playStart;
      const got = Math.min(Math.max(l.pos - l.playStart, 0), span);
      doneSec += got;
      total += span;
      if (l.state !== 'done') remain = Math.max(remain, span - got);
      const li = document.createElement('li');
      const st = { idle: 'menyiapkan', running: 'berjalan', paused: 'dijeda', finishing: 'menutup', done: 'selesai' }[l.state];
      li.innerHTML = `<span class="lane-name">Jalur ${l.idx + 1}</span>
        <span class="lane-range">${U.fmt(l.a)}–${U.fmt(l.b)}</span>
        <span class="meter"><i style="width:${Math.min(100, level * 300)}%"></i></span>
        <span class="lane-state ${l.state}">${st} · ${U.fmt(l.pos)} · ${l.results.length} baris</span>`;
      el.laneList.append(li);
    }
    const pct = total ? (doneSec / total) * 100 : 0;
    el.bar.style.width = pct.toFixed(1) + '%';
    const eta = run.paused ? 'dijeda' : `sisa ± ${U.fmt(remain / run.speed)}`;
    el.ptext.textContent = `${pct.toFixed(0)}% · ${eta} · berjalan ${U.fmt((Date.now() - run.startedAt) / 1000)}`;

    // Peringatan bila audio tidak terdengar sama sekali.
    const elapsed = (Date.now() - run.startedAt) / 1000;
    if (!run.warnedSilent && elapsed > 8 && run.lanes.every((l) => !l.heard)) {
      run.warnedSilent = true;
      message('Belum ada suara terdeteksi dari file ini. Pastikan file punya audio (lihat indikator level per jalur).', 'warn');
    }

    if (run.lanes.every((l) => l.state === 'done')) finishRun();
    else if (run.stopping) el.ptext.textContent = 'Menghentikan…';
  }

  function finishRun() {
    const run = S.run;
    clearInterval(run.timer);
    S.items = S.items.concat(Engine.merge(run.lanes)).sort((x, y) => x.t0 - y.t0);
    S.run = null;
    run.ctx.close().catch(() => {});
    setRunning(false);
    render();
    save();
    const added = run.lanes.reduce((n, l) => n + l.results.length, 0);
    const errs = [...new Set(run.lanes.flatMap((l) => l.errors))];
    message(`${run.stopping ? 'Dihentikan' : 'Selesai'}: ${S.items.length} baris transkrip (${added} hasil mentah).` +
      (errs.length ? ` Catatan error: ${errs.join(', ')}.` : '') +
      ' Silakan periksa, edit, lalu unduh.', run.stopping ? 'warn' : 'ok');
    if (run.stopping) {
      const last = S.items.reduce((m, it) => Math.max(m, it.t1), 0);
      if (last < S.duration - 5 && run.lanes.length === 1) el.tStart.value = U.fmt(last);
    }
  }

  function setRunning(on) {
    el.btnStart.disabled = on || !S.file;
    el.btnPause.disabled = el.btnStop.disabled = !on;
    el.btnPause.textContent = '⏸ Jeda';
    for (const c of [el.file, el.lang, el.mode, el.speed, el.lanes, el.tStart, el.tEnd, $('#import'), $('#btn-clear')]) c.disabled = on;
    el.drop.classList.toggle('disabled', on);
  }

  /* ---------------- ekspor / impor / hapus ---------------- */

  function meta() {
    return { name: S.file ? S.file.name : 'transkrip', duration: S.duration, lang: el.lang.value };
  }

  $('#btn-export').addEventListener('click', () => {
    const items = allItems();
    if (!items.length) { message('Belum ada transkrip untuk diunduh.', 'warn'); return; }
    const f = el.exportFormat.value;
    U.download(Exporter.fileName(f, meta().name), Exporter.build(f, items, meta()), Exporter.mime(f));
  });

  $('#btn-copy').addEventListener('click', async () => {
    const items = allItems();
    if (!items.length) return;
    const ok = await U.copy(Exporter.build(el.exportFormat.value === 'json' ? 'txt-time' : el.exportFormat.value, items, meta()));
    message(ok ? 'Transkrip disalin ke clipboard.' : 'Gagal menyalin.', ok ? 'ok' : 'error');
  });

  $('#import').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      const list = (data.items || data).filter((x) => x && typeof x.text === 'string' && isFinite(x.t0));
      if (!list.length) throw new Error('tidak ada baris transkrip di file ini');
      const seen = new Set(S.items.map((x) => `${Math.round(x.t0)}|${x.text}`));
      let added = 0;
      for (const x of list) {
        const key = `${Math.round(x.t0)}|${x.text}`;
        if (seen.has(key)) continue;
        seen.add(key);
        S.items.push({ id: 'imp-' + Math.random().toString(36).slice(2), t0: +x.t0, t1: +(x.t1 ?? x.t0), text: x.text, final: x.final !== false });
        added++;
      }
      S.items.sort((x, y) => x.t0 - y.t0);
      if (!S.duration && data.duration) S.duration = data.duration;
      render();
      save();
      message(`Impor selesai: ${added} baris ditambahkan.` + (S.file ? '' : ' (Pilih file videonya juga agar klik waktu bisa memutar video.)'), 'ok');
    } catch (err) {
      message('Gagal mengimpor JSON: ' + err.message, 'error');
    }
  });

  $('#btn-clear').addEventListener('click', async () => {
    if (!allItems().length) return;
    if (!(await ask('Hapus seluruh transkrip di layar ini? (Unduh dulu bila masih diperlukan.)'))) return;
    S.items = [];
    render();
    save();
  });

  /* ---------------- awal ---------------- */

  window.addEventListener('beforeunload', (e) => { if (S.run) e.preventDefault(); });
  window.addEventListener('online', showNet);
  window.addEventListener('offline', showNet);
  el.lang.addEventListener('change', refreshOffline);

  showNet();
  if (showSupport()) refreshOffline();
  render();

  window.__TV = S; // untuk debugging dari konsol
})();
