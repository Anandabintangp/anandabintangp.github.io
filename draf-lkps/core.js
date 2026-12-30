/* Aturan 19 tabel LKPS: pemetaan kolom sheet -> kolom SAPTO, dan pemeriksaan kelengkapannya.
   Dipakai halaman (window.Core) dan juga bisa dijalankan di Node. */
(function (root) {
  const TS = 2025; // tahun awal TS (2025/2026)
  const c = (k, t, o) => Object.assign({ k, t, type: 'text', req: true }, o);
  const tingkat = ['Wilayah', 'Nasional', 'Internasional'].map((t, i) => c('t' + i, t, { g: 'Tingkat', type: 'tick', one: 'Tingkat' }));
  const bukti = o => c('bukti', 'Bukti', Object.assign({ type: 'link' }, o));
  const dosen = [
    c('nama', 'Nama Dosen'), c('pend', 'Pendidikan Tertinggi'), c('ahli', 'Keahlian'), c('jab', 'Jabatan Akademik'),
    c('sert', 'Sertifikat Pendidikan Profesional'), c('luaran', 'Luaran DPR', { req: false }),
    c('sesuai', 'Sesuai', { g: 'Kesesuaian dengan kompetensi inti prodi', type: 'tick', one: 'Kesesuaian' }),
    c('tidak', 'Tidak Sesuai', { g: 'Kesesuaian dengan kompetensi inti prodi', type: 'tick', one: 'Kesesuaian' })];
  const dosenMap = { nama: 'B', pend: 'C', ahli: 'D', jab: 'E', sert: 'F', luaran: 'G', sesuai: 'H', tidak: 'I' };
  const ts3 = (g, o) => [c('ts2', 'TS-2', Object.assign({ g, type: 'num' }, o)), c('ts1', 'TS-1', Object.assign({ g, type: 'num' }, o)), c('ts0', 'TS', Object.assign({ g, type: 'num' }, o))];
  const num = v => { if (v == null || v === '') return null; const s = String(v).replace(/\s|Rp\.?|%/g, ''); const n = Number(/,\d{1,2}$/.test(s) ? s.replace(/\./g, '').replace(',', '.') : /^\d{1,3}(\.\d{3})+$/.test(s) ? s.replace(/\./g, '') : s); return isNaN(n) ? null : n; };
  const add = (r, ks) => { const a = ks.map(k => num(r[k])); return a.every(x => x == null) ? '' : a.reduce((s, x) => s + (x || 0), 0); };
  const fmt = n => n === '' || n == null ? '' : (Math.round(n * 100) / 100).toLocaleString('id-ID');
  // SAPTO: (TS-2 - rata-rata TS-1 dan TS) / TS-2; dicocokkan dengan 47,57 pada halaman SAPTO
  const turun = r => { const [a, b, d] = [num(r.ts2), num(r.ts1), num(r.ts0)]; if (!a || b == null || d == null) return ''; const p = (a - (b + d) / 2) / a * 100; return p <= 0 ? 'Tidak turun' : fmt(p) + '%'; };

  const T = [
    { id: 30, code: '1-I.1', short: 'Dosen penghitung rasio', title: 'Dosen Penghitung Rasio yang terlaporkan pada PD Dikti ditugaskan di Program Studi yang diakreditasi', tab: '1-1.1', sync: 1, map: dosenMap, cols: dosen, key: ['nama'], nar: { tab: '1-11.4', col: 'B', from: 60 } },
    { id: 31, code: '1-I.2', short: 'Dosen tidak tetap', title: 'Dosen Tidak Tetap', tab: '1-1.2', sync: 1, map: dosenMap, cols: dosen, key: ['nama'] },
    { id: 33, code: '1-I.4', short: 'EWMP dosen', title: 'Ekuivalen Waktu Mendidik Penuh (EWMP) DPR', tab: '1-1.4', loose: 1, map: { nama: 'B', ps: 'D', pl: 'E', lu: 'F', pen: 'G', pkm: 'H', tug: 'I' }, key: ['nama'], fixed: ['nama'],
      cols: [c('nama', 'Nama Dosen'), c('ps', 'PS yang diakreditasi', { g: 'Pendidikan (sks)', type: 'num' }), c('pl', 'PS lain di dalam PT', { g: 'Pendidikan (sks)', type: 'num' }), c('lu', 'Di luar PT', { g: 'Pendidikan (sks)', type: 'num' }), c('pen', 'Penelitian', { type: 'num' }), c('pkm', 'PkM', { type: 'num' }), c('tug', 'Tugas tambahan/penunjang', { type: 'num' }),
        c('tot', 'Total sks setahun', { type: 'calc', req: false, f: r => fmt(add(r, ['ps', 'pl', 'lu', 'pen', 'pkm', 'tug'])) }), c('rata', 'Rata-rata per semester', { type: 'calc', req: false, f: r => { const x = add(r, ['ps', 'pl', 'lu', 'pen', 'pkm', 'tug']); return x === '' ? '' : fmt(x / 2); } }), bukti()] },
    { id: 34, code: '1-I.5', short: 'Tenaga kependidikan', title: 'Tenaga Kependidikan', tab: '1-1.5', map: { jenis: 'B', s3: 'D', s2: 'E', s1: 'F', d4: 'G', d3: 'H' }, key: ['jenis'], fixed: ['jenis'],
      cols: [c('jenis', 'Jenis Tenaga Kependidikan'), ...[['s3', 'S-3'], ['s2', 'S-2'], ['s1', 'S-1'], ['d4', 'D-4'], ['d3', 'D-3']].map(([k, t]) => c(k, t, { g: 'Kualifikasi pendidikan tertinggi', type: 'num', one: 'Jumlah per kualifikasi' })), c('jml', 'Jumlah', { type: 'calc', req: false, f: r => fmt(add(r, ['s3', 's2', 's1', 'd4', 'd3'])) }), bukti()] },
    { id: 35, code: '1-I.6', short: 'Pembiayaan', title: 'Pembiayaan Layanan Operasional dan Investasi Program Studi', tab: '1-1.6', start: 5, map: { jenis: 'B', ts2: 'C', ts1: 'D', ts0: 'E' }, key: ['jenis'], fixed: ['jenis'],
      cols: [c('jenis', 'Jenis Biaya'), ...ts3('Jumlah penggunaan (Rupiah)'), c('rata', 'Rata-rata', { type: 'calc', req: false, f: r => { const x = add(r, ['ts2', 'ts1', 'ts0']); return x === '' ? '' : fmt(x / 3); } }), bukti()] },
    { id: 36, code: '1-I.7', short: 'Jumlah lulusan', title: 'Profil Jumlah Lulusan', tab: '1-1.7', sync: 1, one: 1, map: { ts2: 'A', ts1: 'B', ts0: 'C' }, key: [], cols: [...ts3('Jumlah lulusan pada saat TS-n'), c('turun', 'Persentase Penurunan', { type: 'calc', req: false, f: turun })], nar: { tab: '1-1.7', col: 'E' } },
    { id: 40, code: '1-I.8d', short: 'Masa studi', title: 'Profil masa studi lulusan pada Program Sarjana/Sarjana Terapan', tab: '1-1.8d', sync: 1, tsRow: 1, map: { tahun: 'A', masuk: 'B', lulus: 'C', m1: 'D', m3: 'E' }, key: ['tahun'], fixed: ['tahun'],
      cols: [c('tahun', 'Tahun Masuk'), c('masuk', 'Jumlah Mahasiswa Diterima', { type: 'num' }), c('lulus', 'Jumlah lulusan', { type: 'num' }), c('m1', '3,5 – 4 tahun', { g: 'Jumlah lulusan menurut masa studi', type: 'num' }), c('m2', 'lebih dari 4 – 6 tahun', { g: 'Jumlah lulusan menurut masa studi', type: 'num', req: false }), c('m3', 'lebih dari 6 – 8 tahun', { g: 'Jumlah lulusan menurut masa studi', type: 'num', req: false })], nar: { tab: '1-1.8d', col: 'F' } },
    { id: 41, code: '1-I.9', short: 'Pengukuran CPL', title: 'Pengukuran CPL', tab: '1-1.9', norows: 1, map: {}, key: ['cpl'], cols: [c('cpl', 'CPL'), c('ts0', 'TS', { g: 'Hasil pengukuran CPL', type: 'num' }), c('ts1', 'TS-1', { g: 'Hasil pengukuran CPL', type: 'num' }), c('ts2', 'TS-2', { g: 'Hasil pengukuran CPL', type: 'num' }), bukti()] },
    { id: 46, code: '1-I.14', short: 'Apresiasi lulusan', title: 'Pengakuan dan apresiasi kompetensi lulusan sesuai fokus diferensiasi misi UPPS', tab: '1-1.14', start: 4, map: { nama: 'B', bid: 'C', lem: 'D', t0: 'E', t1: 'F', t2: 'G', tahun: 'H', bukti: 'J|I' }, key: ['nama', 'bid'],
      cols: [c('nama', 'Nama Lulusan'), c('bid', 'Bidang yang mendapatkan Pengakuan/apresiasi'), c('lem', 'Lembaga/Instansi terkait yang berkompeten'), ...tingkat, c('tahun', 'Tahun', { type: 'num' }), bukti()], nar: { tab: '1-1.14', col: 'C', from: 20, min: 40 } },
    { id: 42, code: '1-I.10', short: 'Kepuasan pengguna lulusan', title: 'Kepuasan Pengguna Lulusan terhadap kinerja lulusan pada TS', tab: '1-1.10', map: { jenis: 'B', sb: 'C', b: 'D', ck: 'E', kr: 'F', rtl: 'G' }, key: ['jenis'], fixed: ['jenis'],
      cols: [c('jenis', 'Jenis Kemampuan'), ...[['sb', 'Sangat Baik'], ['b', 'Baik'], ['ck', 'Cukup'], ['kr', 'Kurang']].map(([k, t]) => c(k, t, { g: 'Tingkat kepuasan pengguna (%)', type: 'num' })), c('rtl', 'Rencana Tindak Lanjut oleh UPPS/PS'), bukti()] },
    { id: 43, code: '1-I.11', short: 'Mahasiswa baru', title: 'Tren Jumlah Mahasiswa Baru', tab: '1-1.11', sync: 1, one: 1, map: { ts2: 'A', ts1: 'B', ts0: 'C' }, key: [], cols: [...ts3('Jumlah mahasiswa baru pada saat TS-n'), c('turun', 'Persentase Penurunan', { type: 'calc', req: false, f: turun })], nar: { tab: '1-1.11', col: 'E' } },
    { id: 45, code: '1-I.13', short: 'Waktu tunggu lulusan', title: 'Waktu Tunggu Lulusan Program Diploma Satu/Diploma Dua/Diploma Tiga Sarjana/Sarjana Terapan', tab: '1-1.13', tsRow: 1, map: { tahun: 'A', lulus: 'B', lacak: 'C', tunggu: 'D', cocok: 'E' }, key: ['tahun'], fixed: ['tahun'],
      cols: [c('tahun', 'Tahun Lulus'), c('lulus', 'Jumlah lulusan', { type: 'num' }), c('lacak', 'Jumlah lulusan yang terlacak', { type: 'num' }), c('tunggu', 'Rata-rata masa tunggu pekerjaan pertama (bulan)', { type: 'num' }), c('cocok', 'Persentase kesesuaian bidang kerja', { type: 'num' }), bukti()] },
    { id: 47, code: '1-II.1', short: 'Penelitian dengan mahasiswa', title: 'Penelitian Dosen Penghitung Rasio yang melibatkan Mahasiswa', tab: '1-11.1', key: ['nama', 'mhs'],
      cols: [c('nama', 'Nama Dosen'), c('tema', 'Tema Penelitian sesuai Roadmap'), c('mhs', 'Nama Mahasiswa'), c('judul', 'Judul Kegiatan'), c('tahun', 'Tahun', { type: 'num' }), bukti()], nar: { tab: '1-11.1', col: 'B', from: 100 } },
    { id: 49, code: '1-II.3', short: 'Luaran lainnya', title: 'Luaran Lainnya yang dihasilkan oleh DPRPS bersama Mahasiswa', tab: '1-11.3', key: ['judul'],
      cols: [c('jenis', 'Jenis'), c('judul', 'Judul Luaran Penelitian/PkM'), c('tahun', 'Tahun', { type: 'num' }), c('ket', 'Keterangan', { req: false }), bukti()], nar: { tab: '1-11.3', col: 'F' } },
    { id: 48, code: '1-II.2', short: 'Publikasi artikel', title: 'Luaran Penelitian DPRPS dalam bentuk publikasi artikel dalam 3 tahun saat TS', tab: '1-11.2', map: { jenis: 'B', ts2: 'C', ts1: 'D', ts0: 'E', bukti: 'G' }, key: ['jenis'], fixed: ['jenis'],
      cols: [c('jenis', 'Jenis Publikasi'), ...ts3('Jumlah judul'), c('jml', 'Jumlah', { type: 'calc', req: false, f: r => fmt(add(r, ['ts2', 'ts1', 'ts0'])) }), bukti()] },
    { id: 50, code: '2-II.4', short: 'Rekognisi dosen', title: 'Rekognisi DPRPS', tab: '1-11.4', key: ['nama', 'rek'],
      cols: [c('nama', 'Nama Dosen'), c('ahli', 'Bidang Keahlian'), c('rek', 'Rekognisi dan Bukti Pendukung'), ...tingkat, c('tahun', 'Tahun'), bukti()] },
    { id: 53, code: '2.1', short: 'Kepuasan stakeholder', title: 'Tabel Kepuasan Stakeholder Internal dan Eksternal', tab: '2.1', map: { stake: 'B', ada: 'C', tdk: 'D', r2: 'E', r1: 'F', r0: 'G', p2: 'H', p1: 'I', p0: 'J', sb: 'K', b: 'L', ck: 'M', kb: 'N', tl: 'O' }, key: ['stake'], fixed: ['stake'],
      cols: [c('stake', 'Stakeholder'), c('ada', 'Ada', { g: 'Instrumen', type: 'tick', one: 'Instrumen' }), c('tdk', 'Tidak', { g: 'Instrumen', type: 'tick', one: 'Instrumen' }), ...[['r2', 'TS-2'], ['r1', 'TS-1'], ['r0', 'TS']].map(([k, t]) => c(k, t, { g: 'Jumlah responden', type: 'num' })), ...[['p2', 'TS-2'], ['p1', 'TS-1'], ['p0', 'TS']].map(([k, t]) => c(k, t, { g: 'Keterwakilan responden (%)', type: 'num' })), ...[['sb', 'SB'], ['b', 'B'], ['ck', 'C'], ['kb', 'KB']].map(([k, t]) => c(k, t, { g: 'Jawaban layanan (%)', type: 'num' })), c('tl', 'Tindak Lanjut'), bukti()] },
    { id: 54, code: '3.1', short: 'Rekognisi prodi', title: 'Rekognisi Program Studi', tab: '3.1', map: { rek: 'B', lem: 'C', t0: 'E', t1: 'F', t2: 'G', tahun: 'H', bukti: 'I' }, key: ['rek'], cols: [c('rek', 'Rekognisi'), c('lem', 'Lembaga Pemberi Rekognisi'), ...tingkat, c('tahun', 'Tahun', { type: 'num' }), bukti()], nar: { tab: '3.1', col: 'B', from: 20 } },
    { id: 55, code: '1-I.6.1', short: 'Belajar di luar prodi', title: 'Pemenuhan beban belajar dilakukan di luar program studi', tab: '1-1.6.1', start: 5, map: { bentuk: 'B', tempat: 'C', sks: 'D', bukti: 'E' }, key: ['bentuk', 'tempat'], cols: [c('bentuk', 'Bentuk Kegiatan Pembelajaran'), c('tempat', 'Tempat kegiatan'), c('sks', 'Beban Belajar (SKS)', { type: 'num' }), bukti()], nar: { tab: '1-1.6.1', col: 'F' } }
  ];
  const byId = Object.fromEntries(T.map(t => [t.id, t]));

  /* ---------- membaca workbook ---------- */
  const clean = s => String(s == null ? '' : s).replace(/[ \t\u00a0]+/g, ' ').trim();
  function sheetOf(wb, tab) { const n = wb.SheetNames.find(x => x.trim().replace(/^Tabel?\s*/i, '') === tab); return n && { n, s: wb.Sheets[n] }; }
  function cell(s, a) {
    const x = s[a]; if (!x || x.v == null) return { v: '' };
    let v = x.t === 'n' ? (/%/.test(x.w || '') ? x.v : String(+x.v.toFixed(6))) : clean(x.v);
    if (x.t === 'n' && /%/.test(x.w || '')) return { v: String(+x.v.toFixed(6)), pct: x.v };
    if (/^(…|\.\.\.|-)$/.test(v)) v = v === '-' ? '-' : '';
    const l = x.l && x.l.Target;
    return { v, l: l && /^https?:/.test(l) ? l.replace(/&amp;/g, '&') : '', w: x.w };
  }
  const lastRow = s => { const m = /:([A-Z]+)(\d+)/.exec(s['!ref'] || ''); return m ? +m[2] : 0; };
  const slug = s => clean(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 90);
  const link = x => { const u = /https:\/\/\S+/.exec(x.v); return (u ? u[0] : (x.l || '')).replace(/^http:/, 'https:'); };

  function firstRow(t, s) {
    for (let r = 2; r < 9; r++) if (/^\(?3\)?$/.test(cell(s, 'C' + r).v) && /^\(?[24]\)?$/.test(cell(s, 'D' + r).v || cell(s, 'B' + r).v)) return r + 1;
    return t.start || 5;
  }
  function build(wb) {
    const out = { tables: {}, extra: [] };
    for (const t of T) {
      const f = sheetOf(wb, t.tab), o = out.tables[t.id] = { rows: [], narasi: '', notes: {}, tab: f ? f.n.trim() : null };
      if (!f) continue;
      const s = f.s, N = Math.min(lastRow(s), 1500), r0 = firstRow(t, s), g = (k, r) => cell(s, k + r), put = x => o.rows.push(x);
      if (!t.norows && !t.one && t.id !== 49) o.notes.head = [...'ABCDEFGHIJKLMNO'].map(L => { const h = []; for (let r = 2; r < r0; r++) { const v = slug(g(L, r).v); if (v && !/^\d*$/.test(v)) h.push(v); } return h.join('_'); }).join('|');
      if (t.one) {
        const row = {}; let raw = [];
        for (const k in t.map) { const x = g(t.map[k], r0); if (x.pct != null && x.pct <= 1) raw.push(fmt(x.pct * 100) + '%'), row[k] = ''; else row[k] = x.v; }
        if (raw.length) o.notes.raw = raw; put(row);
      } else if (t.id === 47) {
        let d = '', tema = '';
        const K = { judul: 'E', tahun: 'F', bukti: 'G' }, H = {}; for (const x of 'DEFGHIJ') { const h = g(x, r0 - 2).v || g(x, r0 - 1).v; if (/judul tugas akhir/i.test(h)) H.judul = x; else if (/^tahun/i.test(h)) H.tahun = x; else if (/tautan|barbuk|bukti/i.test(h)) H.bukti = x; } Object.assign(K, H);
        for (let r = r0; r <= N; r++) {
          const a = g('A', r).v, b = g('B', r).v; if (/^(Jumlah|Keterangan)/.test(a)) break;
          if (a && b) { d = b; tema = g('C', r).v; }
          else if (g('D', r).v) put({ nama: d, tema, mhs: g('D', r).v, judul: g(K.judul, r).v, tahun: g(K.tahun, r).v, bukti: link(g(K.bukti, r)) });
        }
      } else if (t.id === 49) {
        let sec = '', last = null;
        for (let r = r0; r <= N; r++) {
          const a = g('A', r).v, b = g('B', r).v; if (/^Keterangan/.test(a)) break;
          if (/^(I|II|III|IV)$/.test(a)) { sec = { I: 'Paten', II: 'HKI (Hak Cipta)', III: 'Teknologi tepat guna/produk/karya seni', IV: 'Buku ber-ISBN/book chapter' }[a]; last = null; continue; }
          if (!b || /^Jumlah/.test(a) || /^(\d+\.\s*…\.?|[ab]\) )/.test(b) || /…\.?$/.test(b)) continue;
          const u = link(g('D', r));
          if (sec[0] === 'H' && !u && last && !/EC\d/.test(b)) { last.judul += '. ' + b.replace(/^\d+\.\s*/, ''); continue; }
          put(last = { jenis: sec, judul: b.replace(/^\d+\.\s*/, '').replace(/^HKI \d+:?\s*/, '').replace(/\n/g, ' '), tahun: g('C', r).v, ket: /^http/.test(g('D', r).v) ? '' : g('D', r).v, bukti: u });
        }
      } else if (t.id === 50) {
        o.notes.tanpa = [];
        for (let r = r0; r <= N; r++) {
          const b = g('B', r).v, d = g('D', r).v; if (/^Keterangan/.test(g('A', r).v)) break;
          if (!b && d && o.rows.length) o.rows[o.rows.length - 1].rek += ' ' + d;
          else if (b && !d) o.notes.tanpa.push(b);
          else if (b) put({ nama: b, ahli: g('C', r).v, rek: d.replace(/\n/g, ' '), t0: g('E', r).v, t1: g('F', r).v, t2: g('G', r).v, tahun: g('H', r).v, bukti: link(g('J', r)) || link(g('I', r)) });
        }
      } else if (!t.norows) {
        for (let r = r0; r <= N; r++) {
          const a = g('A', r).v, main = t.tsRow ? a : g('B', r).v;
          if (!main || (t.tsRow ? !/^TS-\d$/.test(a) : !t.loose && !/^\d+$/.test(a))) continue;
          if (t.loose && r > r0 + 60) break;
          const row = {};
          for (const k in t.map) {
            const col = byCol(t, k);
            const xs = t.map[k].split('|').map(m => g(m, r));
            row[k] = col.type === 'link' ? (xs.map(link).find(Boolean) || '') : col.type === 'num' ? (/\d/.test(xs[0].v) ? xs[0].v.replace(/\s*sks$/i, '') : '') : (t.fixed || []).includes(k) ? xs[0].v.replace(/\s*(\(\*+\)|(?<=[a-z])\d\))$/i, '') : xs[0].v;
            if (col.type === 'tick' && xs[0].v.length > 2) (o.notes.tick = o.notes.tick || []).push(main + ': ' + xs[0].v);
          }
          if (t.tsRow) row.tahun = String(TS - +a.slice(3));
          if (t.id === 40) { const x = g('D', r), p = x.pct != null ? x.pct : /%/.test(x.v) ? num(x.v) / 100 : null; if (p != null && p <= 1) { row.m1 = String(Math.round(p * num(row.masuk))); (o.notes.hitung = o.notes.hitung || {})[row.tahun] = fmt(p * 100) + '% × ' + row.masuk; } }
          put(row);
        }
      }
      for (const row of o.rows) for (const col of t.cols) if (col.type === 'tick' && row[col.k]) row[col.k] = 'V';
      const seen = {};
      o.rows.forEach((row, i) => { let k = t.key.map(x => slug(row[x])).join('_') || 'r' + i; seen[k] = (seen[k] || 0) + 1; row._k = seen[k] > 1 ? k + '__' + seen[k] : k; });
      for (let r = 1; r <= Math.min(N, 60); r++) for (const L of 'ABG') { const m = /DIISI OLEH ([A-Z]+)/.exec(g(L, r).v); if (m) o.notes.pic = m[1][0] + m[1].slice(1).toLowerCase(); const n = /\b(BU|PAK) ([A-Z]+) MOHON/.exec(g(L, r).v); if (n) o.notes.pic = [n[1], n[2]].map(x => x[0] + x.slice(1).toLowerCase()).join(' '); }
      if (t.nar) {
        const q = sheetOf(wb, t.nar.tab), p = [];
        if (q) for (let r = t.nar.from || 2; r <= Math.min(lastRow(q.s), 400); r++) { const v = q.s[t.nar.col + r] && q.s[t.nar.col + r].v; if (typeof v === 'string' && v.trim().length >= (t.nar.min || 120)) p.push(v.trim()); }
        o.narasi = p.join('\n\n'); o.narTab = q && q.n.trim();
      }
    }
    // tab yang ada di sheet tetapi tidak ada di halaman SAPTO
    const cnt = (tab, f) => { const q = sheetOf(wb, tab); if (!q) return null; let n = 0; for (let r = 3; r <= Math.min(lastRow(q.s), 1500); r++) if (f(k => cell(q.s, k + r).v)) n++; return n; };
    const ex = (tab, name, why, n) => { if (sheetOf(wb, tab)) out.extra.push({ tab, name, why, n }); };
    ex('1-1.3', 'Dosen praktisi', 'Nama dosen praktisi masih kosong di sheet', cnt('1-1.3', g => /^\d+$/.test(g('A')) && g('D') && !/^4$/.test(g('D'))));
    ex('1-1.12', 'Prestasi mahasiswa', '', cnt('1-1.12', g => /^\d+$/.test(g('A')) && /^20\d\d$/.test(g('C'))));
    ex('1-11.6', 'Karya ilmiah yang disitasi', 'Ditandai selesai di sheet', cnt('1-11.6', g => /^\d+$/.test(g('B')) && g('C')));
    ex('1-11.5', 'Rujukan tesis/disertasi', 'Khusus pascasarjana', 0);
    ex('1-1.8a', 'Masa studi 8a, 8b, 8c', 'Bukan untuk program sarjana', 0);
    return out;
  }
  const byCol = (t, k) => t.cols.find(x => x.k === k);

  /* ---------- membaca simpanan halaman SAPTO ---------- */
  function parseSapto(doc) {
    const out = {};
    for (const f of doc.querySelectorAll('form')) {
      const id = f.querySelector('input[name="table_id"]'), tb = f.querySelector('table'); if (!id || !tb) continue;
      const txt = f.textContent, rows = [];
      for (const tr of tb.querySelectorAll('tbody tr')) {
        const td = [...tr.children]; if (td.length < 3) continue;
        rows.push(td.map(d => { if (d.querySelector('.fa-check')) return 'V'; const a = d.querySelector('a[href^="http"]'), i = d.querySelector('input:not([type=hidden])'); return a ? a.getAttribute('href').trim() : clean(i ? i.getAttribute('value') : d.textContent); }));
      }
      const of = /of ([\d,.]+) entries/.exec(txt), ta = f.querySelector('textarea[name="analisis"]');
      out[id.getAttribute('value')] = { rows, n: of ? +of[1].replace(/\D/g, '') : rows.length, sync: (/Tanggal sinkron:\s*([^\n<]+?\d{4})/.exec(txt) || [])[1] || '', an: clean(ta && ta.textContent).replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length };
    }
    return out;
  }

  /* ---------- pemeriksaan ---------- */
  const lev1 = (a, b) => { if (a === b) return true; if (Math.abs(a.length - b.length) > 1 || Math.min(a.length, b.length) < 4) return false; let i = 0; while (a[i] === b[i] && i < a.length) i++; return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i); };
  const nm = s => clean(s).toUpperCase().split(',')[0].replace(/\./g, '. ').split(/\s+/).filter(x => !/^(PROF|DR|DRS|H|R|S|M|SS|MHUM|HUM)\.?$/.test(x)).map(x => x.replace(/\W/g, ''));
  const same = (a, b) => { let x = nm(a), y = nm(b); if (x.length > y.length) [x, y] = [y, x]; return x.length > 0 && (x.length > 1 || y.length < 2 || x[0].length > 3) && x.every(p => y.some(q => lev1(p, q))); };
  const samaNo = (a, b) => { a = clean(a); b = clean(b); return a === b || /•/.test(a + b) && a.length === b.length && a.slice(-4) === b.slice(-4); }; // salinan umum menyensor nomor
  const short = s => { const x = clean(s); return x.length > 58 ? x.slice(0, 56).trim() + '…' : x; };
  const lbl = (t, r) => short(t.id === 49 ? (/^ISBN/.test(r.judul) ? r.judul.replace(/^ISBN [\d-]+\s*/, '') : r.judul.replace(/^.*?(berjudul|judul)\s*["':]*\s*/i, '')) : t.one ? 'Baris data' : t.id === 47 ? r.mhs + ' (' + r.nama + ')' : t.id === 46 ? r.nama + ': ' + r.bid : t.id === 50 ? r.nama + ': ' + r.rek : t.id === 55 ? r.tempat : r[t.key[0]]);

  function urut(t, rows, sap) {
    const S = sap && sap[t.id], i = 1; if (![30, 31, 54].includes(t.id) || !S || !S.rows.length) return rows;
    const sisa = [...rows], out = [];
    for (const p of S.rows) { const j = sisa.findIndex(r => t.id === 54 ? slug(r.rek) === slug(p[i]) : same(r.nama, p[i])); if (j >= 0) out.push(...sisa.splice(j, 1)); }
    return [...out, ...sisa];
  }
  function lengkapi(t, rows, sap) {
    const S = sap && sap[t.id]; if (![36, 40, 43].includes(t.id) || !S || !S.rows.length) return rows;
    const ks = t.one ? ['ts2', 'ts1', 'ts0'] : [null, 'masuk', 'lulus', 'm1', 'm2', 'm3'];
    for (const r of rows) { const p = t.one ? S.rows[0] : S.rows.find(x => x[0] === r.tahun); if (p) ks.forEach((k, i) => { if (k && !clean(r[k]) && clean(p[i]) && num(p[i]) !== 0) { r[k] = p[i]; (r._sap = r._sap || {})[k] = 1; } }); }
    return rows;
  }

  function check(t, rows, all, sap, analisis) {
    const iss = [], S = sap && sap[t.id], notes = (all.src[t.id] || {}).notes || {}, push = (kind, text, o) => iss.push(Object.assign({ kind, text }, o));
    const groups = {}; let tot = 0, ok = 0, has = 0;
    for (const r of rows) {
      const miss = [], seen = {};
      for (const col of t.cols) {
        if (!col.req || (t.fixed || []).includes(col.k)) continue;
        const v = clean(r[col.k]);
        if (v && !t.fixed) has++; else if (v) has++;
        if (col.one) { if (!(col.one in seen)) { seen[col.one] = false; } if (v) seen[col.one] = true; continue; }
        tot++; if (v) ok++; else miss.push(col);
      }
      for (const g in seen) { tot++; if (seen[g]) ok++; else miss.push({ t: g, k: g }); }
      const nb = miss.filter(m => m.type !== 'link'), b = miss.filter(m => m.type === 'link');
      for (const [kind, m] of [['kosong', nb], ['bukti', b]]) if (m.length) { const k = kind + m.map(x => x.k).join(); (groups[k] = groups[k] || { kind, m, rows: [] }).rows.push(r); }
    }
    for (const g of Object.values(groups)) {
      const full = g.rows.length === rows.length, by = [];
      for (const x of g.m) { const e = x.g && by.find(y => y.g === x.g); if (e) e.t.push(x.t); else by.push({ g: x.g, t: [x.t] }); }
      const cols = by.map(y => !y.g ? y.t[0] : y.g + (y.t.length === t.cols.filter(x => x.g === y.g && x.req).length ? '' : ' (' + y.t.join(', ') + ')')).join('; ');
      push(g.kind, g.kind === 'bukti' ? 'Tautan bukti belum ada' : cols, { who: t.one ? '' : full && rows.length > 1 ? 'semua ' + rows.length + ' baris' : g.rows.length + ' baris', list: t.one ? [] : g.rows.map(r => lbl(t, r)), keys: g.rows.map(r => r._k) });
    }
    if (!rows.length) { tot = 1; push('kosong', t.id === 41 ? 'Daftar CPL beserta hasil pengukuran TS, TS-1, dan TS-2' : 'Belum ada baris data', { who: t.id === 41 ? 'SAPTO meminta satu baris per CPL; sheet masih disusun per tahun masuk' : '' }); }

    const dpr = all.rows[30] || [];
    if (t.id === 30 || t.id === 31) {
      const by = {}; rows.forEach(r => { const s = clean(r.sert); if (/[\d•]{5}/.test(s)) (by[s] = by[s] || []).push(r); });
      for (const s in by) if (by[s].length > 1) push('cek', 'Nomor sertifikat ' + s + ' dipakai lebih dari satu dosen', { who: by[s].length + ' dosen', list: by[s].map(r => r.nama), keys: by[s].map(r => r._k) });
      const pr = rows.filter(r => /^Prof/i.test(r.nama) && !/guru besar|profesor/i.test(r.jab)); if (pr.length) push('cek', 'Bergelar Prof. tetapi jabatan akademiknya bukan Guru Besar', { list: pr.map(r => r.nama + ' — ' + r.jab), keys: pr.map(r => r._k) });
      const dr = rows.filter(r => /(^|\s)Dr\.|Ph\.?D/i.test(r.nama) && !/doktor|s-?3/i.test(r.pend)); if (dr.length) push('cek', 'Bergelar doktor tetapi pendidikan tertulis Magister', { list: dr.map(r => r.nama), keys: dr.map(r => r._k) });
    }
    if (t.id === 31) {
      const d = rows.filter(r => dpr.some(x => same(x.nama, r.nama))); if (d.length) push('cek', 'Tercatat juga sebagai DPR di Tabel 1-I.1', { who: d.length + ' dosen', list: d.map(r => r.nama), keys: d.map(r => r._k) });
      const e = rows.filter(r => /[\d•]{5}/.test(r.sert)).map(r => [r, dpr.find(x => same(x.nama, r.nama))]).filter(([r, x]) => x && clean(x.sert) !== clean(r.sert)); if (e.length) push('cek', 'Nomor sertifikat berbeda dengan Tabel 1-I.1', { list: e.map(([r, x]) => r.nama + ': ' + r.sert + ' di sini, ' + x.sert + ' di 1-I.1'), keys: e.map(([r]) => r._k) });
      if (S && !S.n && rows.length) push('beda', 'SAPTO belum menampilkan satu pun dosen tidak tetap; tabel ini ditarik dari PDDikti', { who: rows.length + ' dosen di sheet' });
    }
    if (t.id === 30 && S && S.rows.length < S.n) push('cek', 'Urutan dosen nomor ' + (S.rows.length + 1) + '–' + S.n + ' belum dicocokkan dengan SAPTO, karena halaman 2–3 daftar dosen belum pernah terbaca', { who: 'nomor 1–' + S.rows.length + ' sudah sama' });
    if (t.id === 30 && S) {
      const B = [], Z = [];
      for (const p of S.rows) {
        const r = rows.find(x => same(x.nama, p[1])); if (!r) { B.push(p[1] + ': tidak ada di sheet'); continue; }
        if (p[4] && clean(p[4]) !== clean(r.jab)) B.push(r.nama + ': jabatan ' + p[4] + ' di SAPTO, ' + r.jab + ' di sheet');
        if (p[5] && !samaNo(p[5], r.sert)) B.push(r.nama + ': sertifikat ' + p[5] + ' di SAPTO, ' + r.sert + ' di sheet');
        if (!p[5]) Z.push(r.nama + (r.sert ? ' (sheet: ' + r.sert + ')' : ''));
      }
      if (B.length) push('beda', 'Isian sheet tidak sama dengan SAPTO', { who: B.length + ' temuan', list: B });
      if (Z.length) push('beda', 'Nomor sertifikat kosong di SAPTO', { who: Z.length + ' dosen', list: Z });
      if (S.rows.length && S.rows.every(p => !p[3] && !p[6] && !/✓|V/.test(p[7] + p[8]))) push('beda', 'Keahlian, luaran, dan kesesuaian masih kosong di SAPTO', { who: S.rows.length < S.n ? S.rows.length + ' dari ' + S.n + ' baris yang terbaca' : 'semua baris' });
      if (S.n !== rows.length) push('beda', 'Jumlah dosen: ' + S.n + ' di SAPTO, ' + rows.length + ' di sheet');
    }
    if (t.id === 33) { const m = dpr.filter(d => !rows.some(r => same(r.nama, d.nama))); if (m.length) push('kosong', 'Dosen DPR belum masuk daftar EWMP', { who: m.length + ' dari ' + dpr.length + ' DPR', list: m.map(r => r.nama) }); }
    if (t.one && S && S.rows[0]) {
      const p = S.rows[0], r = rows[0], L = ['TS-2', 'TS-1', 'TS'], D = [];
      ['ts2', 'ts1', 'ts0'].forEach((k, i) => { if (clean(r[k]) && num(r[k]) !== num(p[i])) D.push(L[i] + ' (' + (TS - 2 + i) + '): ' + p[i] + ' di SAPTO, ' + r[k] + ' di sheet'); else if (!clean(r[k]) && num(p[i]) === 0) D.push(L[i] + ' (' + (TS - 2 + i) + '): masih 0 di SAPTO'); });
      if (D.length) push('beda', 'Data PDDikti di SAPTO belum sesuai', { list: D });
      if (notes.raw && (!clean(r.ts2) || r._sap)) push('cek', 'Sheet berisi persentase kelulusan per angkatan (' + notes.raw.join('; ') + '), sedangkan SAPTO meminta jumlah orang yang lulus');
    }
    if (t.id === 40 && S) {
      const D = []; for (const r of rows) { const p = S.rows.find(x => x[0] === r.tahun); if (!p) continue; if (num(p[1]) !== num(r.masuk)) D.push(r.tahun + ': diterima ' + p[1] + ' di SAPTO, ' + r.masuk + ' di sheet'); if (clean(r.m1) && num(p[3]) !== num(r.m1)) D.push(r.tahun + ': lulus 3,5–4 tahun ' + (p[3] || 'kosong') + ' di SAPTO, ' + r.m1 + ' di sheet'); }
      if (D.length) push('beda', 'Data PDDikti di SAPTO tidak sama dengan sheet', { who: D.length + ' temuan', list: D });
      const sug = rows.filter(r => !clean(r.lulus)).map(r => [r, S.rows.find(x => x[0] === r.tahun)]).filter(([, p]) => p && p[2]);
      if (sug.length) push('cek', 'Jumlah lulusan sudah ada di SAPTO dan bisa dipakai', { list: sug.map(([r, p]) => r.tahun + ': ' + p[2]), apply: sug.map(([r, p]) => ({ r: r._k, c: 'lulus', v: p[2] })) });
    }
    if (t.id === 45) {
      const NL = rows.reduce((a, r) => a + (num(r.lulus) || 0), 0), NJ = rows.reduce((a, r) => a + (num(r.lacak) || 0), 0);
      if (NL && NJ) push('cek', 'Jumlah terlacak di tabel adalah ' + NJ + ' dari ' + NL + ' lulusan (' + fmt(NJ / NL * 100) + '%). Cocokkan dengan catatan NJ dan PJ di bawah tabel sheet');
      if (S) { const D = []; for (const r of rows) { const p = S.rows.find(x => x[0] === r.tahun); if (!p) continue; if (num(p[1]) !== num(r.lulus)) D.push(r.tahun + ': lulusan ' + p[1] + ' di SAPTO, ' + r.lulus + ' di sheet'); if (num(p[2]) !== num(r.lacak)) D.push(r.tahun + ': terlacak ' + p[2] + ' di SAPTO, ' + r.lacak + ' di sheet'); if (num(p[2]) > num(p[1])) D.push(r.tahun + ': di SAPTO yang terlacak (' + p[2] + ') melebihi jumlah lulusan (' + p[1] + ')'); }
        if (D.length) push('beda', 'Angka SAPTO tidak sama dengan sheet', { who: D.length + ' temuan', list: D }); }
    }
    if (t.id === 49) {
      const y = rows.filter(r => !clean(r.tahun)).map(r => [r, (/EC00?(20[12]\d)/.exec(r.judul) || [])[1]]).filter(x => x[1]);
      if (y.length) push('cek', 'Tahun bisa diambil dari nomor permohonan HKI', { who: y.length + ' baris', list: y.map(([r, v]) => v + ': ' + lbl(t, r)), apply: y.map(([r, v]) => ({ r: r._k, c: 'tahun', v })) });
    }
    if (t.id === 49 || t.id === 50) { const o = rows.filter(r => { const m = String(r.tahun).match(/\d{4}/g); return m && Math.max(...m.map(Number)) < TS - 2; }); if (o.length) push('cek', 'Tahunnya sebelum TS-2 (' + (TS - 2) + '); pastikan masih boleh dihitung', { who: o.length + ' baris', list: o.map(r => r.tahun + ' — ' + lbl(t, r)), keys: o.map(r => r._k) }); }
    if (t.id === 50 && (notes.tanpa || []).length) push('cek', 'Dosen yang belum punya data rekognisi', { who: notes.tanpa.length + ' dosen', list: notes.tanpa });
    if ((notes.tick || []).length) push('cek', 'Kolom centang di sheet berisi keterangan, bukan tanda centang; pastikan instrumennya memang ada', { who: notes.tick.length + ' baris', list: notes.tick });
    const bk = t.cols.find(x => x.k === 'bukti');
    if (bk) { const o = rows.filter(r => clean(r.bukti) && !/^https:\/\/(drive|docs)\.google\.com/.test(r.bukti)); if (o.length) push('bukti', 'Bukti masih tautan situs atau media sosial, belum tangkapan layar di Drive', { who: o.length + ' baris', list: o.map(r => lbl(t, r)), keys: o.map(r => r._k) }); }
    if (t.id === 46 && /(\d+) rekor .*?(\d+) lulusan/.test(analisis)) { const m = /(\d+) rekor .*?(\d+) lulusan/.exec(analisis), u = new Set(rows.map(r => slug(r.nama))).size; if (+m[1] !== rows.length || +m[2] !== u) push('cek', 'Narasi menyebut ' + m[1] + ' pengakuan dari ' + m[2] + ' lulusan, sedangkan tabel memuat ' + rows.length + ' pengakuan dari ' + u + ' lulusan'); }
    if (t.id === 47) { const D = []; for (const m of analisis.matchAll(/(?:pada|tahun) (\d{4}) sebanyak (\d+) mahasiswa/g)) { const n = rows.filter(r => String(r.tahun) === m[1]).length; if (n !== +m[2]) { const y = [2022, 2023, 2024, 2025, 2026].filter(y => !analisis.includes('tahun ' + y + ' sebanyak') && rows.filter(r => String(r.tahun) === String(y)).length === +m[2]); D.push(/^20[12]\d$/.test(m[1]) || !y[0] ? m[1] + ': ' + m[2] + ' di narasi, ' + n + ' di tabel' : 'Tahun "' + m[1] + '" di narasi sepertinya salah ketik untuk ' + y[0] + ' (' + m[2] + ' mahasiswa)'); } } if (D.length) push('cek', 'Narasi perlu dibetulkan', { list: D }); }
    if (t.id === 30) { const m = /berjumlah (\d+) orang dosen tetap/.exec(analisis); if (m && +m[1] !== rows.length) push('cek', 'Narasi menyebut ' + m[1] + ' dosen tetap, sedangkan tabel memuat ' + rows.length + ' DPR'); }
    let inS = 0; if (S) inS = t.id === 54 ? rows.filter(r => S.rows.some(p => slug(p[1]) === slug(r.rek))).length : S.n;
    if (t.id === 54 && S) { const m = rows.filter(r => !S.rows.some(p => slug(p[1]) === slug(r.rek))); if (m.length && S.n) push('beda', 'Belum ada di SAPTO', { who: m.length + ' baris', list: m.map(r => r.rek) });
      const D = rows.filter(r => { const p = S.rows.find(p => slug(p[1]) === slug(r.rek)); return p && ['t0', 't1', 't2'].some((k, i) => !!clean(r[k]) !== !!p[3 + i]); }); if (D.length) push('beda', 'Centang tingkat di SAPTO tidak sama dengan sheet', { list: D.map(r => r.rek), keys: D.map(r => r._k) }); }
    const w = clean(analisis) ? clean(analisis).split(/\s+/).length : 0;
    if (w < 10) push('analisis', 'Analisis belum ditulis', { who: '10–1500 kata' }); else if (w > 1500) push('analisis', 'Analisis terlalu panjang', { who: w + ' kata' });
    if (S && !t.sync && t.id !== 45 && t.id !== 54) {
      const nyata = rows.filter(r => t.cols.some(c => c.type !== 'calc' && !(t.fixed || []).includes(c.k) && clean(r[c.k]))).length, B = [];
      if (nyata > S.n) B.push(nyata - S.n + ' baris'); if (w >= 10 && !S.an) B.push('analisis');
      if (B.length) push('salin', B.join(' dan ') + ' sudah ada di sini, belum ada di SAPTO');
    } else if (S && w >= 10 && !S.an) push('salin', 'Analisis sudah ada di sini, belum ada di SAPTO');
    const urut = ['kosong', 'bukti', 'analisis', 'cek', 'beda', 'salin']; iss.sort((a, b) => urut.indexOf(a.kind) - urut.indexOf(b.kind));
    const block = iss.some(i => i.kind === 'kosong' || i.kind === 'bukti' || i.kind === 'beda');
    const status = !has ? 'kosong' : block ? 'kurang' : inS && inS >= rows.length ? 'masuk' : 'siap';
    return { iss, tot, ok, pct: tot ? Math.floor(ok / tot * 100) : 0, status, inS, words: w, sapWords: S ? S.an : 0 };
  }

  const api = { TS, T, byId, urut, lengkapi, build, parseSapto, check, clean, num, slug, lbl };
  if (typeof module !== 'undefined') module.exports = api; else root.Core = api;
})(typeof self !== 'undefined' ? self : this);
