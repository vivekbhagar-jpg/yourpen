/* YourPen theme: follows the device (light/dark) unless the visitor picks one. Loaded in <head> so there's no flash. */
(function () {
  var KEY = 'yp-theme';
  var mq = window.matchMedia('(prefers-color-scheme: dark)');
  function pref() {
    try { var v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : 'system'; } catch (e) { return 'system'; }
  }
  function apply() {
    var p = pref(), dark = p === 'dark' || (p === 'system' && mq.matches);
    document.documentElement.classList.toggle('dark', dark);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#050505' : '#ffffff');
    document.dispatchEvent(new CustomEvent('yp-theme', { detail: p }));
    syncButtons();
  }
  window.ypTheme = {
    get: pref,
    set: function (p) { try { if (p === 'system') localStorage.removeItem(KEY); else localStorage.setItem(KEY, p); } catch (e) {} apply(); },
  };
  if (mq.addEventListener) mq.addEventListener('change', function () { if (pref() === 'system') apply(); });

  /* Plain pages (terms, privacy, …): a small System / Light / Dark switch in any [data-theme-slot]. */
  var ICONS = {
    system: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
    light: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    dark: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
  };
  function syncButtons() {
    var p = pref();
    document.querySelectorAll('[data-theme-btn]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-theme-btn') === p)); });
  }
  function mount() {
    document.querySelectorAll('[data-theme-slot]').forEach(function (slot) {
      if (slot.childElementCount) return;
      slot.className += ' theme-switch';
      slot.setAttribute('role', 'group');
      slot.setAttribute('aria-label', 'Theme');
      ['system', 'light', 'dark'].forEach(function (k) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('data-theme-btn', k);
        b.title = k.charAt(0).toUpperCase() + k.slice(1);
        b.setAttribute('aria-label', b.title + ' theme');
        b.innerHTML = ICONS[k];
        b.onclick = function () { window.ypTheme.set(k); };
        slot.appendChild(b);
      });
    });
    syncButtons();
  }
  apply();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
