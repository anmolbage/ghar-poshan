/* ============================================================
   Ghar Poshan — data layer
   State, Google Sheets API calls, and the offline write queue.
   ============================================================ */

const CFG = window.APP_CONFIG;
const P = CFG.STORAGE_PREFIX || 'app';
const LS = {
  TOKEN: P + '_token',
  USER:  P + '_user',
  CACHE: P + '_cache',
  QUEUE: P + '_queue',
  THEME: P + '_theme'
};

const todayISO = () => {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};

const Store = {
  token: null,
  user: null,
  data: { members: [], labs: [], supps: [] },
  users: [],
  settings: {},
  queue: [],
  syncing: false,
  lastSync: null,
  lastError: null,   // why the last sync failed, shown on Home until one succeeds
  cursor: null,      // serverTime of the last reply; the next sync asks for changes since then
  listeners: [],

  /* ---------------- persistence ---------------- */
  on(fn) { this.listeners.push(fn); },
  emit() { this.listeners.forEach(f => { try { f(); } catch (e) { console.error(e); } }); },

  load() {
    try { this.token = localStorage.getItem(LS.TOKEN); } catch (e) {}
    try { this.user = JSON.parse(localStorage.getItem(LS.USER) || 'null'); } catch (e) {}
    try {
      const c = JSON.parse(localStorage.getItem(LS.CACHE) || 'null');
      if (c) {
        this.data = Object.assign({ members: [], labs: [], supps: [] }, c.data || {});
        this.users = c.users || [];
        this.settings = c.settings || this.settings;
        this.lastSync = c.lastSync || null;
        this.cursor = c.cursor || null;
      }
    } catch (e) {}
    try { this.queue = JSON.parse(localStorage.getItem(LS.QUEUE) || '[]'); } catch (e) { this.queue = []; }
  },

  persist() {
    try {
      localStorage.setItem(LS.CACHE, JSON.stringify({
        data: this.data, users: this.users, settings: this.settings, lastSync: this.lastSync, cursor: this.cursor
      }));
      localStorage.setItem(LS.QUEUE, JSON.stringify(this.queue));
    } catch (e) { console.warn('cache write failed', e); }
  },

  setSession(token, user) {
    this.token = token; this.user = user;
    try {
      localStorage.setItem(LS.TOKEN, token);
      localStorage.setItem(LS.USER, JSON.stringify(user));
    } catch (e) {}
  },

  clearSession() {
    this.token = null; this.user = null;
    this.data = { members: [], labs: [], supps: [] }; this.users = []; this.queue = [];
    this.cursor = null; this.lastError = null;
    try { [LS.TOKEN, LS.USER, LS.CACHE, LS.QUEUE].forEach(k => localStorage.removeItem(k)); } catch (e) {}
  },

  /* ---------------- transport ---------------- */
  configured() {
    return !!(CFG.API_URL && CFG.API_URL.indexOf('PASTE_YOUR') === -1);
  },

  // Every call has a time limit: on a phone a request can stall (signal drop, network
  // switch) and without a limit it would block syncing until the app is restarted.
  async api(action, payload = {}, { timeout = 60000 } = {}) {
    if (!this.configured()) throw new Error('API_URL is not set in js/config.js');

    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), timeout);
    let res, data;
    try {
      res = await fetch(CFG.API_URL, {
        method: 'POST',
        // text/plain keeps this a "simple request" so the browser skips
        // the CORS preflight that Apps Script cannot answer.
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(Object.assign({ action, token: this.token }, payload)),
        redirect: 'follow',
        cache: 'no-store',
        signal: ctl.signal
      });
      if (!res.ok) throw new Error('Server responded ' + res.status);
      const text = await res.text();
      try { data = JSON.parse(text); }
      catch (e) { throw new Error('Server sent an unexpected reply — Google may be busy, try again'); }
    } catch (err) {
      if (err.name === 'AbortError') throw new Error('The server took too long to answer');
      throw err;
    } finally {
      clearTimeout(timer);
    }
    if (data && data.error === 'AUTH') { this.clearSession(); throw new Error('SESSION_EXPIRED'); }
    return data;
  },

  // Reads are safe to repeat, so give a flaky connection one more go.
  async apiRetry(action, payload) {
    try { return await this.api(action, payload); }
    catch (err) {
      if (String(err.message) === 'SESSION_EXPIRED') throw err;
      await new Promise(r => setTimeout(r, 1500));
      return this.api(action, payload);
    }
  },

  /* ---------------- auth ---------------- */
  async login(username, pin) {
    const r = await this.api('login', { username, pin });
    if (!r.ok) throw new Error(r.message || 'Login failed');
    this.setSession(r.token, r.user);
    return r;
  },

  /* ---------------- sync ---------------- */
  // full: reload everything (app open, sign-in, Sync now). Otherwise ask only for
  // what changed since the last reply and merge it in.
  async pull({ full = false } = {}) {
    const since = !full && this.cursor ? this.cursor : undefined;
    const r = await this.apiRetry('bootstrap', since ? { since } : {});
    if (!r.ok) throw new Error(r.message || 'Could not load data');
    const recs = r.records || {};
    Object.keys(this.data).forEach(k => {
      if (r.delta) {
        const gone = new Set((r.removed || {})[k] || []);
        const byId = new Map(this.data[k].filter(x => !gone.has(x.id)).map(x => [x.id, x]));
        (recs[k] || []).forEach(x => byId.set(x.id, x));
        this.data[k] = Array.from(byId.values());
      } else {
        this.data[k] = recs[k] || [];
      }
    });
    this.users = r.users || [];
    this.settings = r.settings || this.settings;
    if (r.user) this.setSession(this.token, r.user);
    this.cursor = r.serverTime || null;
    this.lastSync = new Date().toISOString();
    this.lastError = null;
    this.persist();
    this.emit();
    return r;
  },

  enqueue(action, payload) {
    this.queue.push({ id: 'q' + Date.now() + Math.random().toString(36).slice(2, 6), action, payload, at: Date.now() });
    this.persist();
    this.emit();
  },

  async sync({ silent = false, full = false } = {}) {
    if (this.syncing || !this.token) return { ok: false, skipped: true };
    if (!navigator.onLine) return { ok: false, offline: true };
    this.syncing = true; this.emit();
    let pushed = 0, failed = [];
    try {
      while (this.queue.length) {
        const job = this.queue[0];
        // offline / transient errors throw out of the loop: the job stays queued and the
        // pull is skipped too, or the reply would hide this phone's unsent change
        const r = await this.api(job.action, job.payload);
        if (r && r.ok === false && r.error !== 'AUTH') failed.push(r.message || 'Rejected');
        this.queue.shift(); pushed++;
        this.persist();
      }
      await this.pull({ full });
      return { ok: true, pushed, failed };
    } catch (err) {
      const msg = err.message === 'Failed to fetch' || err.message === 'Load failed' ? 'No connection to the server' : err.message;
      if (msg !== 'SESSION_EXPIRED') this.lastError = msg;
      return { ok: false, error: msg };
    } finally {
      this.syncing = false; this.emit();
    }
  },

  /* ---------------- mutations (optimistic) ---------------- */
  // Saved on the phone at once, sent to the Sheet in the background (or when back online).
  // kind: 'members' | 'labs' | 'supps'
  save(kind, rec) {
    const now = new Date().toISOString();
    const list = this.data[kind];
    const prev = list.find(x => x.id === rec.id) || null;
    if (!prev) {
      rec.id = rec.id || (kind[0].toUpperCase() + Date.now() + Math.floor(Math.random() * 1000));
      rec.createdAt = now;
      rec.createdBy = this.user.name;
    }
    rec.updatedAt = now;

    const i = list.findIndex(x => x.id === rec.id);
    if (i >= 0) list[i] = Object.assign({}, list[i], rec);
    else list.unshift(rec);

    this.enqueue('saveRecord', { kind, record: rec });
    this.persist();
    this.trySync();
    return rec;
  },

  remove(kind, id) {
    this.data[kind] = this.data[kind].filter(x => x.id !== id);
    this.enqueue('deleteRecord', { kind, id });
    this.persist(); this.trySync();
  },

  saveSettings(settings) {
    this.settings = settings;
    this.enqueue('saveSettings', { settings });
    this.persist(); this.trySync();
  },

  // baseline = usernames this phone knew about, so the server only removes
  // logins the Admin actually deleted here, never ones added elsewhere meanwhile.
  saveUsers(users, baseline) {
    this.users = users.map(u => Object.assign({}, u, { pin: undefined }));
    this.enqueue('saveUsers', { users, baseline });
    this.persist(); this.trySync();
  },

  trySync() {
    clearTimeout(this._t);
    this._t = setTimeout(() => this.sync({ silent: true }).then(() => this.emit()), 600);
  }
};

window.Store = Store;
window.LS = LS;
