/* Mesin transkripsi: membungkus Web Speech API Chrome.
 *
 * Satu "jalur" (Lane) = satu elemen <audio> yang memutar sebagian file
 * -> WebAudio (tidak keluar ke speaker) -> MediaStreamTrack
 * -> SpeechRecognition.start(track).
 * Beberapa jalur bisa berjalan bersamaan untuk mempercepat proses.
 */
'use strict';

const Engine = (() => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  const MIN_CHROME = 139; // start(track) + processLocally

  function support() {
    const v = U.chromeVersion();
    if (!SR) return { ok: false, reason: 'Browser ini tidak punya Web Speech API. Buka dengan Google Chrome.' };
    if (v && v < MIN_CHROME) {
      return { ok: false, reason: `Chrome ${v} terlalu lama: butuh Chrome ${MIN_CHROME}+ (memberi audio file ke pengenal suara).` };
    }
    return { ok: true, version: v, localApi: typeof SR.available === 'function' || typeof SR.availableOnDevice === 'function' };
  }

  /** Status paket bahasa offline: available | downloadable | downloading | unavailable | unsupported */
  async function localStatus(lang) {
    if (!SR) return 'unsupported';
    try {
      if (typeof SR.available === 'function') return await SR.available({ langs: [lang], processLocally: true });
      if (typeof SR.availableOnDevice === 'function') return await SR.availableOnDevice(lang);
    } catch (e) {
      console.warn('[engine] available() gagal', e);
      return 'unavailable';
    }
    return 'unsupported';
  }

  async function installLocal(lang) {
    if (typeof SR.install === 'function') return SR.install({ langs: [lang], processLocally: true });
    if (typeof SR.installOnDevice === 'function') return SR.installOnDevice(lang);
    return false;
  }

  let seq = 0;
  const newId = () => `${Date.now().toString(36)}-${(++seq).toString(36)}`;

  class Lane {
    /**
     * @param {object} o
     *  idx, url, ctx, a (awal bagian), b (batas bagian),
     *  playStart / playEnd (rentang yang benar-benar diputar, termasuk tumpang-tindih),
     *  speed, lang, local (bool), onChange(lane), onFatal(lane, kode, pesan)
     */
    constructor(o) {
      Object.assign(this, o);
      this.results = [];
      this.interim = '';
      this.curStart = null;
      this.pos = o.playStart;
      this.state = 'idle'; // idle | running | paused | finishing | done
      this.sessions = 0;
      this.errors = [];
      this.level = 0;
      this.heard = false;
      this.restartTimes = [];
    }

    async init() {
      const audio = new Audio();
      audio.preload = 'auto';
      audio.src = this.url;
      this.audio = audio;
      await once(audio, 'loadedmetadata', 'error');
      if (this.playStart > 0) {
        audio.currentTime = this.playStart;
        await once(audio, 'seeked', 'error');
      }
      audio.playbackRate = this.speed;
      audio.preservesPitch = true;

      const src = this.ctx.createMediaElementSource(audio);
      this.dest = this.ctx.createMediaStreamDestination();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 1024;
      src.connect(this.dest);
      src.connect(this.analyser);
      this.track = this.dest.stream.getAudioTracks()[0];
      this.buf = new Float32Array(this.analyser.fftSize);

      audio.addEventListener('timeupdate', () => {
        if (this.state === 'done') return;
        this.pos = audio.currentTime;
        if (this.pos >= this.playEnd && this.state === 'running') this.finish();
      });
      audio.addEventListener('ended', () => { if (this.state === 'running') this.finish(); });
      // Chrome kadang menjeda sendiri media yang tidak terdengar (mis. tab di latar belakang): putar lagi.
      audio.addEventListener('pause', () => {
        if (this.state === 'running' && !audio.ended) setTimeout(() => audio.play().catch(() => {}), 100);
      });
    }

    /** Dipanggil berkala: bila audio macet/terhenti sendiri saat seharusnya berjalan, putar lagi. */
    watchdog() {
      if (this.state !== 'running' || !this.audio) return;
      const t = this.audio.currentTime, now = Date.now();
      if (t !== this.wdPos) { this.wdPos = t; this.wdAt = now; return; }
      if (now - (this.wdAt || now) > 5000) {
        this.wdAt = now;
        this.stalls = (this.stalls || 0) + 1;
        console.warn(`[jalur ${this.idx + 1}] audio macet di ${t.toFixed(1)} s, diputar ulang`);
        this.ctx.resume().catch(() => {});
        this.audio.play().catch(() => {});
        if (!this.rec) this.startRec();
      }
    }

    meter() {
      if (!this.analyser) return 0;
      this.analyser.getFloatTimeDomainData(this.buf);
      let peak = 0;
      for (let i = 0; i < this.buf.length; i += 4) peak = Math.max(peak, Math.abs(this.buf[i]));
      this.level = peak;
      if (peak > 0.01) this.heard = true;
      return peak;
    }

    async start() {
      this.state = 'running';
      await this.audio.play();
      this.startRec();
    }

    pause() {
      if (this.state !== 'running') return;
      this.state = 'paused';
      this.audio.pause();
      this.stopRec();
    }

    async resume() {
      if (this.state !== 'paused') return;
      this.state = 'running';
      await this.audio.play();
      this.startRec();
    }

    /** Akhir bagian tercapai: tunggu hasil terakhir lalu tutup. */
    finish() {
      if (this.state === 'finishing' || this.state === 'done') return;
      this.state = 'finishing';
      this.audio.pause();
      setTimeout(() => this.stopRec(), 1500);
      setTimeout(() => this.markDone(), 6000); // pengaman bila onend tidak datang
    }

    /** Dihentikan pengguna. */
    abort() {
      if (this.state === 'done') return;
      this.aborted = true;
      this.state = 'finishing';
      this.audio.pause();
      this.stopRec();
      setTimeout(() => this.markDone(), 2500);
    }

    markDone() {
      if (this.state === 'done') return;
      this.flushInterim();
      this.state = 'done';
      if (!this.aborted) this.pos = this.playEnd;
      try { this.audio.removeAttribute('src'); this.audio.load(); } catch (_) {}
      this.onChange(this);
    }

    stopRec() {
      if (this.rec) { try { this.rec.stop(); } catch (_) {} }
    }

    startRec() {
      if (this.state !== 'running' || this.rec) return;
      // Cegah restart terlalu rapat (mis. layanan menolak berulang-ulang).
      const now = Date.now();
      this.restartTimes = this.restartTimes.filter((t) => now - t < 10000);
      if (this.restartTimes.length >= 6) {
        setTimeout(() => this.startRec(), 2000);
        return;
      }
      this.restartTimes.push(now);

      const rec = new SR();
      rec.lang = this.lang;
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      if ('processLocally' in rec) rec.processLocally = this.local;
      else if (this.local && 'mode' in rec) rec.mode = 'ondevice-only';

      rec.onresult = (e) => this.onResult(e);
      rec.onerror = (e) => this.onError(e);
      rec.onend = () => {
        this.rec = null;
        this.flushInterim();
        if (this.state === 'running') setTimeout(() => this.startRec(), 150);
        else if (this.state === 'finishing') this.markDone();
        this.onChange(this);
      };

      this.rec = rec;
      this.sessions++;
      try {
        rec.start(this.track);
      } catch (err) {
        this.rec = null;
        this.errors.push(String(err));
        setTimeout(() => this.startRec(), 1000);
      }
    }

    onResult(e) {
      const t = this.audio.currentTime;
      const lag = 1.2 * this.speed; // perkiraan jeda mesin, dalam detik media
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (this.curStart === null) this.curStart = Math.max(this.playStart, t - lag);
        if (r.isFinal) {
          this.push(r[0].transcript, this.curStart, t, r[0].confidence, true);
          this.curStart = null;
        } else {
          interim += r[0].transcript;
        }
      }
      this.interim = interim;
      this.onChange(this);
    }

    flushInterim() {
      if (this.interim.trim()) this.push(this.interim, this.curStart ?? this.pos, this.pos, 0, false);
      this.interim = '';
      this.curStart = null;
    }

    push(text, t0, t1, conf, final) {
      text = text.trim();
      if (!text) return;
      text = text[0].toUpperCase() + text.slice(1);
      this.results.push({ id: newId(), t0: +t0.toFixed(2), t1: +Math.max(t0, t1).toFixed(2), text, conf: +(conf || 0).toFixed(3), final, lane: this.idx });
    }

    onError(e) {
      const code = e.error;
      if (code === 'no-speech' || code === 'aborted') return; // biasa; sesi dimulai ulang di onend
      this.errors.push(code);
      const fatal = {
        'network': 'Koneksi ke server Google terputus. Periksa internet, atau pakai mode offline.',
        'language-not-supported': `Bahasa ${this.lang} tidak didukung untuk mesin ini.`,
        'not-allowed': 'Chrome menolak pengenalan suara untuk halaman ini.',
        'service-not-allowed': 'Layanan pengenalan suara tidak diizinkan (cek pengaturan Chrome / koneksi).',
        'audio-capture': 'Audio dari file tidak bisa dibaca oleh pengenal suara.',
      };
      if (fatal[code]) this.onFatal(this, code, fatal[code]);
    }
  }

  function once(target, ok, bad) {
    return new Promise((resolve, reject) => {
      const done = (fn, v) => { target.removeEventListener(ok, onOk); target.removeEventListener(bad, onBad); fn(v); };
      const onOk = (v) => done(resolve, v);
      const onBad = () => done(reject, new Error('Media tidak bisa dibaca: ' + (target.error?.message || 'format tidak didukung')));
      target.addEventListener(ok, onOk);
      target.addEventListener(bad, onBad);
    });
  }

  /**
   * Gabungkan hasil semua jalur menjadi satu daftar berurutan.
   * Jalur i memutar [b_(i-1) - PRE, b_i + OVERLAP]. Aturannya:
   *  - jalur i (bukan terakhir) menyimpan hasil yang dimulai sebelum batas b_i,
   *    kecuali kalimat yang terpotong di ujung putarnya DAN awalnya sudah tercakup jalur berikutnya;
   *  - jalur berikutnya hanya menyimpan hasil yang berakhir setelah hasil terakhir jalur sebelumnya.
   * Akibatnya di sambungan bisa ada beberapa kata dobel, tetapi tidak ada yang hilang.
   */
  function merge(lanes) {
    const out = [];
    let lastT1 = -Infinity;
    lanes.forEach((lane, i) => {
      const isLast = i === lanes.length - 1;
      let start = out.length; // indeks baris pertama jalur ini di out
      for (const r of lane.results) {
        if (!isLast) {
          if (r.t0 >= lane.b) continue;
          const cut = r.t1 >= lane.playEnd - 0.7;
          if (cut && r.t0 >= lanes[i + 1].playStart + 0.5) continue;
        }
        if (r.t1 <= lastT1 + 1) continue;
        // Di area tumpang-tindih: baris jalur sebelumnya yang tercakup penuh oleh r diganti r.
        if (r.t0 < lastT1) {
          for (let k = start - 1; k >= 0 && out[k].t1 > r.t0 - 1; k--) {
            if (out[k].t0 >= r.t0 - 1.5 && out[k].t1 <= r.t1 + 0.5) { out.splice(k, 1); start--; }
          }
        }
        out.push(r);
      }
      for (let k = start; k < out.length; k++) lastT1 = Math.max(lastT1, out[k].t1);
    });
    return out;
  }

  return { SR, support, localStatus, installLocal, Lane, merge };
})();
