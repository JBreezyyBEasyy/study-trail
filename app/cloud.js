/* ---------- Talking to Supabase ----------
   The website calls three database functions over plain HTTPS (fetch):
     check_pin(pin)            -> a session token + which kid the code belongs to
     load_progress(token)      -> saved progress
     save_progress(token,data) -> stores progress (newest wins)

   The URL and publishable key below are MEANT to be public: they only let
   the browser call those three functions. Never put the "secret" or
   "service_role" key, or the database password, in this file. */

const SUPABASE_URL = 'https://tsickhzzcpfptyuqtgjq.supabase.co';
const SUPABASE_KEY = 'sb_publishable_vz3NkjEgh7rwQNYRWwyzrg_-K3F8U9I';

const SESSION_KEY = 'study-trail-session';

function readSession() {
  try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)) || {}; } catch (e) { return {}; }
}

const Cloud = {
  configured: Boolean(SUPABASE_URL && SUPABASE_KEY),
  token: null,
  kid: null,    // random label for this kid; keeps progress apart on this device
  name: '',     // comes from the database, so it's never in the website's code
  ...readSession(),

  async rpc(fn, args) {
    const headers = { 'Content-Type': 'application/json', apikey: SUPABASE_KEY };
    // Older "anon" keys are JWTs (start with eyJ) and also go in Authorization.
    if (SUPABASE_KEY.startsWith('eyJ')) headers.Authorization = `Bearer ${SUPABASE_KEY}`;
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
      method: 'POST', headers, body: JSON.stringify(args),
    });
    if (!res.ok) throw new Error(`${fn} failed: ${res.status}`);
    return res.json();
  },

  async signIn(pin) {
    const r = await this.rpc('check_pin', { p_pin: pin });
    if (r.ok) {
      this.token = r.token;
      this.kid = r.kid || 'default';
      this.name = r.name || '';
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ token: this.token, kid: this.kid, name: this.name }));
    }
    return r;
  },

  async load() {
    return this.rpc('load_progress', { p_token: this.token });
  },

  async save(data) {
    return this.rpc('save_progress', { p_token: this.token, p_data: data });
  },

  signOut() {
    this.token = null;
    this.kid = null;
    this.name = '';
    sessionStorage.removeItem(SESSION_KEY);
  },
};
