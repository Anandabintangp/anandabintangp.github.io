// Penghubung ke basis data (Supabase, lewat fungsi RPC). Isi URL dan kunci publik di config.js.
window.MDW_DB = {
  async rpc(fn, args) {
    const c = window.MDW_CONFIG || {};
    if (!c.url || !c.key) throw new Error('Server belum diatur.');
    const r = await fetch(c.url.replace(/\/$/, '') + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: c.key, Authorization: 'Bearer ' + c.key },
      body: JSON.stringify(args || {})
    });
    const txt = await r.text();
    let data = null;
    try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
    if (!r.ok) {
      const m = (data && (data.message || data.hint)) || ('Galat ' + r.status);
      throw new Error(m);
    }
    return data;
  }
};
