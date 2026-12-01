/* =========================================================
   Opportunity discovery for volunteers.
   Ordered: rare & exclusive → advanced matches → relevant → new & general.
   ========================================================= */
(function () {
  const { L, T, n, icon, esc } = M;
  const D = M.data;

  const F0 = () => ({ q: '', field: '', city: '', mode: '', level: '', skill: '', exclusive: false, isNew: false, friend: false, savedOnly: false });
  let F = F0();
  let loading = false, loadT;

  const all = () => D.opps.concat((M.store.get().org.opps || []).filter(o => o.public !== false));

  function filtered(me) {
    const q = F.q.trim().toLowerCase();
    const saved = M.store.get().vol.saved;
    return all().filter(o => {
      if (F.field && o.field !== F.field) return false;
      if (F.city && o.city !== F.city) return false;
      if (F.mode && o.mode !== F.mode) return false;
      if (F.level && o.level !== +F.level) return false;
      if (F.skill && !o.skills.includes(F.skill)) return false;
      if (F.exclusive && !o.exclusive) return false;
      if (F.isNew && !o.isNew) return false;
      if (F.friend && !o.friend) return false;
      if (F.savedOnly && !saved.includes(o.id)) return false;
      if (q) {
        const hay = [T(o.title), T(o.desc), T((D.org(o.org) || {}).name || ''), ...o.skills.map(s => T(D.skill(s))), T(D.field(o.field).name)].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).map(o => ({ o, b: M.ai.bucket(o, me), m: M.ai.match(o, me).score })).sort((a, b) => a.b - b.b || b.m - a.m);
  }

  const BUCKETS = {
    1: { t: ['نادرة وحصرية', 'Rare & exclusive'], d: ['مقاعد محدودة تتطلب مستوى ومهارات موثّقة. النقاط وحدها لا تفتحها.', 'Limited seats that need a level and verified skills. Points alone never unlock them.'] },
    2: { t: ['متقدمة تناسب مهاراتك', 'Advanced, matching your skills'], d: ['فرص بمستوى أعلى تتوافق مع ما وثّقته.', 'Higher-level opportunities that fit what you have verified.'] },
    3: { t: ['ذات صلة بك', 'Relevant to you'], d: ['تتقاطع مع مجالاتك ومدينتك ومهاراتك.', 'They overlap with your fields, city and skills.'] },
    4: { t: ['جديدة وعامة', 'New & general'], d: ['مفتوحة للجميع، وبداية جيدة لتجربة مجال جديد.', 'Open to everyone; a good way to try a new field.'] }
  };

  const activeCount = () => Object.entries(F).filter(([k, v]) => k !== 'q' && v).length + (F.q ? 1 : 0);

  function render() {
    const me = M.me(), list = filtered(me);
    const groups = [1, 2, 3, 4].map(b => ({ b, items: list.filter(x => x.b === b) })).filter(g => g.items.length);
    const sel = (id, label, opts, val) => `<div class="field"><label for="${id}">${label}</label><select class="select" id="${id}" data-f="${id.slice(2)}"><option value="">${L('الكل', 'All')}</option>${opts.map(o => `<option value="${o[0]}" ${String(val) === String(o[0]) ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select></div>`;
    const tog = (k, label) => `<label class="check"><input type="checkbox" data-t="${k}" ${F[k] ? 'checked' : ''}><span>${label}</span></label>`;
    return `<div class="page vol">
      <header class="page-head"><div><h1>${L('اكتشف الفرص', 'Discover opportunities')}</h1><p>${L('مرتبة بحسب ندرتها ثم توافقها مع مهاراتك ومستواك، ومع كل فرصة سبب ظهورها لك.', 'Ordered by rarity, then fit with your skills and level, each with the reason it appears for you.')}</p></div>
        <span class="tag tag-line">${icon('star')}${L(`رصيدك ${n(M.store.get().vol.points)} نقطة`, `${n(M.store.get().vol.points)} points`)}</span></header>
      <div class="disc">
        <aside class="filters" aria-label="${L('عوامل التصفية', 'Filters')}">
          <div class="search">${icon('search')}<input class="input" type="search" data-q value="${esc(F.q)}" placeholder="${L('ابحث بالفرصة أو الجهة أو المهارة', 'Search opportunity, organization or skill')}" aria-label="${L('ابحث في الفرص', 'Search opportunities')}"></div>
          <div class="field"><span class="lbl">${L('المجال', 'Field')}</span><div class="chips">${D.fields.map(f => `<button class="chip" data-field="${f.id}" aria-pressed="${F.field === f.id}">${T(f.name)}</button>`).join('')}</div></div>
          ${sel('f-city', L('المدينة', 'City'), D.cities.map(c => [c.id, T(c.name)]), F.city)}
          ${sel('f-mode', L('طريقة التطوع', 'Format'), [['onsite', L('حضوري', 'On-site')], ['remote', L('عن بُعد', 'Remote')]], F.mode)}
          ${sel('f-level', L('المستوى المطلوب', 'Required level'), D.levels.map(l => [l.id, T(l.name)]), F.level)}
          ${sel('f-skill', L('مهارة مطلوبة', 'Required skill'), Object.keys(D.skills).map(k => [k, T(D.skills[k])]), F.skill)}
          <div class="togs">${tog('exclusive', L('الحصرية فقط', 'Exclusive only'))}${tog('isNew', L('الجديدة فقط', 'New only'))}${tog('friend', L('تطوّع مع صديق', 'Volunteer with a friend'))}${tog('savedOnly', L('المحفوظة', 'Saved'))}</div>
          ${activeCount() ? `<button class="btn btn-quiet" data-act="reset">${L(`امسح عوامل التصفية (${n(activeCount())})`, `Clear filters (${activeCount()})`)}</button>` : ''}
        </aside>
        <div class="disc-res" aria-live="polite" aria-busy="${loading}">
          <p class="count">${loading ? L('نرتّب الفرص...', 'Ranking opportunities...') : L(`${n(list.length)} فرصة`, `${list.length} opportunities`)}</p>
          ${loading ? M.skeleton(3) : groups.length ? groups.map(g => `<section class="bucket b${g.b}">
              <header class="bk-h"><h2>${T(BUCKETS[g.b].t)}<sup>${L('(' + n(g.items.length) + ')', '(' + g.items.length + ')')}</sup></h2><p>${T(BUCKETS[g.b].d)}</p></header>
              <div class="opp-list">${g.items.map(x => M.oppRow(x.o, me)).join('')}</div>
            </section>`).join('')
            : M.empty({ title: L('لا توجد فرص بهذه المعايير', 'No opportunities match'), text: L('جرّب مجالًا آخر أو وسّع المدينة والمستوى.', 'Try another field or widen city and level.'), action: { act: 'reset', label: L('امسح عوامل التصفية', 'Clear filters') } })}
        </div>
      </div>
    </div>`;
  }

  function mount(root) {
    // The timer lives outside this mount: refresh() re-mounts the view and must not cancel it
    const update = () => { loading = true; M.refresh(); clearTimeout(loadT); loadT = setTimeout(() => { loading = false; if (M.path() === '/v/opps') M.refresh(); }, 320); };
    const off = M.on(root, {
      reset: () => { F = F0(); update(); },
      opp: el => M.oppDetail(el.dataset.id),
      apply: el => M.applyOpp(el.dataset.id),
      save: el => M.toggleSave(el.dataset.id)
    });
    root.querySelectorAll('[data-field]').forEach(b => b.addEventListener('click', () => { F.field = F.field === b.dataset.field ? '' : b.dataset.field; update(); }));
    root.querySelectorAll('select[data-f]').forEach(s => s.addEventListener('change', () => { F[s.dataset.f] = s.value; update(); }));
    root.querySelectorAll('[data-t]').forEach(c => c.addEventListener('change', () => { F[c.dataset.t] = c.checked; update(); }));
    const q = root.querySelector('[data-q]');
    let qt;
    q.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => { F.q = q.value; M.refresh(); const nq = document.querySelector('[data-q]'); if (nq) { nq.focus(); nq.setSelectionRange(nq.value.length, nq.value.length); } }, 250); });
    return () => { off(); clearTimeout(qt); };
  }

  M.route('/v/opps', { role: 'volunteer', title: ['اكتشف الفرص', 'Discover opportunities'], render, mount });
})();
