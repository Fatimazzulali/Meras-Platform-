/* =========================================================
   MIRAS core: bilingual state, store, router, shell & UI primitives
   ========================================================= */
(function () {
  let currentLang = 'ar';
  const lang = () => currentLang;
  const L = (ar, en) => (currentLang === 'en' ? (en != null ? en : ar) : ar);
  const T = v => {
    if (v == null) return '';
    if (Array.isArray(v)) return L(v[0], v[1]);
    if (typeof v === 'object' && ('ar' in v || 'en' in v)) return L(v.ar, v.en);
    return String(v);
  };
  const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  const n = v => {
    const num = Number(v);
    const str = Number.isFinite(num)
      ? num.toLocaleString(currentLang === 'en' ? 'en-US' : 'en-US')
      : String(v);
    if (currentLang === 'en') return str;
    return str.replace(/\d/g, d => AR_DIGITS[d]).replace(/,/g, '٬').replace(/\./g, '٫');
  };
  const pct = v => n(Math.round(Number(v) || 0)) + (currentLang === 'en' ? '%' : '٪');
  const esc = s =>
    String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  function applyDocLang() {
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === 'en' ? 'ltr' : 'rtl';
  }
  applyDocLang();

  /* ---------- Store ---------- */
  function defaultState() {
    return {
      user: null,
      accounts: [],
      vol: {
        points: 1450,
        streak: 6,
        applied: [],
        saved: ['o3'],
        challenges: {
          c2: { status: 'verified', at: '١٤ نوفمبر ٢٠٢٦' }
        },
        earned: [],
        courage: {},
        groups: [],
        duo: null,
        invites: [],
        learning: {},
        portfolio: [],
        redeemed: [],
        notify: []
      },
      org: {
        opps: [],
        invites: [],
        apps: {
          'opp1-t2': 'accepted',
          'opp1-t4': 'shortlisted'
        },
        teams: [
          { opp: 'opp1', members: [{ id: 't2', role: 'lead' }, { id: 't1', role: 'analyst' }] }
        ],
        evals: {},
        saved: ['t2']
      },
      company: {
        saved: ['t1', 't2'],
        pools: [
          { id: 'p1', name: { ar: 'قائمة البيانات والأثر', en: 'Data & Impact shortlist' }, ids: ['t1', 't2'] }
        ],
        invites: []
      },
      biz: {
        requests: [
          {
            id: 'req1',
            title: 'مصمم ومحلل لتجربة مستخدمي منصة مجتمعية',
            field: 'tech',
            skills: ['design', 'data'],
            commit: 'project',
            city: 'madinah',
            desc: 'نبني بوابة مبسطة لربط الأسر المنتجة بمتاجر الحي، ونبحث عن متعاون ذي خبرة موثّقة.',
            status: 'open',
            date: Date.now() - 86400000 * 2
          }
        ],
        connections: [],
        supported: []
      }
    };
  }

  let cache = defaultState();

  const store = {
    get: () => cache,
    update: fn => {
      fn(cache);
      return cache;
    },
    reset: () => {
      cache = defaultState();
      return cache;
    }
  };

  /* ---------- Icons ---------- */
  const ICONS = {
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
    shield: '<path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>',
    pin: '<path d="M12 21s-6-5.4-6-10a6 6 0 1 1 12 0c0 4.6-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>',
    eye: '<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="3"/>',
    send: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/>',
    layers: '<path d="M12 3l9 4.5-9 4.5-9-4.5L12 3z"/><path d="M3 12l9 4.5 9-4.5"/><path d="M3 16.5L12 21l9-4.5"/>',
    bookmark: '<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    check: '<path d="M5 13l4 4L19 7"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    handshake: '<path d="M11 17l-1.5 1.5a2 2 0 0 1-2.8 0l-3.2-3.2a2 2 0 0 1 0-2.8L7 9l4 4z"/><path d="M13 7l1.5-1.5a2 2 0 0 1 2.8 0l3.2 3.2a2 2 0 0 1 0 2.8L17 15l-4-4z"/><path d="M7 9l5-3 5 3M9 17l3 2 3-2"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
    leaf: '<path d="M19 4c-8 0-14 5-14 14 9 0 14-6 14-14z"/><path d="M5 19l7-7"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.1.1l2.8-2.8a5 5 0 0 0-7.1-7.1L11.2 4.8"/><path d="M14 11a5 5 0 0 0-7.1-.1l-2.8 2.8a5 5 0 0 0 7.1 7.1l1.6-1.6"/>',
    spark: '<path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3z"/>',
    building: '<path d="M3 21h18M5 21V7l7-4 7 4v14M9 9v.01M9 13v.01M9 17v.01M15 9v.01M15 13v.01M15 17v.01"/>',
    star: '<path d="M12 3l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.8 6.2 20.9l1.1-6.5L2.6 9.8l6.5-.9L12 3z"/>',
    home: '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M3 19c0-3 2.7-5 6-5s6 2 6 5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.3c2.4.5 4.5 2.1 4.5 4.7"/>',
    flag: '<path d="M5 21V4h11l-1.5 4.5L16 13H5"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    chev: '<path d="M9 6l6 6-6 6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8M12 8c-2-3-5-3-5-1s3 1 5 1zm0 0c2-3 5-3 5-1s-3 1-5 1z"/>',
    flame: '<path d="M12 2c2 3.5 6 6.2 6 11a6 6 0 1 1-12 0c0-2.5 1.2-5 3-6.8 0 2 1.2 3 2.2 3 .8-2.4.8-5.2.8-7.2z"/>',
    cycle: '<path d="M21 12a9 9 0 0 0-15.5-6.3L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 15.5 6.3L21 16"/><path d="M21 21v-5h-5"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 1 1 8 0v4"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>',
    compass: '<circle cx="12" cy="12" r="9"/><polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h5v17H6a2 2 0 0 0-2 2V5zM20 5a2 2 0 0 0-2-2h-5v17h5a2 2 0 0 1 2 2V5z"/>',
    heart: '<path d="M12 20s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9z"/>',
    cup: '<path d="M4 8h12v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8z"/><path d="M16 10h2a2 2 0 0 1 0 4h-2M6 4h8"/>',
    ticket: '<path d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V8z"/><path d="M10 6v12"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
    trophy: '<path d="M8 4h8v6a4 4 0 0 1-8 0V4z"/><path d="M8 6H5a2 2 0 0 0 0 4h3M16 6h3a2 2 0 0 1 0 4h-3M12 14v5M8 19h8"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>'
  };

  function icon(name, cls) {
    const p = ICONS[name] || ICONS.info;
    return `<svg class="ico${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  }

  function logo(cls) {
    return `<span class="mlogo">${window.MIRAS_LOGO ? window.MIRAS_LOGO.svg(cls) : ''}</span>`;
  }

  function avatar(name, color, cls) {
    const str = String(T(name) || 'م').trim();
    let ini = str.charAt(0);
    if (/^[A-Za-z]/.test(str)) {
      const parts = str.split(/\s+/);
      ini = (parts[0][0] + (parts[1] ? parts[1][0] : '')).toUpperCase();
    }
    return `<span class="avatar${cls ? ' ' + cls : ''}" style="--av:${esc(color || '#1E7A4C')}" aria-hidden="true">${esc(ini)}</span>`;
  }

  function ring(val, size = 60, ariaLabel = '') {
    const p = Math.max(0, Math.min(100, Math.round(val || 0)));
    const r = size / 2 - 5;
    const c = 2 * Math.PI * r;
    const off = c * (1 - p / 100);
    return `<span class="ring" style="width:${size}px;height:${size}px"${ariaLabel ? ` aria-label="${esc(ariaLabel)}"` : ''}>
      <svg viewBox="0 0 ${size} ${size}" aria-hidden="true">
        <circle class="ring-bg" cx="${size / 2}" cy="${size / 2}" r="${r}"/>
        <circle class="ring-fg" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/>
      </svg>
      <b class="num">${pct(p)}</b>
    </span>`;
  }

  function meter(val, cls = '') {
    const p = Math.max(0, Math.min(100, Math.round(val || 0)));
    return `<span class="meter${cls ? ' ' + cls : ''}"><i style="width:${p}%"></i></span>`;
  }

  function tag(html, cls = '') {
    return `<span class="tag${cls ? ' ' + cls : ''}">${html}</span>`;
  }

  function empty({ icon: ic = 'info', title = '', text = '', action } = {}) {
    return `<div class="empty">${icon(ic)}<h3>${title}</h3><p>${text}</p>${action ? `<button class="btn btn-ghost btn-sm" data-act="${esc(action.act)}">${action.label}</button>` : ''}</div>`;
  }

  function skeleton(count = 3, cls = '') {
    return Array.from({ length: count }, () => `<div class="skel${cls ? ' ' + cls : ''}" aria-hidden="true"><i></i><i></i><i></i></div>`).join('');
  }

  /* ---------- Toast ---------- */
  let toastEl = null, toastT;
  function toast(msg, kind = '') {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.className = 'toast' + (kind === 'err' ? ' err' : '');
    toastEl.innerHTML = icon(kind === 'err' ? 'info' : 'check') + `<span>${msg}</span>`;
    clearTimeout(toastT);
    requestAnimationFrame(() => toastEl.classList.add('show'));
    toastT = setTimeout(() => toastEl.classList.remove('show'), 3400);
  }

  /* ---------- Modal & Confirm ---------- */
  function modal({ title = '', body = '', actions = [], size = '', drawer = false, onMount } = {}) {
    document.querySelectorAll('.mwrap').forEach(el => el.remove());
    const prevFocus = document.activeElement;
    const wrap = document.createElement('div');
    wrap.className = 'mwrap' + (drawer ? ' is-drawer' : '');
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.innerHTML = `<div class="mback"></div>
      <div class="mbox${size ? ' ' + size : ''}">
        <button class="mx" type="button" aria-label="${L('إغلاق', 'Close')}">${icon('x')}</button>
        ${title ? `<h2 class="mtitle">${title}</h2>` : ''}
        <div class="mbody">${body}</div>
        ${actions.length ? `<div class="mactions">${actions.map((a, i) => `<button type="button" class="btn ${a.kind === 'ghost' ? 'btn-ghost' : 'btn-primary'}" data-mi="${i}">${a.label}</button>`).join('')}</div>` : ''}
      </div>`;
    document.body.appendChild(wrap);
    document.documentElement.classList.add('modal-open');
    requestAnimationFrame(() => wrap.classList.add('open'));

    let closed = false;
    function close() {
      if (closed) return;
      closed = true;
      wrap.classList.remove('open');
      document.documentElement.classList.remove('modal-open');
      document.removeEventListener('keydown', onKey);
      setTimeout(() => {
        wrap.remove();
        if (prevFocus && prevFocus.focus) try { prevFocus.focus(); } catch (e) {}
      }, 280);
    }
    const onKey = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    wrap.querySelector('.mback').addEventListener('click', close);
    wrap.querySelector('.mx').addEventListener('click', close);
    wrap.querySelectorAll('[data-mi]').forEach(btn => {
      btn.addEventListener('click', () => {
        const act = actions[+btn.dataset.mi];
        const res = act && act.onClick ? act.onClick(close, wrap) : undefined;
        if (res !== false) close();
      });
    });
    if (onMount) onMount(wrap, close);
    const focusTarget = wrap.querySelector('.mtitle, .mx');
    if (focusTarget) {
      focusTarget.setAttribute('tabindex', '-1');
      focusTarget.focus();
    }
    return close;
  }

  function confirm({ title, text, ok, onOk }) {
    modal({
      title,
      size: 'sm',
      body: `<p class="mtext">${text}</p>`,
      actions: [
        { label: L('إلغاء', 'Cancel'), kind: 'ghost' },
        { label: ok || L('تأكيد', 'Confirm'), onClick: () => { if (onOk) onOk(); } }
      ]
    });
  }

  /* ---------- Event Delegation ---------- */
  function on(root, map) {
    const fn = e => {
      const el = e.target.closest('[data-act]');
      if (!el || !root.contains(el)) return;
      const h = map[el.dataset.act];
      if (h) h(el, e);
    };
    root.addEventListener('click', fn);
    return () => root.removeEventListener('click', fn);
  }

  /* ---------- Portals & Routing ---------- */
  const routes = [];
  const portals = {};
  let activeCleanup = null;

  function portal(role, cfg) {
    portals[role] = cfg;
  }

  function roleHome(role) {
    return (portals[role] && portals[role].home) || '/';
  }

  function roleName(role) {
    const r = (M.roles || []).find(x => x.id === role);
    if (r) return T(r.title);
    const fallback = {
      volunteer: ['متطوع', 'Volunteer'],
      organization: ['جهة / جمعية', 'Organization'],
      company: ['شركة / شريك أعمال', 'Company'],
      business: ['صاحب مشروع', 'Project owner']
    };
    return T(fallback[role] || fallback.volunteer);
  }

  function route(pattern, def) {
    const keys = [];
    const reStr = pattern.replace(/:([^/]+)/g, (_, k) => { keys.push(k); return '([^/]+)'; });
    routes.push({ pattern, regex: new RegExp('^' + reStr + '/?$'), keys, def });
  }

  function path() {
    const h = (location.hash || '#/').slice(1);
    return h.split('?')[0] || '/';
  }

  function go(p) {
    const target = p.startsWith('#') ? p : '#' + p;
    if (location.hash === target) renderRoute();
    else location.hash = target;
  }

  function matchRoute(p) {
    for (const r of routes) {
      const m = p.match(r.regex);
      if (m) {
        const params = {};
        r.keys.forEach((k, i) => { params[k] = decodeURIComponent(m[i + 1]); });
        return { def: r.def, params };
      }
    }
    return null;
  }

  function appShell(role, curPath, innerHTML) {
    const p = portals[role] || { home: '/', nav: [] };
    const u = store.get().user || { name: roleName(role), role };
    const uName = T(u.name) || roleName(role);
    const navLinks = p.nav.map(item => {
      const on = curPath === item.href || (item.href !== p.home && curPath.startsWith(item.href + '/'));
      return `<a href="#${item.href}" class="${on ? 'on' : ''}">${icon(item.icon)}<span>${T(item.label)}</span></a>`;
    }).join('');
    return `<header class="topbar">
      <a class="brand" href="#/">${logo()}<b>${L('مِراس', 'MIRAS')}</b></a>
      <span class="role-chip">${esc(roleName(role))}</span>
      <nav class="appnav" aria-label="${L('التنقل الرئيسي', 'Main navigation')}">${navLinks}</nav>
      <div class="tb-end">
        <button class="iconbtn" data-shell-act="lang" aria-label="${L('English', 'العربية')}">${icon('globe')}<span>${L('EN', 'ع')}</span></button>
        <button class="me" data-shell-act="menu" aria-expanded="false">${avatar(u.name || uName, '#1E7A4C', 'sm')}<span>${esc(uName)}</span>${icon('chev')}</button>
        <div class="menu" hidden>
          <a href="#/">${icon('home')}<span>${L('الصفحة الرئيسية', 'Homepage')}</span></a>
          <a href="#/roles">${icon('layers')}<span>${L('تبديل المسار', 'Switch path')}</span></a>
          <button type="button" data-shell-act="reset-demo">${icon('cycle')}<span>${L('إعادة ضبط بيانات العرض', 'Reset demo data')}</span></button>
          <button type="button" data-shell-act="signout">${icon('logout')}<span>${L('تسجيل الخروج', 'Sign out')}</span></button>
        </div>
      </div>
    </header>
    <main id="main" class="appmain">${innerHTML}</main>
    <nav class="tabnav" aria-label="${L('التنقل السريع', 'Quick navigation')}">${navLinks}</nav>`;
  }

  function mountShell(root) {
    const menu = root.querySelector('.menu');
    const menuBtn = root.querySelector('[data-shell-act="menu"]');
    if (!menu || !menuBtn) return () => {};
    const onClick = e => {
      const btn = e.target.closest('[data-shell-act]');
      if (!btn) {
        if (!menu.hidden && !e.target.closest('.tb-end')) {
          menu.hidden = true;
          menuBtn.setAttribute('aria-expanded', 'false');
        }
        return;
      }
      const act = btn.dataset.shellAct;
      if (act === 'lang') setLang(currentLang === 'ar' ? 'en' : 'ar');
      if (act === 'menu') {
        menu.hidden = !menu.hidden;
        menuBtn.setAttribute('aria-expanded', !menu.hidden);
      }
      if (act === 'reset-demo') {
        store.reset();
        toast(L('أُعيدت البيانات الافتراضية.', 'Demo data reset.'));
        go('/');
      }
      if (act === 'signout') {
        const role = (store.get().user && store.get().user.role) || 'volunteer';
        store.reset();
        toast(L('تم تسجيل الخروج.', 'Signed out.'));
        go('/auth/' + role);
      }
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }

  function renderRoute(keepScroll = false) {
    const curPath = path();
    const hit = matchRoute(curPath) || matchRoute('/');
    if (!hit) return;

    if (activeCleanup) {
      try { activeCleanup(); } catch (e) {}
      activeCleanup = null;
    }

    const { def, params } = hit;
    if (def.role && !store.get().user) {
      go('/auth/' + def.role);
      return;
    }
    const shell = def.shell || (def.role ? 'app' : 'site');
    document.body.dataset.shell = shell;
    document.body.className = def.role ? 'role-' + def.role : '';

    if (def.title) {
      document.title = `${L('مِراس', 'MIRAS')} | ${T(def.title)}`;
    }

    const appEl = document.getElementById('app');
    const content = def.render(params);

    if (shell === 'app' && def.role) {
      appEl.innerHTML = appShell(def.role, curPath, content);
    } else {
      appEl.innerHTML = content;
    }

    const cleanups = [];
    if (shell === 'app' && def.role) cleanups.push(mountShell(appEl));
    if (def.mount) {
      const c = def.mount(appEl, params);
      if (typeof c === 'function') cleanups.push(c);
    }
    if (window.M && M.motion && M.motion.enter) {
      M.motion.enter(appEl, { keepScroll });
    }
    activeCleanup = () => cleanups.forEach(fn => fn && fn());

    if (!keepScroll) window.scrollTo(0, 0);
  }

  function setLang(l) {
    currentLang = l === 'en' ? 'en' : 'ar';
    applyDocLang();
    renderRoute(true);
  }

  function refresh(keepScroll = true) {
    renderRoute(keepScroll);
  }

  function start() {
    window.addEventListener('hashchange', () => renderRoute(false));
    if (!location.hash) location.hash = '#/';
    else renderRoute(false);
  }

  window.M = {
    L, T, n, pct, esc, lang, setLang,
    logo, icon, avatar, ring, meter, tag, empty, skeleton,
    toast, modal, confirm, on,
    store, route, portal, roleHome, roleName, go, path, refresh, start
  };
})();
