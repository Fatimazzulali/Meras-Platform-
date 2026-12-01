/* =========================================================
   MIRAS: Company / Talent Partner portal (brief §10)
   Discover emerging talent through verified volunteering evidence.
   Ranking is explainable: competence, experience and quality of
   performance lead; hours and points are shown for context only.
   Shared talent UI helpers live on M.talentUI (also used by business.js).
   ========================================================= */
(function () {
  const D = M.data;
  const L = M.L, T = M.T, esc = M.esc;

  /* ---------- Shared talent UI ---------- */
  const U = (M.talentUI = {});
  const allText = p => [p.name.ar, p.name.en, p.spec.ar, p.spec.en, ...Object.keys(p.skills).flatMap(k => [D.skill(k).ar, D.skill(k).en])].join(' ').toLowerCase();
  U.matchesText = (p, q) => !q || allText(p).includes(q.trim().toLowerCase());
  U.levelName = l => T(D.level(l).name);
  // One initial in Arabic: two joined letters can read as a word (e.g. «لا»)
  U.av = (p, cls = '') => M.avatar(M.lang() === 'en' ? p.name : { ar: p.name.ar.split(' ')[0], en: p.name.en }, p.color, cls);
  U.dots = l => `<span class="tl-dots" aria-label="${L('المستوى', 'Level')} ${M.n(l)} ${L('من', 'of')} ${M.n(3)}">${[1, 2, 3].map(i => `<i class="${i <= l ? 'on' : ''}"></i>`).join('')}</span>`;
  U.skillPills = p => Object.entries(p.skills).sort((a, b) => b[1] - a[1]).map(([k, l]) => `<span class="tl-skill">${M.icon('shield')}<span>${esc(T(D.skill(k)))}</span>${U.dots(l)}</span>`).join('');
  U.seed = id => [...id].reduce((a, c) => a + c.charCodeAt(0), 0);

  // Deterministic sample evaluations drawn from the organisations
  U.evaluations = p => {
    const s = U.seed(p.id), n = Math.min(3, p.evals);
    const keys = Object.keys(p.skills);
    const notes = [
      { ar: 'التزام عالٍ بالمواعيد، وجودة تسليم تفوق المتوقع.', en: 'Highly reliable on deadlines; delivery quality above expectations.' },
      { ar: 'يتواصل بوضوح مع الفريق ويبادر بحل المشكلات.', en: 'Communicates clearly with the team and solves problems proactively.' },
      { ar: 'أثبت المهارة في مهمة حقيقية بنتائج قابلة للقياس.', en: 'Proved the skill on a real task with measurable results.' }
    ];
    return Array.from({ length: n }, (_, i) => {
      const org = D.orgs[(s + i * 2) % D.orgs.length];
      const rating = Math.max(4, Math.min(5, Math.round((p.rating + (i === 1 ? -0.3 : 0.1)) * 2) / 2));
      return { org, rating, skill: keys[(s + i) % keys.length], note: notes[(s + i) % notes.length] };
    });
  };

  U.evidenceBody = (p, extra = '') => {
    const evs = U.evaluations(p);
    return `<div class="tl-ev">
      <div class="tl-ev-head">
        ${U.av(p, 'lg')}
        <div><h3>${esc(T(p.name))}</h3><p class="muted">${esc(T(p.spec))} · ${esc(T(D.city(p.city).name))}</p>
        <p class="tl-ev-level">${U.dots(p.level)}<b>${esc(U.levelName(p.level))}</b></p></div>
      </div>
      <p class="tl-ev-sum">${esc(T(p.summary))}</p>
      <dl class="tl-ev-stats">
        <div><dt>${L('تجارب موثّقة', 'Verified experiences')}</dt><dd class="num">${M.n(p.exp)}</dd></div>
        <div><dt>${L('متوسط تقييم الجهات', 'Avg. organisation rating')}</dt><dd class="num">${M.n(p.rating)}<small> / ${M.n(5)}</small></dd></div>
        <div><dt>${L('عدد التقييمات', 'Evaluations')}</dt><dd class="num">${M.n(p.evals)}</dd></div>
      </dl>
      <h4>${L('المهارات الموثّقة', 'Verified skills')}</h4>
      <div class="tl-skills">${U.skillPills(p)}</div>
      <h4>${L('تقييمات الجهات', 'Organisation evaluations')}</h4>
      <ul class="rows tl-evals">${evs.map(e => `<li>
        <div class="tl-eval-top"><b>${esc(T(e.org.name))}</b><span class="tl-stars" aria-label="${M.n(e.rating)} / ${M.n(5)}">${'★'.repeat(Math.floor(e.rating))}${e.rating % 1 ? '½' : ''}</span></div>
        <p>${esc(T(e.note))}</p>
        <span class="tag tag-moss">${M.icon('shield')}${esc(T(D.skill(e.skill)))}</span>
      </li>`).join('')}</ul>
      <p class="hint tl-ctx">${M.icon('info')}${L(`للاطلاع فقط: ${M.n(p.hours)} ساعة تطوع، ${M.n(p.points)} نقطة. لا تدخل في الترتيب.`, `Context only: ${M.n(p.hours)} volunteering hours, ${M.n(p.points)} points. Not used for ranking.`)}</p>
      ${extra}
    </div>`;
  };

  U.drawer = (p, actions = []) => M.modal({ drawer: true, title: L('ملف الأدلة', 'Evidence profile'), body: U.evidenceBody(p), actions });

  /* ---------- Company state helpers ---------- */
  const S = () => M.store.get().company;
  const pools = () => S().pools || [];
  const isSaved = id => S().saved.includes(id);
  const uid = () => Math.random().toString(36).slice(2, 9);
  const TYPES = {
    training: { ar: 'دعوة لبرنامج تدريبي', en: 'Training programme' },
    recruitment: { ar: 'فرصة توظيف', en: 'Recruitment opportunity' },
    interview: { ar: 'مقابلة تعارف', en: 'Introductory interview' }
  };

  function invite(p) {
    M.modal({
      title: L(`دعوة ${T(p.name)}`, `Invite ${T(p.name)}`),
      body: `<form class="tl-form" novalidate>
        <fieldset class="field"><legend class="lbl">${L('نوع الدعوة', 'Invitation type')}</legend>
          <div class="tl-radio">${Object.entries(TYPES).map(([k, v], i) => `<label class="check"><input type="radio" name="type" value="${k}" ${i === 0 ? 'checked' : ''}><span>${T(v)}</span></label>`).join('')}</div>
        </fieldset>
        <div class="field"><label for="invMsg">${L('رسالتك', 'Your message')}</label>
          <textarea class="textarea" id="invMsg" placeholder="${L('عرّف بالفرصة ولماذا اخترت هذا الملف…', 'Describe the opportunity and why this profile stood out…')}"></textarea>
          <span class="err-msg">${L('اكتب رسالة لا تقل عن ٢٠ حرفًا توضح الفرصة.', 'Write at least 20 characters describing the opportunity.')}</span></div>
        <p class="hint">${L('يصل الإشعار إلى المتطوع، ويقرر بنفسه القبول أو الاعتذار.', 'The volunteer is notified and decides whether to accept.')}</p>
      </form>`,
      actions: [
        { label: L('إلغاء', 'Cancel'), kind: 'ghost' },
        {
          label: L('أرسل الدعوة', 'Send invitation'), onClick: (close, w) => {
            const msg = w.querySelector('#invMsg'), f = msg.closest('.field');
            if (msg.value.trim().length < 20) { f.classList.add('invalid'); msg.focus(); return false; }
            const type = w.querySelector('input[name=type]:checked').value;
            M.store.update(s => { s.company.invites.unshift({ id: uid(), person: p.id, type, msg: msg.value.trim(), date: Date.now() }); });
            M.toast(L(`أُرسلت الدعوة إلى ${T(p.name)}`, `Invitation sent to ${T(p.name)}`));
          }
        }
      ]
    });
  }

  function addToPool(p, after) {
    const list = pools();
    M.modal({
      title: L('أضف إلى مجموعة مواهب', 'Add to a talent pool'), size: 'sm',
      body: `<form class="tl-form" novalidate>
        ${list.length ? `<fieldset class="field"><legend class="lbl">${L('اختر مجموعة', 'Choose a pool')}</legend><div class="tl-radio">${list.map((pl, i) => `<label class="check"><input type="radio" name="pool" value="${pl.id}" ${i === 0 ? 'checked' : ''}><span>${esc(T(pl.name))} <small class="muted">(${M.n(pl.ids.length)})</small></span></label>`).join('')}
        <label class="check"><input type="radio" name="pool" value="__new" ${list.length ? '' : 'checked'}><span>${L('مجموعة جديدة', 'New pool')}</span></label></div></fieldset>` : '<input type="hidden" name="pool" value="__new">'}
        <div class="field"><label for="poolNew">${L('اسم المجموعة الجديدة', 'New pool name')}</label><input class="input" id="poolNew" placeholder="${L('مثال: مدربو البيانات', 'e.g. Data trainers')}"><span class="err-msg">${L('اكتب اسمًا للمجموعة.', 'Enter a pool name.')}</span></div>
      </form>`,
      actions: [
        { label: L('إلغاء', 'Cancel'), kind: 'ghost' },
        {
          label: L('أضف', 'Add'), onClick: (close, w) => {
            const sel = w.querySelector('input[name=pool]:checked') || w.querySelector('input[name=pool]');
            let poolId = sel.value, name;
            if (poolId === '__new') {
              const inp = w.querySelector('#poolNew');
              if (!inp.value.trim()) { inp.closest('.field').classList.add('invalid'); inp.focus(); return false; }
              poolId = 'p' + uid(); name = inp.value.trim();
              M.store.update(s => { s.company.pools.push({ id: poolId, name: { ar: name, en: name }, ids: [] }); });
            }
            const pl = pools().find(x => x.id === poolId);
            if (pl.ids.includes(p.id)) { M.toast(L('الملف موجود في هذه المجموعة مسبقًا', 'Already in this pool')); return; }
            M.store.update(s => { s.company.pools.find(x => x.id === poolId).ids.push(p.id); });
            M.toast(L(`أُضيف ${T(p.name)} إلى «${T(pl.name)}»`, `${T(p.name)} added to “${T(pl.name)}”`));
            if (after) after();
          }
        }
      ]
    });
  }
  U.invite = invite; U.addToPool = addToPool;

  /* ---------- /c Talent discovery ---------- */
  const F = { q: '', skills: [], spec: '', city: '', level: 0, exp: 0 };
  const resetF = () => Object.assign(F, { q: '', skills: [], spec: '', city: '', level: 0, exp: 0 });
  const specs = () => [...new Map(D.talent.map(p => [p.spec.ar, p.spec])).values()];

  function results() {
    let people = D.talent.filter(p =>
      U.matchesText(p, F.q) &&
      (!F.spec || p.spec.ar === F.spec) &&
      (!F.city || p.city === F.city) &&
      p.level >= F.level && p.exp >= F.exp &&
      (!F.skills.length || F.skills.some(k => p.skills[k])));
    return M.ai.rankTalent(people, { skills: F.skills, level: F.level, city: F.city });
  }

  function resultRow(r, i) {
    const p = r.p, saved = isSaved(p.id);
    return `<li class="tl-row" data-reveal>
      <span class="tl-rank num">${M.n(i + 1)}</span>
      <div class="tl-who">
        ${U.av(p)}
        <div><h3>${esc(T(p.name))}</h3>
          <p class="muted">${esc(T(p.spec))} · ${M.icon('pin')}${esc(T(D.city(p.city).name))}</p>
          <p class="tl-lvl">${U.dots(p.level)}<span>${esc(U.levelName(p.level))}</span></p></div>
      </div>
      <div class="tl-score">${M.ring(r.score, 64, L(`ملاءمة ${M.pct(r.score)}`, `${M.pct(r.score)} match`))}<small>${L('ملاءمة', 'Match')}</small></div>
      <div class="tl-body">
        <p class="tl-sum">${esc(T(p.summary))}</p>
        <div class="tl-skills">${U.skillPills(p)}</div>
        <dl class="tl-facts">
          <div><dt>${L('تجارب موثّقة', 'Verified exp.')}</dt><dd class="num">${M.n(p.exp)}</dd></div>
          <div><dt>${L('تقييم الجهات', 'Org. rating')}</dt><dd class="num">${M.n(p.rating)} <small>(${M.n(p.evals)})</small></dd></div>
          <div class="ctx"><dt>${L('للاطلاع فقط', 'Context only')}</dt><dd class="num">${M.n(p.hours)} ${L('ساعة', 'h')} · ${M.n(p.points)} ${L('نقطة', 'pts')}</dd></div>
        </dl>
        <details class="tl-why"><summary>${L('لماذا هذا الترتيب؟', 'Why this rank?')}</summary>
          <ul class="why">${r.reasons.map(x => `<li class="${/غير موثّق|Not yet|أقل|Below|خارج|Outside/.test(x) ? 'no' : ''}">${M.icon(/غير موثّق|Not yet|أقل|Below|خارج|Outside/.test(x) ? 'info' : 'check')}<span>${esc(x)}</span></li>`).join('')}</ul>
        </details>
        <div class="tl-acts">
          <button class="btn btn-primary btn-sm" data-act="evidence" data-id="${p.id}">${M.icon('eye')}${L('عرض الأدلة', 'View evidence')}</button>
          <button class="btn btn-ghost btn-sm" data-act="invite" data-id="${p.id}">${M.icon('send')}${L('دعوة', 'Invite')}</button>
          <button class="btn btn-ghost btn-sm" data-act="pool" data-id="${p.id}">${M.icon('layers')}${L('إلى مجموعة', 'Add to pool')}</button>
          <button class="iconbtn tl-save" data-act="save" data-id="${p.id}" aria-pressed="${saved}" aria-label="${saved ? L('إزالة من المحفوظات', 'Remove from saved') : L('حفظ الملف', 'Save profile')}">${M.icon('bookmark')}</button>
        </div>
      </div>
    </li>`;
  }

  function listHTML() {
    const rs = results();
    if (!rs.length) return M.empty({ icon: 'search', title: L('لا توجد ملفات تطابق هذه المعايير', 'No profiles match these filters'), text: L('خفّف أحد الشروط، أو ابحث بمهارة أخرى.', 'Loosen a filter or try another skill.'), action: { act: 'reset', label: L('امسح عوامل التصفية', 'Clear filters') } });
    return `<p class="tl-count" aria-live="polite">${L(`${M.n(rs.length)} ملفات مرتبة حسب الكفاءة الموثّقة`, `${rs.length} profiles ranked by verified competence`)}</p><ol class="tl-list">${rs.map(resultRow).join('')}</ol>`;
  }

  function filtersHTML() {
    return `<form class="tl-filters" role="search" onsubmit="return false">
      <label class="tl-search">${M.icon('search')}<input class="input" type="search" name="q" value="${esc(F.q)}" placeholder="${L('ابحث بالاسم أو التخصص أو المهارة', 'Search name, specialisation or skill')}" aria-label="${L('بحث', 'Search')}"></label>
      <fieldset class="tl-fs"><legend>${L('المهارات المطلوبة', 'Required skills')}</legend>
        <div class="chips">${Object.keys(D.skills).map(k => `<button type="button" class="chip" data-act="skill" data-id="${k}" aria-pressed="${F.skills.includes(k)}">${esc(T(D.skill(k)))}</button>`).join('')}</div></fieldset>
      <div class="field"><label for="fSpec">${L('التخصص', 'Specialisation')}</label><select class="select" id="fSpec" name="spec"><option value="">${L('كل التخصصات', 'All specialisations')}</option>${specs().map(s => `<option value="${esc(s.ar)}" ${F.spec === s.ar ? 'selected' : ''}>${esc(T(s))}</option>`).join('')}</select></div>
      <div class="field"><label for="fCity">${L('المدينة', 'City')}</label><select class="select" id="fCity" name="city"><option value="">${L('كل المدن', 'All cities')}</option>${D.cities.filter(c => c.id !== 'remote').map(c => `<option value="${c.id}" ${F.city === c.id ? 'selected' : ''}>${esc(T(c.name))}</option>`).join('')}</select></div>
      <fieldset class="tl-fs"><legend>${L('الحد الأدنى للمستوى', 'Minimum level')}</legend><div class="chips">${[0, 1, 2, 3].map(l => `<button type="button" class="chip" data-act="level" data-id="${l}" aria-pressed="${F.level === l}">${l ? esc(U.levelName(l)) : L('الكل', 'Any')}</button>`).join('')}</div></fieldset>
      <div class="field"><label for="fExp">${L('تجارب موثّقة لا تقل عن', 'Verified experiences, at least')} <b class="num" id="fExpV">${M.n(F.exp)}</b></label><input type="range" id="fExp" name="exp" min="0" max="12" step="1" value="${F.exp}" class="tl-range"></div>
      <button type="button" class="btn btn-quiet btn-sm" data-act="reset">${L('امسح عوامل التصفية', 'Clear filters')}</button>
    </form>`;
  }

  const howHTML = () => `<details class="tl-how" data-reveal>
    <summary>${M.icon('info')}<span>${L('كيف يرتّب مِراس المواهب؟', 'How does MIRAS rank talent?')}</span></summary>
    <div class="tl-how-in">
      <ul class="tl-weights">
        <li><b class="num">${M.pct(45)}</b><span>${L('الكفاءة الموثّقة في المهارات المطلوبة', 'Verified competence in the requested skills')}</span><i style="--w:45%"></i></li>
        <li><b class="num">${M.pct(25)}</b><span>${L('الخبرة العملية ذات الصلة', 'Relevant practical experience')}</span><i style="--w:25%"></i></li>
        <li><b class="num">${M.pct(25)}</b><span>${L('جودة الأداء في تقييمات الجهات', 'Quality of performance in organisation evaluations')}</span><i style="--w:25%"></i></li>
        <li><b class="num">${M.pct(5)}</b><span>${L('ملاءمة المستوى', 'Level fit')}</span><i style="--w:5%"></i></li>
      </ul>
      <p>${L('ساعات التطوع والنقاط لا تدخل في الترتيب، وتظهر للاطلاع فقط. كل ترتيب يأتي مع أسبابه، والقرار النهائي دائمًا لفريقكم.', 'Volunteering hours and points are not ranking factors; they appear for context only. Every rank comes with its reasons, and the final decision always stays with your team.')}</p>
    </div>
  </details>`;

  M.portal('company', {
    home: '/c',
    nav: [
      { href: '/c', icon: 'search', label: ['اكتشاف المواهب', 'Talent discovery'] },
      { href: '/c/pools', icon: 'layers', label: ['مجموعات المواهب', 'Talent pools'] },
      { href: '/c/invites', icon: 'send', label: ['الدعوات', 'Invitations'] }
    ]
  });

  M.route('/c', {
    role: 'company', title: ['اكتشاف المواهب', 'Talent discovery'],
    render: () => {
      const st = S();
      return `<div class="page tl-page tl-company">
        <header class="page-head tl-head">
          <div><h1>${L('مواهب أثبتت نفسها في الميدان', 'Talent proven in the field')}</h1>
          <p>${L('ابحث عن الكفاءات عبر خبرات تطوع حقيقية وتقييمات موثّقة من الجهات، لا عبر السير الذاتية وحدها.', 'Find capability through real volunteering experience and verified organisation evaluations, not CVs alone.')}</p></div>
          <dl class="tl-head-stats">
            <div><dt>${L('محفوظة', 'Saved')}</dt><dd class="num">${M.n(st.saved.length)}</dd></div>
            <div><dt>${L('مجموعات', 'Pools')}</dt><dd class="num">${M.n(st.pools.length)}</dd></div>
            <div><dt>${L('دعوات', 'Invites')}</dt><dd class="num">${M.n(st.invites.length)}</dd></div>
          </dl>
        </header>
        <div class="tl-layout">
          <aside class="tl-aside" aria-label="${L('عوامل التصفية', 'Filters')}">${filtersHTML()}</aside>
          <section class="tl-main">${howHTML()}<div class="tl-results">${listHTML()}</div></section>
        </div>
      </div>`;
    },
    mount(root) {
      const box = root.querySelector('.tl-results');
      let t;
      const update = () => {
        clearTimeout(t);
        box.setAttribute('aria-busy', 'true');
        box.innerHTML = M.skeleton(3, 'tl-skel');
        t = setTimeout(() => { box.innerHTML = listHTML(); box.removeAttribute('aria-busy'); if (M.motion && M.motion.enter) M.motion.enter(box, { keepScroll: true }); }, 350);
      };
      const form = root.querySelector('.tl-filters');
      let qT;
      form.addEventListener('input', e => {
        const el = e.target;
        if (el.name === 'q') { F.q = el.value; clearTimeout(qT); qT = setTimeout(update, 250); }
        if (el.name === 'exp') { F.exp = +el.value; root.querySelector('#fExpV').textContent = M.n(F.exp); update(); }
      });
      form.addEventListener('change', e => {
        if (e.target.name === 'spec') { F.spec = e.target.value; update(); }
        if (e.target.name === 'city') { F.city = e.target.value; update(); }
      });
      const find = id => D.person(id);
      const off = M.on(root, {
        skill: el => { const k = el.dataset.id; F.skills = F.skills.includes(k) ? F.skills.filter(x => x !== k) : [...F.skills, k]; el.setAttribute('aria-pressed', F.skills.includes(k)); update(); },
        level: el => { F.level = +el.dataset.id; form.querySelectorAll('[data-act=level]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.id === F.level)); update(); },
        reset: () => { resetF(); M.refresh(); },
        evidence: el => { const p = find(el.dataset.id); U.drawer(p, [{ label: L('أضف إلى مجموعة', 'Add to pool'), kind: 'ghost', onClick: () => { setTimeout(() => addToPool(p), 320); } }, { label: L('دعوة', 'Invite'), onClick: () => { setTimeout(() => invite(p), 320); } }]); },
        invite: el => invite(find(el.dataset.id)),
        pool: el => addToPool(find(el.dataset.id), () => M.refresh()),
        save: el => {
          const id = el.dataset.id, was = isSaved(id);
          M.store.update(s => { s.company.saved = was ? s.company.saved.filter(x => x !== id) : [...s.company.saved, id]; });
          el.setAttribute('aria-pressed', !was);
          el.setAttribute('aria-label', !was ? L('إزالة من المحفوظات', 'Remove from saved') : L('حفظ الملف', 'Save profile'));
          const dd = root.querySelector('.tl-head-stats dd'); if (dd) dd.textContent = M.n(S().saved.length);
          M.toast(was ? L('أُزيل الملف من المحفوظات', 'Removed from saved') : L('حُفظ الملف', 'Profile saved'));
        }
      });
      return () => { off(); clearTimeout(t); clearTimeout(qT); };
    }
  });

  /* ---------- /c/pools ---------- */
  M.route('/c/pools', {
    role: 'company', title: ['مجموعات المواهب', 'Talent pools'],
    render: () => {
      const st = S();
      const poolHTML = pl => `<section class="tl-pool" data-reveal>
        <header class="tl-pool-h">
          <div><h2>${esc(T(pl.name))}</h2><span class="muted">${L(`${M.n(pl.ids.length)} ملفات`, `${pl.ids.length} profiles`)}</span></div>
          <div class="tl-acts">
            <button class="btn btn-ghost btn-sm" data-act="rename" data-id="${pl.id}">${M.icon('edit')}${L('إعادة تسمية', 'Rename')}</button>
            <button class="btn btn-quiet btn-sm" data-act="delpool" data-id="${pl.id}">${M.icon('x')}${L('حذف', 'Delete')}</button>
          </div>
        </header>
        ${pl.ids.length ? `<ul class="rows tl-mini">${pl.ids.map(id => { const p = D.person(id); if (!p) return ''; return `<li>
          ${U.av(p, 'sm')}<div class="tl-mini-t"><b>${esc(T(p.name))}</b><span class="muted">${esc(T(p.spec))} · ${esc(U.levelName(p.level))}</span></div>
          <button class="btn btn-quiet btn-sm" data-act="evidence" data-id="${p.id}">${L('الأدلة', 'Evidence')}</button>
          <button class="btn btn-quiet btn-sm" data-act="invite" data-id="${p.id}">${L('دعوة', 'Invite')}</button>
          <button class="iconbtn" data-act="rm" data-pool="${pl.id}" data-id="${p.id}" aria-label="${L(`إزالة ${T(p.name)}`, `Remove ${T(p.name)}`)}">${M.icon('x')}</button></li>`; }).join('')}</ul>`
          : `<p class="tl-pool-empty">${L('المجموعة فارغة. أضف ملفات من صفحة الاكتشاف.', 'This pool is empty. Add profiles from discovery.')} <a href="#/c">${L('اذهب إلى الاكتشاف', 'Go to discovery')}</a></p>`}
      </section>`;
      return `<div class="page tl-page tl-company">
        <header class="page-head"><div><h1>${L('مجموعات المواهب', 'Talent pools')}</h1><p>${L('نظّم الملفات الواعدة في مجموعات تعود إليها عند فتح برنامج تدريب أو وظيفة.', 'Organise promising profiles into pools to revisit when a programme or role opens.')}</p></div></header>
        <div class="tl-pools-grid">
          <div class="stack">
            <form class="tl-newpool" novalidate data-reveal>
              <div class="field"><label for="poolName">${L('أنشئ مجموعة جديدة', 'Create a new pool')}</label>
                <div class="tl-inline"><input class="input" id="poolName" placeholder="${L('مثال: قادة فعاليات محتملون', 'e.g. Future event leads')}"><button class="btn btn-primary" data-act="create" type="submit">${M.icon('plus')}${L('إنشاء', 'Create')}</button></div>
                <span class="err-msg">${L('اكتب اسمًا للمجموعة.', 'Enter a pool name.')}</span></div>
            </form>
            ${st.pools.length ? st.pools.map(poolHTML).join('') : M.empty({ icon: 'layers', title: L('لا توجد مجموعات بعد', 'No pools yet'), text: L('أنشئ أول مجموعة لتنظيم المواهب.', 'Create your first pool to organise talent.') })}
          </div>
          <aside class="panel tl-saved" data-reveal>
            <div class="panel-h"><h2>${L('الملفات المحفوظة', 'Saved profiles')}</h2><small class="num">${M.n(st.saved.length)}</small></div>
            ${st.saved.length ? `<ul class="rows tl-mini">${st.saved.map(id => { const p = D.person(id); if (!p) return ''; return `<li>${U.av(p, 'sm')}<div class="tl-mini-t"><b>${esc(T(p.name))}</b><span class="muted">${esc(T(p.spec))}</span></div>
              <button class="btn btn-quiet btn-sm" data-act="topool" data-id="${p.id}">${L('إلى مجموعة', 'To pool')}</button>
              <button class="iconbtn" data-act="unsave" data-id="${p.id}" aria-label="${L('إزالة من المحفوظات', 'Remove from saved')}">${M.icon('x')}</button></li>`; }).join('')}</ul>`
              : M.empty({ icon: 'bookmark', title: L('لا محفوظات بعد', 'Nothing saved yet'), text: L('احفظ الملفات اللافتة أثناء الاكتشاف.', 'Save standout profiles while you browse.') })}
          </aside>
        </div>
      </div>`;
    },
    mount(root) {
      const form = root.querySelector('.tl-newpool');
      form.addEventListener('submit', e => {
        e.preventDefault();
        const inp = form.querySelector('#poolName'), name = inp.value.trim();
        if (!name) { inp.closest('.field').classList.add('invalid'); inp.focus(); return; }
        M.store.update(s => { s.company.pools.push({ id: 'p' + uid(), name: { ar: name, en: name }, ids: [] }); });
        M.toast(L(`أُنشئت مجموعة «${name}»`, `Pool “${name}” created`));
        M.refresh();
      });
      const pool = id => S().pools.find(p => p.id === id);
      return M.on(root, {
        rename: el => {
          const pl = pool(el.dataset.id);
          M.modal({
            title: L('إعادة تسمية المجموعة', 'Rename pool'), size: 'sm',
            body: `<div class="field"><label for="rn">${L('الاسم', 'Name')}</label><input class="input" id="rn" value="${esc(T(pl.name))}"><span class="err-msg">${L('الاسم مطلوب.', 'Name is required.')}</span></div>`,
            actions: [{ label: L('إلغاء', 'Cancel'), kind: 'ghost' }, { label: L('حفظ', 'Save'), onClick: (c, w) => { const v = w.querySelector('#rn').value.trim(); if (!v) { w.querySelector('.field').classList.add('invalid'); return false; } M.store.update(s => { s.company.pools.find(p => p.id === pl.id).name = { ar: v, en: v }; }); M.toast(L('حُفظ الاسم', 'Name saved')); M.refresh(); } }]
          });
        },
        delpool: el => {
          const pl = pool(el.dataset.id);
          M.confirm({ title: L('حذف المجموعة؟', 'Delete this pool?'), text: L(`ستُحذف «${T(pl.name)}». تبقى الملفات متاحة في الاكتشاف.`, `“${T(pl.name)}” will be deleted. Profiles stay available in discovery.`), ok: L('احذف', 'Delete'), onOk: () => { M.store.update(s => { s.company.pools = s.company.pools.filter(p => p.id !== pl.id); }); M.toast(L('حُذفت المجموعة', 'Pool deleted')); M.refresh(); } });
        },
        rm: el => { M.store.update(s => { const p = s.company.pools.find(x => x.id === el.dataset.pool); p.ids = p.ids.filter(x => x !== el.dataset.id); }); M.toast(L('أُزيل الملف من المجموعة', 'Removed from pool')); M.refresh(); },
        unsave: el => { M.store.update(s => { s.company.saved = s.company.saved.filter(x => x !== el.dataset.id); }); M.toast(L('أُزيل من المحفوظات', 'Removed from saved')); M.refresh(); },
        topool: el => addToPool(D.person(el.dataset.id), () => M.refresh()),
        evidence: el => U.drawer(D.person(el.dataset.id)),
        invite: el => invite(D.person(el.dataset.id))
      });
    }
  });

  /* ---------- /c/invites ---------- */
  const STATUS = {
    sent: { label: { ar: 'أُرسلت', en: 'Sent' }, cls: 'tag-line', icon: 'send' },
    viewed: { label: { ar: 'شوهدت', en: 'Viewed' }, cls: 'tag-gold', icon: 'eye' },
    accepted: { label: { ar: 'قُبلت', en: 'Accepted' }, cls: 'tag-moss', icon: 'check' }
  };
  // Deterministic sample progression: fresh invites are "sent", older ones advance
  const statusOf = inv => {
    const mins = (Date.now() - inv.date) / 60000;
    if (mins < 1) return 'sent';
    const h = U.seed(inv.id) % 3;
    if (mins < 5) return h === 0 ? 'sent' : 'viewed';
    return ['viewed', 'accepted', 'accepted'][h];
  };

  M.route('/c/invites', {
    role: 'company', title: ['الدعوات', 'Invitations'],
    render: () => {
      const inv = S().invites;
      return `<div class="page tl-page tl-company">
        <header class="page-head"><div><h1>${L('الدعوات المرسلة', 'Sent invitations')}</h1><p>${L('تابع ردود المتطوعين على دعوات التدريب والتوظيف والمقابلات.', 'Follow volunteer responses to training, recruitment and interview invitations.')}</p></div>
          <a class="btn btn-primary" href="#/c">${M.icon('search')}${L('اكتشف مواهب أخرى', 'Discover more talent')}</a></header>
        ${inv.length ? `<ol class="tl-invites">${inv.map(i => {
          const p = D.person(i.person); if (!p) return '';
          const st = STATUS[statusOf(i)];
          return `<li class="tl-inv" data-reveal>
            ${U.av(p)}
            <div class="tl-inv-t"><h3>${esc(T(p.name))} <span class="tag ${st.cls}">${M.icon(st.icon)}${T(st.label)}</span></h3>
              <p class="muted">${T(TYPES[i.type])} · ${new Date(i.date).toLocaleDateString(M.lang() === 'en' ? 'en-GB' : 'ar-SA', { day: 'numeric', month: 'long' })}</p>
              <p class="tl-inv-msg">${esc(i.msg)}</p></div>
            <div class="tl-acts"><button class="btn btn-quiet btn-sm" data-act="evidence" data-id="${p.id}">${L('الأدلة', 'Evidence')}</button>
            <button class="btn btn-ghost btn-sm" data-act="withdraw" data-id="${i.id}">${L('سحب الدعوة', 'Withdraw')}</button></div>
          </li>`; }).join('')}</ol>`
          : M.empty({ icon: 'send', title: L('لم ترسل أي دعوة بعد', 'No invitations yet'), text: L('ادعُ المواهب المناسبة من صفحة الاكتشاف إلى تدريب أو مقابلة أو وظيفة.', 'Invite suitable talent from discovery to training, an interview or a role.'), action: { act: 'discover', label: L('اذهب إلى الاكتشاف', 'Go to discovery') } })}
      </div>`;
    },
    mount(root) {
      return M.on(root, {
        evidence: el => U.drawer(D.person(el.dataset.id)),
        discover: () => M.go('/c'),
        withdraw: el => M.confirm({ title: L('سحب الدعوة؟', 'Withdraw invitation?'), text: L('سيُبلَّغ المتطوع بأن الدعوة لم تعد قائمة.', 'The volunteer will be told the invitation is no longer active.'), ok: L('اسحب', 'Withdraw'), onOk: () => { M.store.update(s => { s.company.invites = s.company.invites.filter(x => x.id !== el.dataset.id); }); M.toast(L('سُحبت الدعوة', 'Invitation withdrawn')); M.refresh(); } })
      });
    }
  });
})();
