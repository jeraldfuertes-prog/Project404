/* BillGuard: fixed 30-second demo session; last 15s warning.
 * Only explicit Stay Signed In extends the server-side deadline.
 * Navigation, typing, scrolling, mouse movement and passive polling NEVER renew.
 */
(() => {
  'use strict';
  const timer = document.getElementById('bg-session-timer');
  const dialog = document.getElementById('bg-session-warning');
  const remaining = document.getElementById('bg-session-remaining');
  const error = document.getElementById('bg-session-error');
  const renewal = document.getElementById('bg-session-renew-form');
  const stay = document.getElementById('bg-stay-signed-in');
  const card = dialog?.querySelector('.session-warning-card');
  if (!timer || !dialog || !remaining || !error || !renewal || !stay || !card) return;

  let checking = false;
  let submitting = false;
  let shown = false;
  let redirected = false;
  let focusBeforeWarning = null;
  let deadline = 0;
  let hadClock = false;
  const durationSeconds = Number(timer.dataset.idleSeconds);
  const warningSeconds = Number(timer.dataset.warningSeconds);
  const warningLeadMs = warningSeconds * 1000;

  function setDeadline(data) {
    const serverTime = Number(data.server_time);
    const expiry = Number(data.expires_at);
    if (!Number.isFinite(serverTime) || !Number.isFinite(expiry) ||
        serverTime <= 0 || expiry <= serverTime) return false;
    // Monotonic local elapsed time anchored to authoritative PHP response.
    // Avoid depending on the device's wall-clock or system time zone.
    deadline = performance.now() + (expiry - serverTime) * 1000;
    hadClock = true;
    return true;
  }

  function signedOut() {
    if (redirected) return;
    redirected = true;
    window.location.replace('login.php?session=expired');
  }

  function hideWarning() {
    if (!shown) return;
    shown = false;
    dialog.hidden = true;
    document.body.classList.remove('session-warning-open');
    error.hidden = true;
    error.textContent = '';
    focusBeforeWarning?.focus?.();
  }

  function showWarning() {
    if (shown) return;
    shown = true;
    focusBeforeWarning = document.activeElement;
    dialog.hidden = false;
    document.body.classList.add('session-warning-open');
    stay.focus();
  }

  function formatRemaining(ms) {
    const seconds = Math.max(0, Math.ceil(ms / 1000));
    return String(Math.floor(seconds / 60)).padStart(2, '0') +
      ':' + String(seconds % 60).padStart(2, '0');
  }

  async function statusCheck() {
    if (checking || submitting || redirected) return;
    checking = true;
    try {
      const response = await fetch('session-status.php', {
        method: 'GET', cache: 'no-store', credentials: 'same-origin',
        headers: { Accept: 'application/json' }
      });
      if (!response.ok) {
        signedOut();
        return;
      }
      const data = await response.json();
      if (data.ok !== true || !setDeadline(data)) signedOut();
    } catch {
      // Fail closed; private dashboard data must not survive an unverified session.
      signedOut();
    } finally {
      checking = false;
      if (!redirected) tick();
    }
  }

  function tick() {
    if (!hadClock || checking || submitting || redirected) return;
    const ms = deadline - performance.now();
    if (ms <= 0) {
      showWarning();
      remaining.textContent = '00:00';
      // Recheck server in case another tab already renewed this session.
      void statusCheck();
    } else if (ms <= warningLeadMs) {
      showWarning();
      remaining.textContent = formatRemaining(ms);
    } else {
      hideWarning();
    }
  }

  function trapFocus(event) {
    if (!shown || event.key !== 'Tab') return;
    const focusable = [...dialog.querySelectorAll('button:not(:disabled), input:not([type="hidden"])')];
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first.focus();
    }
  }

  async function renewSession() {
    if (submitting || checking || redirected) return;
    submitting = true;
    stay.disabled = true;
    error.hidden = true;
    error.textContent = '';
    try {
      const response = await fetch(renewal.action, {
        method: 'POST', cache: 'no-store', credentials: 'same-origin',
        headers: { Accept: 'application/json' },
        body: new FormData(renewal)
      });
      if (response.status === 401 || response.status === 403) {
        signedOut();
        return;
      }
      if (!response.ok) throw new Error('Renewal not confirmed');
      const data = await response.json();
      if (data.ok !== true || !setDeadline(data)) throw new Error('Invalid renewal response');
      hideWarning();
    } catch {
      // Never assume extension after a network/server failure.
      error.textContent = 'Session extension was not confirmed. Try again before time runs out.';
      error.hidden = false;
    } finally {
      submitting = false;
      stay.disabled = false;
      if (!redirected) tick();
    }
  }

  renewal.addEventListener('submit', event => {
    event.preventDefault();
    void renewSession();
  });
  document.addEventListener('keydown', trapFocus);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) void statusCheck();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) void statusCheck();
  });

  if (!Number.isFinite(durationSeconds) || durationSeconds !== 30 ||
      !Number.isFinite(warningSeconds) || warningSeconds !== 15 ||
      !setDeadline({
        server_time: timer.dataset.serverTime,
        expires_at: timer.dataset.expiresAt
      })) {
    signedOut();
    return;
  }
  tick();
  setInterval(tick, 500);
})();
