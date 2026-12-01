/* =========================================================
   MIRAS — Organization portal (جهة / جمعية)
   Routes: /o, /o/new, /o/apps, /o/teams, /o/evaluate
   State: s.org = { opps, invites, apps, teams, evals, saved }
   ========================================================= */
(function () {
  const D = M.data, L = (a, e) => M.L(a, e);
  const S = () => M.store.get();
  const ORG_ID = 'o1';

  const orgName = () => {
    const u = S().user || {};
    if (u.name) return M.T(u.name);
    if (u.org && D.org(u.org)) return M.T(D.org(u.org).name);
    return L('جمعية أثر للتنمية', 'Athar Development Society');
  };
  const orgId = () => { const u = S().user || {}; return (u.org && D.org(u.org)) ? u.org : ORG_ID; };

  /* ---------- Derived data ---------- */
  const myOpps = () => D.opps.filter(o => o.org === orgId()).concat((S().org.opps || []).filter(o => o.org === orgId() || !o.org));
  const oppTitle = o => M.T(o.title);

  // Deterministic sample applications: 3–4 applicants per opportunity
  const WHEN = [['اليوم', 'Today'], ['أمس', 'Yesterday'], ['قبل يومين', '2 days ago'], ['قبل ٣ أيام', '3 days ago'], ['قبل أسبوع', '1 week ago']];
  function applications() {
    const out = [];
    myOpps().forEach((o, i) => {
      const n = o.invited && o.invited.length ? 0 : (i % 2 ? 3 : 4);
      const ids = new Set();
      for (let k = 0; k < n; k++) ids.add(D.talent[(i * 3 + k * 2 + 1) % D.talent.length].id);
      (o.invited || []).forEach(id => ids.add(id));
      [...ids].forEach((tid, k) => {
        const id = o.id + '-' + tid;
        out.push({ id, opp: o, p: D.person(tid), when: WHEN[(i + k) % WHEN.length], invited: (o.invited || []).includes(tid), status: S().org.apps[id] || 'new' });
      });
    });
    return out;
  }
  const scoreFor = (p, o) => M.ai.rankTalent([p], { skills: o.skills || [], level: o.level || 0, city: o.mode === 'remote' ? '' : o.city })[0];

  const STATUS = {
    new: { t: ['جديد', 'New'], k: 'tag-line' },
    shortlisted: { t: ['في القائمة المختصرة', 'Shortlisted'], k: 'tag-gold' },
    accepted: { t: ['مقبول', 'Accepted'], k: 'tag-moss' },
    declined: { t: ['معتذر عنه', 'Declined'], k: 'tag-clay' }
  };
  const statusTag = st => M.tag(M.T(STATUS[st].t), STATUS[st].k);

  const ROLES = [
    { id: 'lead', t: ['قائد الفريق', 'Team lead'] },
    { id: 'analyst', t: ['محلل', 'Analyst'] },
    { id: 'coord', t: ['منسّق', 'Coordinator'] },
    { id: 'field', t: ['متطوع ميداني', 'Field volunteer'] },
    { id: 'mentor', t: ['مرشد', 'Mentor'] }
  ];
  const roleName = id => M.T((ROLES.find(r => r.id === id) || ROLES[3]).t);

  const levelName = l => M.T(D.level(l).name);
  const skillTags = (p, only) => Object.entries(M.ai.verifiedSkills(p)).filter(([k]) => !only || only.includes(k))
    .map(([k, v]) => `<span class="tag ${only ? 'tag-moss' : 'tag-line'}">${M.icon('shield')}${M.T(D.skill(k))}<i class="o-lv" aria-label="${L('المستوى', 'level')} ${v}">${'•'.repeat(v)}</i></span>`).join('');

  // Synthetic but deterministic experience history for a person
  function experiencesFor(p) {
    const idx = D.talent.indexOf(p);
    const sk = Object.keys(M.ai.verifiedSkills(p));
    return Array.from({ length: Math.min(p.exp, 4) }, (_, k) => {
      const org = D.orgs[(idx + k + 1) % D.orgs.length];
      const s = sk[k % sk.length];
      return {
        org, skill: s,
        when: [['نوفمبر ٢٠٢٦', 'Nov 2026'], ['سبتمبر ٢٠٢٦', 'Sep 2026'], ['يونيو ٢٠٢٦', 'Jun 2026'], ['مارس ٢٠٢٦', 'Mar 2026']][k],
        rating: Math.max(4, Math.min(5, Math.round((p.rating + (k % 2 ? -0.3 : 0.2)) * 10) / 10))
      };
    });
  }

  /* ---------- Profile drawer ---------- */
  function openProfile(p, focus) {
    const st = S().org;
    const saved = st.saved.includes(p.id), invited = st.invites.includes(p.id);
    const ev = st.evals[p.id];
    const body = `
      <div class="o-prof">
        <div class="o-prof-h">${M.avatar(p.name, p.color, 'lg')}
          <div><b class="o-prof-n">${M.esc(M.T(p.name))}</b>
          <span class="muted">${M.esc(M.T(p.spec))} · ${M.T(D.city(p.city).name)}</span>
          <span class="o-prof-tags">${M.tag(levelName(p.level), 'tag-forest')}${M.tag(M.icon('star') + M.n(p.rating), 'tag-gold')}</span></div>
        </div>
        <p class="o-prof-sum">${M.esc(M.T(p.summary))}</p>
        <h3 class="o-h3">${L('المهارات الموثّقة', 'Verified skills')}</h3>
        <ul class="o-skillbars">${Object.entries(M.ai.verifiedSkills(p)).map(([k, v]) => `<li><span>${M.T(D.skill(k))}</span>${M.meter(v / 3 * 100)}<small>${[L('أساسي', 'Basic'), L('متوسط', 'Intermediate'), L('متقدم', 'Advanced')][v - 1]}</small></li>`).join('')}</ul>
        <h3 class="o-h3" id="o-exp">${L('سجل الخبرة والتقييمات', 'Experience & evaluations')}</h3>
        <ol class="o-exp">${experiencesFor(p).map(x => `<li><b>${M.T(D.skill(x.skill))}</b><span>${M.T(x.org.name)} · ${M.T(x.when)}</span><em>${M.icon('star')}${M.n(x.rating)}</em></li>`).join('')}</ol>
        ${ev ? `<div class="lockbox ok">${M.icon('check')} ${L('قيّمته جهتكم', 'Evaluated by your organisation')}: ${M.esc(ev.text.slice(0, 140))}${ev.text.length > 140 ? '…' : ''}</div>` : ''}
        <dl class="kv o-kv">
          <dt>${L('تجارب موثّقة', 'Verified experiences')}</dt><dd>${M.n(p.exp)}</dd>
          <dt>${L('عدد التقييمات', 'Evaluations')}</dt><dd>${M.n(p.evals)}</dd>
          <dt>${L('ساعات التطوع', 'Volunteer hours')}</dt><dd>${M.n(p.hours)}</dd>
          <dt>${L('النقاط', 'Points')}</dt><dd>${M.n(p.points)}</dd>
        </dl>
        <p class="hint">${M.icon('info')} ${L('الساعات والنقاط للاطلاع فقط ولا تدخل في ترتيب الترشيح؛ الترتيب مبني على الكفاءة الموثّقة والخبرة وجودة الأداء.', 'Hours and points are shown for context only and do not affect ranking; ranking is based on verified competence, experience and quality of performance.')}</p>
      </div>`;
    M.modal({
      drawer: true, title: L('الملف الموثّق', 'Verified profile'), body,
      actions: [
        { label: saved ? L('إزالة من المحفوظين', 'Unsave') : L('حفظ المرشح', 'Save candidate'), kind: 'ghost', onClick: () => { toggleSave(p.id); } },
        { label: invited ? L('مدعو مسبقًا', 'Already invited') : L('دعوة للفرصة', 'Invite'), onClick: () => { if (!invited) toggleInvite(p.id, true); } }
      ],
      onMount: w => { if (focus === 'exp') { const t = w.querySelector('#o-exp'); if (t) setTimeout(() => t.scrollIntoView({ behavior: 'smooth', block: 'start' }), 250); } }
    });
  }
  function toggleSave(id) {
    let on;
    M.store.update(s => { const i = s.org.saved.indexOf(id); on = i < 0; on ? s.org.saved.push(id) : s.org.saved.splice(i, 1); });
    M.toast(on ? L('حُفظ المرشح في قائمتك.', 'Candidate saved.') : L('أُزيل المرشح من المحفوظين.', 'Removed from saved.'));
    document.dispatchEvent(new CustomEvent('o:changed'));
  }
  function toggleInvite(id, force) {
    let on;
    M.store.update(s => { const i = s.org.invites.indexOf(id); on = force ? true : i < 0; if (on && i < 0) s.org.invites.push(id); if (!on && i >= 0) s.org.invites.splice(i, 1); });
    const p = D.person(id);
    M.toast(on ? L(`أُضيف ${M.T(p.name)} إلى قائمة الدعوات لهذه الفرصة.`, `${M.T(p.name)} added to this opportunity's invitations.`) : L('أُلغيت الدعوة.', 'Invitation removed.'));
    document.dispatchEvent(new CustomEvent('o:changed'));
  }

  /* ---------- Shared head ---------- */
  const head = (title, sub, action = '') => `<div class="page-head" data-reveal><div><span class="o-org">${M.icon('building')}${M.esc(orgName())}${M.tag(M.icon('shield') + L('جهة موثّقة', 'Verified organisation'), 'tag-moss')}</span><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${action}</div>`;

  /* =========================================================
     Dashboard
     ========================================================= */
  M.portal('organization', {
    home: '/o',
    nav: [
      { href: '/o', icon: 'home', label: ['لوحة الجهة', 'Dashboard'] },
      { href: '/o/new', icon: 'plus', label: ['فرصة جديدة', 'New opportunity'] },
      { href: '/o/apps', icon: 'users', label: ['الطلبات', 'Applications'] },
      { href: '/o/teams', icon: 'layers', label: ['الفرق', 'Teams'] },
      { href: '/o/evaluate', icon: 'star', label: ['تقييم الأداء', 'Evaluate'] }
    ]
  });

  M.route('/o', {
    role: 'organization', title: ['لوحة الجهة', 'Organization dashboard'],
    render() {
      const opps = myOpps(), apps = applications(), st = S().org;
      const pending = apps.filter(a => a.status === 'new').length;
      const inTeams = new Set(st.teams.flatMap(t => t.members.map(m => m.id))).size;
      const evals = Object.values(st.evals);
      const avg = evals.length ? evals.reduce((a, e) => a + e.avg, 0) / evals.length : 4.7;
      const recent = apps.slice(0, 5);
      return `<div class="page o-page">
        ${head(L('مرحبًا بكم في لوحة الجهة', 'Welcome to your dashboard'), L('أنشئوا الفرص، واكتشفوا المتطوعين المناسبين بمهارات موثّقة، وقيّموا أداءهم ليصبح جزءًا من سجلّهم.', 'Create opportunities, find volunteers with verified skills, and evaluate their work so it becomes part of their record.'),
          `<a class="btn btn-primary btn-lg" href="#/o/new">${M.icon('plus')}${L('أنشئ فرصة', 'Create opportunity')}</a>`)}
        <section class="o-kpis" data-reveal aria-label="${L('أرقام رئيسية', 'Key numbers')}">
          <a href="#/o" class="stat"><b data-count>${M.n(opps.length)}</b><span>${L('فرص نشطة', 'Active opportunities')}</span></a>
          <a href="#/o/apps" class="stat"><b data-count>${M.n(pending)}</b><span>${L('طلبات بانتظار المراجعة', 'Applications awaiting review')}</span></a>
          <a href="#/o/teams" class="stat"><b data-count>${M.n(inTeams)}</b><span>${L('متطوعون في الفرق', 'Volunteers in teams')}</span></a>
          <a href="#/o/evaluate" class="stat"><b>${M.n(Math.round(avg * 10) / 10)}</b><span>${L('متوسط تقييم المتطوعين', 'Average volunteer rating')}${evals.length ? '' : ' · ' + L('تقديري', 'baseline')}</span></a>
        </section>
        <div class="grid-2 o-dash">
          <section class="panel" data-reveal>
            <div class="panel-h"><h2>${L('الفرص النشطة', 'Active opportunities')}</h2><small>${M.n(opps.length)}</small></div>
            ${opps.length ? `<ul class="rows o-opps">${opps.map(o => {
              const n = apps.filter(a => a.opp.id === o.id).length, acc = apps.filter(a => a.opp.id === o.id && a.status === 'accepted').length;
              const fill = Math.min(100, acc / (o.total || 1) * 100);
              return `<li>
                <div class="o-opp-t"><b>${M.esc(oppTitle(o))}</b>
                  <span class="o-opp-meta">${M.T(D.field(o.field).name)} · ${M.T(D.city(o.city).name)} · ${M.T(o.dateTxt)}</span></div>
                <div class="o-opp-tags">${o.exclusive ? M.tag(M.icon('lock') + L('حصرية', 'Exclusive'), 'tag-gold') : ''}${o.public === false ? M.tag(L('دعوات مستهدفة', 'Targeted'), 'tag-line') : M.tag(L('منشورة', 'Public'), 'tag-moss')}${o.isNew && o.id.startsWith('u') ? M.tag(L('جديدة', 'New'), 'tag-forest') : ''}</div>
                <div class="o-opp-fill"><span>${L(`${M.n(acc)} من ${M.n(o.total)} مقاعد مشغولة`, `${acc} of ${o.total} seats filled`)} · ${L(`${M.n(n)} طلبات`, `${n} applications`)}</span>${M.meter(fill)}</div>
                <a class="btn btn-quiet btn-sm" href="#/o/apps?${o.id}" data-act="oppApps" data-id="${o.id}">${L('راجع الطلبات', 'Review applications')}${M.icon('chev', 'ico-dir')}</a>
              </li>`;
            }).join('')}</ul>` : M.empty({ icon: 'flag', title: L('لا توجد فرص بعد', 'No opportunities yet'), text: L('أنشئوا أول فرصة وسنقترح عليكم المتطوعين المناسبين.', 'Create your first opportunity and we will suggest matching volunteers.'), action: { act: 'goNew', label: L('أنشئ فرصة', 'Create opportunity') } })}
          </section>
          <div class="stack">
            <section class="panel o-recent" data-reveal>
              <div class="panel-h"><h2>${L('أحدث الطلبات', 'Recent applications')}</h2><a class="btn btn-quiet btn-sm" href="#/o/apps">${L('الكل', 'All')}</a></div>
              <ul class="rows">${recent.map(a => {
                const sc = scoreFor(a.p, a.opp);
                return `<li class="o-mini"><button class="o-person" data-act="profile" data-id="${a.p.id}">${M.avatar(a.p.name, a.p.color, 'sm')}<span><b>${M.esc(M.T(a.p.name))}</b><small>${M.esc(oppTitle(a.opp))}</small></span></button><span class="o-pct">${M.pct(sc.score)}</span>${statusTag(a.status)}</li>`;
              }).join('')}</ul>
            </section>
            <section class="o-quick" data-reveal>
              <h2 class="sr-only">${L('إجراءات سريعة', 'Quick actions')}</h2>
              <a href="#/o/new">${M.icon('spark')}<span><b>${L('ابحث عن متطوعين لفرصة', 'Find volunteers for a role')}</b><small>${L('مطابقة فورية أثناء إنشاء الفرصة', 'Live matching while you create it')}</small></span>${M.icon('chev', 'ico-dir')}</a>
              <a href="#/o/teams">${M.icon('layers')}<span><b>${L('أدر فرقك', 'Manage your teams')}</b><small>${L(`${M.n(st.teams.length)} فرق`, `${st.teams.length} teams`)}</small></span>${M.icon('chev', 'ico-dir')}</a>
              <a href="#/o/evaluate">${M.icon('star')}<span><b>${L('قيّم أداء متطوع', 'Evaluate a volunteer')}</b><small>${L('يُضاف إلى سجله الموثّق', 'Feeds their verified record')}</small></span>${M.icon('chev', 'ico-dir')}</a>
            </section>
          </div>
        </div>
      </div>`;
    },
    mount(root) {
      return M.on(root, {
        profile: el => openProfile(D.person(el.dataset.id)),
        goNew: () => M.go('/o/new'),
        oppApps: (el, e) => { e.preventDefault(); sessionStorage.setItem('o-app-filter', el.dataset.id); M.go('/o/apps'); }
      });
    }
  });

  /* =========================================================
     Create opportunity + live AI matching
     ========================================================= */
  const fieldOpts = () => D.fields.map(f => `<option value="${f.id}">${M.T(f.name)}</option>`).join('');
  const cityOpts = () => D.cities.filter(c => c.id !== 'remote').map(c => `<option value="${c.id}">${M.T(c.name)}</option>`).join('');

  M.route('/o/new', {
    role: 'organization', title: ['فرصة جديدة', 'New opportunity'],
    render() {
      return `<div class="page o-page">
        ${head(L('أنشئ فرصة تطوعية', 'Create an opportunity'), L('حدّدوا المهارات والمستوى المطلوب، وستظهر لكم الترشيحات مباشرة مع أسباب كل ترشيح.', 'Set the skills and level you need; matching volunteers appear live, each with the reasons behind it.'))}
        <div class="o-create">
          <form class="o-form" novalidate data-reveal>
            <div class="form-err" hidden role="alert">${M.icon('info')}<span></span></div>
            <fieldset class="o-fs"><legend>${L('الأساسيات', 'Basics')}</legend>
              <div class="field" data-f="title"><label for="of-title">${L('عنوان الفرصة', 'Opportunity title')}</label><input class="input" id="of-title" maxlength="90" placeholder="${L('مثال: محلل بيانات لمسح احتياجات الأسر', 'e.g. Data analyst for a family needs survey')}"><span class="err-msg">${L('اكتبوا عنوانًا واضحًا للفرصة.', 'Add a clear title.')}</span></div>
              <div class="field" data-f="desc"><label for="of-desc">${L('الوصف', 'Description')}</label><textarea class="textarea" id="of-desc" maxlength="500" placeholder="${L('ما المهمة؟ وما الأثر المتوقع؟', 'What is the task, and what impact do you expect?')}"></textarea><span class="err-msg">${L('أضيفوا وصفًا من جملة واحدة على الأقل.', 'Add at least one sentence.')}</span></div>
              <div class="o-row2">
                <div class="field" data-f="field"><label for="of-field">${L('المجال', 'Field')}</label><select class="select" id="of-field"><option value="">${L('اختر', 'Choose')}</option>${fieldOpts()}</select><span class="err-msg">${L('اختاروا المجال.', 'Choose a field.')}</span></div>
                <div class="field"><span class="lbl">${L('طريقة التطوع', 'Format')}</span>
                  <div class="chips" role="radiogroup" aria-label="${L('طريقة التطوع', 'Format')}"><button type="button" class="chip" data-act="mode" data-v="onsite" aria-pressed="true">${L('حضوري', 'On-site')}</button><button type="button" class="chip" data-act="mode" data-v="remote" aria-pressed="false">${L('عن بُعد', 'Remote')}</button></div></div>
              </div>
              <div class="o-row2">
                <div class="field" data-f="city"><label for="of-city">${L('المدينة', 'City')}</label><select class="select" id="of-city"><option value="">${L('اختر', 'Choose')}</option>${cityOpts()}</select><span class="err-msg">${L('اختاروا المدينة.', 'Choose a city.')}</span></div>
                <div class="field" data-f="date"><label for="of-date">${L('تاريخ البدء', 'Start date')}</label><input class="input" type="date" id="of-date" min="2026-11-29"><span class="err-msg">${L('حدّدوا تاريخًا قادمًا.', 'Pick an upcoming date.')}</span></div>
              </div>
              <div class="o-row2">
                <div class="field"><label for="of-dur">${L('المدة', 'Duration')}</label><select class="select" id="of-dur">
                  <option value="day">${L('يوم واحد', 'One day')}</option><option value="week">${L('أسبوع', 'One week')}</option><option value="3w">${L('٣ أسابيع', '3 weeks')}</option><option value="6w">${L('٦ أسابيع', '6 weeks')}</option></select></div>
                <div class="field" data-f="seats"><label for="of-seats">${L('حجم الفريق (المقاعد)', 'Team size (seats)')}</label><input class="input" type="number" id="of-seats" min="1" max="200" value="3"><span class="err-msg">${L('من ١ إلى ٢٠٠ مقعد.', 'Between 1 and 200 seats.')}</span></div>
              </div>
            </fieldset>
            <fieldset class="o-fs"><legend>${L('الكفاءة المطلوبة', 'Required competence')}</legend>
              <div class="field" data-f="skills"><span class="lbl">${L('المهارات المطلوبة', 'Required skills')}</span>
                <div class="chips o-skills">${Object.keys(D.skills).map(k => `<button type="button" class="chip" data-act="skill" data-v="${k}" aria-pressed="false">${M.T(D.skill(k))}</button>`).join('')}</div>
                <span class="err-msg">${L('اختاروا مهارة واحدة على الأقل.', 'Pick at least one skill.')}</span>
                <button type="button" class="btn btn-sm btn-ghost o-jump" data-act="jump" hidden>${M.icon('spark')}<span></span></button></div>
              <div class="field"><span class="lbl">${L('المستوى المطلوب', 'Required level')}</span>
                <div class="o-levels" role="radiogroup" aria-label="${L('المستوى المطلوب', 'Required level')}">${D.levels.map(l => `<button type="button" data-act="level" data-v="${l.id}" aria-pressed="${l.id === 1}"><b>${M.T(l.name)}<sup>${M.n(l.id).padStart(2, M.L('٠', '0'))}</sup></b><small>${M.T(l.line)}</small></button>`).join('')}</div></div>
            </fieldset>
            <fieldset class="o-fs"><legend>${L('الحصرية والمكافأة', 'Exclusivity & reward')}</legend>
              <label class="check"><input type="checkbox" id="of-excl"><span><b>${L('فرصة حصرية', 'Exclusive opportunity')}</b><br><small class="hint">${L('تظهر في أعلى صفحة الاكتشاف لمن يستوفي الشروط فقط.', 'Shown at the top of discovery, only to people who meet the requirements.')}</small></span></label>
              <div class="o-excl" hidden>
                <div class="field"><label for="of-minpts">${L('حد أدنى للنقاط (اختياري)', 'Minimum points (optional)')}</label><input class="input" type="number" id="of-minpts" min="0" step="100" placeholder="0"></div>
                <p class="lockbox">${M.icon('shield')}<span>${L('النقاط وحدها لا تؤهل أحدًا لفرصة تتطلب كفاءة: يجب أن يستوفي المتطوع المستوى والمهارات الموثّقة أعلاه أولًا.', 'Points alone never qualify anyone for a role that needs competence: volunteers must first meet the level and verified skills above.')}</span></p>
              </div>
              <div class="field"><label for="of-pts">${L('نقاط المكافأة عند الإتمام', 'Reward points on completion')}</label><input class="input" type="number" id="of-pts" min="0" max="1000" step="10" value="150"><span class="hint">${L('قيمة توضيحية وقابلة للضبط.', 'Illustrative and configurable.')}</span></div>
            </fieldset>
            <fieldset class="o-fs o-publish"><legend>${L('النشر', 'Publishing')}</legend>
              <div class="o-pubopts" role="radiogroup">
                <label><input type="radio" name="of-pub" value="public" checked><span><b>${L('نشر للجميع', 'Publish publicly')}</b><small>${L('تظهر للمتطوعين المؤهلين في صفحة الفرص.', 'Visible to eligible volunteers in discovery.')}</small></span></label>
                <label><input type="radio" name="of-pub" value="targeted"><span><b>${L('دعوات مستهدفة فقط', 'Targeted invitations only')}</b><small>${L('تُرسل لمن دعوتموهم من الترشيحات.', 'Sent only to the candidates you invite.')}</small></span></label>
              </div>
              <p class="o-invcount" aria-live="polite"></p>
              <div class="o-actions"><button type="button" class="btn btn-primary btn-lg" data-act="publish">${M.icon('send', 'ico-dir')}${L('انشر الفرصة', 'Publish opportunity')}</button><a class="btn btn-ghost" href="#/o">${L('إلغاء', 'Cancel')}</a></div>
            </fieldset>
          </form>
          <aside class="o-match" aria-labelledby="o-match-h">
            <div class="o-match-in">
              <div class="o-match-head"><h2 id="o-match-h">${M.icon('spark')}${L('ترشيحات المطابقة الذكية', 'AI volunteer matching')}</h2>
                <p>${L('الترتيب: الكفاءة الموثّقة ٤٥٪، الخبرة ذات الصلة ٢٥٪، جودة الأداء ٢٥٪، ملاءمة المستوى ٥٪.', 'Ranking: verified competence 45%, relevant experience 25%, quality of performance 25%, level fit 5%.')}</p></div>
              <div class="o-match-list" aria-live="polite" aria-busy="false"></div>
            </div>
          </aside>
        </div>
      </div>`;
    },
    mount(root) {
      const f = { mode: 'onsite', skills: [], level: 1 };
      const $ = s => root.querySelector(s);
      const list = $('.o-match-list');
      let t, lastKey = '';

      const invCount = () => {
        const n = S().org.invites.length;
        $('.o-invcount').innerHTML = n ? `${M.icon('send', 'ico-dir')} ${L(`${M.n(n)} مدعوون لهذه الفرصة`, `${n} invited to this opportunity`)}` : '';
      };
      function renderMatches() {
        const st = S().org;
        if (!f.skills.length) {
          $('.o-jump').hidden = true;
          list.innerHTML = M.empty({ icon: 'target', title: L('اختاروا المهارات المطلوبة', 'Pick the skills you need'), text: L('ستظهر هنا أنسب الملفات الموثّقة فور اختيار مهارة واحدة.', 'The best verified profiles appear here as soon as you pick a skill.') });
          list.setAttribute('aria-busy', 'false');
          return;
        }
        const city = f.mode === 'remote' ? '' : $('#of-city').value;
        const ranked = M.ai.rankTalent(D.talent, { skills: f.skills, level: f.level, city }).slice(0, 5);
        list.setAttribute('aria-busy', 'false');
        const jb = $('.o-jump'); jb.hidden = false; jb.querySelector('span').textContent = L(`اعرض ${M.n(ranked.length)} ترشيحات مطابقة`, `Show ${ranked.length} matching volunteers`);
        list.innerHTML = ranked.map((r, i) => {
          const p = r.p, have = f.skills.filter(s => M.ai.verifiedSkills(p)[s]);
          const inv = st.invites.includes(p.id), sv = st.saved.includes(p.id);
          return `<article class="o-cand ${i === 0 ? 'top' : ''}">
            <header>${M.ring(r.score, 58, L(`مطابقة ${M.pct(r.score)}`, `${r.score}% match`))}
              <div><b>${M.esc(M.T(p.name))}</b><span>${levelName(p.level)} · ${M.esc(M.T(p.spec))}</span>
              <span class="o-cand-meta">${L(`${M.n(p.exp)} تجارب موثّقة`, `${p.exp} verified experiences`)} · ${M.icon('star')}${M.n(p.rating)} ${L(`من ${M.n(p.evals)} تقييمات`, `from ${p.evals} evaluations`)}</span></div>
              ${i === 0 ? `<span class="tag tag-forest o-best">${L('الأنسب', 'Best fit')}</span>` : ''}
            </header>
            ${have.length ? `<div class="chips">${skillTags(p, have)}</div>` : ''}
            <p class="o-sum">${M.esc(M.T(p.summary))}</p>
            <details><summary>${L('لماذا هذا الترشيح؟', 'Why this suggestion?')}</summary><ul class="why">${r.reasons.map(x => `<li class="${/غير موثّق|Not yet|أقل|Below|خارج|Outside/.test(x) ? 'no' : ''}">${M.icon(/غير موثّق|Not yet|أقل|Below|خارج|Outside/.test(x) ? 'info' : 'check')}<span>${M.esc(x)}</span></li>`).join('')}</ul></details>
            <div class="o-cand-act">
              <button type="button" class="btn btn-sm ${inv ? 'btn-sage' : 'btn-primary'}" data-act="invite" data-id="${p.id}" aria-pressed="${inv}">${M.icon(inv ? 'check' : 'send', 'ico-dir')}${inv ? L('مدعو', 'Invited') : L('ادعُ', 'Invite')}</button>
              <button type="button" class="btn btn-sm btn-ghost" data-act="save" data-id="${p.id}" aria-pressed="${sv}">${M.icon('bookmark')}${sv ? L('محفوظ', 'Saved') : L('احفظ', 'Save')}</button>
              <button type="button" class="btn btn-sm btn-quiet" data-act="view" data-id="${p.id}">${L('الملف', 'Profile')}</button>
              <button type="button" class="btn btn-sm btn-quiet" data-act="exp" data-id="${p.id}">${L('الخبرة', 'Experience')}</button>
            </div>
          </article>`;
        }).join('');
        if (M.motion && M.motion.enter) M.motion.enter(list, { keepScroll: true });
      }
      function scheduleMatch() {
        const key = [f.skills.join(','), f.level, f.mode, $('#of-city').value].join('|');
        if (key === lastKey) return;
        lastKey = key;
        clearTimeout(t);
        if (!f.skills.length) { renderMatches(); return; }
        list.setAttribute('aria-busy', 'true');
        list.innerHTML = `<p class="o-thinking">${M.icon('spark')}${L('نحلّل الملفات الموثّقة…', 'Analysing verified profiles…')}</p>` + M.skeleton(3);
        t = setTimeout(renderMatches, 420);
      }
      const onChanged = () => { renderMatches(); invCount(); };
      document.addEventListener('o:changed', onChanged);
      renderMatches(); invCount();

      $('#of-city').addEventListener('change', scheduleMatch);
      $('#of-excl').addEventListener('change', e => { $('.o-excl').hidden = !e.target.checked; });
      root.addEventListener('input', e => { const fd = e.target.closest('.field'); if (fd) fd.classList.remove('invalid'); });
      root.addEventListener('change', e => { const fd = e.target.closest('.field'); if (fd) fd.classList.remove('invalid'); });

      function validate() {
        const bad = [];
        const set = (k, ok) => { const el = root.querySelector(`[data-f="${k}"]`); el.classList.toggle('invalid', !ok); if (!ok) bad.push(el); };
        set('title', $('#of-title').value.trim().length >= 4);
        set('desc', $('#of-desc').value.trim().length >= 10);
        set('field', !!$('#of-field').value);
        set('city', f.mode === 'remote' || !!$('#of-city').value);
        set('date', !!$('#of-date').value && $('#of-date').value >= '2026-11-29');
        const seats = +$('#of-seats').value;
        set('seats', seats >= 1 && seats <= 200);
        set('skills', f.skills.length > 0);
        return bad;
      }

      const off = M.on(root, {
        mode: el => {
          f.mode = el.dataset.v;
          root.querySelectorAll('[data-act="mode"]').forEach(b => b.setAttribute('aria-pressed', b === el));
          $('#of-city').disabled = f.mode === 'remote';
          root.querySelector('[data-f="city"]').classList.toggle('o-off', f.mode === 'remote');
          scheduleMatch();
        },
        skill: el => {
          const k = el.dataset.v, i = f.skills.indexOf(k);
          i < 0 ? f.skills.push(k) : f.skills.splice(i, 1);
          el.setAttribute('aria-pressed', i < 0);
          root.querySelector('[data-f="skills"]').classList.remove('invalid');
          scheduleMatch();
        },
        level: el => {
          f.level = +el.dataset.v;
          root.querySelectorAll('[data-act="level"]').forEach(b => b.setAttribute('aria-pressed', b === el));
          scheduleMatch();
        },
        invite: el => toggleInvite(el.dataset.id),
        save: el => toggleSave(el.dataset.id),
        view: el => openProfile(D.person(el.dataset.id)),
        exp: el => openProfile(D.person(el.dataset.id), 'exp'),
        jump: () => { const m = root.querySelector('.o-match'); m.scrollIntoView({ behavior: 'smooth', block: 'start' }); const h = m.querySelector('h2'); h.setAttribute('tabindex', '-1'); setTimeout(() => h.focus({ preventScroll: true }), 400); },
        publish: () => {
          const err = $('.form-err');
          const bad = validate();
          const pub = root.querySelector('input[name="of-pub"]:checked').value;
          const invites = S().org.invites.slice();
          if (pub === 'targeted' && !invites.length) {
            err.hidden = false;
            err.querySelector('span').textContent = L('اخترتم الدعوات المستهدفة: ادعوا مرشحًا واحدًا على الأقل من الترشيحات.', 'You chose targeted invitations: invite at least one candidate from the suggestions.');
            err.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
          }
          if (bad.length) {
            err.hidden = false;
            err.querySelector('span').textContent = L(`يرجى إكمال ${M.n(bad.length)} حقول مطلوبة.`, `Please complete ${bad.length} required field${bad.length > 1 ? 's' : ''}.`);
            const first = bad[0].querySelector('input, select, textarea, button');
            bad[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
            if (first) setTimeout(() => first.focus({ preventScroll: true }), 300);
            return;
          }
          err.hidden = true;
          const title = $('#of-title').value.trim(), desc = $('#of-desc').value.trim();
          const date = $('#of-date').value, d = new Date(date + 'T12:00:00');
          const durMap = { day: ['يوم واحد', 'One day'], week: ['أسبوع', 'One week'], '3w': ['٣ أسابيع', '3 weeks'], '6w': ['٦ أسابيع', '6 weeks'] };
          const hoursMap = { day: 6, week: 12, '3w': 24, '6w': 40 };
          const dur = $('#of-dur').value;
          const seats = +$('#of-seats').value;
          const excl = $('#of-excl').checked;
          const minPts = excl ? (+$('#of-minpts').value || 0) : 0;
          const opp = {
            id: 'u' + Date.now(), org: orgId(), field: $('#of-field').value,
            city: f.mode === 'remote' ? 'remote' : $('#of-city').value, mode: f.mode,
            exclusive: excl, rare: false,
            title: { ar: title, en: title }, desc: { ar: desc, en: desc },
            skills: f.skills.slice(), level: f.level, hours: hoursMap[dur],
            date, dateTxt: { ar: d.toLocaleDateString('ar-SA-u-ca-gregory', { day: 'numeric', month: 'long' }), en: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) },
            duration: { ar: durMap[dur][0], en: durMap[dur][1] },
            seats, total: seats, points: Math.max(0, +$('#of-pts').value || 0),
            requires: { level: f.level, skills: f.skills.slice(), ...(minPts ? { minPoints: minPts } : {}) },
            isNew: true, friend: false, public: pub === 'public', invited: invites
          };
          M.store.update(s => { s.org.opps.push(opp); s.org.invites = []; });
          M.toast(pub === 'public'
            ? L(`نُشرت «${title}»${invites.length ? ` وأُرسلت ${M.n(invites.length)} دعوات` : ''}.`, `"${title}" published${invites.length ? ` and ${invites.length} invitations sent` : ''}.`)
            : L(`أُرسلت ${M.n(invites.length)} دعوات مستهدفة لفرصة «${title}».`, `${invites.length} targeted invitations sent for "${title}".`));
          M.go('/o');
        }
      });
      return () => { off(); clearTimeout(t); document.removeEventListener('o:changed', onChanged); };
    }
  });

  /* =========================================================
     Applications review
     ========================================================= */
  M.route('/o/apps', {
    role: 'organization', title: ['الطلبات', 'Applications'],
    render() {
      const opps = myOpps();
      const fo = sessionStorage.getItem('o-app-filter') || 'all';
      const fs = sessionStorage.getItem('o-app-status') || 'all';
      const all = applications();
      const counts = s => all.filter(a => (fo === 'all' || a.opp.id === fo) && (s === 'all' || a.status === s)).length;
      return `<div class="page o-page">
        ${head(L('مراجعة الطلبات', 'Review applications'), L('كل طلب يظهر مع نسبة المطابقة وأسبابها، مبنية على المهارات الموثّقة والخبرة وجودة الأداء.', 'Every application shows its match and the reasons, based on verified skills, experience and quality of work.'))}
        <div class="o-filters" data-reveal>
          <div class="field"><label for="oa-opp">${L('الفرصة', 'Opportunity')}</label><select class="select" id="oa-opp"><option value="all">${L('كل الفرص', 'All opportunities')}</option>${opps.map(o => `<option value="${o.id}" ${fo === o.id ? 'selected' : ''}>${M.esc(oppTitle(o))}</option>`).join('')}</select></div>
          <div class="chips" role="group" aria-label="${L('الحالة', 'Status')}">${['all', 'new', 'shortlisted', 'accepted', 'declined'].map(s => `<button class="chip" data-act="status" data-v="${s}" aria-pressed="${fs === s}">${s === 'all' ? L('الكل', 'All') : M.T(STATUS[s].t)} <span class="o-cnt">${M.n(counts(s))}</span></button>`).join('')}</div>
        </div>
        <div class="o-apps" aria-live="polite"></div>
      </div>`;
    },
    mount(root) {
      const listEl = root.querySelector('.o-apps');
      function draw() {
        const fo = sessionStorage.getItem('o-app-filter') || 'all';
        const fs = sessionStorage.getItem('o-app-status') || 'all';
        const items = applications().filter(a => (fo === 'all' || a.opp.id === fo) && (fs === 'all' || a.status === fs));
        if (!items.length) {
          listEl.innerHTML = M.empty({ icon: 'users', title: L('لا توجد طلبات بهذه الحالة', 'No applications match'), text: L('جرّبوا حالة أخرى أو اعرضوا كل الفرص.', 'Try another status or show all opportunities.'), action: { act: 'clear', label: L('اعرض الكل', 'Show all') } });
          return;
        }
        listEl.innerHTML = `<ol class="o-applist">${items.map(a => {
          const sc = scoreFor(a.p, a.opp);
          return `<li class="o-app st-${a.status}" data-reveal>
            <div class="o-app-who">${M.avatar(a.p.name, a.p.color)}<div><button class="o-name" data-act="profile" data-id="${a.p.id}">${M.esc(M.T(a.p.name))}</button>
              <span>${levelName(a.p.level)} · ${M.esc(M.T(a.p.spec))} · ${M.T(D.city(a.p.city).name)}</span>
              <span class="o-app-for">${L('تقدّم إلى', 'Applied to')}: <b>${M.esc(oppTitle(a.opp))}</b> · ${M.T(a.when)}${a.invited ? ' · ' + M.tag(L('مدعو', 'Invited'), 'tag-line') : ''}</span></div></div>
            <div class="o-app-score">${M.ring(sc.score, 62)}<ul class="why">${sc.reasons.slice(0, 3).map(x => `<li class="${/غير موثّق|Not yet|أقل|Below|خارج|Outside/.test(x) ? 'no' : ''}">${M.icon(/غير موثّق|Not yet|أقل|Below|خارج|Outside/.test(x) ? 'info' : 'check')}<span>${M.esc(x)}</span></li>`).join('')}</ul></div>
            <div class="o-app-act">${statusTag(a.status)}
              <div class="o-app-btns">
                <button class="btn btn-sm btn-primary" data-act="set" data-id="${a.id}" data-v="accepted" ${a.status === 'accepted' ? 'disabled' : ''}>${M.icon('check')}${L('اقبل', 'Accept')}</button>
                <button class="btn btn-sm btn-ghost" data-act="set" data-id="${a.id}" data-v="shortlisted" ${a.status === 'shortlisted' ? 'disabled' : ''}>${M.icon('bookmark')}${L('القائمة المختصرة', 'Shortlist')}</button>
                <button class="btn btn-sm btn-quiet" data-act="set" data-id="${a.id}" data-v="declined" ${a.status === 'declined' ? 'disabled' : ''}>${L('اعتذر', 'Decline')}</button>
                ${a.status !== 'new' ? `<button class="btn btn-sm btn-quiet" data-act="set" data-id="${a.id}" data-v="new">${L('تراجع', 'Undo')}</button>` : ''}
              </div></div>
          </li>`;
        }).join('')}</ol>`;
        if (M.motion && M.motion.enter) M.motion.enter(listEl, { keepScroll: true });
      }
      draw();
      root.querySelector('#oa-opp').addEventListener('change', e => { sessionStorage.setItem('o-app-filter', e.target.value); M.refresh(); });
      return M.on(root, {
        status: el => { sessionStorage.setItem('o-app-status', el.dataset.v); M.refresh(); },
        clear: () => { sessionStorage.removeItem('o-app-filter'); sessionStorage.removeItem('o-app-status'); M.refresh(); },
        profile: el => openProfile(D.person(el.dataset.id)),
        set: el => {
          const id = el.dataset.id, v = el.dataset.v;
          const app = applications().find(a => a.id === id);
          M.store.update(s => {
            if (v === 'new') delete s.org.apps[id]; else s.org.apps[id] = v;
            // Leaving "accepted" also leaves the team
            if (v !== 'accepted') s.org.teams.forEach(t => { if (t.opp === app.opp.id) t.members = t.members.filter(m => m.id !== app.p.id); });
          });
          const nm = M.T(app.p.name);
          M.toast({
            accepted: L(`قُبل ${nm}. يمكنكم إضافته إلى فريق الفرصة.`, `${nm} accepted. You can add them to the team.`),
            shortlisted: L(`أُضيف ${nm} إلى القائمة المختصرة.`, `${nm} shortlisted.`),
            declined: L(`أُرسل اعتذار لطيف إلى ${nm}.`, `A kind decline was sent to ${nm}.`),
            new: L('أُعيد الطلب إلى «جديد».', 'Application moved back to New.')
          }[v]);
          M.refresh();
        }
      });
    }
  });

  /* =========================================================
     Teams
     ========================================================= */
  M.route('/o/teams', {
    role: 'organization', title: ['الفرق', 'Teams'],
    render() {
      const opps = myOpps();
      const cur = sessionStorage.getItem('o-team-opp') || (opps[0] && opps[0].id);
      const opp = opps.find(o => o.id === cur) || opps[0];
      if (!opp) return `<div class="page o-page">${head(L('الفرق', 'Teams'), '')}${M.empty({ icon: 'layers', title: L('لا توجد فرص بعد', 'No opportunities yet'), text: L('أنشئوا فرصة لتكوين فريقها.', 'Create an opportunity to build its team.'), action: { act: 'goNew', label: L('أنشئ فرصة', 'Create opportunity') } })}</div>`;
      const team = (S().org.teams.find(t => t.opp === opp.id) || { members: [] }).members;
      const apps = applications().filter(a => a.opp.id === opp.id);
      const pool = apps.filter(a => (a.status === 'accepted' || a.status === 'shortlisted') && !team.some(m => m.id === a.p.id));
      const full = team.length >= opp.total;
      return `<div class="page o-page">
        ${head(L('بناء الفرق وإدارتها', 'Build and manage teams'), L('كوّنوا فريق كل فرصة من المقبولين والقائمة المختصرة، ووزّعوا الأدوار.', 'Build each opportunity\'s team from accepted and shortlisted volunteers, and assign roles.'))}
        <div class="tabs" role="tablist" data-reveal>${opps.map(o => `<button role="tab" data-act="opp" data-id="${o.id}" aria-selected="${o.id === opp.id}">${M.esc(oppTitle(o))}</button>`).join('')}</div>
        <div class="o-team">
          <section class="o-team-main" data-reveal>
            <div class="o-team-h"><div><h2>${M.esc(oppTitle(opp))}</h2><span class="muted">${M.T(D.city(opp.city).name)} · ${M.T(opp.dateTxt)} · ${M.T(opp.duration)}</span></div>
              <div class="o-seat"><b>${M.n(team.length)}<small>/${M.n(opp.total)}</small></b><span>${L('أعضاء الفريق', 'Team members')}</span>${M.meter(team.length / opp.total * 100, 'sage')}</div></div>
            ${team.length ? `<ul class="rows o-members">${team.map(m => {
              const p = D.person(m.id);
              return `<li><button class="o-person" data-act="profile" data-id="${p.id}">${M.avatar(p.name, p.color)}<span><b>${M.esc(M.T(p.name))}</b><small>${levelName(p.level)} · ${M.esc(M.T(p.spec))}</small></span></button>
                <label class="o-role"><span class="sr-only">${L('الدور', 'Role')}</span><select class="select" data-role="${p.id}">${ROLES.map(r => `<option value="${r.id}" ${m.role === r.id ? 'selected' : ''}>${M.T(r.t)}</option>`).join('')}</select></label>
                <button class="btn btn-sm btn-quiet" data-act="remove" data-id="${p.id}" aria-label="${L('أزل', 'Remove')} ${M.esc(M.T(p.name))}">${M.icon('x')}${L('أزل', 'Remove')}</button></li>`;
            }).join('')}</ul>` : M.empty({ icon: 'users', title: L('الفريق فارغ', 'The team is empty'), text: L('أضيفوا أعضاء من المرشحين المقبولين أو القائمة المختصرة.', 'Add members from accepted or shortlisted candidates.') })}
            ${team.some(m => m.role === 'lead') ? '' : team.length ? `<p class="lockbox">${M.icon('info')}<span>${L('لم تحدّدوا قائدًا للفريق بعد.', 'No team lead assigned yet.')}</span></p>` : ''}
          </section>
          <aside class="o-pool" data-reveal>
            <h3>${L('متاحون للإضافة', 'Available to add')}</h3>
            ${pool.length ? `<ul class="rows">${pool.map(a => `<li><button class="o-person" data-act="profile" data-id="${a.p.id}">${M.avatar(a.p.name, a.p.color, 'sm')}<span><b>${M.esc(M.T(a.p.name))}</b><small>${statusTag(a.status)}</small></span></button>
              <button class="btn btn-sm btn-primary" data-act="add" data-id="${a.p.id}" ${full ? 'disabled title="' + L('اكتملت المقاعد', 'All seats filled') + '"' : ''}>${M.icon('plus')}${L('أضف', 'Add')}</button></li>`).join('')}</ul>`
              : `<p class="muted o-poolempty">${L('لا يوجد مقبولون أو مرشحون مختصرون لهذه الفرصة بعد.', 'No accepted or shortlisted candidates for this opportunity yet.')}</p><a class="btn btn-ghost btn-sm" href="#/o/apps" data-act="toApps" data-id="${opp.id}">${L('راجع الطلبات', 'Review applications')}</a>`}
            ${full ? `<p class="hint">${M.icon('check')} ${L('اكتملت مقاعد الفريق.', 'All seats are filled.')}</p>` : ''}
          </aside>
        </div>
      </div>`;
    },
    mount(root) {
      const curOpp = () => { const o = myOpps(); return sessionStorage.getItem('o-team-opp') || (o[0] && o[0].id); };
      const upd = fn => M.store.update(s => {
        const id = curOpp();
        let t = s.org.teams.find(x => x.opp === id);
        if (!t) { t = { opp: id, members: [] }; s.org.teams.push(t); }
        fn(t, s);
      });
      root.addEventListener('change', e => {
        const sel = e.target.closest('[data-role]');
        if (!sel) return;
        upd(t => { const m = t.members.find(x => x.id === sel.dataset.role); if (m) m.role = sel.value; });
        M.toast(L(`صار ${M.T(D.person(sel.dataset.role).name)} ${roleName(sel.value)}.`, `${M.T(D.person(sel.dataset.role).name)} is now ${roleName(sel.value)}.`));
        M.refresh();
      });
      return M.on(root, {
        opp: el => { sessionStorage.setItem('o-team-opp', el.dataset.id); M.refresh(); },
        goNew: () => M.go('/o/new'),
        toApps: (el, e) => { e.preventDefault(); sessionStorage.setItem('o-app-filter', el.dataset.id); M.go('/o/apps'); },
        profile: el => openProfile(D.person(el.dataset.id)),
        add: el => {
          const id = el.dataset.id;
          upd((t, s) => {
            const p = D.person(id);
            const role = !t.members.some(m => m.role === 'lead') && p.level >= 2 ? 'lead' : (M.ai.verifiedSkills(p).data ? 'analyst' : 'coord');
            t.members.push({ id, role });
            const app = curOpp() + '-' + id;
            s.org.apps[app] = 'accepted';
          });
          M.toast(L(`انضم ${M.T(D.person(id).name)} إلى الفريق.`, `${M.T(D.person(id).name)} joined the team.`));
          M.refresh();
        },
        remove: el => {
          const id = el.dataset.id;
          upd(t => { t.members = t.members.filter(m => m.id !== id); });
          M.toast(L(`أُزيل ${M.T(D.person(id).name)} من الفريق.`, `${M.T(D.person(id).name)} removed from the team.`));
          M.refresh();
        }
      });
    }
  });

  /* =========================================================
     Evaluate performance
     ========================================================= */
  function evalCandidates() {
    const st = S().org;
    const ids = new Set(st.teams.flatMap(t => t.members.map(m => m.id)));
    applications().filter(a => a.status === 'accepted').forEach(a => ids.add(a.p.id));
    let fallback = false;
    if (!ids.size) { ['t2', 't1', 't5'].forEach(i => ids.add(i)); fallback = true; }
    return { ids: [...ids], fallback };
  }
  const oppFor = pid => {
    const t = S().org.teams.find(t => t.members.some(m => m.id === pid));
    if (t) return myOpps().find(o => o.id === t.opp);
    const a = applications().find(a => a.p.id === pid && a.status === 'accepted');
    return a ? a.opp : myOpps()[0];
  };

  M.route('/o/evaluate', {
    role: 'organization', title: ['تقييم الأداء', 'Evaluate performance'],
    render() {
      const { ids, fallback } = evalCandidates();
      const cur = ids.includes(sessionStorage.getItem('o-eval')) ? sessionStorage.getItem('o-eval') : ids[0];
      const p = D.person(cur), opp = oppFor(cur);
      const comps = [...new Set([...(opp ? opp.skills : []), 'team', 'comms'])].slice(0, 5);
      const ev = S().org.evals[cur];
      const done = Object.keys(S().org.evals);
      return `<div class="page o-page">
        ${head(L('تقييم أداء المتطوعين', 'Evaluate volunteer performance'), L('تقييمكم دليل موثّق يدخل في سجل المتطوع ويؤثر في ترقيه، لذا اجعلوه محددًا ومبنيًا على ما رأيتموه فعلًا.', 'Your evaluation becomes verified evidence in the volunteer\'s record and affects progression, so keep it specific and based on what you actually saw.'))}
        ${fallback ? `<p class="lockbox o-note" data-reveal>${M.icon('info')}<span>${L('لا يوجد متطوعون مقبولون بعد؛ نعرض ملفات نموذجية لتجربة التقييم.', 'No accepted volunteers yet; showing sample profiles so you can try evaluating.')}</span></p>` : ''}
        <div class="o-eval">
          <nav class="o-eval-list" aria-label="${L('المتطوعون', 'Volunteers')}" data-reveal>
            <h3>${L('من تقيّمون؟', 'Who are you evaluating?')}</h3>
            <ul>${ids.map(id => { const q = D.person(id); return `<li><button data-act="pick" data-id="${id}" aria-current="${id === cur}">${M.avatar(q.name, q.color, 'sm')}<span><b>${M.esc(M.T(q.name))}</b><small>${done.includes(id) ? L('قُيّم', 'Evaluated') : L('بانتظار التقييم', 'Awaiting evaluation')}</small></span>${done.includes(id) ? M.icon('check') : ''}</button></li>`; }).join('')}</ul>
          </nav>
          <form class="o-eval-form panel" novalidate data-reveal>
            <header class="o-eval-h">${M.avatar(p.name, p.color, 'lg')}<div><h2>${M.esc(M.T(p.name))}</h2><span class="muted">${levelName(p.level)} · ${M.esc(M.T(p.spec))}</span>${opp ? `<span class="o-app-for">${L('في', 'On')}: <b>${M.esc(oppTitle(opp))}</b></span>` : ''}</div></header>
            ${ev ? `<p class="lockbox ok">${M.icon('check')}<span>${L(`قيّمتموه بتاريخ ${ev.date}. يمكنكم تحديث التقييم.`, `Evaluated on ${ev.date}. You can update it.`)}</span></p>` : ''}
            <div class="form-err" hidden role="alert">${M.icon('info')}<span></span></div>
            <fieldset class="o-fs" data-f="ratings"><legend>${L('التقييم حسب الكفاءة (١ إلى ٥)', 'Rating by competency (1–5)')}</legend>
              <ul class="o-rates">${comps.map(k => `<li><span>${M.T(D.skill(k))}</span><div class="o-scale" role="radiogroup" aria-label="${M.T(D.skill(k))}">${[1, 2, 3, 4, 5].map(n => `<button type="button" role="radio" data-act="rate" data-k="${k}" data-v="${n}" aria-checked="${ev && ev.ratings[k] === n}" aria-label="${M.n(n)}">${M.n(n)}</button>`).join('')}</div></li>`).join('')}</ul>
              <span class="err-msg">${L('قيّموا كل الكفاءات.', 'Rate every competency.')}</span>
            </fieldset>
            <fieldset class="o-fs" data-f="attend"><legend>${L('الحضور', 'Attendance')}</legend>
              <label class="check"><input type="checkbox" id="oe-att" ${ev && ev.attended ? 'checked' : ''}><span>${L('أؤكد حضوره وإتمامه للمهام الموكلة', 'I confirm attendance and completion of assigned tasks')}</span></label>
              <span class="err-msg">${L('تأكيد الحضور مطلوب لتوثيق التقييم.', 'Attendance confirmation is required to verify the evaluation.')}</span>
            </fieldset>
            <fieldset class="o-fs"><legend>${L('توثيق المهارات', 'Verify skills')}</legend>
              <p class="hint">${L('وثّقوا فقط المهارات التي رأيتموها تُمارس فعلًا في هذه الفرصة.', 'Only verify skills you actually saw applied in this opportunity.')}</p>
              <div class="o-verify">${comps.map(k => `<label class="check"><input type="checkbox" data-verify="${k}" ${ev && ev.verified.includes(k) ? 'checked' : ''}><span>${M.T(D.skill(k))}</span></label>`).join('')}</div>
            </fieldset>
            <fieldset class="o-fs" data-f="text"><legend>${L('التوصية المكتوبة', 'Written recommendation')}</legend>
              <div class="o-draftbar"><button type="button" class="btn btn-sm btn-ghost" data-act="draft">${M.icon('spark')}${L('اقترح مسودة من التقييم', 'Draft from ratings')}</button><span class="hint">${L('المسودة نقطة بداية: عدّلوها بأمثلة مما رأيتم.', 'The draft is a starting point: edit it with examples of what you saw.')}</span></div>
              <textarea class="textarea" id="oe-text" maxlength="600" placeholder="${L('مثال: قاد تحليل بيانات المسح وقدّم ٣ توصيات نُفّذت…', 'e.g. Led the survey analysis and delivered 3 recommendations we implemented…')}">${ev ? M.esc(ev.text) : ''}</textarea>
              <span class="err-msg">${L('اكتبوا توصية من جملتين على الأقل.', 'Write at least two sentences.')}</span>
            </fieldset>
            <div class="o-actions"><button type="button" class="btn btn-primary btn-lg" data-act="saveEval">${M.icon('shield')}${L('احفظ التقييم ووثّقه', 'Save and verify')}</button></div>
          </form>
        </div>
      </div>`;
    },
    mount(root) {
      const { ids } = evalCandidates();
      const cur = ids.includes(sessionStorage.getItem('o-eval')) ? sessionStorage.getItem('o-eval') : ids[0];
      const ev = S().org.evals[cur];
      const ratings = ev ? { ...ev.ratings } : {};
      const comps = [...root.querySelectorAll('.o-rates li')].map(li => li.querySelector('[data-k]').dataset.k);
      const p = D.person(cur);
      root.querySelector('#oe-att').addEventListener('change', e => { root.querySelector('[data-f="attend"]').classList.toggle('invalid', !e.target.checked); });
      root.querySelector('#oe-text').addEventListener('input', () => root.querySelector('[data-f="text"]').classList.remove('invalid'));
      return M.on(root, {
        pick: el => { sessionStorage.setItem('o-eval', el.dataset.id); M.refresh(false); },
        rate: el => {
          ratings[el.dataset.k] = +el.dataset.v;
          root.querySelectorAll(`[data-k="${el.dataset.k}"]`).forEach(b => b.setAttribute('aria-checked', b === el));
          root.querySelector('[data-f="ratings"]').classList.remove('invalid');
        },
        draft: () => {
          const rated = comps.filter(k => ratings[k]);
          const ta = root.querySelector('#oe-text');
          if (!rated.length) { M.toast(L('قيّموا الكفاءات أولًا لتُبنى المسودة عليها.', 'Rate the competencies first so the draft can build on them.'), 'err'); return; }
          const strong = rated.filter(k => ratings[k] >= 4).map(k => M.T(D.skill(k)));
          const grow = rated.filter(k => ratings[k] <= 3).map(k => M.T(D.skill(k)));
          const nm = M.T(p.name).split(' ')[0];
          const opp = oppFor(cur);
          const ar = `${strong.length ? `أظهر ${nm} أداءً قويًا في ${strong.join('، ')}` : `شارك ${nm} بالتزام`}${opp ? ` خلال «${M.T(opp.title)}»` : ''}. [أضيفوا مثالًا محددًا على ما أنجزه.]${grow.length ? ` ونوصي بمواصلة تطوير ${grow.join('، ')}.` : ''}`;
          const en = `${strong.length ? `${nm} showed strong performance in ${strong.join(', ')}` : `${nm} contributed with commitment`}${opp ? ` during "${M.T(opp.title)}"` : ''}. [Add a specific example of what they achieved.]${grow.length ? ` We recommend continued development in ${grow.join(', ')}.` : ''}`;
          ta.value = M.L(ar, en);
          ta.focus();
          root.querySelector('[data-f="text"]').classList.remove('invalid');
          M.toast(L('أُدرجت مسودة. عدّلوها قبل الحفظ.', 'Draft inserted. Edit it before saving.'));
        },
        saveEval: () => {
          const err = root.querySelector('.form-err');
          const text = root.querySelector('#oe-text').value.trim();
          const att = root.querySelector('#oe-att').checked;
          const okR = comps.every(k => ratings[k]);
          const okT = text.length >= 40 && !/\[.*\]/.test(text);
          root.querySelector('[data-f="ratings"]').classList.toggle('invalid', !okR);
          root.querySelector('[data-f="attend"]').classList.toggle('invalid', !att);
          root.querySelector('[data-f="text"]').classList.toggle('invalid', !okT);
          if (!okR || !att || !okT) {
            err.hidden = false;
            err.querySelector('span').textContent = /\[.*\]/.test(text)
              ? L('استبدلوا النص بين القوسين في المسودة بمثال حقيقي.', 'Replace the bracketed text in the draft with a real example.')
              : L('أكملوا التقييم: كل الكفاءات، وتأكيد الحضور، وتوصية مكتوبة.', 'Complete the evaluation: every competency, attendance and a written recommendation.');
            err.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
          }
          const verified = [...root.querySelectorAll('[data-verify]:checked')].map(x => x.dataset.verify);
          const avg = comps.reduce((a, k) => a + ratings[k], 0) / comps.length;
          const d = new Date();
          M.store.update(s => {
            s.org.evals[cur] = { ratings: { ...ratings }, avg, attended: true, text, verified, opp: (oppFor(cur) || {}).id, date: M.L(d.toLocaleDateString('ar-SA-u-ca-gregory'), d.toLocaleDateString('en-GB')) };
          });
          M.toast(L(`حُفظ التقييم وأُضيف إلى سجل ${M.T(p.name)} الموثّق${verified.length ? ` مع توثيق ${M.n(verified.length)} مهارات` : ''}.`, `Saved to ${M.T(p.name)}'s verified record${verified.length ? ` with ${verified.length} skills verified` : ''}.`));
          const next = ids.find(id => id !== cur && !S().org.evals[id]);
          if (next) sessionStorage.setItem('o-eval', next);
          M.refresh(false);
        }
      });
    }
  });
})();
