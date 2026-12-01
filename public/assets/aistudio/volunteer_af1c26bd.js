/* =========================================================
   Volunteer portal: My Impact dashboard and My Path (levels).
   ========================================================= */
(function () {
  const { L, T, n, pct, icon, esc } = M;
  const D = M.data;

  M.portal('volunteer', {
    home: '/v',
    nav: [
      { href: '/v', icon: 'home', label: ['رحلتي', 'My journey'] },
      { href: '/v/rewards', icon: 'gift', label: ['متجر المكافآت', 'Rewards'] },
      { href: '/v/profile', icon: 'shield', label: ['ملفي الموثّق', 'Verified profile'] },
      { href: '/v/courage', icon: 'flame', label: ['رحلة اكتشاف ذاتي', 'Courage journey'] },
      { href: '/v/levels', icon: 'cycle', label: ['مسار الترقي', 'Level path'] }
    ]
  });

  /* The signed-in volunteer's profile: the demo profile, or a fresh one built at registration */
  M.me = () => {
    const u = M.store.get().user || {};
    if (!u.fresh) return D.me;
    const p = u.profile || {};
    return {
      id: 'me', name: u.name, level: 1, spec: { ar: p.spec || '', en: p.spec || '' }, city: p.city || 'madinah', color: '#4F6B32',
      hours: 0, interests: p.interests || [], skills: [], stats: { exp: 0, training: 0, rating: 0, lead: 0, evidence: 0 },
      orgs: [], experiences: [], recommendations: [], portfolio: [], activity: [],
      learning: [
        { id: 'f1', title: { ar: 'مدخل إلى العمل التطوعي', en: 'Introduction to volunteering' }, by: { ar: 'بيت الخبرة المجتمعي', en: 'Community Expertise House' }, hours: 2, progress: 0, why: { ar: 'أول خطوة نحو مستوى الممارس', en: 'First step toward Practitioner' } },
        { id: 'f2', title: { ar: 'العمل ضمن فريق', en: 'Working in a team' }, by: { ar: 'مبادرة غِراس الخضراء', en: 'Ghiras Green Initiative' }, hours: 3, progress: 0, why: { ar: 'مهارة تطلبها معظم الفرص', en: 'Asked for by most opportunities' } }
      ]
    };
  };

  const levelTag = lv => `<span class="tag tag-forest">${icon('layers')}${T(D.level(lv).name)}</span>`;
  const skillLevel = lv => [L('ناشئ', 'Emerging'), L('أساسي', 'Foundational'), L('متمكّن', 'Proficient'), L('متقدّم', 'Advanced')][lv] || '';
  const learnProgress = it => { const v = M.store.get().vol.learning[it.id]; return v == null ? it.progress : v; };

  /* ---------- Opportunity row (also used by opps.js) ---------- */
  M.oppRow = (o, me = M.me(), compact = false) => {
    const m = M.ai.match(o, me), el = M.ai.eligibility(o, me);
    const st = M.store.get().vol, applied = st.applied.includes(o.id), saved = st.saved.includes(o.id);
    const org = D.org(o.org) || { name: { ar: 'جهة', en: 'Organization' }, color: '#4F6B32' };
    const f = D.field(o.field) || D.fields[0];
    return `<article class="opp ${o.exclusive ? 'is-excl' : ''} ${el.ok ? '' : 'is-locked'}" data-reveal>
      <div class="opp-score">${M.ring(m.score, compact ? 54 : 64, L(`توافق ${pct(m.score)}`, `${pct(m.score)} match`))}</div>
      <div class="opp-main">
        <div class="opp-flags">
          ${o.exclusive ? `<span class="tag tag-gold">${icon('star')}${L('حصرية', 'Exclusive')}</span>` : ''}
          ${o.rare ? `<span class="tag tag-line">${L('نادرة', 'Rare')}</span>` : ''}
          ${o.isNew ? `<span class="tag tag-moss">${L('جديدة', 'New')}</span>` : ''}
          <span class="opp-field" style="--fc:${f.color}">${T(f.name)}</span>
        </div>
        <h3><button class="linklike" data-act="opp" data-id="${o.id}">${esc(T(o.title))}</button></h3>
        <p class="opp-org">${icon('shield')}${esc(T(org.name))}</p>
        ${compact ? '' : `<div class="opp-skills">${o.skills.map(s => `<span class="tag ${M.ai.verifiedSkills(me)[s] ? 'tag-moss' : 'tag-line'}">${T(D.skill(s))}</span>`).join('')}</div>`}
        <div class="opp-meta">
          <span>${icon('pin')}${T(D.city(o.city).name)}</span>
          <span>${icon('cal')}${T(o.dateTxt)} · ${T(o.duration)}</span>
          <span>${icon('layers')}${T(D.level(o.level).name)}</span>
          ${compact ? '' : `<span>${icon('users')}${L(`${n(o.seats)} من ${n(o.total)} مقاعد`, `${o.seats} of ${o.total} seats`)}</span>`}
          ${o.points ? `<span class="pts">${icon('star')}${L(`${n(o.points)} نقطة`, `${n(o.points)} pts`)}</span>` : ''}
        </div>
        ${el.ok ? '' : `<p class="opp-lock">${icon('lock')}${L('مقفلة: ', 'Locked: ')}${el.checks.filter(c => !c.ok).map(c => c.text).join(L('، ', ', '))}</p>`}
      </div>
      <div class="opp-acts">
        ${applied ? `<span class="tag tag-moss">${icon('check')}${L('تم التقديم', 'Applied')}</span>`
          : el.ok ? `<button class="btn btn-primary btn-sm" data-act="apply" data-id="${o.id}">${L('قدّم', 'Apply')}</button>`
          : `<button class="btn btn-ghost btn-sm" data-act="opp" data-id="${o.id}">${L('ما الذي ينقصني؟', 'What\'s missing?')}</button>`}
        <button class="iconbtn save ${saved ? 'on' : ''}" data-act="save" data-id="${o.id}" aria-pressed="${saved}" aria-label="${saved ? L('أزل من المحفوظات', 'Remove from saved') : L('احفظ الفرصة', 'Save opportunity')}">${icon('bookmark')}</button>
      </div>
    </article>`;
  };

  /* Opportunity detail drawer */
  M.oppDetail = id => {
    const o = D.opp(id); if (!o) return;
    const me = M.me(), m = M.ai.match(o, me), el = M.ai.eligibility(o, me);
    const org = D.org(o.org) || { name: { ar: 'جهة', en: 'Organization' } };
    const applied = M.store.get().vol.applied.includes(o.id);
    M.modal({
      drawer: true,
      title: esc(T(o.title)),
      body: `<p class="opp-org" style="margin-bottom:14px">${icon('shield')}${esc(T(org.name))}</p>
        <p style="margin-bottom:18px">${esc(T(o.desc))}</p>
        <dl class="kv" style="margin-bottom:20px">
          <dt>${L('المكان', 'Location')}</dt><dd>${T(D.city(o.city).name)} · ${o.mode === 'remote' ? L('عن بُعد', 'Remote') : L('حضوري', 'On-site')}</dd>
          <dt>${L('الموعد والمدة', 'Date & duration')}</dt><dd>${T(o.dateTxt)} · ${T(o.duration)}</dd>
          <dt>${L('المستوى المطلوب', 'Required level')}</dt><dd>${T(D.level(o.level).name)}</dd>
          <dt>${L('المقاعد', 'Seats')}</dt><dd>${L(`${n(o.seats)} متاحة من ${n(o.total)}`, `${o.seats} of ${o.total} available`)}</dd>
          <dt>${L('المهارات المطلوبة', 'Required skills')}</dt><dd>${o.skills.map(s => T(D.skill(s))).join(L('، ', ', '))}</dd>
          ${o.points ? `<dt>${L('المكافأة', 'Reward')}</dt><dd>${L(`${n(o.points)} نقطة بعد التوثيق`, `${n(o.points)} points once verified`)}</dd>` : ''}
        </dl>
        <h3 class="dh">${L(`لماذا تناسبك (${pct(m.score)})`, `Why it fits you (${pct(m.score)})`)}</h3>
        <ul class="why" style="margin-bottom:18px">${m.reasons.map(r => `<li>${icon('check')}<span>${r}</span></li>`).join('') || `<li>${icon('info')}<span>${L('لا توجد مؤشرات توافق قوية بعد.', 'No strong match signals yet.')}</span></li>`}</ul>
        <h3 class="dh">${el.ok ? L('الفرصة مفتوحة لك', 'This opportunity is open to you') : L('ما الذي ينقصك لفتحها', 'What you need to unlock it')}</h3>
        <div class="lockbox ${el.ok ? 'ok' : ''}"><ul class="why">${el.checks.length ? el.checks.map(c => `<li class="${c.ok ? '' : 'no'}">${icon(c.ok ? 'check' : 'x')}<span>${c.text}</span></li>`).join('') : `<li>${icon('check')}<span>${L('لا شروط خاصة، مفتوحة للجميع.', 'No special requirements; open to everyone.')}</span></li>`}</ul>
          ${o.requires && o.requires.minPoints ? `<p class="hint">${L('النقاط وحدها لا تكفي: الفرص الحصرية تتطلب أيضًا المستوى والمهارات الموثّقة.', 'Points alone are never enough: exclusive opportunities also need the level and verified skills.')}</p>` : ''}</div>
        ${!el.ok ? `<p class="hint" style="margin-top:12px">${L('اقتراح: ', 'Tip: ')}<a href="#/v/challenges">${L('تحديات مِراس', 'MIRAS Challenges')}</a> ${L('و', 'and')} <a href="#/v/levels">${L('مسار الترقي', 'your path')}</a> ${L('يساعدانك على توثيق ما ينقصك.', 'help you verify what is missing.')}</p>` : ''}`,
      actions: applied ? [{ label: L('إغلاق', 'Close'), kind: 'ghost' }]
        : el.ok ? [
          ...(o.friend ? [{ label: L('قدّم مع صديق', 'Apply with a friend'), kind: 'ghost', onClick: () => M.applyOpp(o.id, true) }] : []),
          { label: L('قدّم الآن', 'Apply now'), onClick: () => M.applyOpp(o.id) }]
        : [{ label: L('افتح مساري', 'Open my path'), onClick: () => M.go('/v/levels') }]
    });
  };

  M.applyOpp = (id, friend) => {
    const o = D.opp(id); if (!o) return;
    if (!M.ai.eligibility(o, M.me()).ok) { M.toast(L('هذه الفرصة مقفلة حاليًا. افتح التفاصيل لمعرفة السبب.', 'This opportunity is locked. Open details to see why.'), 'err'); return; }
    M.store.update(s => { if (!s.vol.applied.includes(id)) s.vol.applied.push(id); });
    const org = D.org(o.org);
    M.toast(friend
      ? L(`أُرسل طلبك وطلب صديقك إلى ${T(org.name)}. ستُضاف النقاط بعد توثيق المشاركة.`, `You and your friend applied to ${T(org.name)}. Points are added once participation is verified.`)
      : L(`أُرسل طلبك إلى ${T(org.name)}. ستُضاف النقاط بعد توثيق المشاركة.`, `Application sent to ${T(org.name)}. Points are added once participation is verified.`));
    M.refresh();
  };
  M.toggleSave = id => {
    let was;
    M.store.update(s => { was = s.vol.saved.includes(id); s.vol.saved = was ? s.vol.saved.filter(x => x !== id) : s.vol.saved.concat(id); });
    M.toast(was ? L('أُزيلت من المحفوظات', 'Removed from saved') : L('حُفظت الفرصة', 'Opportunity saved'));
    M.refresh();
  };

  /* ---------- Dashboard ---------- */
  const TABS = [
    ['overview', ['نظرة عامة', 'Overview']], ['skills', ['المهارات', 'Skills']], ['experience', ['الخبرات', 'Experience']],
    ['recs', ['التوصيات', 'Recommendations']], ['learning', ['التعلّم', 'Learning']], ['achievements', ['الإنجازات', 'Achievements']], ['portfolio', ['ملف الأعمال', 'Portfolio']]
  ];
  let tab = 'overview';

  function dashboard() {
    const me = M.me(), st = M.store.get().vol, pr = M.ai.promotion(me);
    const verified = me.skills.filter(s => s.verified).length;
    return `<div class="page vol">
      <section class="impact-hero" data-reveal>
        <div class="ih-who">
          <div class="ih-av">${M.avatar(me.name, me.color, 'lg')}</div>
          <div>
            <p class="ih-k">${L('ملفي الموثّق', 'My verified profile')}</p>
            <h1>${esc(T(me.name))}</h1>
            <p class="ih-sub">${levelTag(me.level)}<span>${esc(T(me.spec)) || L('أضف تخصصك', 'Add your specialization')}</span><span>${icon('pin')}${T(D.city(me.city).name)}</span></p>
          </div>
        </div>
        <a class="ih-next" href="#/v/levels" aria-label="${L('التقدم نحو المستوى التالي', 'Progress to next level')}">
          ${pr.done ? `<b>${L('أنتِ في أعلى مستوى', 'Top level reached')}</b>` : `${M.ring(pr.pct, 92)}<span><b>${L('نحو', 'Toward')} ${T(D.level(pr.next).name)}</b><small>${L(`${n(pr.items.filter(i => !i.ok).length)} معايير متبقية من ${n(pr.items.length)}`, `${pr.items.filter(i => !i.ok).length} of ${pr.items.length} criteria left`)}</small><small class="ih-rule">${L('بالكفاءة الموثّقة، لا بالنقاط', 'By verified competence, not points')}</small></span>`}
        </a>
        <dl class="ih-kpis">
          <div><dt>${L('ساعات موثّقة', 'Verified hours')}</dt><dd data-count>${n(me.hours)}</dd></div>
          <div><dt>${L('النقاط', 'Points')}</dt><dd data-count>${n(st.points)}</dd></div>
          <div><dt>${L('السلسلة الحالية', 'Current streak')}</dt><dd><span data-count>${n(st.streak)}</span><small>${L(' أسابيع', ' wks')}</small></dd></div>
          <div><dt>${L('مهارات موثّقة', 'Verified skills')}</dt><dd data-count>${n(verified)}</dd></div>
        </dl>
      </section>
      <div class="tabs" role="tablist" aria-label="${L('أقسام الملف', 'Profile sections')}">
        ${TABS.map(([k, lbl]) => `<button role="tab" id="tab-${k}" aria-controls="pane" aria-selected="${tab === k}" data-act="tab" data-tab="${k}">${T(lbl)}</button>`).join('')}
      </div>
      <div id="pane" role="tabpanel" aria-labelledby="tab-${tab}">${PANES[tab](me, st, pr)}</div>
    </div>`;
  }

  const PANES = {
    overview(me, st, pr) {
      const all = D.opps.concat((M.store.get().org.opps || []).filter(o => o.public !== false));
      const recs = all.map(o => ({ o, m: M.ai.match(o, me).score, ok: M.ai.eligibility(o, me).ok }))
        .filter(x => !st.applied.includes(x.o.id)).sort((a, b) => (b.ok - a.ok) || (b.m - a.m)).slice(0, 3);
      const sug = M.play && M.play.suggest ? M.play.suggest(me) : [];
      return `<div class="grid-2">
        <div class="stack">
          <section class="panel" data-reveal>
            <div class="panel-h"><h2>${L('فرص مقترحة لك', 'Recommended for you')}</h2><a class="btn-quiet" href="#/v/opps">${L('كل الفرص', 'All opportunities')}</a></div>
            <div class="opp-list">${recs.map(x => M.oppRow(x.o, me, true)).join('') || M.empty({ title: L('قدّمت على كل الفرص المقترحة', 'You applied to every suggestion'), text: L('تصفّح الفرص الجديدة.', 'Browse new opportunities.') })}</div>
          </section>
          ${sug.length ? `<section class="panel sug" data-reveal>
            <div class="panel-h"><h2>${L('تحدٍّ يناسبك الآن', 'A challenge for you now')}</h2><a class="btn-quiet" href="#/v/challenges">${L('كل التحديات', 'All challenges')}</a></div>
            <div class="sug-one"><b>${esc(T(sug[0].title))}</b><p>${esc(T(sug[0].why))}</p><a class="btn btn-sage btn-sm" href="#/v/challenges">${L('اقبل التحدي', 'Take the challenge')}</a></div>
          </section>` : ''}
          <section class="panel" data-reveal>
            <div class="panel-h"><h2>${L('آخر النشاطات', 'Recent activity')}</h2></div>
            ${me.activity.length ? `<ul class="rows act">${me.activity.map(a => `<li>${icon(a.icon)}<span>${esc(T(a.text))}</span><small>${T(a.when)}</small></li>`).join('')}</ul>`
              : M.empty({ icon: 'compass', title: L('لا نشاط بعد', 'No activity yet'), text: L('قدّم على أول فرصة وسيظهر أثرك هنا.', 'Apply to your first opportunity and your impact shows up here.'), action: { act: 'go-opps', label: L('اكتشف الفرص', 'Discover opportunities') } })}
          </section>
        </div>
        <div class="stack">
          <section class="panel" data-reveal>
            <div class="panel-h"><h2>${L('نحو المستوى التالي', 'Toward the next level')}</h2><a class="btn-quiet" href="#/v/levels">${L('التفاصيل', 'Details')}</a></div>
            ${pr.done ? `<p>${L('وصلتِ إلى مستوى الخبير. حان وقت نقل المعرفة.', 'You reached Expert. Time to pass knowledge on.')}</p>` : `<ul class="crit">${pr.items.map(i => `<li class="${i.ok ? 'ok' : ''}"><span>${icon(i.ok ? 'check' : 'target')}${T(i.label)}</span><b>${i.unit === 'rating' ? `${n(i.have)} / ${n(i.need)}` : `${n(Math.floor(i.have))} / ${n(i.need)}`}</b>${M.meter(i.ratio * 100, i.ok ? '' : 'sage')}</li>`).join('')}</ul>`}
          </section>
          <section class="panel" data-reveal>
            <div class="panel-h"><h2>${L('جهات عملتُ معها', 'Organizations I worked with')}</h2></div>
            ${me.orgs.length ? `<ul class="orgchips">${me.orgs.map(id => { const o = D.org(id); return `<li style="--oc:${o.color}"><i></i>${esc(T(o.name))}</li>`; }).join('')}</ul>` : `<p class="muted">${L('ستظهر هنا الجهات بعد أول تجربة موثّقة.', 'Organizations appear here after your first verified experience.')}</p>`}
          </section>
          <section class="panel" data-reveal>
            <div class="panel-h"><h2>${L('الأوسمة', 'Badges')}</h2><button class="btn-quiet" data-act="tab" data-tab="achievements">${L('كلها', 'All')}</button></div>
            <div class="badge-strip">${D.badges.filter(b => !M.store.get().user.fresh && b.on).map(badge).join('') || `<p class="muted">${L('أول وسام بانتظارك بعد أول فرصة موثّقة.', 'Your first badge comes with your first verified opportunity.')}</p>`}</div>
          </section>
        </div>
      </div>`;
    },

    skills(me) {
      const ver = me.skills.filter(s => s.verified), unver = me.skills.filter(s => !s.verified), gaps = M.ai.gaps(me).slice(0, 3);
      return `<div class="grid-2">
        <section class="panel" data-reveal>
          <div class="panel-h"><h2>${L('مهارات موثّقة', 'Verified skills')}</h2><small>${L('كل مهارة مع دليلها والجهة التي وثّقتها', 'Each with its evidence and who verified it')}</small></div>
          ${ver.length ? `<ul class="rows skills-l">${ver.map(s => `<li>
              <div class="sk-top"><b>${T(D.skill(s.id))}</b><span class="tag tag-moss">${icon('shield')}${skillLevel(s.level)}</span></div>
              <div class="sk-bar" aria-hidden="true">${[1, 2, 3].map(i => `<i class="${i <= s.level ? 'on' : ''}"></i>`).join('')}</div>
              <p class="hint">${L(`${n(s.evidence)} أدلة موثّقة · وثّقتها: `, `${s.evidence} verified pieces of evidence · verified by: `)}${s.by.map(id => T(D.org(id).name)).join(L('، ', ', '))}</p>
            </li>`).join('')}</ul>` : M.empty({ icon: 'shield', title: L('لا مهارات موثّقة بعد', 'No verified skills yet'), text: L('تُوثَّق المهارة عندما تؤكدها جهة تطوعتَ معها.', 'A skill is verified when an organization you volunteered with confirms it.') })}
        </section>
        <div class="stack">
          <section class="panel" data-reveal>
            <div class="panel-h"><h2>${L('بانتظار التوثيق', 'Awaiting verification')}</h2></div>
            ${unver.length ? `<ul class="rows">${unver.map(s => `<li class="sk-pend"><b>${T(D.skill(s.id))}</b><span class="hint">${s.evidence ? L('دليل واحد، يحتاج تأكيد جهة', 'One piece of evidence; needs an organization to confirm') : L('لم تُمارس بعد في فرصة موثّقة', 'Not yet practised in a verified opportunity')}</span><a class="btn btn-ghost btn-sm" href="#/v/challenges">${L('وثّقها عبر تحدٍّ', 'Verify via a challenge')}</a></li>`).join('')}</ul>` : `<p class="muted">${L('لا مهارات معلّقة.', 'Nothing pending.')}</p>`}
          </section>
          <section class="panel ai-note" data-reveal>
            <div class="panel-h"><h2>${icon('spark')}${L('مهارات ناشئة تستحق البناء', 'Emerging skills worth building')}</h2></div>
            <ul class="why">${gaps.map(g => `<li>${icon('target')}<span><b>${T(D.skill(g.id))}</b>: ${L(`مطلوبة في ${n(g.n)} من الفرص الحالية ولم تُوثَّق لديك بعد`, `asked for in ${g.n} current opportunities and not yet verified for you`)}</span></li>`).join('')}</ul>
          </section>
        </div>
      </div>`;
    },

    experience(me) {
      return me.experiences.length ? `<ol class="xp-line">${me.experiences.map(x => `<li data-reveal>
          <span class="xp-when">${T(x.when)}</span>
          <div class="xp-body">
            <h3>${esc(T(x.role))}</h3>
            <p class="opp-org">${icon('shield')}${T(D.org(x.org).name)} · ${L(`${n(x.hours)} ساعة موثّقة`, `${x.hours} verified hours`)} · ${'★'.repeat(x.rating)}<span class="dim">${'★'.repeat(5 - x.rating)}</span></p>
            <p class="xp-out">${esc(T(x.outcome))}</p>
            <div class="opp-skills">${x.skills.map(s => `<span class="tag tag-moss">${T(D.skill(s))}</span>`).join('')}</div>
          </div></li>`).join('')}</ol>`
        : M.empty({ icon: 'briefcase', title: L('سجل الخبرات فارغ', 'No experiences yet'), text: L('كل فرصة تُكملها وتوثّقها الجهة تُضاف هنا مع نتيجتها.', 'Each opportunity you complete and get verified is added here with its outcome.'), action: { act: 'go-opps', label: L('ابدأ بأول فرصة', 'Start with your first opportunity') } });
    },

    recs(me) {
      return `<div class="grid-2"><div class="stack">${me.recommendations.length ? me.recommendations.map(r => `<figure class="rec" data-reveal>
          <blockquote>${esc(T(r.text))}</blockquote>
          <figcaption><b>${esc(T(r.by))}</b><span>${T(D.org(r.org).name)}</span><span class="opp-skills">${r.skills.map(s => `<span class="tag tag-moss">${T(D.skill(s))}</span>`).join('')}</span></figcaption>
        </figure>`).join('') : M.empty({ icon: 'file', title: L('لا توصيات بعد', 'No recommendations yet'), text: L('اطلب توصية من جهة عملتَ معها بعد أول تجربة موثّقة.', 'Request one from an organization after your first verified experience.') })}</div>
        <aside class="panel" data-reveal>
          <div class="panel-h"><h2>${L('اطلب توصية', 'Request a recommendation')}</h2></div>
          <p class="muted" style="margin-bottom:14px">${L('التوصيات المبنية على الأدلة أقوى: اذكر التجربة والمهارات التي تريد أن تشهد لها الجهة.', 'Evidence-based recommendations are stronger: name the experience and skills you want the organization to speak to.')}</p>
          <button class="btn btn-primary btn-sm" data-act="req-rec" ${me.orgs.length ? '' : 'disabled'}>${L('اطلب من جهة', 'Ask an organization')}</button>
        </aside></div>`;
    },

    learning(me) {
      return `<div class="grid-2"><section class="panel" data-reveal>
          <div class="panel-h"><h2>${L('مسار تعلّم مقترح لك', 'Your suggested learning path')}</h2><small>${L('مرتّب حسب ما يقرّبك من المستوى التالي', 'Ordered by what moves you to the next level')}</small></div>
          <ul class="rows learn">${me.learning.map(it => { const p = learnProgress(it); return `<li>
            <div class="ln-top"><b>${esc(T(it.title))}</b><span class="tag ${p >= 100 ? 'tag-moss' : 'tag-line'}">${p >= 100 ? L('مكتمل', 'Completed') : L(`${n(it.hours)} ساعات`, `${it.hours} h`)}</span></div>
            <p class="hint">${esc(T(it.by))} · ${L('لماذا: ', 'Why: ')}${esc(T(it.why))}</p>
            <div class="ln-row">${M.meter(p)}<b>${pct(p)}</b>${p >= 100 ? '' : `<button class="btn btn-ghost btn-sm" data-act="learn" data-id="${it.id}">${p ? L('تابع', 'Continue') : L('ابدأ', 'Start')}</button>`}</div>
          </li>`; }).join('')}</ul>
        </section>
        <aside class="panel" data-reveal><div class="panel-h"><h2>${L('كيف يُحتسب التعلّم؟', 'How learning counts')}</h2></div>
          <p class="muted">${L('كل برنامج تُكمله يُضاف إلى معيار «التدريب» في مسار ترقيك. التعلّم وحده لا يرفع المستوى، لكنه جزء من الدليل.', 'Each completed programme adds to the Training criterion on your path. Learning alone doesn\'t promote you, but it is part of the evidence.')}</p></aside></div>`;
    },

    achievements() {
      const fresh = M.store.get().user.fresh;
      return `<section class="panel" data-reveal>
        <div class="panel-h"><h2>${L('الأوسمة', 'Badges')}</h2><a class="btn-quiet" href="#/v/courage">${L('رحلة اكتشاف ذاتي', 'My courage journey')}</a></div>
        <div class="badge-grid">${D.badges.map(b => badge({ ...b, on: b.on && !fresh }, true)).join('')}</div>
      </section>`;
    },

    portfolio(me) {
      const mine = (M.store.get().vol.portfolio || []);
      const items = me.portfolio.map(p => ({ ...p, verified: true })).concat(mine.map(p => ({ title: { ar: p.title, en: p.title }, kind: { ar: p.kind, en: p.kind }, note: { ar: p.link || '', en: p.link || '' }, verified: false })));
      return `<div class="pf-head" data-reveal><p class="muted">${L('أعمال حقيقية من تجاربك. ما ارتبط بجهة يظهر موثّقًا.', 'Real work from your experiences. Items tied to an organization show as verified.')}</p>
        <div class="pf-acts"><button class="btn btn-ghost btn-sm" data-act="share">${icon('link')}${L('انسخ رابط ملفي', 'Copy profile link')}</button><button class="btn btn-primary btn-sm" data-act="add-pf">${icon('plus')}${L('أضف عملًا', 'Add work')}</button></div></div>
        ${items.length ? `<div class="pf-grid">${items.map((p, i) => `<article class="pf" data-reveal style="--i:${i}"><span class="pf-kind">${esc(T(p.kind))}</span><h3>${esc(T(p.title))}</h3><p class="hint">${esc(T(p.note))}</p>${p.verified ? `<span class="tag tag-moss">${icon('shield')}${L('موثّق', 'Verified')}${p.org ? ' · ' + T(D.org(p.org).name) : ''}</span>` : `<span class="tag tag-line">${L('أضفته بنفسك', 'Self-added')}</span>`}</article>`).join('')}</div>`
          : M.empty({ icon: 'file', title: L('ملف أعمالك فارغ', 'Your portfolio is empty'), text: L('أضف عملًا أنجزته، أو أكمل فرصة لتُضاف أعمالها موثّقة.', 'Add work you\'ve done, or complete an opportunity to add verified work.') })}`;
    }
  };

  function badge(b, big) {
    return `<div class="badge ${b.on ? '' : 'off'} ${big ? 'big' : ''}" title="${esc(T(b.desc))}"><span class="bd-ic">${icon(b.icon)}</span><b>${T(b.name)}</b>${big ? `<small>${T(b.desc)}</small>` : ''}</div>`;
  }

  function mountDash(root) {
    return M.on(root, {
      tab: el => { tab = el.dataset.tab; M.refresh(); },
      'go-opps': () => M.go('/v/opps'),
      opp: el => M.oppDetail(el.dataset.id),
      apply: el => M.applyOpp(el.dataset.id),
      save: el => M.toggleSave(el.dataset.id),
      learn: el => {
        const it = M.me().learning.find(x => x.id === el.dataset.id);
        const next = Math.min(100, learnProgress(it) + 20);
        M.store.update(s => { s.vol.learning[it.id] = next; });
        M.toast(next >= 100 ? L('أكملتِ البرنامج، وأُضيف إلى معيار التدريب.', 'Programme completed and added to your Training criterion.') : L(`تقدّمتِ إلى ${pct(next)}`, `Progress: ${pct(next)}`));
        M.refresh();
      },
      share: async () => {
        const url = location.href.split('#')[0] + '#/';
        try { await navigator.clipboard.writeText(url); M.toast(L('نُسخ رابط ملفك.', 'Profile link copied.')); }
        catch (e) { M.toast(L('تعذّر النسخ تلقائيًا. انسخ الرابط من شريط العنوان.', 'Couldn\'t copy automatically. Copy the link from the address bar.'), 'err'); }
      },
      'add-pf': () => M.modal({
        title: L('أضف عملًا إلى ملفك', 'Add work to your portfolio'),
        body: `<div class="field" data-f="t"><label for="pf-t">${L('عنوان العمل', 'Title')}</label><input class="input" id="pf-t"><span class="err-msg">${L('اكتب عنوانًا.', 'Enter a title.')}</span></div>
          <div class="field"><label for="pf-k">${L('النوع', 'Type')}</label><select class="select" id="pf-k"><option>${L('تقرير', 'Report')}</option><option>${L('لوحة بيانات', 'Dashboard')}</option><option>${L('عرض تقديمي', 'Presentation')}</option><option>${L('تصميم', 'Design')}</option></select></div>
          <div class="field"><label for="pf-l">${L('رابط (اختياري)', 'Link (optional)')}</label><input class="input" id="pf-l" dir="ltr" placeholder="https://"></div>`,
        actions: [{ label: L('إلغاء', 'Cancel'), kind: 'ghost' }, {
          label: L('أضف', 'Add'), onClick: (close, w) => {
            const t = w.querySelector('#pf-t').value.trim();
            w.querySelector('[data-f="t"]').classList.toggle('invalid', !t);
            if (!t) { w.querySelector('#pf-t').focus(); return false; }
            M.store.update(s => { s.vol.portfolio = (s.vol.portfolio || []).concat([{ title: t, kind: w.querySelector('#pf-k').value, link: w.querySelector('#pf-l').value.trim() }]); });
            M.toast(L('أُضيف العمل. سيظهر «موثّقًا» إذا أكدته جهة.', 'Added. It shows as verified once an organization confirms it.'));
            setTimeout(M.refresh, 50);
          }
        }]
      }),
      'req-rec': () => {
        const me = M.me();
        M.modal({
          title: L('اطلب توصية', 'Request a recommendation'),
          body: `<div class="field"><label for="rr-o">${L('الجهة', 'Organization')}</label><select class="select" id="rr-o">${me.orgs.map(id => `<option value="${id}">${esc(T(D.org(id).name))}</option>`).join('')}</select></div>
            <div class="field"><span class="lbl">${L('المهارات التي تريد أن تشهد لها', 'Skills to speak to')}</span><div class="chips">${me.skills.filter(s => s.verified).map(s => `<button type="button" class="chip" aria-pressed="false" data-s="${s.id}">${T(D.skill(s.id))}</button>`).join('')}</div></div>`,
          onMount: w => w.querySelectorAll('.chip').forEach(c => c.addEventListener('click', () => c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true'))),
          actions: [{ label: L('إلغاء', 'Cancel'), kind: 'ghost' }, { label: L('أرسل الطلب', 'Send request'), onClick: (c, w) => { M.toast(L(`أُرسل الطلب إلى ${T(D.org(w.querySelector('#rr-o').value).name)}.`, `Request sent to ${T(D.org(w.querySelector('#rr-o').value).name)}.`)); } }]
        });
      }
    });
  }

  M.route('/v/profile', { role: 'volunteer', title: ['ملفي الموثّق', 'My verified profile'], render: dashboard, mount: mountDash });

  /* ---------- My path: the development cycle ---------- */
  function levels() {
    const me = M.me(), pr = M.ai.promotion(me);
    return `<div class="page vol">
      <header class="page-head"><div><h1>${L('مساري', 'My path')}</h1><p>${L('ثلاثة مستويات في دورة معرفة واحدة. تنتقل بينها بالكفاءة الموثّقة، ثم تعيد المعرفة لمن بعدك.', 'Three levels in one knowledge cycle. You move through them with verified competence, then give knowledge back.')}</p></div>${levelTag(me.level)}</header>
      <div class="path-grid solo">
        <div class="stack">
          ${D.levels.map(lv => `<section class="lvcard ${lv.id === me.level ? 'now' : lv.id < me.level ? 'past' : ''}" data-reveal>
            <div class="lv-h"><span class="lv-n">${L(n(lv.id).padStart(2, '٠'), '0' + lv.id)}</span><h2>${T(lv.name)}</h2>${lv.id === me.level ? `<span class="tag tag-forest">${L('مستواك الآن', 'You are here')}</span>` : lv.id < me.level ? `<span class="tag tag-moss">${icon('check')}${L('اجتزتَه', 'Completed')}</span>` : ''}</div>
            <p class="muted">${T(lv.line)}</p>
            <ul class="lv-does">${lv.does.map(d => `<li>${T(d)}</li>`).join('')}</ul>
            ${lv.flexible ? `<p class="lv-flex">${icon('clock')}${T(lv.flexible)}</p>` : ''}
          </section>`).join('')}
        </div>
      </div>
      ${pr.done ? '' : `<section class="panel promo" data-reveal>
        <div class="panel-h"><h2>${L(`ما الذي يفصلك عن مستوى ${T(D.level(pr.next).name)}`, `What stands between you and ${T(D.level(pr.next).name)}`)}</h2><b class="promo-pct">${pct(pr.pct)}</b></div>
        <ul class="crit wide">${pr.items.map(i => `<li class="${i.ok ? 'ok' : ''}"><span>${icon(i.ok ? 'check' : 'target')}${T(i.label)}</span><b>${i.unit === 'rating' ? `${n(i.have)} / ${n(i.need)}` : `${n(Math.floor(i.have))} / ${n(i.need)}`}</b>${M.meter(i.ratio * 100, i.ok ? '' : 'sage')}</li>`).join('')}</ul>
        <p class="promo-rule">${icon('shield')}${L('النقاط وساعات التطوع لا تُحتسب هنا. تراها في لوحتك تقديرًا لمشاركتك، لكن الترقي يعتمد على الدليل وحده.', 'Points and hours are not counted here. They recognise your participation on the dashboard, but promotion depends on evidence alone.')}</p>
        <div class="promo-acts"><a class="btn btn-primary btn-sm" href="#/v/challenges">${L('تحديات تبني ما ينقصك', 'Challenges for what\'s missing')}</a><a class="btn btn-ghost btn-sm" href="#/v/opps">${L('فرص تناسب مستواك', 'Opportunities at your level')}</a></div>
      </section>`}
    </div>`;
  }
  M.route('/v/levels', { role: 'volunteer', title: ['مساري', 'My path'], render: levels });
})();
