/* ---------- PIN screen ----------
   Shows a big number pad in front of the app.

   The PIN is checked by the database (see cloud.js and supabase/schema.sql),
   which also enforces the 5-wrong-tries pause. On success it hands back a
   session token that lasts until the tab closes (max 12 hours). The website
   itself never holds the PIN or its hash. */

const PIN_LENGTH = 6;

// Returns { ok } or { ok:false, tries_left | locked_minutes | error }
async function verifyPin(pin) {
  return Cloud.signIn(pin);
}

function isUnlocked() {
  return Boolean(Cloud.token && Cloud.kid);
}

const PinScreen = (function () {
  const screen = document.getElementById('pinScreen');
  const shell = document.getElementById('appShell');
  const dots = document.getElementById('pinDots');
  const msg = document.getElementById('pinMsg');
  let typed = '';
  let busy = false;
  let lockedUntil = 0;

  dots.innerHTML = Array.from({ length: PIN_LENGTH }, () => '<i></i>').join('');
  document.getElementById('pinPad').innerHTML =
    [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button class="key" data-k="${n}">${n}</button>`).join('') +
    '<button class="key" data-k="del" aria-label="Erase">⌫</button>' +
    '<button class="key" data-k="0">0</button>' +
    '<span></span>';

  function paint() {
    [...dots.children].forEach((d, i) => d.classList.toggle('on', i < typed.length));
    dots.setAttribute('aria-label', `${typed.length} of ${PIN_LENGTH} numbers typed`);
  }

  function unlock() {
    screen.hidden = true;
    typed = '';
    paint();
    shell.inert = false;
    shell.removeAttribute('aria-hidden');
    if (typeof initStore === 'function') initStore();   // load progress from the cloud
  }

  function lock(message) {
    Cloud.signOut();
    typed = '';
    paint();
    msg.textContent = message || '';
    screen.hidden = false;
    shell.inert = true;
    shell.setAttribute('aria-hidden', 'true');
  }

  function lockedMessage() {
    const mins = Math.ceil((lockedUntil - Date.now()) / 60000);
    return `Too many tries. Ask a grown-up, or wait ${mins} minute${mins === 1 ? '' : 's'}.`;
  }

  async function check() {
    busy = true;
    msg.textContent = '';
    let r;
    try {
      r = await verifyPin(typed);
    } catch (e) {
      r = { ok: false, error: 'network' };
    }
    if (r.ok) {
      unlock();
    } else {
      dots.classList.remove('shake'); void dots.offsetWidth; dots.classList.add('shake');
      if (r.locked_minutes) {
        lockedUntil = Date.now() + r.locked_minutes * 60000;
        msg.textContent = lockedMessage();
      } else if (r.error === 'network') {
        msg.textContent = 'Can’t reach the internet. Check Wi-Fi and try again.';
      } else if (r.error === 'no_pin') {
        msg.textContent = 'No secret code is set up yet. Ask a grown-up.';
      } else {
        msg.textContent = 'Oops, that’s not it. Try again!';
      }
      typed = '';
      paint();
    }
    busy = false;
  }

  function press(k) {
    if (busy || screen.hidden) return;
    if (lockedUntil > Date.now()) { msg.textContent = lockedMessage(); return; }
    msg.textContent = '';
    if (k === 'del') typed = typed.slice(0, -1);
    else if (typed.length < PIN_LENGTH) typed += k;
    paint();
    if (typed.length === PIN_LENGTH) check();
  }

  screen.addEventListener('click', e => {
    const b = e.target.closest('[data-k]');
    if (b) press(b.dataset.k);
  });
  document.addEventListener('keydown', e => {
    if (screen.hidden) return;
    if (/^[0-9]$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace') press('del');
  });

  paint();
  if (isUnlocked()) unlock();
  return { lock };
})();
