/* Fungsi bantu umum. Dimuat sebagai script biasa (bukan module) agar jalan dari file://. */
'use strict';

const U = {
  $: (sel) => document.querySelector(sel),

  /** detik -> "mm:ss" atau "j:mm:ss" */
  fmt(sec) {
    sec = Math.max(0, Math.floor(sec || 0));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    const mm = String(m).padStart(2, '0'), ss = String(s).padStart(2, '0');
    return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
  },

  /** detik -> "hh:mm:ss,mmm" (SRT) atau "hh:mm:ss.mmm" (VTT) */
  fmtSub(sec, sep) {
    const ms = Math.max(0, Math.round((sec || 0) * 1000));
    const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
    const s = Math.floor((ms % 60000) / 1000), r = ms % 1000;
    const p = (n, w = 2) => String(n).padStart(w, '0');
    return `${p(h)}:${p(m)}:${p(s)}${sep}${p(r, 3)}`;
  },

  /** "1:02:03", "12:30", "90" -> detik; string kosong -> null; tidak valid -> NaN */
  parseTime(str) {
    str = (str || '').trim().replace(',', '.');
    if (!str) return null;
    const parts = str.split(':').map(Number);
    if (parts.some((n) => !isFinite(n) || n < 0) || parts.length > 3) return NaN;
    return parts.reduce((acc, n) => acc * 60 + n, 0);
  },

  download(name, text, mime) {
    const blob = new Blob([text], { type: (mime || 'text/plain') + ';charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  },

  async copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    }
  },

  debounce(fn, ms) {
    let t;
    return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
  },

  chromeVersion() {
    const m = navigator.userAgent.match(/Chrom(?:e|ium)\/(\d+)/);
    return m ? +m[1] : 0;
  },

  baseName(name) {
    return (name || 'transkrip').replace(/\.[^.]+$/, '');
  },
};
