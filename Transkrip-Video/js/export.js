/* Ekspor transkrip ke berbagai format. */
'use strict';

const Exporter = (() => {
  /** Rapikan waktu akhir: tidak melewati awal baris berikutnya, minimal 1 detik. */
  function timed(items) {
    return items.map((it, i) => {
      const next = items[i + 1];
      let t1 = Math.max(it.t1, it.t0 + 1);
      if (next && t1 > next.t0) t1 = Math.max(it.t0 + 0.3, next.t0);
      return { ...it, t1 };
    });
  }

  /** Gabungkan baris pendek menjadi paragraf per ~60 detik. */
  function paragraphs(items, span = 60) {
    const paras = [];
    let cur = null;
    for (const it of items) {
      if (!cur || it.t0 - cur.t0 >= span) { cur = { t0: it.t0, parts: [] }; paras.push(cur); }
      cur.parts.push(/[.?!,…]$/.test(it.text) ? it.text : it.text + '.');
    }
    return paras.map((p) => ({ t0: p.t0, text: p.parts.join(' ') }));
  }

  function build(format, items, meta) {
    switch (format) {
      case 'txt-time':
        return items.map((it) => `[${U.fmt(it.t0)}] ${it.text}`).join('\n') + '\n';
      case 'txt':
        return paragraphs(items).map((p) => p.text).join('\n\n') + '\n';
      case 'md': {
        const head = [
          `# Transkrip: ${meta.name}`,
          '',
          `- Durasi: ${U.fmt(meta.duration)}`,
          `- Bahasa: ${meta.lang}`,
          `- Dibuat: ${new Date().toLocaleString('id-ID')} (transkripsi otomatis Web Speech API Chrome)`,
          '',
        ];
        return head.concat(paragraphs(items).map((p) => `**[${U.fmt(p.t0)}]** ${p.text}\n`)).join('\n');
      }
      case 'srt':
        return timed(items).map((it, i) =>
          `${i + 1}\n${U.fmtSub(it.t0, ',')} --> ${U.fmtSub(it.t1, ',')}\n${it.text}\n`).join('\n');
      case 'vtt':
        return 'WEBVTT\n\n' + timed(items).map((it) =>
          `${U.fmtSub(it.t0, '.')} --> ${U.fmtSub(it.t1, '.')}\n${it.text}\n`).join('\n');
      case 'json':
        return JSON.stringify({ app: 'transkrip-video', version: 1, ...meta, items }, null, 1);
      default:
        throw new Error('Format tidak dikenal: ' + format);
    }
  }

  const EXT = { 'txt-time': 'txt', txt: 'txt', md: 'md', srt: 'srt', vtt: 'vtt', json: 'json' };
  const MIME = { json: 'application/json', md: 'text/markdown', vtt: 'text/vtt' };

  return {
    build,
    fileName: (format, name) => `${U.baseName(name)}.transkrip.${EXT[format]}`,
    mime: (format) => MIME[EXT[format]] || 'text/plain',
  };
})();
