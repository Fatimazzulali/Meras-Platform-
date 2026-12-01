/* =========================================================
   The volunteer experience (merged from the Google AI Studio version).
   The React app is built into /volunteer and shown full-screen here, so every
   detail of its design and interactions is preserved exactly.
   It talks to the site through postMessage: home, tab changes, and links to
   the pages that live in the main site (rewards, verified profile, paths).
   ========================================================= */
(function () {
  const { L, T, esc } = M;
  const TABS = ['journey', 'challenges', 'opportunities', 'availability', 'impact', 'assistant', 'skills', 'community', 'achievements'];
  const SITE_PAGES = ['/v/rewards', '/v/profile', '/v/levels', '/v/courage', '/v/opps'];
  // Old links from the first version keep working
  const ALIAS = { opps: 'opportunities' };

  function render({ tab }) {
    const t = ALIAS[tab] || tab;
    const u = M.store.get().user || {};
    const q = new URLSearchParams({ embed: '1', tab: TABS.includes(t) ? t : 'journey' });
    const name = String(T(u.name) || '').trim();
    if (name) q.set('name', name);
    return `<div class="volframe">
      <div class="volframe-wait" aria-hidden="true">${M.logo()}<span>${L('نجهّز رحلتك...', 'Preparing your journey...')}</span></div>
      <iframe src="volunteer/index.html?${esc(q.toString())}" title="${L('رحلة المتطوع في مِراس', 'MIRAS volunteer journey')}" allow="clipboard-write"></iframe>
    </div>`;
  }

  function mount(root) {
    const frame = root.querySelector('iframe');
    const wait = root.querySelector('.volframe-wait');
    frame.addEventListener('load', () => { wait.classList.add('gone'); frame.focus(); });
    const onMsg = e => {
      if (e.source !== frame.contentWindow || !e.data || e.data.source !== 'miras-volunteer') return;
      const d = e.data;
      if (d.type === 'home') M.go('/');
      if (d.type === 'tab' && TABS.includes(d.tab)) history.replaceState(null, '', '#/v/' + d.tab);
      if (d.type === 'go' && SITE_PAGES.includes(d.path)) M.go(d.path);
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }

  M.route('/v', { role: 'volunteer', shell: 'vol', title: ['رحلتي', 'My journey'], render: () => render({ tab: 'journey' }), mount });
  M.route('/v/:tab', { role: 'volunteer', shell: 'vol', title: ['رحلتي', 'My journey'], render, mount });
})();
