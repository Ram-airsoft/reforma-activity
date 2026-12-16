'use strict';

const serviceOrigin = 'https://d5drb7dhmiilcnmv788u.tmjd4m4j.apigw.yandexcloud.net';
const storageKey = 'reforma-team-access';
const root = document.getElementById('dashboard');
const fragment = new URLSearchParams(location.hash.slice(1));
const receivedToken = fragment.get('access');

if (fragment.has('access')) history.replaceState(null, '', location.pathname);
const validFormat = value => /^[a-zA-Z0-9_-]{43}$/.test(value ?? '');
window.addEventListener('hashchange', () => {
  if (new URLSearchParams(location.hash.slice(1)).has('access')) location.reload();
});
let token = validFormat(receivedToken) ? receivedToken : null;
try {
  if (token) sessionStorage.setItem(storageKey, token);
  else token = sessionStorage.getItem(storageKey);
} catch {
  // The report also works when the browser blocks session storage.
}

if (validFormat(token)) {
  mountDashboard(root, async day => {
    const url = new URL('/team/report', serviceOrigin);
    url.searchParams.set('day', day);
    const response = await fetch(url, {
      headers: { Authorization: 'Bearer ' + token },
      credentials: 'omit',
      cache: 'no-store',
      signal: AbortSignal.timeout(20000)
    });
    const body = await response.json();
    if (response.status === 401) {
      token = null;
      try { sessionStorage.removeItem(storageKey); } catch {}
    }
    if (!response.ok) throw new Error(body.error || 'Отчёт временно недоступен.');
    return body;
  });
}
