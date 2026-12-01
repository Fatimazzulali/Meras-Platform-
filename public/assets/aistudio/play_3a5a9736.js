/* =========================================================
   MIRAS gamification: challenges, courage journey, streak together, rewards.
   Routes (role: volunteer): /v/courage (challenges with verification, courage journey, streak together), /v/rewards
   Exposes M.play.suggest(v) and M.play.courage(v) for the dashboard.
   Rule kept throughout: points reward engagement; competence comes from verified evidence.
   ========================================================= */
(function () {
  const D = M.data;
  const L = M.L, T = M.T;

  /* ---------- Challenges ---------- */
  const VERIFY = {
    org: { ar: 'تأكيد الجهة المنظِّمة', en: 'Organisation confirmation' },
    attendance: { ar: 'سجل الحضور', en: 'Attendance record' },
    work: { ar: 'عمل مُسلَّم', en: 'Submitted work' },
    supervisor: { ar: 'تقييم المشرف', en: 'Supervisor evaluation' }
  };
  const CH = [
    {
      id: 'c1', icon: 'mic', diff: 2, points: 250, skill: 'speak', badge: 'b5', milestone: 'present', verify: 'supervisor',
      title: { ar: 'جرّب تكون مقدم', en: 'Try being the host' },
      desc: { ar: 'قدّم فعالية، أدر نقاشًا، أو عرّف بالمتحدثين أمام جمهور حقيقي.', en: 'Present an event, host a discussion or introduce speakers to a real audience.' },
      action: { ar: 'تقديم جلسة أو إدارة حوار لا تقل عن ٢٠ دقيقة', en: 'Host a session or moderate a discussion of at least 20 minutes' },
      criteria: { ar: 'تقييم المشرف لأدائك في الإلقاء ٣ من ٥ فأعلى', en: 'Supervisor rates your delivery 3/5 or higher' },
      deadline: { ar: '٣١ ديسمبر ٢٠٢٦', en: '31 Dec 2026' }
    },
    {
      id: 'c2', icon: 'compass', diff: 2, points: 200, skill: 'event', badge: null, milestone: 'outside', verify: 'org',
      title: { ar: 'اخرج من تخصصك', en: 'Step outside your field' },
      desc: { ar: 'تطوّع في مجال مختلف تمامًا عن تخصصك. محلل بيانات ينظّم فعالية، أو مصمم يكتب محتوى.', en: 'Volunteer in a completely different field — a data analyst organising an event, a designer writing content.' },
      action: { ar: 'إكمال فرصة واحدة في مجال لم تتطوع فيه من قبل', en: 'Complete one opportunity in a field you have never volunteered in' },
      criteria: { ar: 'تأكيد الجهة لإتمام الفرصة كاملة', en: 'The organisation confirms you completed it' },
      deadline: null
    },
    {
      id: 'c3', icon: 'users', diff: 1, points: 150, skill: 'comms', badge: null, milestone: 'community', verify: 'attendance',
      title: { ar: 'اكتشف مجتمعًا جديدًا', en: 'Discover a new community' },
      desc: { ar: 'تطوّع مع فئة لم تعمل معها من قبل، واكتشف احتياجاتها ووجهات نظرها.', en: 'Volunteer with a community you have never worked with and learn its needs and perspectives.' },
      action: { ar: 'حضور فرصتين مع الفئة نفسها، وكتابة ملاحظة قصيرة عمّا تعلمته', en: 'Attend two opportunities with the same community and write a short reflection' },
      criteria: { ar: 'سجل حضور موثّق للفرصتين', en: 'Verified attendance for both opportunities' },
      deadline: { ar: '١٥ يناير ٢٠٢٧', en: '15 Jan 2027' }
    },
    {
      id: 'c4', icon: 'flag', diff: 3, points: 400, skill: 'lead', badge: 'b6', milestone: 'lead', verify: 'supervisor',
      title: { ar: 'قُد لأول مرة', en: 'Lead for the first time' },
      desc: { ar: 'قُد فريقًا تطوعيًا صغيرًا: وزّع المهام، نسّق التنفيذ، وتابع النتائج.', en: 'Lead a small volunteer team: assign tasks, coordinate delivery and follow up on results.' },
      action: { ar: 'قيادة فريق من ٣ متطوعين على الأقل في فرصة واحدة', en: 'Lead a team of at least 3 volunteers in one opportunity' },
      criteria: { ar: 'تقييم المشرف لقيادتك ٤ من ٥ فأعلى', en: 'Supervisor rates your leadership 4/5 or higher' },
      deadline: { ar: '٢٨ فبراير ٢٠٢٧', en: '28 Feb 2027' }
    },
    {
      id: 'c5', icon: 'book', diff: 2, points: 300, skill: 'teach', badge: 'b7', milestone: 'workshop', milestone2: 'mentor', verify: 'work',
      title: { ar: 'علّم مهارة', en: 'Teach a skill' },
      desc: { ar: 'قدّم ورشة قصيرة أو علّم متطوعًا آخر مهارة تتقنها.', en: 'Run a short workshop or teach another volunteer a skill you master.' },
      action: { ar: 'تقديم ورشة لا تقل عن ساعة، أو إرشاد متطوع في ٣ لقاءات', en: 'Deliver a workshop of at least one hour, or mentor a volunteer across 3 meetings' },
      criteria: { ar: 'رفع مادة الورشة وتقييم الحضور أو المتدرب', en: 'Upload the workshop material plus attendee or mentee feedback' },
      deadline: null
    },
    {
      id: 'c6', icon: 'spark', diff: 3, points: 450, skill: 'pm', badge: null, milestone: null, verify: 'org',
      title: { ar: 'ابدأ مبادرة', en: 'Start an initiative' },
      desc: { ar: 'اقترح مبادرة صغيرة ونظّمها، وحوّل فكرتك إلى نشاط مجتمعي عملي.', en: 'Propose and organise a small initiative — turn an idea into a practical community activity.' },
      action: { ar: 'تقديم مقترح لجهة معتمدة وتنفيذ المبادرة مرة واحدة على الأقل', en: 'Submit a proposal to a verified organisation and run the initiative at least once' },
      criteria: { ar: 'موافقة الجهة على المقترح وتأكيد التنفيذ', en: 'The organisation approves the proposal and confirms delivery' },
      deadline: { ar: '٣١ مارس ٢٠٢٧', en: '31 Mar 2027' }
    },
    {
      id: 'c7', icon: 'heart', diff: 1, points: 120, skill: 'team', badge: null, milestone: null, verify: 'attendance',
      title: { ar: 'تطوع مع صديق', en: 'Volunteer with a friend' },
      desc: { ar: 'أكمل تحديًا مع صديق وابنيا سلسلة تطوع مشتركة.', en: 'Complete a challenge with a friend and build a shared volunteering streak.' },
      action: { ar: 'حضور فرصة واحدة مع صديقك المدعو', en: 'Attend one opportunity together with your invited friend' },
      criteria: { ar: 'سجل حضور موثّق لكليكما', en: 'Verified attendance for both of you' },
      deadline: null
    }
  ];
  const ch = id => CH.find(c => c.id === id);

  const GROUP = [
    { id: 'g1', icon: 'leaf', title: { ar: 'تحدي المدينة الخضراء', en: 'Green Madinah challenge' }, desc: { ar: 'فرق من ٥ أشخاص، هدف مشترك: ١٠٠٠ شتلة قبل نهاية الشهر.', en: 'Teams of 5, one shared goal: 1,000 saplings before month end.' }, joined: 38, cap: 50, points: 200, ends: { ar: 'ينتهي ٣١ ديسمبر', en: 'Ends 31 Dec' } },
    { id: 'g2', icon: 'cycle', title: { ar: 'جسر المعرفة', en: 'Knowledge bridge' }, desc: { ar: 'كل خبير يُرشد متطوعَين جديدين خلال ٤ أسابيع، والفريق يحصد النقاط معًا.', en: 'Each expert mentors two new volunteers over 4 weeks; the team earns points together.' }, joined: 14, cap: 30, points: 300, ends: { ar: 'ينتهي ١٥ يناير', en: 'Ends 15 Jan' } }
  ];

  const MILESTONES = [
    { key: 'present', icon: 'mic', title: { ar: 'أول تقديم أمام جمهور', en: 'First public presentation' }, unlock: 'c1' },
    { key: 'lead', icon: 'flag', title: { ar: 'أول تجربة قيادة فريق', en: 'First team leadership' }, unlock: 'c4' },
    { key: 'outside', icon: 'compass', title: { ar: 'أول تطوع خارج التخصص', en: 'First volunteering outside your field' }, unlock: 'c2' },
    { key: 'community', icon: 'users', title: { ar: 'أول تجربة مع مجتمع جديد', en: 'First new community' }, unlock: 'c3' },
    { key: 'workshop', icon: 'book', title: { ar: 'أول ورشة تقدّمها', en: 'First workshop delivered' }, unlock: 'c5' },
    { key: 'mentor', icon: 'cycle', title: { ar: 'أول شخص تُرشده', en: 'First person mentored' }, unlock: 'c5' }
  ];

  const vs = () => M.store.get().vol;
  const status = id => (vs().challenges[id] || {}).status || 'available';
  const verifiedSk = v => M.ai.verifiedSkills(v || D.me);

  /* Milestones already evidenced in the volunteer's record (not from challenges) */
  function recordMilestones(v) {
    const out = {};
    // Outside the specialisation: any verified experience whose skills don't touch the specialisation's core skills
    const core = ['data', 'report', 'kpi'];
    const outside = (v.experiences || []).filter(e => !e.skills.some(s => core.includes(s)));
    if (outside.length) {
      const first = outside[outside.length - 1]; // experiences are newest first
      out.outside = { when: first.when, note: { ar: `${T(D.org(first.org).name)}: ${T(first.role)}`, en: `${T(D.org(first.org).name)}: ${T(first.role)}` } };
    }
    return out;
  }

  /* ---------- Personalised suggestions (real logic over the profile) ---------- */
  function suggest(v = D.me) {
    const sk = verifiedSk(v);
    const gaps = M.ai.gaps(v);
    const gapN = id => (gaps.find(g => g.id === id) || { n: 0 }).n;
    const deep = Object.keys(sk).filter(k => sk[k] >= 3);
    const out = [];
    const add = (id, score, why) => { const st = status(id); if (st === 'verified' || st === 'submitted') return; out.push({ id, score, why }); };

    if (deep.length) add('c5', 90 + deep.length, L(`لديك مستوى متقدم موثّق في ${deep.map(k => T(D.skill(k))).join(' و')}، وتعليمه لغيرك يحوّل خبرتك إلى أثر يتضاعف.`, `You have advanced, verified ${deep.map(k => T(D.skill(k))).join(' and ')} — teaching it multiplies your impact.`));
    if ((v.level || 1) >= 2 && !(v.stats && v.stats.lead)) add('c4', 88, L('لم تُوثَّق لك تجربة قيادة بعد، وهي من شروط الترقي إلى مستوى الخبير والمُمكّن.', 'No leadership experience is verified yet, and it is required to reach Expert & Mentor.'));
    if (!sk.speak) add('c1', 70 + 5 * gapN('speak'), L(`الإلقاء غير موثّق في ملفك، وتطلبه ${M.n(gapN('speak'))} من الفرص المتاحة الآن.`, `Public speaking isn't verified on your profile, and ${gapN('speak')} open opportunities ask for it.`));
    const coreSk = Object.keys(sk).sort((a, b) => sk[b] - sk[a])[0];
    if (coreSk) add('c2', 60, L(`معظم خبرتك الموثّقة في ${T(D.skill(coreSk))}؛ تجربة مجال مختلف تبني مهارات متوازنة.`, `Most of your verified experience is in ${T(D.skill(coreSk))}; a different field builds rounded skills.`));
    const untried = D.fields.filter(f => !(v.interests || []).includes(f.id));
    if (untried.length) add('c3', 55, L(`لم تتطوعي بعد في مجال ${T(untried[0].name)}؛ مجتمع جديد يوسّع فهمك للاحتياجات.`, `You haven't volunteered in ${T(untried[0].name)} yet — a new community widens your view.`));
    if (!sk.pm && (v.level || 1) >= 2) add('c6', 50, L('إدارة المشاريع غير موثّقة بعد، والمبادرة الصغيرة أقصر طريق لإثباتها.', 'Project management isn\'t verified yet; a small initiative is the shortest way to prove it.'));
    if (!vs().duo) add('c7', 40, L('لا توجد لديك سلسلة مشتركة بعد؛ التطوع مع صديق يضاعف الالتزام.', 'You have no shared streak yet; volunteering with a friend doubles commitment.'));
    return out.sort((a, b) => b.score - a.score).slice(0, 3).map(s => ({ id: s.id, title: T(ch(s.id).title), why: s.why, points: ch(s.id).points }));
  }

  function courage(v = D.me) {
    const rec = recordMilestones(v);
    const got = vs().courage || {};
    return MILESTONES.map(m => {
      const r = rec[m.key], c = got[m.key];
      return { key: m.key, title: T(m.title), done: !!(r || c), when: r ? T(r.when) : c ? c : '', note: r ? T(r.note) : '', unlock: m.unlock, icon: m.icon };
    });
  }

  M.play = { suggest, courage, challenges: CH };

  /* ---------- Rewards ---------- */
  const CATS = [
    { id: 'course', name: { ar: 'دورات تدريبية', en: 'Training courses' }, icon: 'book' },
    { id: 'cert', name: { ar: 'شهادات مهنية', en: 'Certifications' }, icon: 'shield' },
    { id: 'workshop', name: { ar: 'ورش عمل', en: 'Workshops' }, icon: 'users' },
    { id: 'mentor', name: { ar: 'جلسات إرشاد', en: 'Mentoring' }, icon: 'cycle' },
    { id: 'cv', name: { ar: 'مراجعة السيرة ولينكدإن', en: 'CV & LinkedIn reviews' }, icon: 'file' },
    { id: 'coffee', name: { ar: 'تجارب قهوة', en: 'Coffee' }, icon: 'cup' },
    { id: 'movie', name: { ar: 'تذاكر سينما', en: 'Movie tickets' }, icon: 'ticket' },
    { id: 'invite', name: { ar: 'دعوات حصرية', en: 'Exclusive invitations' }, icon: 'star' },
    { id: 'lead', name: { ar: 'فرص قيادية', en: 'Leadership opportunities' }, icon: 'flag' }
  ];
  const BIZ = {
    sura: { ar: 'مقهى سُرى', en: 'Sura Café' },
    waha: { ar: 'سينما الواحة', en: 'Al Waha Cinema' },
    masar: { ar: 'مسار للتطوير المهني', en: 'Masar Career Studio' }
  };
  const REWARDS = [
    { id: 'r1', cat: 'invite', cost: 1500, stock: 12, partner: { org: 'o5' }, featured: true, title: { ar: 'دعوة لحضور ملتقى رُواد القادة', en: 'Invitation to the Ruwad Leaders Forum' }, desc: { ar: 'مقعد في الصف الأول وجلسة تعارف مع المتحدثين.', en: 'Front-row seat plus a meet-the-speakers session.' } },
    { id: 'r2', cat: 'course', cost: 1200, stock: 30, partner: { org: 'o3' }, title: { ar: 'دورة «تحليل البيانات للأثر الاجتماعي»', en: '"Data for social impact" course' }, desc: { ar: '٨ ساعات بشهادة إتمام.', en: '8 hours with a completion certificate.' } },
    { id: 'r3', cat: 'cert', cost: 2600, stock: 8, partner: { org: 'o3' }, title: { ar: 'رسوم اختبار شهادة إدارة المشاريع التطوعية', en: 'Volunteer project management certification exam fee' }, desc: { ar: 'تغطية كاملة لرسوم الاختبار.', en: 'Full exam fee covered.' } },
    { id: 'r4', cat: 'workshop', cost: 600, stock: 20, partner: { org: 'o6' }, title: { ar: 'ورشة «تصميم مؤشرات الأداء»', en: '"Designing KPIs" workshop' }, desc: { ar: '٣ ساعات حضورية في المدينة المنورة.', en: '3 hours, in person in Madinah.' } },
    { id: 'r5', cat: 'mentor', cost: 900, stock: 6, partner: { org: 'o6' }, title: { ar: 'جلسة إرشاد مع خبير بيانات', en: 'Mentoring session with a data expert' }, desc: { ar: '٤٥ دقيقة عن بُعد مع خبير من مستوى الخبير والمُمكّن.', en: '45 minutes online with an Expert & Mentor.' } },
    { id: 'r6', cat: 'cv', cost: 500, stock: 25, partner: { biz: 'masar' }, title: { ar: 'مراجعة السيرة الذاتية وملف لينكدإن', en: 'CV and LinkedIn profile review' }, desc: { ar: 'ملاحظات مكتوبة تُبرز خبرتك التطوعية الموثّقة.', en: 'Written feedback that highlights your verified volunteering.' } },
    { id: 'r7', cat: 'coffee', cost: 250, stock: 80, partner: { biz: 'sura' }, title: { ar: 'قهوة مختصة لشخصين', en: 'Specialty coffee for two' }, desc: { ar: 'من أي فرع في المدينة المنورة.', en: 'At any branch in Madinah.' } },
    { id: 'r8', cat: 'movie', cost: 400, stock: 0, partner: { biz: 'waha' }, title: { ar: 'تذكرتا سينما', en: 'Two cinema tickets' }, desc: { ar: 'لأي عرض في أيام الأسبوع.', en: 'Any weekday screening.' } },
    { id: 'r9', cat: 'lead', cost: 1800, stock: 3, level: 3, partner: { org: 'o1' }, title: { ar: 'قيادة فريق برنامج «أثر» الشتوي', en: 'Lead Athar\'s winter programme team' }, desc: { ar: 'دور قيادي لفريق من ١٠ متطوعين لمدة شهر.', en: 'Lead a 10-volunteer team for a month.' } },
    { id: 'r10', cat: 'lead', cost: 1100, stock: 4, level: 2, partner: { org: 'o2' }, title: { ar: 'منسق ميداني في حملة غِراس', en: 'Field coordinator, Ghiras campaign' }, desc: { ar: 'تنسيق نقطة زراعة مع ٤ متطوعين.', en: 'Coordinate one planting point with 4 volunteers.' } },
    { id: 'r11', cat: 'workshop', cost: 700, stock: 15, partner: { org: 'o5' }, title: { ar: 'ورشة «الإلقاء بثقة»', en: '"Speak with confidence" workshop' }, desc: { ar: 'تمهيد ممتاز لتحدي «جرّب تكون مقدم».', en: 'A great warm-up for the "Try being the host" challenge.' } },
    { id: 'r12', cat: 'course', cost: 800, stock: 40, partner: { org: 'o4' }, title: { ar: 'دورة الإسعافات الأولية المعتمدة', en: 'Certified first-aid course' }, desc: { ar: 'يوم تدريبي واحد مع اختبار عملي.', en: 'One training day with a practical test.' } }
  ];
  const partnerName = r => r.partner.org ? T(D.org(r.partner.org).name) : T(BIZ[r.partner.biz]);
  const redeemedCount = id => (vs().redeemed || []).filter(x => (x.id || x) === id).length;
  const left = r => Math.max(0, r.stock - redeemedCount(r.id));

  /* ---------- Shared bits ---------- */
  const diffDots = d => `<span class="pl-diff" aria-label="${L('الصعوبة', 'Difficulty')} ${d}/3" title="${L(['', 'سهل', 'متوسط', 'جريء'][d], ['', 'Easy', 'Medium', 'Bold'][d])}">${[1, 2, 3].map(i => `<i class="${i <= d ? 'on' : ''}"></i>`).join('')}<em>${L(['', 'سهل', 'متوسط', 'جريء'][d], ['', 'Easy', 'Medium', 'Bold'][d])}</em></span>`;
  const stTag = id => {
    const s = status(id);
    return {
      available: M.tag(L('متاح', 'Available'), 'tag-line'),
      accepted: M.tag(L('قيد التنفيذ', 'In progress'), 'tag-gold'),
      submitted: M.tag(M.icon('clock') + L('بانتظار تأكيد الجهة', 'Awaiting verification'), 'tag-gold'),
      verified: M.tag(M.icon('shield') + L('موثّق', 'Verified'), 'tag-moss')
    }[s];
  };
  const pts = p => `<b class="pl-pts num">+${M.n(p)}</b>`;
  const configNote = () => `<p class="pl-note">${M.icon('info')}${L('قيم النقاط في هذه النسخة توضيحية وقابلة للضبط من إدارة المنصة. النقاط تحفّز المشاركة ولا تُغني عن الكفاءة الموثّقة.', 'Point values in this prototype are illustrative and configurable by the platform. Points encourage engagement; they never replace verified competence.')}</p>`;

  /* ---------- Challenge detail modal ---------- */
  function openChallenge(id) {
    const c = ch(id), st = status(id), rec = vs().challenges[id] || {};
    const badge = c.badge ? D.badges.find(b => b.id === c.badge) : null;
    let flow = '';
    if (st === 'available') flow = `<button class="btn btn-primary" data-mact="accept">${M.icon('check')}${L('أقبل التحدي', 'Accept challenge')}</button>`;
    if (st === 'accepted') flow = `
      <form class="pl-evidence" novalidate>
        <h3>${L('أرسل دليل الإنجاز', 'Submit your evidence')}</h3>
        <div class="field"><label for="evType">${L('نوع الدليل', 'Evidence type')}</label>
          <select class="select" id="evType">${Object.entries(VERIFY).map(([k, v]) => `<option value="${k}" ${k === c.verify ? 'selected' : ''}>${T(v)}</option>`).join('')}</select></div>
        <div class="field"><label for="evRef">${L('رابط أو وصف مختصر', 'Link or short description')}</label>
          <textarea class="textarea" id="evRef" placeholder="${L('مثال: رابط مادة الورشة، أو اسم الفعالية وتاريخها واسم المشرف', 'e.g. a link to the workshop material, or the event, date and supervisor')}"></textarea>
          <span class="err-msg">${L('اكتب ١٥ حرفًا على الأقل، أو رابطًا يبدأ بـ https://', 'Write at least 15 characters, or a link starting with https://')}</span></div>
        <div class="pl-flow-actions"><button class="btn btn-primary" type="submit">${M.icon('upload')}${L('أرسل للتوثيق', 'Send for verification')}</button>
        <button class="btn btn-quiet" type="button" data-mact="drop">${L('انسحب من التحدي', 'Withdraw')}</button></div>
      </form>`;
    if (st === 'submitted') flow = `
      <div class="lockbox"><b>${M.icon('clock')} ${L('بانتظار تأكيد الجهة', 'Awaiting organisation verification')}</b>
        <span class="muted">${L('أرسلتَ', 'You submitted')}: ${T(VERIFY[rec.evidence.type])} · ${M.esc(rec.evidence.ref)}</span>
        <span class="muted">${L('لن تُضاف النقاط ولا الوسام إلا بعد التوثيق.', 'Points and badge are added only after verification.')}</span></div>
      <button class="btn btn-ghost pl-demo" data-mact="verify">${M.icon('shield')}${L('محاكاة تأكيد الجهة (نسخة تجريبية)', 'Simulate verification (demo)')}</button>`;
    if (st === 'verified') flow = `<div class="lockbox ok"><b>${M.icon('shield')} ${L('موثّق', 'Verified')} · ${M.esc(rec.at || '')}</b><span>${L(`أُضيفت ${M.n(c.points)} نقطة إلى رصيدك`, `${c.points} points added to your balance`)}${badge ? L(` ووسام «${T(badge.name)}»`, ` and the "${T(badge.name)}" badge`) : ''}.</span></div>`;

    M.modal({
      title: `<span class="pl-mico">${M.icon(c.icon)}</span>${T(c.title)}`, size: 'lg',
      body: `
        <p class="pl-mdesc">${T(c.desc)}</p>
        <div class="pl-mmeta">${diffDots(c.diff)} ${stTag(id)} ${pts(c.points)}<span class="muted">${L('نقطة', 'pts')}</span></div>
        <dl class="kv pl-kv">
          <dt>${L('المطلوب', 'Required action')}</dt><dd>${T(c.action)}</dd>
          <dt>${L('معيار الإتمام', 'Completion criteria')}</dt><dd>${T(c.criteria)}</dd>
          <dt>${L('طريقة التوثيق', 'Verification')}</dt><dd>${T(VERIFY[c.verify])}</dd>
          <dt>${L('المهارة التي يبنيها', 'Skill it builds')}</dt><dd>${T(D.skill(c.skill))}</dd>
          <dt>${L('الموعد النهائي', 'Deadline')}</dt><dd>${c.deadline ? T(c.deadline) : L('مفتوح', 'Open')}</dd>
          <dt>${L('الوسام', 'Badge')}</dt><dd>${badge ? T(badge.name) : L('علامة في رحلة اكتشافك', 'A mark on your courage journey')}</dd>
        </dl>
        <div class="pl-flow">${flow}</div>`,
      onMount(wrap, close) {
        wrap.addEventListener('click', e => {
          const b = e.target.closest('[data-mact]'); if (!b) return;
          const a = b.dataset.mact;
          if (a === 'accept') {
            M.store.update(s => { s.vol.challenges[id] = { status: 'accepted', at: today() }; });
            M.toast(L(`قبلتَ «${T(c.title)}». بالتوفيق!`, `Accepted "${T(c.title)}". Good luck!`));
            close(); M.refresh(); setTimeout(() => openChallenge(id), 320);
          }
          if (a === 'drop') {
            M.store.update(s => { delete s.vol.challenges[id]; });
            M.toast(L('انسحبتَ من التحدي. يمكنك العودة إليه متى شئت.', 'Withdrawn. You can come back anytime.'));
            close(); M.refresh();
          }
          if (a === 'verify') { verify(id); close(); M.refresh(); }
        });
        const form = wrap.querySelector('.pl-evidence');
        if (form) form.addEventListener('submit', e => {
          e.preventDefault();
          const type = form.querySelector('#evType').value, ref = form.querySelector('#evRef').value.trim();
          const ok = ref.length >= 15 || /^https:\/\/\S+\.\S+/.test(ref);
          form.querySelector('#evRef').closest('.field').classList.toggle('invalid', !ok);
          if (!ok) { form.querySelector('#evRef').focus(); return; }
          M.store.update(s => { s.vol.challenges[id] = { status: 'submitted', at: today(), evidence: { type, ref } }; });
          M.toast(L('أُرسل الدليل. سنبلغك عند تأكيد الجهة.', 'Evidence sent. We\'ll notify you once verified.'));
          close(); M.refresh(); setTimeout(() => openChallenge(id), 320);
        });
      }
    });
  }
  function today() { return new Date().toLocaleDateString(M.lang() === 'en' ? 'en-GB' : 'ar-SA', { day: 'numeric', month: 'long', year: 'numeric' }); }
  function verify(id) {
    const c = ch(id);
    M.store.update(s => {
      const r = s.vol.challenges[id] || {};
      r.status = 'verified'; r.at = today(); s.vol.challenges[id] = r;
      s.vol.points += c.points;
      s.vol.earned = s.vol.earned || [];
      if (c.badge && !s.vol.earned.includes(c.badge)) s.vol.earned.push(c.badge);
      s.vol.courage = s.vol.courage || {};
      [c.milestone, c.milestone2].forEach(m => { if (m && !s.vol.courage[m]) s.vol.courage[m] = today(); });
    });
    M.toast(L(`وُثّق التحدي! +${M.n(c.points)} نقطة`, `Challenge verified! +${c.points} points`));
  }

  /* ---------- /v/challenges ---------- */
  let tab = 'all', filter = 'all';
  function challengesView() {
    const v = vs();
    const picks = suggest(D.me);
    const doneN = CH.filter(c => status(c.id) === 'verified').length;
    const activeN = CH.filter(c => ['accepted', 'submitted'].includes(status(c.id))).length;
    const badgesN = D.badges.filter(b => b.on).length + (v.earned || []).filter(id => !D.badges.find(b => b.id === id && b.on)).length;
    const tabs = [['all', L('التحديات', 'Challenges')], ['courage', L('رحلة اكتشاف ذاتي', 'My courage journey')], ['duo', L('معًا على السلسلة', 'Streak together')]];
    return `<div class="page pl">
      <header class="pl-hero" data-reveal>
        <div class="pl-hero-copy">
          <p class="pl-brand">MIRAS CHALLENGES</p>
          <h1>${L('تحديات مِراس', 'MIRAS Challenges')}</h1>
          <p class="pl-tagline">${L('تحدَّ نفسك. اكتشف مهارة. اصنع أثرًا مختلفًا.', 'Challenge yourself. Discover a skill. Make a different impact.')}</p>
        </div>
        <dl class="pl-hero-stats">
          <div><dt>${L('رصيدك', 'Balance')}</dt><dd class="num" data-count>${M.n(v.points)}</dd></div>
          <div><dt>${L('السلسلة', 'Streak')}</dt><dd class="num">${M.icon('flame')}${M.n(v.streak)}<small>${L('أسابيع', 'wks')}</small></dd></div>
          <div><dt>${L('تحديات موثّقة', 'Verified')}</dt><dd class="num">${M.n(doneN)}<small>/${M.n(CH.length)}</small></dd></div>
          <div><dt>${L('قيد التنفيذ', 'In progress')}</dt><dd class="num">${M.n(activeN)}</dd></div>
          <div><dt>${L('أوسمة', 'Badges')}</dt><dd class="num">${M.n(badgesN)}</dd></div>
        </dl>
      </header>
      <div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${tab === k}" data-act="tab" data-id="${k}">${l}</button>`).join('')}</div>
      ${tab === 'all' ? allTab(picks) : tab === 'courage' ? courageTab() : duoTab()}
    </div>`;
  }

  function allTab(picks) {
    const [lead, ...rest] = picks;
    const list = CH.filter(c => filter === 'all' || (filter === 'active' ? ['accepted', 'submitted'].includes(status(c.id)) : status(c.id) === filter));
    const fl = [['all', L('الكل', 'All')], ['available', L('متاحة', 'Available')], ['active', L('قيد التنفيذ', 'In progress')], ['verified', L('موثّقة', 'Verified')]];
    return `
      <section class="pl-picks" data-reveal aria-labelledby="pkH">
        <div class="pl-sec-h"><h2 id="pkH">${L('اخترناها لك', 'Picked for you')}</h2><p>${L('مبنية على مهاراتك الموثّقة، وما ينقص ملفك، وشروط مستواك التالي.', 'Based on your verified skills, what your profile lacks, and your next level\'s requirements.')}</p></div>
        ${lead ? `<article class="pl-feature">
          <span class="pl-feature-ico">${M.icon(ch(lead.id).icon)}</span>
          <div>
            <span class="pl-kicker">${M.icon('spark')}${L('الأنسب لك الآن', 'Best fit right now')}</span>
            <h3>${M.esc(lead.title)}</h3>
            <p class="pl-why">${M.esc(lead.why)}</p>
            <div class="pl-feature-meta">${diffDots(ch(lead.id).diff)}${pts(lead.points)}<span>${L('نقطة', 'points')}</span></div>
          </div>
          <button class="btn btn-sage btn-lg" data-act="open" data-id="${lead.id}">${status(lead.id) === 'available' ? L('ابدأ التحدي', 'Start challenge') : L('تابع', 'Continue')}</button>
        </article>` : M.empty({ icon: 'trophy', title: L('أنجزت كل ما اقترحناه', 'You\'ve done everything we suggested'), text: L('تصفح التحديات بالأسفل.', 'Browse the challenges below.') })}
        ${rest.length ? `<ul class="pl-minis">${rest.map(p => `<li><button class="pl-mini" data-act="open" data-id="${p.id}"><span class="pl-mini-ico">${M.icon(ch(p.id).icon)}</span><span><b>${M.esc(p.title)}</b><small>${M.esc(p.why)}</small></span>${pts(p.points)}</button></li>`).join('')}</ul>` : ''}
      </section>

      <section class="pl-all" data-reveal aria-labelledby="allH">
        <div class="pl-sec-h row"><h2 id="allH">${L('كل التحديات', 'All challenges')}</h2>
          <div class="chips" role="group" aria-label="${L('تصفية', 'Filter')}">${fl.map(([k, l]) => `<button class="chip" aria-pressed="${filter === k}" data-act="filter" data-id="${k}">${l}</button>`).join('')}</div></div>
        ${list.length ? `<ol class="pl-list">${list.map((c, i) => `<li class="pl-item st-${status(c.id)}">
            <span class="pl-idx num">${M.n(CH.indexOf(c) + 1).padStart(2, M.lang() === 'en' ? '0' : '٠')}</span>
            <span class="pl-item-ico">${M.icon(c.icon)}</span>
            <div class="pl-item-main"><h3>${T(c.title)}</h3><p>${T(c.desc)}</p>
              <div class="pl-item-meta">${diffDots(c.diff)}<span class="tag tag-line">${M.icon('shield')}${T(VERIFY[c.verify])}</span>${c.deadline ? `<span class="tag tag-line">${M.icon('cal')}${T(c.deadline)}</span>` : ''}${stTag(c.id)}</div></div>
            <div class="pl-item-end">${pts(c.points)}<button class="btn btn-ghost btn-sm" data-act="open" data-id="${c.id}">${status(c.id) === 'available' ? L('التفاصيل', 'Details') : status(c.id) === 'verified' ? L('عرض', 'View') : L('تابع', 'Continue')}</button></div>
          </li>`).join('')}</ol>` : M.empty({ icon: 'trophy', title: L('لا توجد تحديات هنا بعد', 'Nothing here yet'), text: filter === 'verified' ? L('أكمل تحديًا ووثّقه ليظهر هنا.', 'Complete and verify a challenge to see it here.') : L('اختر تحديًا من القائمة الكاملة لتبدأ.', 'Pick one from the full list to start.'), action: { act: 'filter', label: L('اعرض الكل', 'Show all') } })}
        ${configNote()}
      </section>

      <section class="pl-group" data-reveal aria-labelledby="grH">
        <div class="pl-sec-h"><h2 id="grH">${L('تحديات جماعية', 'Team challenges')}</h2><p>${L('هدف واحد، فريق كامل، ونقاط تُقسم على الجميع بعد التوثيق.', 'One goal, a whole team, and points shared after verification.')}</p></div>
        <div class="pl-groups">${GROUP.map(g => { const j = (vs().groups || []).includes(g.id); const n = g.joined + (j ? 1 : 0); return `<article class="pl-gcard ${j ? 'joined' : ''}">
          <div class="pl-g-top"><span class="pl-mini-ico">${M.icon(g.icon)}</span><span class="muted">${T(g.ends)}</span></div>
          <h3>${T(g.title)}</h3><p>${T(g.desc)}</p>
          <div class="pl-g-meter"><span>${L(`${M.n(n)} من ${M.n(g.cap)} مشاركًا`, `${n} of ${g.cap} joined`)}</span>${M.meter(100 * n / g.cap, 'sage')}</div>
          <div class="pl-g-foot">${pts(g.points)}<button class="btn ${j ? 'btn-ghost' : 'btn-primary'} btn-sm" data-act="group" data-id="${g.id}">${j ? L('غادر الفريق', 'Leave team') : L('انضم', 'Join')}</button></div>
        </article>`; }).join('')}</div>
      </section>`;
  }

  function courageTab() {
    const ms = courage(D.me);
    const done = ms.filter(m => m.done).length;
    return `<section class="pl-courage" data-reveal aria-labelledby="cjH">
      <div class="pl-cj-head">
        <div><p class="pl-brand">MY COURAGE JOURNEY</p><h2 id="cjH">${L('رحلة اكتشاف ذاتي', 'My courage journey')}</h2>
        <p class="muted">${L('كل «أول مرة» تخطوها هنا خطوة في ثقتك بنفسك، موثّقة ومحفوظة.', 'Every "first time" here is a step in your confidence — verified and kept.')}</p></div>
        ${M.ring(100 * done / ms.length, 92, L(`${done} من ${ms.length}`, `${done} of ${ms.length}`))}
      </div>
      <ol class="pl-tl" style="--done:${done / ms.length}">
        ${ms.sort((a, b) => b.done - a.done).map(m => `<li class="${m.done ? 'done' : 'next'}">
          <span class="pl-tl-dot">${M.icon(m.done ? 'check' : m.icon)}</span>
          <div class="pl-tl-body"><h3>${M.esc(m.title)}</h3>
            ${m.done ? `<p><span class="tag tag-moss">${M.icon('shield')}${M.esc(m.when)}</span>${m.note ? ` <span class="muted">${M.esc(m.note)}</span>` : ''}</p>`
            : `<p class="muted">${L('يُفتح عبر تحدي', 'Unlocked by')} «${T(ch(m.unlock).title)}»</p><button class="btn btn-quiet btn-sm" data-act="open" data-id="${m.unlock}">${L('ابدأ الآن', 'Start now')} ${M.icon('arrow', 'ico-dir')}</button>`}
          </div></li>`).join('')}
      </ol>
    </section>`;
  }

  const FRIENDS = ['t2', 't5', 't6', 't1'];
  function duoTab() {
    const v = vs(), duo = v.duo;
    const weeks = [1, 2, 1, 2, 1, 1, 2, 1, 2, 1, 1, 1]; // verified activities per week, oldest first
    let body;
    if (!duo) {
      body = `<div class="pl-duo-invite">
        <div><h3>${L('ادعُ صديقًا وابدآ سلسلة مشتركة', 'Invite a friend and start a shared streak')}</h3>
        <p class="muted">${L('تحدّدان هدفًا أسبوعيًا، وتتابعان تقدّم بعضكما، وتحصلان على أوسمة ثنائية.', 'Set a weekly goal together, follow each other\'s progress and earn duo badges.')}</p></div>
        <ul class="pl-friends">${FRIENDS.map(id => { const p = D.person(id); return `<li>${M.avatar(p.name, p.color)}<span><b>${T(p.name)}</b><small>${T(p.spec)}</small></span><button class="btn btn-ghost btn-sm" data-act="invite" data-id="${id}">${M.icon('send')}${L('ادعُ', 'Invite')}</button></li>`; }).join('')}</ul>
        <form class="pl-email" novalidate>
          <div class="field"><label for="duoEmail">${L('أو ادعُ بالبريد الإلكتروني', 'Or invite by email')}</label>
          <div class="pl-email-row"><input class="input" id="duoEmail" type="email" dir="ltr" placeholder="name@example.com" autocomplete="email"><button class="btn btn-primary" type="submit">${L('أرسل الدعوة', 'Send invite')}</button></div>
          <span class="err-msg">${L('اكتب بريدًا صحيحًا مثل name@example.com', 'Enter a valid email like name@example.com')}</span></div>
        </form></div>`;
    } else {
      const friendName = duo.friendId ? T(D.person(duo.friendId).name) : duo.email;
      const color = duo.friendId ? D.person(duo.friendId).color : '#5C5A3A';
      if (duo.status === 'pending') {
        body = `<div class="pl-duo-pending">${M.avatar(duo.friendId ? D.person(duo.friendId).name : '@', color, 'lg')}
          <div><h3>${L('الدعوة بانتظار القبول', 'Invitation pending')}</h3><p class="muted">${L(`أرسلنا دعوتك إلى ${friendName}.`, `We sent your invitation to ${friendName}.`)}</p>
          <div class="pl-flow-actions"><button class="btn btn-ghost pl-demo" data-act="duoAccept">${M.icon('check')}${L('محاكاة قبول الصديق (نسخة تجريبية)', 'Simulate friend accepting (demo)')}</button>
          <button class="btn btn-quiet" data-act="duoCancel">${L('إلغاء الدعوة', 'Cancel invite')}</button></div></div></div>`;
      } else {
        const goal = duo.goal || 2;
        body = `<div class="pl-duo-live">
          <div class="pl-duo-pair">
            <div>${M.avatar(D.me.name, D.me.color, 'lg')}<b>${L('أنتِ', 'You')}</b><span class="num">${M.n(duo.me)}/${M.n(goal)}</span>${M.meter(100 * Math.min(1, duo.me / goal), 'sage')}</div>
            <span class="pl-duo-flame">${M.icon('flame')}<b class="num">${M.n(duo.weeks)}</b><small>${L('أسابيع معًا', 'weeks together')}</small></span>
            <div>${M.avatar(duo.friendId ? D.person(duo.friendId).name : '@', color, 'lg')}<b>${M.esc(friendName)}</b><span class="num">${M.n(duo.them)}/${M.n(goal)}</span>${M.meter(100 * Math.min(1, duo.them / goal), 'sage')}</div>
          </div>
          <div class="pl-duo-goal"><span>${L('الهدف الأسبوعي المشترك', 'Shared weekly goal')}: <b>${L(`${M.n(goal)} أنشطة موثّقة لكل منكما`, `${goal} verified activities each`)}</b></span>
            <div class="chips">${[1, 2, 3].map(g => `<button class="chip" aria-pressed="${g === goal}" data-act="duoGoal" data-id="${g}">${M.n(g)}</button>`).join('')}</div></div>
          <h3 class="pl-sub">${L('أوسمة ثنائية', 'Duo achievements')}</h3>
          <ul class="pl-duo-badges">${[
            { t: L('أسبوعكما الأول', 'Your first week'), on: duo.weeks >= 1 },
            { t: L('٤ أسابيع معًا', '4 weeks together'), on: duo.weeks >= 4 },
            { t: L('تحدٍّ مشترك موثّق', 'A verified joint challenge'), on: status('c7') === 'verified' }
          ].map(b => `<li class="${b.on ? 'on' : ''}">${M.icon(b.on ? 'star' : 'lock')}<span>${b.t}</span></li>`).join('')}</ul>
          <div class="pl-flow-actions"><button class="btn btn-primary btn-sm" data-act="open" data-id="c7">${M.icon('heart')}${L('تحدي «تطوع مع صديق»', '"Volunteer with a friend" challenge')}</button>
          <button class="btn btn-quiet btn-sm" data-act="duoEnd">${L('إنهاء السلسلة المشتركة', 'End shared streak')}</button></div>
        </div>`;
      }
    }
    const max = Math.max(...weeks);
    return `<section class="pl-duo" data-reveal aria-labelledby="duoH">
      <div class="pl-streak">
        <div class="pl-streak-num">${M.icon('flame')}<b class="num">${M.n(v.streak)}</b><span>${L('أسبوعًا متتاليًا', 'weeks in a row')}</span></div>
        <div class="pl-weeks" aria-label="${L('الأنشطة الموثّقة في آخر ١٢ أسبوعًا', 'Verified activities over the last 12 weeks')}">${weeks.map((w, i) => `<i style="--h:${w / max}" class="${i >= weeks.length - v.streak ? 'in' : ''}" title="${M.n(w)}"></i>`).join('')}</div>
        <p class="pl-rule">${M.icon('shield')}${L('لا يُحتسب في السلسلة إلا نشاط تطوعي موثّق من الجهة.', 'Only organisation-verified volunteering counts toward the streak.')}</p>
      </div>
      <div class="pl-sec-h"><h2 id="duoH">${L('معًا على السلسلة', 'Streak together')}</h2></div>
      ${body}
      ${(v.invites || []).length ? `<h3 class="pl-sub">${L('دعواتك', 'Your invitations')}</h3><ul class="rows pl-inv">${v.invites.map(iv => `<li><span>${M.esc(iv.to)}</span><span class="muted">${M.esc(iv.at)}</span>${M.tag(iv.status === 'accepted' ? L('قُبلت', 'Accepted') : iv.status === 'cancelled' ? L('أُلغيت', 'Cancelled') : L('بانتظار الرد', 'Pending'), iv.status === 'accepted' ? 'tag-moss' : 'tag-line')}</li>`).join('')}</ul>` : ''}
    </section>`;
  }

  function startDuo(friendId, email) {
    const to = friendId ? T(D.person(friendId).name) : email;
    M.store.update(s => {
      s.vol.duo = { friendId: friendId || null, email: email || null, status: 'pending', goal: 2, me: 1, them: 0, weeks: 0 };
      s.vol.invites = (s.vol.invites || []).filter(i => i.status !== 'pending').concat([{ to, at: today(), status: 'pending' }]);
    });
    M.toast(L(`أُرسلت الدعوة إلى ${to}`, `Invitation sent to ${to}`));
    M.refresh();
  }

  M.route('/v/courage', {
    role: 'volunteer', title: ['تحديات مِراس', 'MIRAS Challenges'],
    render: challengesView,
    mount(root) {
      const off = M.on(root, {
        tab: el => { tab = el.dataset.id; M.refresh(); },
        filter: el => { filter = el.dataset.id || 'all'; M.refresh(); },
        open: el => openChallenge(el.dataset.id),
        group: el => {
          const id = el.dataset.id, g = GROUP.find(x => x.id === id);
          const was = (vs().groups || []).includes(id);
          M.store.update(s => { s.vol.groups = was ? (s.vol.groups || []).filter(x => x !== id) : (s.vol.groups || []).concat(id); });
          M.toast(was ? L('غادرت الفريق.', 'You left the team.') : L(`انضممت إلى «${T(g.title)}». سنرسل لك تفاصيل فريقك.`, `Joined "${T(g.title)}". We'll send your team details.`));
          M.refresh();
        },
        invite: el => startDuo(el.dataset.id),
        duoAccept: () => {
          M.store.update(s => { s.vol.duo.status = 'accepted'; s.vol.duo.weeks = 1; s.vol.duo.them = 1; (s.vol.invites || []).forEach(i => { if (i.status === 'pending') i.status = 'accepted'; }); });
          M.toast(L('قُبلت الدعوة! بدأت سلسلتكما المشتركة.', 'Invite accepted! Your shared streak has started.')); M.refresh();
        },
        duoCancel: () => {
          M.store.update(s => { s.vol.duo = null; (s.vol.invites || []).forEach(i => { if (i.status === 'pending') i.status = 'cancelled'; }); });
          M.toast(L('أُلغيت الدعوة.', 'Invitation cancelled.')); M.refresh();
        },
        duoGoal: el => { M.store.update(s => { s.vol.duo.goal = +el.dataset.id; }); M.refresh(); },
        duoEnd: () => M.confirm({
          title: L('إنهاء السلسلة المشتركة؟', 'End the shared streak?'), text: L('ستبقى سلسلتك الشخصية كما هي، وتُحفظ أوسمتكما الثنائية.', 'Your personal streak stays; duo badges you earned are kept.'),
          ok: L('أنهِ السلسلة', 'End streak'), onOk: () => { M.store.update(s => { s.vol.duo = null; }); M.toast(L('أُنهيت السلسلة المشتركة.', 'Shared streak ended.')); M.refresh(); }
        })
      });
      const form = root.querySelector('.pl-email');
      const onSub = e => {
        e.preventDefault();
        const inp = form.querySelector('#duoEmail'), val = inp.value.trim();
        const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val);
        inp.closest('.field').classList.toggle('invalid', !ok);
        if (!ok) { inp.focus(); return; }
        startDuo(null, val);
      };
      if (form) form.addEventListener('submit', onSub);
      return () => { off(); if (form) form.removeEventListener('submit', onSub); };
    }
  });

  /* ---------- /v/rewards ---------- */
  let rcat = 'all', rloading = false;

  /* The MIRAS character as the store guide. Poses are the existing assets in volunteer/assets/miras/. */
  const POSE = {
    wave: 'volunteer/assets/miras/mascot-wave.png',
    celebrate: 'volunteer/assets/miras/mascot-celebrate.png',
    explore: 'volunteer/assets/miras/mascot-explore.png',
    learn: 'volunteer/assets/miras/mascot-learn.png',
    plant: 'volunteer/assets/miras/mascot-plant.png'
  };
  const TIPS = [
    ['اضغط «استبدل» ثم أكّد، وستحصل على رمز استلام يظهر في «استبدالاتي».', 'Press "Redeem" and confirm; you get a claim code under "My redemptions".'],
    ['المكافآت التي عليها قفل تحتاج مستوى موثّقًا، والنقاط وحدها لا تفتحها.', 'Rewards with a lock need a verified level; points alone do not open them.'],
    ['نقاطك تأتي من الفرص الموثّقة والتحديات وأسابيع سلسلتك المتتالية.', 'Your points come from verified opportunities, challenges and streak weeks.'],
    ['الكمية محدودة؛ إن نفدت مكافأة اضغط «نبّهني عند التوفر».', 'Stock is limited; if a reward is gone, press "Notify me".']
  ];
  let tipIdx = -1, justRedeemed = null;

  function guide(v, fresh) {
    const eligible = REWARDS.filter(r => left(r) > 0 && !(r.level && D.me.level < r.level));
    const affordable = eligible.filter(r => r.cost <= v.points);
    const next = eligible.filter(r => r.cost > v.points).sort((a, b) => a.cost - b.cost)[0];
    const verifiedN = Object.values(v.challenges || {}).filter(c => c.status === 'verified').length;
    const badgesN = D.badges.filter(b => b.on).length + (v.earned || []).filter(id => !D.badges.find(b => b.id === id && b.on)).length;
    const redeemedN = (v.redeemed || []).length;
    const u = M.store.get().user;
    const first = u && u.name ? T(u.name).split(' ')[0] : '';
    const nextLine = next ? L(`وكل تحدٍ موثّق يقرّبك من «${T(next.title)}».`, `Every verified challenge brings "${T(next.title)}" closer.`) : '';
    let pose, mood, title, text, action = '';
    if (justRedeemed) {
      justRedeemed.shown = true;
      pose = 'celebrate'; mood = 'cheer';
      title = L('مبروك! مكافأتك صارت لك', 'Congratulations! The reward is yours');
      text = L(`استبدلت «${T(justRedeemed.r.title)}». رمز الاستلام <code dir="ltr">${M.esc(justRedeemed.code)}</code> محفوظ في «استبدالاتي».`, `You redeemed "${T(justRedeemed.r.title)}". Claim code <code dir="ltr">${M.esc(justRedeemed.code)}</code> is saved under "My redemptions".`);
    } else if (tipIdx >= 0) {
      pose = 'learn'; mood = 'tip';
      title = L('تلميح سريع', 'Quick tip');
      text = T(TIPS[tipIdx % TIPS.length]);
      action = `<button class="btn btn-quiet btn-sm" data-act="tip">${L('تلميح آخر', 'Another tip')}</button>`;
    } else if (fresh) {
      pose = 'wave'; mood = 'hello';
      title = first ? L(`أهلًا ${M.esc(first)}! هذا متجرك`, `Welcome, ${M.esc(first)}! This is your store`) : L('أهلًا بك في متجرك!', 'Welcome to your store!');
      text = affordable.length ? L(`رصيدك الآن يكفي لـ ${M.n(affordable.length)} ${affordable.length > 2 ? 'مكافآت' : 'مكافأة'}. تصفّح واختر ما يطوّرك.`, `Your balance covers ${affordable.length} reward${affordable.length > 1 ? 's' : ''} right now. Browse and pick what helps you grow.`)
        : L('هنا تتحول نقاطك إلى دورات وإرشاد وتجارب. أكمل التحديات لتبدأ الاستبدال.', 'Here your points become courses, mentoring and experiences. Complete challenges to start redeeming.');
    } else if (affordable.length >= 3 || v.points >= 1500) {
      pose = 'celebrate'; mood = 'rich';
      title = L('رصيدك ممتاز!', 'Great balance!');
      text = L(`يكفي لـ ${M.n(affordable.length)} مكافآت الآن. ابدأ بما يطوّر مهاراتك. ${nextLine}`, `It covers ${affordable.length} rewards now. Start with what grows your skills. ${nextLine}`);
    } else if (!affordable.length) {
      pose = 'explore'; mood = 'short';
      title = L('اقتربت من أول مكافأة', 'Your first reward is close');
      text = next ? L(`ينقصك ${M.n(next.cost - v.points)} نقطة لـ «${T(next.title)}». تحدٍ موثّق واحد قد يكفي!`, `You need ${next.cost - v.points} more points for "${T(next.title)}". One verified challenge may be enough!`) : L('أكمل التحديات لتجمع النقاط.', 'Complete challenges to collect points.');
      action = `<button class="btn btn-primary btn-sm" data-act="earn">${L('ابدأ تحديًا', 'Start a challenge')}</button>`;
    } else {
      pose = 'plant'; mood = 'mid';
      title = L(`رصيدك يكفي لـ ${M.n(affordable.length)} ${affordable.length > 2 ? 'مكافآت' : 'مكافأة'}`, `Your balance covers ${affordable.length} reward${affordable.length > 1 ? 's' : ''}`);
      text = L(`استبدل الآن أو ادّخر لمكافأة أكبر. ${nextLine}`, `Redeem now or save for something bigger. ${nextLine}`);
    }
    const goal = next ? Math.min(100, (v.points / next.cost) * 100) : 100;
    return `<section class="pl-guide is-${mood}" aria-live="polite" data-reveal>
      <div class="pl-guide-fig" aria-hidden="true"><img src="${POSE[pose]}" alt="" width="120" height="140" decoding="async">${mood === 'cheer' ? '<i class="pl-spark s1">✦</i><i class="pl-spark s2">✦</i><i class="pl-spark s3">✦</i>' : ''}</div>
      <div class="pl-guide-say"><b>${title}</b><p>${text}</p>${action}</div>
      <div class="pl-guide-meta">
        ${next ? `<span class="pl-goal-l">${L('هدفك التالي', 'Next goal')}: <b>${T(next.title)}</b></span>${M.meter(goal)}<span class="pl-goal-n num">${M.n(v.points)} / ${M.n(next.cost)}</span>` : `<span class="pl-goal-l">${L('رصيدك يكفي لكل المكافآت المتاحة لمستواك', 'Your balance covers every reward open to your level')}</span>`}
        <ul class="pl-guide-stats">
          <li><b class="num">${M.n(verifiedN)}</b>${L('تحديات موثّقة', 'verified challenges')}</li>
          <li><b class="num">${M.n(badgesN)}</b>${L('أوسمة', 'badges')}</li>
          <li><b class="num">${M.n(redeemedN)}</b>${L('مكافآت مستبدلة', 'redeemed')}</li>
        </ul>
      </div>
    </section>`;
  }
  function rewardsView() {
    const v = vs();
    const fresh = !document.querySelector('.pl-guide'); // arriving from another page, not a re-render
    if (fresh) { tipIdx = -1; justRedeemed = null; }
    if (justRedeemed && justRedeemed.shown) justRedeemed = null; // the celebration plays once
    const list = REWARDS.filter(r => rcat === 'all' || r.cat === rcat);
    const featured = REWARDS.find(r => r.featured);
    const mine = (v.redeemed || []).filter(x => typeof x === 'object');
    const card = r => {
      const cat = CATS.find(c => c.id === r.cat), stock = left(r);
      const lvlLock = r.level && D.me.level < r.level;
      const short = r.cost - v.points;
      let state, btn;
      if (lvlLock) { state = `<p class="pl-lock">${M.icon('lock')}${L(`يتطلب مستوى «${T(D.level(r.level).name)}» موثّقًا. النقاط وحدها لا تشتري الكفاءة.`, `Requires a verified "${T(D.level(r.level).name)}" level. Points alone can't buy competence.`)}</p>`; btn = `<button class="btn btn-ghost btn-sm" data-act="why" data-id="${r.id}">${M.icon('lock')}${L('لماذا مقفل؟', 'Why locked?')}</button>`; }
      else if (stock <= 0) { state = `<p class="pl-lock">${M.icon('info')}${L('نفدت الكمية حاليًا.', 'Out of stock for now.')}</p>`; btn = `<button class="btn btn-ghost btn-sm" data-act="notify" data-id="${r.id}">${L('نبّهني عند التوفر', 'Notify me')}</button>`; }
      else if (short > 0) { state = `<p class="pl-lock">${L(`تحتاج ${M.n(short)} نقطة إضافية`, `You need ${M.n(short)} more points`)}</p>`; btn = `<button class="btn btn-ghost btn-sm" data-act="earn">${L('اكسب نقاطًا', 'Earn points')}</button>`; }
      else { state = ''; btn = `<button class="btn btn-primary btn-sm" data-act="redeem" data-id="${r.id}">${L('استبدل', 'Redeem')}</button>`; }
      return `<li class="pl-rw ${lvlLock || stock <= 0 || short > 0 ? 'is-locked' : ''}">
        <span class="pl-rw-ico">${M.icon(cat.icon)}</span>
        <div class="pl-rw-main"><span class="pl-rw-cat">${T(cat.name)}</span><h3>${T(r.title)}</h3><p>${T(r.desc)}</p>
          <span class="pl-partner">${M.icon('handshake')}${L('بدعم من', 'Contributed by')} ${partnerName(r)}</span>${state}</div>
        <div class="pl-rw-end"><b class="pl-cost num">${M.n(r.cost)}<small>${L('نقطة', 'pts')}</small></b><small class="muted">${stock > 0 ? L(`متبقٍ ${M.n(stock)}`, `${stock} left`) : L('نفدت', 'Sold out')}</small>${btn}</div>
      </li>`;
    };
    return `<div class="page pl">
      <header class="page-head pl-rhead" data-reveal>
        <div><h1>${L('متجر المكافآت', 'Rewards marketplace')}</h1><p>${L('استبدل نقاطك بما يطوّرك ويكافئك: دورات وشهادات وإرشاد وتجارب، يقدّمها شركاء معتمدون.', 'Trade points for things that grow and reward you — courses, certificates, mentoring and experiences from approved partners.')}</p></div>
        <div class="pl-balance"><span>${L('رصيدك', 'Your balance')}</span><b class="num" data-count>${M.n(v.points)}</b><a class="btn btn-quiet btn-sm" href="#/v/challenges">${L('اكسب المزيد من التحديات', 'Earn more from challenges')} ${M.icon('arrow', 'ico-dir')}</a></div>
      </header>
      ${guide(v, fresh)}
      ${featured && rcat === 'all' ? `<article class="pl-rfeature" data-reveal>
        <div><span class="pl-kicker">${M.icon('star')}${L('مكافأة مميزة', 'Featured reward')}</span><h2>${T(featured.title)}</h2><p>${T(featured.desc)} · ${partnerName(featured)}</p></div>
        <div class="pl-rfeature-end"><b class="num">${M.n(featured.cost)}<small>${L('نقطة', 'pts')}</small></b>${left(featured) > 0 && v.points >= featured.cost ? `<button class="btn btn-sage" data-act="redeem" data-id="${featured.id}">${L('استبدل الآن', 'Redeem now')}</button>` : `<span class="muted">${left(featured) <= 0 ? L('نفدت', 'Sold out') : L(`تحتاج ${M.n(featured.cost - v.points)} نقطة`, `Need ${M.n(featured.cost - v.points)} points`)}</span>`}</div>
      </article>` : ''}
      <div class="pl-rcats chips" role="group" aria-label="${L('الفئات', 'Categories')}">
        <button class="chip" aria-pressed="${rcat === 'all'}" data-act="cat" data-id="all">${L('الكل', 'All')}</button>
        ${CATS.map(c => `<button class="chip" aria-pressed="${rcat === c.id}" data-act="cat" data-id="${c.id}">${T(c.name)}</button>`).join('')}
      </div>
      <div class="grid-2 pl-rgrid">
        <div aria-live="polite">${rloading ? M.skeleton(3) : list.length ? `<ul class="pl-rwlist" data-reveal>${list.map(card).join('')}</ul>` : M.empty({ icon: 'gift', title: L('لا مكافآت في هذه الفئة حاليًا', 'No rewards in this category yet'), text: L('يضيف الشركاء مكافآت جديدة باستمرار.', 'Partners add new rewards regularly.'), action: { act: 'cat', label: L('اعرض كل الفئات', 'Show all categories') } })}</div>
        <aside class="stack">
          <section class="panel" data-reveal><div class="panel-h"><h2>${L('استبدالاتي', 'My redemptions')}</h2><small>${M.n(mine.length)}</small></div>
            ${mine.length ? `<ul class="rows pl-mine">${mine.slice().reverse().map(x => { const r = REWARDS.find(y => y.id === x.id); return `<li><b>${T(r.title)}</b><span class="muted">${M.esc(x.at)} · −${M.n(r.cost)}</span><code dir="ltr">${M.esc(x.code)}</code></li>`; }).join('')}</ul>`
              : `<p class="muted">${L('لم تستبدل أي مكافأة بعد. ستظهر هنا مع رمز الاستلام.', 'Nothing redeemed yet. Redemptions appear here with a claim code.')}</p>`}
          </section>
          <section class="panel pl-howto" data-reveal><h2>${L('كيف تكسب النقاط؟', 'How do points work?')}</h2>
            <ul class="why"><li>${M.icon('check')}<span>${L('فرص تطوع موثّقة من الجهة', 'Organisation-verified opportunities')}</span></li><li>${M.icon('check')}<span>${L('تحديات مِراس بعد توثيقها', 'MIRAS challenges, once verified')}</span></li><li>${M.icon('check')}<span>${L('أسابيع سلسلتك المتتالية', 'Consecutive streak weeks')}</span></li></ul>
            ${configNote()}</section>
        </aside>
      </div>
    </div>`;
  }

  M.route('/v/rewards', {
    role: 'volunteer', title: ['متجر المكافآت', 'Rewards'],
    render: rewardsView,
    mount(root) {
      let t;
      const off = M.on(root, {
        tip: () => { tipIdx++; justRedeemed = null; M.refresh(); },
        cat: el => { rcat = el.dataset.id || 'all'; tipIdx++; justRedeemed = null; rloading = true; M.refresh(); clearTimeout(t); t = setTimeout(() => { rloading = false; M.refresh(); }, 280); },
        redeem: el => {
          const r = REWARDS.find(x => x.id === el.dataset.id), v = vs();
          if (left(r) <= 0) { M.toast(L('عذرًا، نفدت الكمية للتو.', 'Sorry, this just sold out.'), 'err'); M.refresh(); return; }
          if (v.points < r.cost) { M.toast(L('رصيدك لا يكفي لهذه المكافأة.', 'Not enough points for this reward.'), 'err'); return; }
          M.confirm({
            title: L('تأكيد الاستبدال', 'Confirm redemption'),
            text: L(`ستستبدل ${M.n(r.cost)} نقطة بـ «${T(r.title)}». سيبقى رصيدك ${M.n(v.points - r.cost)} نقطة.`, `You'll spend ${M.n(r.cost)} points on "${T(r.title)}". Your balance will be ${M.n(v.points - r.cost)}.`),
            ok: L('استبدل', 'Redeem'),
            onOk: () => {
              const code = 'MRS-' + Math.random().toString(36).slice(2, 6).toUpperCase();
              M.store.update(s => { s.vol.points -= r.cost; s.vol.redeemed = (s.vol.redeemed || []).concat([{ id: r.id, at: today(), code }]); });
              justRedeemed = { r, code }; tipIdx = -1;
              M.toast(L(`تم الاستبدال! رمز الاستلام ${code}`, `Redeemed! Claim code ${code}`)); M.refresh();
              const g = document.querySelector('.pl-guide'); if (g) g.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          });
        },
        why: el => {
          const r = REWARDS.find(x => x.id === el.dataset.id);
          const p = M.ai.promotion(D.me);
          M.modal({
            title: L('لماذا هذه المكافأة مقفلة؟', 'Why is this reward locked?'), size: 'sm',
            body: `<p class="mtext">${L(`الأدوار القيادية تحتاج كفاءة مثبتة، لذلك تتطلب مستوى «${T(D.level(r.level).name)}» موثّقًا مهما كان رصيد النقاط.`, `Leadership roles need proven competence, so they require a verified "${T(D.level(r.level).name)}" level regardless of points.`)}</p>
              <p class="pl-sub">${L(`تقدّمك نحو المستوى التالي: ${M.pct(p.pct)}`, `Progress to next level: ${M.pct(p.pct)}`)}</p>${M.meter(p.pct)}`,
            actions: [{ label: L('حسنًا', 'OK') }]
          });
        },
        notify: el => { M.store.update(s => { s.vol.notify = (s.vol.notify || []).concat(el.dataset.id); }); M.toast(L('سننبهك فور توفرها.', 'We\'ll let you know when it\'s back.')); },
        earn: () => M.go('/v/challenges')
      });
      return () => { off(); clearTimeout(t); };
    }
  });
})();
