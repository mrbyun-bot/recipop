/* Recipop 기록: 오류와 주요 게임 동작을 기기에 남겨 두었다가 설정에서 보낼 수 있게 한다 */
(function () {
  const KEY = 'recipop-log', MAX = 300;
  let buf = [];
  try { buf = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { buf = []; }
  let dirty = false;
  function push(type, msg, extra) {
    const d = new Date();
    buf.push({ t: d.toISOString(), type, msg: String(msg).slice(0, 500), x: extra ? String(extra).slice(0, 1500) : undefined });
    if (buf.length > MAX) buf = buf.slice(-MAX);
    if (!dirty) { dirty = true; setTimeout(() => { dirty = false; try { localStorage.setItem(KEY, JSON.stringify(buf)); } catch (e) {} }, 300); }
  }
  const LOG = {
    err(where, e) { push('ERR', where + ': ' + (e && e.message || e), e && e.stack); },
    ev(name, data) { push('EV', name, data ? JSON.stringify(data) : ''); },
    text() {
      const nav = navigator.userAgent, sz = innerWidth + 'x' + innerHeight + '@' + (devicePixelRatio || 1);
      const head = 'Recipop log · ' + new Date().toISOString() + '\n' + nav + '\n' + sz + '\n\n';
      return head + buf.map(r => r.t.slice(5, 19).replace('T', ' ') + ' ' + r.type + ' ' + r.msg + (r.x ? '\n    ' + r.x.replace(/\n/g, '\n    ') : '')).join('\n');
    },
    async share() {
      const txt = LOG.text();
      try { if (navigator.share) { await navigator.share({ title: 'Recipop log', text: txt }); return 'shared'; } } catch (e) {}
      try { await navigator.clipboard.writeText(txt); return 'copied'; } catch (e) {}
      return 'fail';
    },
    clear() { buf = []; try { localStorage.removeItem(KEY); } catch (e) {} }
  };
  window.LOG = LOG;
  addEventListener('error', e => push('ERR', (e.message || 'error') + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno, e.error && e.error.stack));
  addEventListener('unhandledrejection', e => push('ERR', 'promise: ' + (e.reason && e.reason.message || e.reason), e.reason && e.reason.stack));
  const ce = console.error; console.error = function () { try { push('CON', [].map.call(arguments, a => a && a.message || String(a)).join(' ')); } catch (e) {} return ce.apply(console, arguments); };
  push('EV', 'start', location.pathname);
})();
