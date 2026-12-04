/* Node VM regression: fixed 30s session / 15s warning, no actual browser. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const source = fs.readFileSync(
  path.join(__dirname, '../../frontend/js/session-warning.js'), 'utf8'
);

function harness(durationSeconds = 30, warningSeconds = 15) {
  let now = 0;
  let posts = 0;
  let tick = null;
  let serverDeadline = durationSeconds * 1000;
  let redirect = '';
  const handlers = new Map();
  const elements = new Map();

  const classes = { add() {}, remove() {} };
  const dialog = {
    hidden: true,
    querySelector() { return { focus() {} }; },
    querySelectorAll() { return []; }
  };
  const renewal = {
    action: 'session-renew.php',
    addEventListener(name, callback) { handlers.set('renewal:' + name, callback); }
  };
  const stay = { disabled: false, focus() {} };
  const error = { hidden: true, textContent: '' };
  const remaining = { textContent: '' };
  const timer = {
    dataset: {
      idleSeconds: String(durationSeconds),
      warningSeconds: String(warningSeconds),
      serverTime: '1000',
      expiresAt: String(1000 + durationSeconds)
    }
  };
  elements.set('bg-session-timer', timer);
  elements.set('bg-session-warning', dialog);
  elements.set('bg-session-remaining', remaining);
  elements.set('bg-session-error', error);
  elements.set('bg-session-renew-form', renewal);
  elements.set('bg-stay-signed-in', stay);

  const document = {
    hidden: false,
    activeElement: { focus() {} },
    body: { classList: classes },
    getElementById(id) { return elements.get(id); },
    addEventListener(name, callback) {
      if (!handlers.has(name)) handlers.set(name, []);
      handlers.get(name).push(callback);
    }
  };
  const window = {
    location: { replace(value) { redirect = value; } },
    addEventListener() {}
  };
  const fetch = async (url, options) => {
    if (now >= serverDeadline) return { status: 401, ok: false };
    if (url === 'session-renew.php') {
      assert.equal(options.method, 'POST');
      posts++;
      serverDeadline = now + durationSeconds * 1000;
    } else {
      assert.equal(url, 'session-status.php');
      assert.equal(options.method, 'GET');
    }
    return {
      status: 200,
      ok: true,
      async json() {
        return {
          ok: true,
          server_time: 1000 + Math.floor(now / 1000),
          expires_at: 1000 + Math.floor(serverDeadline / 1000)
        };
      }
    };
  };
  const context = {
    document, window, fetch,
    performance: { now: () => now },
    FormData: class {},
    setInterval(callback) { tick = callback; }
  };
  vm.runInNewContext(source, context, { filename: 'session-warning.js' });
  assert.equal(typeof tick, 'function', 'UI countdown was attached');
  return {
    get visible() { return !dialog.hidden; },
    get posts() { return posts; },
    get remaining() { return remaining.textContent; },
    get redirect() { return redirect; },
    get error() { return error.textContent; },
    advance(milliseconds) { now += milliseconds; tick(); },
    activity(type = 'pointermove') {
      for (const handler of handlers.get(type) || []) handler({ isTrusted: true });
    },
    stay() { handlers.get('renewal:submit')({ preventDefault() {} }); },
    simulateOtherTabRenew() { serverDeadline = now + durationSeconds * 1000; }
  };
}
async function flush() {
  for (let i = 0; i < 8; i++) await Promise.resolve();
}

async function main() {
  const fixed = harness();
  assert.equal(fixed.visible, false, 'No immediate warning after OTP login');
  fixed.advance(14000);
  fixed.activity('pointermove');
  fixed.activity('keydown');
  fixed.activity('wheel');
  await flush();
  assert.equal(fixed.visible, false, 'Warning hidden with 16 seconds left');
  assert.equal(fixed.posts, 0, 'Real user activity does NOT renew fixed session');
  fixed.advance(1000);
  assert.equal(fixed.visible, true, 'Warning starts after 15 seconds elapsed');
  assert.equal(fixed.remaining, '00:15', 'Warning displays 15-second countdown');
  fixed.activity('pointermove');
  fixed.advance(14000);
  assert.equal(fixed.remaining, '00:01', 'Countdown reaches final second');
  assert.equal(fixed.posts, 0, 'Active mouse input does not renew session');
  fixed.advance(1000);
  await flush();
  assert.equal(fixed.redirect, 'login.php?session=expired',
    'Fixed session expires at 30 seconds, even if user is active');

  const renewed = harness();
  renewed.advance(15000);
  renewed.stay();
  await flush();
  assert.equal(renewed.posts, 1, 'Stay Signed In submits explicit POST');
  assert.equal(renewed.visible, false, 'Confirmed renewal closes warning');
  renewed.advance(14000);
  assert.equal(renewed.visible, false, 'Renewed session waits 15 seconds before next warning');
  renewed.advance(1000);
  assert.equal(renewed.visible, true, 'Renewed session warns again at 15 seconds');
  assert.equal(renewed.remaining, '00:15', 'Renewed warning countdown starts at 00:15');
  renewed.advance(15000);
  await flush();
  assert.equal(renewed.redirect, 'login.php?session=expired',
    'Renewed 30-second session expires without second explicit renewal');

  const crossTab = harness();
  crossTab.advance(15000);
  crossTab.simulateOtherTabRenew();
  crossTab.advance(15000);
  await flush();
  assert.equal(crossTab.redirect, '', 'Cross-tab renewal is respected by server status check');
  assert.equal(crossTab.visible, true, 'Renewed other-tab session shows correct new warning');
  assert.equal(crossTab.posts, 0, 'Cross-tab coordination does not POST');

  const expired = harness();
  expired.advance(30000);
  await flush();
  assert.equal(expired.posts, 0, 'Expired session never attempts automatic renewal');
  assert.equal(expired.redirect, 'login.php?session=expired',
    'Expired session redirects to login');

  console.log('[OK] Fixed 30-second session, 15-second warning, activity isolation, explicit renewal, cross-tab and expiry.');
}
main().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
