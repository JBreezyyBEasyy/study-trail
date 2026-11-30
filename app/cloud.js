/* ---------- Talking to Supabase ----------
   The website calls three database functions over plain HTTPS (fetch):
     check_pin(pin)            -> a session token + saved progress
     load_progress(token)      -> saved progress
     save_progress(token,data) -> stores progress (newest wins)

   The URL and publishable key below are MEANT to be public: they only let
   the browser call those three functions. Never put the "secret" or
   "service_role" key, or the database password, in this file. */

const SUPABASE_URL = 'https://tsickhzzcpfptyuqtgjq.supabase.co';
const SUPABASE_KEY = 'sb_publishable_vz3NkjEgh7rwQNYRWwyzrg_-K3F8U9I';

const TOKEN_KEY = 'study-trail-session';

const Cloud = {
  configured: Boolean(SUPABASE_URL && SUPABASE_KEY),
  token: sessionStorage.getItem(TOKEN_KEY),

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
      sessionStorage.setItem(TOKEN_KEY, r.token);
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
    sessionStorage.removeItem(TOKEN_KEY);
  },
};
