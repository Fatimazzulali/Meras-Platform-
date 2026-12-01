/* =========================================================
   MIRAS: Business Partner & Entrepreneur portal (brief §11)
   Collaboration, projects and partnership — not hiring.
   Uses M.talentUI helpers from company.js.
   ========================================================= */
(function () {
  const D = M.data;
  const L = M.L, T = M.T, esc = M.esc;
  const U = M.talentUI;
  const S = () => M.store.get().biz;
  const uid = () => Math.random().toString(36).slice(2, 9);
  const date = d => new Date(d).toLocaleDateString(M.lang() === 'en' ? 'en-GB' : 'ar-SA', { day: 'numeric', month: 'long' });

  const COMMIT = {
    hours: { ar: 'ساعات قليلة', en: 'A few hours' },
    part: { ar: 'دوام جزئي', en: 'Part-time' },
    project: { ar: 'حسب المشروع', en: 'Project-based' }
  };
  const NEEDS = {
    funding: { ar: 'تمويل', en: 'Funding', icon: 'gift' },
    expertise: { ar: 'خبرة', en: 'Expertise', icon: 'spark' },
    venue: { ar: 'مقر أو قاعة', en: 'Venue', icon: 'building' },
    equipment: { ar: 'معدات', en: 'Equipment', icon: 'layers' },
    mentorship: { ar: 'إرشاد', en: 'Mentorship', icon: 'compass' }
  };

  /* Community initiatives looking for business support (fictional) */
  const PROJECTS = [
    { id: 'pr1', org: 'o2', field: 'env', title: { ar: 'حديقة الحي المنتجة', en: 'Neighbourhood food garden' }, desc: { ar: 'تحويل أرض مهملة في حي العوالي إلى حديقة منتجة يديرها شباب الحي.', en: 'Turn an unused plot in Al-Awali into a productive garden run by local youth.' }, needs: ['funding', 'equipment', 'expertise'], goal: 60, reach: { ar: '١٢٠ أسرة', en: '120 families' } },
    { id: 'pr2', org: 'o3', field: 'edu', title: { ar: 'نادي البيانات الطلابي', en: 'Student data club' }, desc: { ar: 'نادٍ أسبوعي يعلّم طلاب الثانوية تحليل البيانات عبر مشاريع من مدينتهم.', en: 'A weekly club teaching high-schoolers data analysis through projects about their city.' }, needs: ['mentorship', 'venue', 'expertise'], goal: 35, reach: { ar: '٨٠ طالبًا', en: '80 students' } },
    { id: 'pr3', org: 'o4', field: 'health', title: { ar: 'عيادة الفحص المتنقلة', en: 'Mobile screening clinic' }, desc: { ar: 'فحوصات مجانية للضغط والسكر في الأحياء البعيدة عن المراكز الصحية.', en: 'Free blood-pressure and diabetes checks in neighbourhoods far from clinics.' }, needs: ['funding', 'equipment'], goal: 72, reach: { ar: '٢٬٠٠٠ مستفيد', en: '2,000 people' } },
    { id: 'pr4', org: 'o6', field: 'community', title: { ar: 'سوق الأسر المنتجة', en: 'Home-makers market' }, desc: { ar: 'سوق شهري يمنح الأسر المنتجة مساحة للبيع والتدريب على التسويق.', en: 'A monthly market giving home-based makers space to sell and learn marketing.' }, needs: ['venue', 'mentorship', 'expertise'], goal: 48, reach: { ar: '٤٠ أسرة', en: '40 families' } },
    { id: 'pr5', org: 'o5', field: 'events', title: { ar: 'ملتقى رواد المدينة', en: 'Madinah founders forum' }, desc: { ar: 'لقاء فصلي يجمع روّاد الأعمال الشباب بخبراء ومستثمرين.', en: 'A quarterly meetup connecting young founders with experts and investors.' }, needs: ['venue', 'funding', 'mentorship'], goal: 20, reach: { ar: '٣٠٠ حاضر', en: '300 attendees' } },
    { id: 'pr6', org: 'o1', field: 'tech', title: { ar: 'منصة متابعة الأثر للجمعيات', en: 'Impact tracker for societies' }, desc: { ar: 'أداة مفتوحة تساعد الجمعيات الصغيرة على قياس أثر برامجها.', en: 'An open tool helping small societies measure programme impact.' }, needs: ['expertise', 'mentorship'], goal: 55, reach: { ar: '٢٥ جمعية', en: '25 societies' } }
  ];
  const proj = id => PROJECTS.find(p => p.id === id);

  const connOf = id => S().connections.find(c => c.person === id);
  const connStatus = c => {
    if (!c) return null;
    const mins = (Date.now() - c.date) / 60000;
    if (mins < 1) return 'pending';
    return U.seed(c.id) % 3 === 0 ? 'pending' : 'connected';
  };
  const CSTAT = {
    pending: { label: { ar: 'بانتظار الرد', en: 'Pending' }, cls: 'tag-gold', icon: 'clock' },
    connected: { label: { ar: 'متصل', en: 'Connected' }, cls: 'tag-moss', icon: 'check' }
  };

  function connect(p, after) {
    const reqs = S().requests.filter(r => r.status === 'open');
    M.modal({
      title: L(`تواصل مع ${T(p.name)}`, `Connect with ${T(p.name)}`),
      body: `<form class="tl-form" novalidate>
        <div class="field"><label for="cProj">${L('المشروع', 'Project')}</label>
          ${reqs.length ? `<select class="select" id="cProj">${reqs.map(r => `<option value="${esc(r.title)}">${esc(r.title)}</option>`).join('')}<option value="">${L('مشروع آخر…', 'Another project…')}</option></select>` : ''}
          <input class="input" id="cProjFree" placeholder="${L('اسم مشروعك أو فكرته', 'Your project name or idea')}" ${reqs.length ? 'hidden' : ''}>
          <span class="err-msg">${L('اكتب اسم المشروع.', 'Name the project.')}</span></div>
        <div class="field"><label for="cMsg">${L('رسالة قصيرة', 'Short message')}</label>
          <textarea class="textarea" id="cMsg" placeholder="${L('ما الذي تبنيه، وكيف يمكن أن تتعاونا؟', 'What are you building, and how could you collaborate?')}"></textarea>
          <span class="err-msg">${L('اكتب رسالة لا تقل عن ٢٠ حرفًا.', 'Write at least 20 characters.')}</span></div>
        <p class="hint">${L('هذا طلب تعاون، وليس عرض توظيف. يقرر المتطوع بنفسه.', 'This is a collaboration request, not a job offer. The volunteer decides.')}</p>
      </form>`,
      onMount: w => {
        const sel = w.querySelector('#cProj'), free = w.querySelector('#cProjFree');
        if (sel) sel.addEventListener('change', () => { free.hidden = !!sel.value; });
      },
      actions: [
        { label: L('إلغاء', 'Cancel'), kind: 'ghost' },
        {
          label: L('أرسل طلب التواصل', 'Send request'), onClick: (c, w) => {
            const sel = w.querySelector('#cProj'), free = w.querySelector('#cProjFree'), msg = w.querySelector('#cMsg');
            const project = (sel && sel.value) || free.value.trim();
            let bad = false;
            free.closest('.field').classList.toggle('invalid', !project); if (!project) bad = true;
            msg.closest('.field').classList.toggle('invalid', msg.value.trim().length < 20); if (msg.value.trim().length < 20) bad = true;
            if (bad) return false;
            M.store.update(s => { s.biz.connections = s.biz.connections.filter(x => x.person !== p.id); s.biz.connections.unshift({ id: uid(), person: p.id, project, msg: msg.value.trim(), date: Date.now() }); });
            M.toast(L(`أُرسل طلب التواصل إلى ${T(p.name)}`, `Request sent to ${T(p.name)}`));
            if (after) after();
          }
        }
      ]
    });
  }

  function personRow(r, i, ctx = '') {
    const p = r.p, c = connOf(p.id), st = connStatus(c);
    return `<li class="tl-row bz-row" data-reveal>
      <span class="tl-rank num">${M.n(i + 1)}</span>
      <div class="tl-who">${U.av(p)}
        <div><h3>${esc(T(p.name))}</h3><p class="muted">${esc(T(p.spec))} · ${M.icon('pin')}${esc(T(D.city(p.city).name))}</p>
        <p class="tl-lvl">${U.dots(p.level)}<span>${esc(U.levelName(p.level))}</span></p></div></div>
      <div class="tl-score">${M.ring(r.score, 64, L(`ملاءمة لمشروعك ${M.pct(r.score)}`, `${M.pct(r.score)} fit for your project`))}<small>${L('ملاءمة لمشروعك', 'Project fit')}</small></div>
      <div class="tl-body">
        <p class="tl-sum">${esc(T(p.summary))}</p>
        <div class="tl-skills">${U.skillPills(p)}</div>
        <details class="tl-why"><summary>${L('لماذا يناسب مشروعك؟', 'Why a fit for your project?')}</summary>
          <ul class="why">${r.reasons.map(x => { const no = /غير موثّق|Not yet|أقل|Below|خارج|Outside/.test(x); return `<li class="${no ? 'no' : ''}">${M.icon(no ? 'info' : 'check')}<span>${esc(x)}</span></li>`; }).join('')}</ul></details>
        <div class="tl-acts">
          ${st ? `<span class="tag ${CSTAT[st].cls}">${M.icon(CSTAT[st].icon)}${T(CSTAT[st].label)}</span>` : `<button class="btn btn-primary btn-sm" data-act="connect" data-id="${p.id}"${ctx}>${M.icon('handshake')}${L('اطلب التعاون', 'Propose collaboration')}</button>`}
          <button class="btn btn-ghost btn-sm" data-act="profile" data-id="${p.id}">${M.icon('eye')}${L('الملف', 'Profile')}</button>
        </div>
      </div>
    </li>`;
  }

  M.portal('business', {
    home: '/b',
    nav: [
      { href: '/b', icon: 'handshake', label: ['المتعاونون', 'Collaborators'] },
      { href: '/b/requests', icon: 'file', label: ['طلبات التعاون', 'Collaboration requests'] },
      { href: '/b/projects', icon: 'leaf', label: ['مشاريع المجتمع', 'Community projects'] },
      { href: '/b/connections', icon: 'link', label: ['تواصلاتي', 'My connections'] }
    ]
  });

  const profile = id => { const p = D.person(id); U.drawer(p, connOf(id) ? [] : [{ label: L('اطلب التعاون', 'Propose collaboration'), onClick: () => { setTimeout(() => connect(p, () => M.refresh()), 320); } }]); };

  /* ---------- /b Discover collaborators ---------- */
  const B = { q: '', skills: [] };
  const findList = () => M.ai.rankTalent(D.talent.filter(p => U.matchesText(p, B.q) && (!B.skills.length || B.skills.some(k => p.skills[k]))), { skills: B.skills });
  const bList = () => {
    const rs = findList();
    if (!rs.length) return M.empty({ icon: 'handshake', title: L('لا يوجد متعاونون بهذه المهارات بعد', 'No collaborators with these skills yet'), text: L('جرّب مهارة أقرب، أو انشر طلب تعاون ليصل إلى المهتمين.', 'Try a nearby skill, or publish a collaboration request.'), action: { act: 'reset', label: L('امسح البحث', 'Clear search') } });
    return `<p class="tl-count" aria-live="polite">${L(`${M.n(rs.length)} أشخاص بخبرات قد تفيد مشروعك`, `${rs.length} people whose expertise could help your project`)}</p><ol class="tl-list">${rs.map((r, i) => personRow(r, i)).join('')}</ol>`;
  };

  M.route('/b', {
    role: 'business', title: ['المتعاونون', 'Collaborators'],
    render: () => `<div class="page tl-page tl-biz">
      <header class="page-head bz-head">
        <div><h1>${L('ابحث عن شركاء لفكرتك', 'Find partners for your idea')}</h1>
        <p>${L('أشخاص بخبرات موثّقة من العمل التطوعي، مستعدون للتعاون في مشاريع لها أثر. ابدأ بما يحتاجه مشروعك.', 'People with expertise verified through volunteering, open to collaborating on projects with impact. Start with what your project needs.')}</p></div>
        <a class="btn btn-primary" href="#/b/requests">${M.icon('plus')}${L('انشر طلب تعاون', 'Publish a request')}</a>
      </header>
      <form class="bz-find" role="search" onsubmit="return false" data-reveal>
        <label class="tl-search bz-search">${M.icon('search')}<input class="input" type="search" name="q" value="${esc(B.q)}" placeholder="${L('ما الخبرة التي يحتاجها مشروعك؟ مثال: تصميم، بيانات، فعاليات', 'What expertise does your project need? e.g. design, data, events')}" aria-label="${L('ابحث عن خبرة', 'Search expertise')}"></label>
        <div class="chips">${Object.keys(D.skills).map(k => `<button type="button" class="chip" data-act="skill" data-id="${k}" aria-pressed="${B.skills.includes(k)}">${esc(T(D.skill(k)))}</button>`).join('')}</div>
      </form>
      <div class="bz-results">${bList()}</div>
    </div>`,
    mount(root) {
      const box = root.querySelector('.bz-results');
      let t, qT;
      const update = () => { clearTimeout(t); box.innerHTML = M.skeleton(3, 'tl-skel'); t = setTimeout(() => { box.innerHTML = bList(); if (M.motion && M.motion.enter) M.motion.enter(box, { keepScroll: true }); }, 350); };
      root.querySelector('.bz-find').addEventListener('input', e => { if (e.target.name === 'q') { B.q = e.target.value; clearTimeout(qT); qT = setTimeout(update, 250); } });
      const off = M.on(root, {
        skill: el => { const k = el.dataset.id; B.skills = B.skills.includes(k) ? B.skills.filter(x => x !== k) : [...B.skills, k]; el.setAttribute('aria-pressed', B.skills.includes(k)); update(); },
        reset: () => { B.q = ''; B.skills = []; M.refresh(); },
        connect: el => connect(D.person(el.dataset.id), () => M.refresh()),
        profile: el => profile(el.dataset.id)
      });
      return () => { off(); clearTimeout(t); clearTimeout(qT); };
    }
  });

  /* ---------- /b/requests ---------- */
  let justPublished = null;
  const openSugg = new Set();
  const suggFor = r => M.ai.rankTalent(D.talent, { skills: r.skills, city: r.city === 'remote' ? '' : r.city }).slice(0, 3);
  const suggHTML = r => `<div class="bz-sugg"><h4>${M.icon('spark')}${L('أشخاص قد يناسبون هذا الطلب', 'People who may fit this request')}</h4><ol class="tl-list">${suggFor(r).map((x, i) => personRow(x, i)).join('')}</ol></div>`;

  M.route('/b/requests', {
    role: 'business', title: ['طلبات التعاون', 'Collaboration requests'],
    render: () => {
      const reqs = S().requests;
      return `<div class="page tl-page tl-biz">
        <header class="page-head"><div><h1>${L('طلبات التعاون', 'Collaboration requests')}</h1><p>${L('صف ما تبنيه وما تحتاجه، ونقترح عليك أشخاصًا بخبرات موثّقة مناسبة.', 'Describe what you are building and what you need; we suggest people with fitting verified expertise.')}</p></div></header>
        <div class="bz-req-grid">
          <form class="panel bz-form" novalidate data-reveal>
            <h2 class="bz-form-t">${L('طلب جديد', 'New request')}</h2>
            <div class="field"><label for="rTitle">${L('عنوان الطلب', 'Request title')}</label><input class="input" id="rTitle" name="title" placeholder="${L('مثال: نحتاج مصممًا لهوية متجر مجتمعي', 'e.g. Designer for a community shop identity')}"><span class="err-msg">${L('اكتب عنوانًا واضحًا (٨ أحرف على الأقل).', 'Write a clear title (8+ characters).')}</span></div>
            <div class="field"><label for="rField">${L('مجال المشروع', 'Project field')}</label><select class="select" id="rField" name="field">${D.fields.map(f => `<option value="${f.id}">${esc(T(f.name))}</option>`).join('')}</select></div>
            <fieldset class="field"><legend class="lbl">${L('المهارات المطلوبة', 'Skills needed')}</legend><div class="chips" id="rSkills">${Object.keys(D.skills).map(k => `<button type="button" class="chip" data-act="rskill" data-id="${k}" aria-pressed="false">${esc(T(D.skill(k)))}</button>`).join('')}</div><span class="err-msg">${L('اختر مهارة واحدة على الأقل.', 'Pick at least one skill.')}</span></fieldset>
            <fieldset class="field"><legend class="lbl">${L('حجم الالتزام', 'Commitment')}</legend><div class="tl-radio tl-radio-row">${Object.entries(COMMIT).map(([k, v], i) => `<label class="check"><input type="radio" name="commit" value="${k}" ${i === 0 ? 'checked' : ''}><span>${T(v)}</span></label>`).join('')}</div></fieldset>
            <div class="field"><label for="rCity">${L('المدينة', 'City')}</label><select class="select" id="rCity" name="city">${D.cities.map(c => `<option value="${c.id}">${esc(T(c.name))}</option>`).join('')}</select></div>
            <div class="field"><label for="rDesc">${L('الوصف', 'Description')}</label><textarea class="textarea" id="rDesc" name="desc" placeholder="${L('ما المشروع؟ وما الدور المتوقع من المتعاون؟', 'What is the project, and what role do you expect?')}"></textarea><span class="err-msg">${L('اكتب وصفًا لا يقل عن ٣٠ حرفًا.', 'Write at least 30 characters.')}</span></div>
            <button class="btn btn-primary btn-block" type="submit">${M.icon('send')}${L('انشر الطلب', 'Publish request')}</button>
          </form>
          <section class="bz-reqs">
            <h2 class="bz-sec-t">${L('طلباتي', 'My requests')} <small class="num">${M.n(reqs.length)}</small></h2>
            ${reqs.length ? `<ul class="bz-req-list">${reqs.map(r => `<li class="bz-req ${r.status}" data-reveal>
              <div class="bz-req-top">
                <div><h3>${esc(r.title)}</h3><p class="muted">${esc(T(D.field(r.field).name))} · ${T(COMMIT[r.commit])} · ${esc(T(D.city(r.city).name))} · ${date(r.date)}</p></div>
                <span class="tag ${r.status === 'open' ? 'tag-moss' : 'tag-line'}">${r.status === 'open' ? L('مفتوح', 'Open') : L('مغلق', 'Closed')}</span>
              </div>
              <p class="bz-req-d">${esc(r.desc)}</p>
              <div class="chips">${r.skills.map(k => `<span class="tag">${esc(T(D.skill(k)))}</span>`).join('')}</div>
              <div class="tl-acts">
                <button class="btn btn-ghost btn-sm" data-act="sugg" data-id="${r.id}" aria-expanded="${openSugg.has(r.id) || justPublished === r.id}">${M.icon('spark')}${openSugg.has(r.id) || justPublished === r.id ? L('أخفِ المقترحين', 'Hide suggestions') : L('اعرض المقترحين', 'Show suggestions')}</button>
                <button class="btn btn-quiet btn-sm" data-act="toggle" data-id="${r.id}">${r.status === 'open' ? L('أغلق الطلب', 'Close request') : L('أعد فتحه', 'Reopen')}</button>
              </div>
              ${openSugg.has(r.id) || justPublished === r.id ? suggHTML(r) : ''}
            </li>`).join('')}</ul>`
              : M.empty({ icon: 'file', title: L('لم تنشر طلبات بعد', 'No requests yet'), text: L('انشر أول طلب تعاون، ونقترح عليك أشخاصًا مناسبين فورًا.', 'Publish your first request and get suggested people instantly.') })}
          </section>
        </div>
      </div>`;
    },
    mount(root) {
      if (justPublished) { openSugg.add(justPublished); justPublished = null; }
      const form = root.querySelector('.bz-form');
      const picked = new Set();
      form.addEventListener('submit', e => {
        e.preventDefault();
        const v = n => form.querySelector(`[name=${n}]`);
        const title = v('title').value.trim(), desc = v('desc').value.trim();
        const checks = [[v('title'), title.length >= 8], [v('desc'), desc.length >= 30], [form.querySelector('#rSkills'), picked.size > 0]];
        checks.forEach(([el, ok]) => el.closest('.field').classList.toggle('invalid', !ok));
        const bad = checks.find(c => !c[1]);
        if (bad) { (bad[0].querySelector ? bad[0].querySelector('button') || bad[0] : bad[0]).focus(); return; }
        const r = { id: uid(), title, field: v('field').value, skills: [...picked], commit: form.querySelector('input[name=commit]:checked').value, city: v('city').value, desc, status: 'open', date: Date.now() };
        M.store.update(s => { s.biz.requests.unshift(r); });
        justPublished = r.id;
        M.toast(L('نُشر طلبك، وهذه اقتراحات أولية', 'Request published; here are first suggestions'));
        M.refresh();
        setTimeout(() => { const el = document.querySelector('.bz-sugg'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80);
      });
      return M.on(root, {
        rskill: el => { const k = el.dataset.id; picked.has(k) ? picked.delete(k) : picked.add(k); el.setAttribute('aria-pressed', picked.has(k)); },
        sugg: el => { const id = el.dataset.id; openSugg.has(id) ? openSugg.delete(id) : openSugg.add(id); M.refresh(); },
        toggle: el => { M.store.update(s => { const r = s.biz.requests.find(x => x.id === el.dataset.id); r.status = r.status === 'open' ? 'closed' : 'open'; }); M.toast(L('حُدّثت حالة الطلب', 'Request status updated')); M.refresh(); },
        connect: el => connect(D.person(el.dataset.id), () => M.refresh()),
        profile: el => profile(el.dataset.id)
      });
    }
  });

  /* ---------- /b/projects ---------- */
  const offered = id => S().supported.filter(x => x.project === id);
  M.route('/b/projects', {
    role: 'business', title: ['مشاريع المجتمع', 'Community projects'],
    render: () => `<div class="page tl-page tl-biz">
      <header class="page-head"><div><h1>${L('ادعم مشروعًا في مجتمعك', 'Back a project in your community')}</h1><p>${L('مبادرات تقودها جهات موثّقة وتحتاج شريكًا: تمويلًا أو خبرة أو مقرًا أو معدات أو إرشادًا.', 'Initiatives led by verified organisations that need a partner: funding, expertise, a venue, equipment or mentorship.')}</p></div></header>
      <ol class="bz-projects">${PROJECTS.map((p, i) => {
        const org = D.org(p.org), f = D.field(p.field), mine = offered(p.id);
        return `<li class="bz-proj" style="--fc:${f.color}" data-reveal>
          <div class="bz-proj-idx num">${M.n(i + 1)}</div>
          <div class="bz-proj-main">
            <p class="bz-proj-meta"><span class="tag" style="background:color-mix(in srgb, ${f.color} 14%, transparent);color:${f.color}">${M.icon(f.icon)}${esc(T(f.name))}</span><span class="muted">${M.icon('shield')}${esc(T(org.name))}</span></p>
            <h3>${esc(T(p.title))}</h3>
            <p class="muted">${esc(T(p.desc))}</p>
            <div class="bz-needs">${p.needs.map(n => `<span class="tag tag-line">${M.icon(NEEDS[n].icon)}${M.L(NEEDS[n].ar, NEEDS[n].en)}</span>`).join('')}</div>
          </div>
          <div class="bz-proj-side">
            <div class="bz-goal"><span>${L('اكتمال الاحتياج', 'Needs met')}</span><b class="num">${M.pct(p.goal)}</b></div>
            ${M.meter(p.goal, 'sage')}
            <p class="hint">${L('الأثر المتوقع:', 'Expected reach:')} ${esc(T(p.reach))}</p>
            ${mine.length ? `<p class="bz-mine">${M.icon('check')}${L('قدّمت:', 'You offered:')} ${mine.map(m => m.type === 'partnership' ? L('شراكة', 'Partnership') : M.L(NEEDS[m.type].ar, NEEDS[m.type].en)).join('، ')}</p>` : ''}
            <div class="tl-acts">
              <button class="btn btn-primary btn-sm" data-act="support" data-id="${p.id}">${M.icon('gift')}${L('قدّم دعمًا', 'Offer support')}</button>
              <button class="btn btn-ghost btn-sm" data-act="partner" data-id="${p.id}">${M.icon('handshake')}${L('ابنِ شراكة', 'Build a partnership')}</button>
            </div>
          </div>
        </li>`; }).join('')}</ol>
    </div>`,
    mount(root) {
      return M.on(root, {
        support: el => {
          const p = proj(el.dataset.id);
          M.modal({
            title: L(`دعم «${T(p.title)}»`, `Support “${T(p.title)}”`),
            body: `<form class="tl-form" novalidate>
              <fieldset class="field"><legend class="lbl">${L('نوع الدعم', 'Type of support')}</legend><div class="tl-radio">${p.needs.map((n, i) => `<label class="check"><input type="radio" name="t" value="${n}" ${i === 0 ? 'checked' : ''}><span>${M.L(NEEDS[n].ar, NEEDS[n].en)}</span></label>`).join('')}</div></fieldset>
              <div class="field"><label for="sNote">${L('تفاصيل عرضك', 'Details of your offer')}</label><textarea class="textarea" id="sNote" placeholder="${L('مثال: نوفّر قاعة لـ ٤٠ شخصًا مرة شهريًا', 'e.g. A room for 40 people once a month')}"></textarea><span class="err-msg">${L('صف عرضك في ١٥ حرفًا على الأقل.', 'Describe your offer in at least 15 characters.')}</span></div>
              <p class="hint">${L('تراجع الجهة عرضك وتتواصل معك لتأكيده.', 'The organisation reviews your offer and contacts you to confirm.')}</p></form>`,
            actions: [{ label: L('إلغاء', 'Cancel'), kind: 'ghost' }, {
              label: L('أرسل العرض', 'Send offer'), onClick: (c, w) => {
                const note = w.querySelector('#sNote');
                if (note.value.trim().length < 15) { note.closest('.field').classList.add('invalid'); note.focus(); return false; }
                M.store.update(s => { s.biz.supported.push({ id: uid(), project: p.id, type: w.querySelector('input[name=t]:checked').value, note: note.value.trim(), date: Date.now() }); });
                M.toast(L(`أُرسل عرضك إلى ${T(D.org(p.org).name)}`, `Offer sent to ${T(D.org(p.org).name)}`));
                M.refresh();
              }
            }]
          });
        },
        partner: el => {
          const p = proj(el.dataset.id);
          M.modal({
            title: L('اقتراح شراكة', 'Propose a partnership'),
            body: `<p class="mtext">${L(`شراكة طويلة مع ${T(D.org(p.org).name)} حول «${T(p.title)}».`, `A longer partnership with ${T(D.org(p.org).name)} around “${T(p.title)}”.`)}</p>
            <form class="tl-form" novalidate style="margin-top:14px">
              <div class="field"><label for="pDur">${L('مدة الشراكة', 'Duration')}</label><select class="select" id="pDur"><option>${L('٣ أشهر', '3 months')}</option><option>${L('٦ أشهر', '6 months')}</option><option>${L('سنة', '1 year')}</option></select></div>
              <div class="field"><label for="pScope">${L('ما الذي تقترحه؟', 'What do you propose?')}</label><textarea class="textarea" id="pScope"></textarea><span class="err-msg">${L('صف مقترحك في ٢٠ حرفًا على الأقل.', 'Describe your proposal in at least 20 characters.')}</span></div></form>`,
            actions: [{ label: L('إلغاء', 'Cancel'), kind: 'ghost' }, {
              label: L('أرسل المقترح', 'Send proposal'), onClick: (c, w) => {
                const sc = w.querySelector('#pScope');
                if (sc.value.trim().length < 20) { sc.closest('.field').classList.add('invalid'); sc.focus(); return false; }
                M.store.update(s => { s.biz.supported.push({ id: uid(), project: p.id, type: 'partnership', note: sc.value.trim(), duration: w.querySelector('#pDur').value, date: Date.now() }); });
                M.toast(L('أُرسل مقترح الشراكة، وستتواصل معك الجهة', 'Partnership proposal sent; the organisation will reach out'));
                M.refresh();
              }
            }]
          });
        }
      });
    }
  });

  /* ---------- /b/connections ---------- */
  M.route('/b/connections', {
    role: 'business', title: ['تواصلاتي', 'My connections'],
    render: () => {
      const cs = S().connections;
      return `<div class="page tl-page tl-biz">
        <header class="page-head"><div><h1>${L('تواصلاتي', 'My connections')}</h1><p>${L('طلبات التعاون التي أرسلتها، وحالة كل منها.', 'Collaboration requests you have sent, and where each stands.')}</p></div>
          <a class="btn btn-primary" href="#/b">${M.icon('search')}${L('ابحث عن متعاونين', 'Find collaborators')}</a></header>
        ${cs.length ? `<ul class="tl-invites">${cs.map(c => {
          const p = D.person(c.person); if (!p) return '';
          const st = CSTAT[connStatus(c)];
          return `<li class="tl-inv" data-reveal>${U.av(p)}
            <div class="tl-inv-t"><h3>${esc(T(p.name))} <span class="tag ${st.cls}">${M.icon(st.icon)}${T(st.label)}</span></h3>
              <p class="muted">${L('المشروع:', 'Project:')} ${esc(c.project)} · ${date(c.date)}</p>
              <p class="tl-inv-msg">${esc(c.msg)}</p></div>
            <div class="tl-acts">
              <button class="btn btn-ghost btn-sm" data-act="msg" data-id="${c.id}" ${connStatus(c) !== 'connected' ? 'disabled title="' + L('متاح بعد قبول الطلب', 'Available once accepted') + '"' : ''}>${M.icon('send')}${L('راسله', 'Message')}</button>
              <button class="btn btn-quiet btn-sm" data-act="profile" data-id="${p.id}">${L('الملف', 'Profile')}</button>
              <button class="btn btn-quiet btn-sm" data-act="remove" data-id="${c.id}">${L('إزالة', 'Remove')}</button></div>
          </li>`; }).join('')}</ul>`
          : M.empty({ icon: 'link', title: L('لا تواصلات بعد', 'No connections yet'), text: L('ابحث عن أشخاص بخبرات تحتاجها واطلب التعاون معهم.', 'Find people with the expertise you need and propose a collaboration.'), action: { act: 'find', label: L('ابحث عن متعاونين', 'Find collaborators') } })}
      </div>`;
    },
    mount(root) {
      return M.on(root, {
        find: () => M.go('/b'),
        profile: el => U.drawer(D.person(el.dataset.id)),
        msg: el => {
          const c = S().connections.find(x => x.id === el.dataset.id), p = D.person(c.person);
          M.modal({
            title: L(`رسالة إلى ${T(p.name)}`, `Message ${T(p.name)}`), size: 'sm',
            body: `<div class="field"><label for="mm">${L('الرسالة', 'Message')}</label><textarea class="textarea" id="mm"></textarea><span class="err-msg">${L('اكتب رسالتك.', 'Write your message.')}</span></div>`,
            actions: [{ label: L('إلغاء', 'Cancel'), kind: 'ghost' }, { label: L('أرسل', 'Send'), onClick: (x, w) => { const t = w.querySelector('#mm'); if (!t.value.trim()) { t.closest('.field').classList.add('invalid'); return false; } M.toast(L('أُرسلت رسالتك', 'Message sent')); } }]
          });
        },
        remove: el => M.confirm({ title: L('إزالة التواصل؟', 'Remove connection?'), text: L('سيُحذف الطلب من قائمتك.', 'The request will be removed from your list.'), ok: L('أزل', 'Remove'), onOk: () => { M.store.update(s => { s.biz.connections = s.biz.connections.filter(x => x.id !== el.dataset.id); }); M.toast(L('أُزيل التواصل', 'Connection removed')); M.refresh(); } })
      });
    }
  });
})();
