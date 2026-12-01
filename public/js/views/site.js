/* =========================================================
   MIRAS public site.
   Flow: header → hero → how it works → choose your path → knowledge journey
         → challenges → discover talent → impact (demo figures) → partners → FAQ → footer
   ========================================================= */
(function () {
  const { L, T, n, icon, esc } = M;
  const D = M.data;

  const SLOGAN = () => L('عطاء يُقدّر، وكفاءة تُثبت، وفرص تُصنع', 'Giving that is valued, competence that is proven, opportunities that are made');
  const pad = v => L(n(v).padStart(2, '٠'), String(v).padStart(2, '0'));

  /* Role definitions shared with the sign-in screen.
     `home: false` keeps a path out of the homepage while its sign-in and portal stay available. */
  M.roles = [
    {
      id: 'volunteer', no: '01', accent: '#1E7A4C',
      title: ['أنا متطوع', 'I\'m a volunteer'], en: 'Volunteer',
      line: ['ابدأ رحلة نمو تُرى وتُقاس', 'Start a growth journey you can see and measure'],
      points: [['اكتشف الفرص', 'Discover opportunities'], ['ابنِ مهاراتك', 'Build skills'], ['تابع نموك', 'Track your growth']],
      glyph: '<path d="M60 104V58"/><path d="M60 72c-14 0-26-9-28-26 16 0 27 9 28 26z"/><path d="M60 62c12-1 24-10 25-26-15 1-25 10-25 26z"/><circle cx="60" cy="30" r="8"/>'
    },
    {
      id: 'organization', no: '02', accent: '#A7700F',
      title: ['أنا جهة / جمعية', 'I\'m an organization'], en: 'Organization',
      line: ['اصنع فرصًا وابنِ فرقًا تُحدث أثرًا', 'Create opportunities and build teams that deliver'],
      points: [['أنشئ فرصًا تطوعية', 'Create opportunities'], ['اكتشف المتطوعين المناسبين', 'Find suitable volunteers'], ['ابنِ الفرق وأدِرها', 'Build and manage teams']],
      glyph: '<circle cx="60" cy="40" r="10"/><circle cx="34" cy="72" r="9"/><circle cx="86" cy="72" r="9"/><path d="M60 50v14M42 68l10-6M78 68l-10-6"/><path d="M28 98c2-10 10-16 18-16M92 98c-2-10-10-16-18-16M44 100c2-12 9-18 16-18s14 6 16 18"/>'
    },
    {
      id: 'company', no: '03', accent: '#6A5BD6',
      title: ['أنا شركة / شريك أعمال', 'I\'m a company or business partner'], en: 'Business partner',
      line: ['اكتشف مواهب أثبتت نفسها بالتجربة', 'Discover talent proven through real experience'],
      points: [['اكتشف المواهب الصاعدة', 'Discover emerging talent'], ['استعرض المهارات الموثّقة', 'Explore verified skills'], ['تواصل مع الكفاءات', 'Connect with qualified people']],
      glyph: '<circle cx="52" cy="52" r="26"/><path d="M71 71l24 24"/><path d="M41 52l8 8 15-16"/>'
    },
    {
      id: 'business', no: '04', accent: '#C25E22', home: false,
      title: ['أنا صاحب مشروع', 'I\'m a project owner'], en: 'Project owner',
      line: ['اربط مشروعك بأصحاب الخبرة', 'Connect your project with skilled people'],
      points: [['جد متعاونين مهرة', 'Find skilled collaborators'], ['اكتشف أصحاب الخبرة', 'Discover relevant expertise'], ['اربط المشاريع بالمواهب', 'Connect projects with talent']],
      glyph: '<path d="M30 80c0-22 14-40 34-44-2 22-14 40-34 44z"/><path d="M90 80c0-22-14-40-34-44 2 22 14 40 34 44z"/><path d="M38 96h44"/>'
    }
  ];
  const homeRoles = () => M.roles.filter(r => r.home !== false);

  const roleCard = (r, i) => `
    <a class="rolecard ${i === 0 ? 'lead' : ''}" href="#/auth/${r.id}" data-role="${r.id}" style="--accent:${r.accent}" data-reveal>
      <span class="rc-no">${pad(i + 1)}</span>
      <svg class="rc-glyph" viewBox="0 0 120 120" aria-hidden="true">${r.glyph}</svg>
      <span class="rc-body">
        <b class="rc-title">${T(r.title)}</b>
        <span class="rc-en" lang="en">${r.en}</span>
        <span class="rc-line">${T(r.line)}</span>
        <ul class="rc-points">${r.points.map(p => `<li>${T(p)}</li>`).join('')}</ul>
      </span>
      <span class="rc-go">${L('ابدأ من هنا', 'Start here')}${icon('arrow', 'ico-dir')}</span>
    </a>`;

  /* Header: Arabic mark on the right, the MIRAS wordmark on the left behind an angled cut.
     The bar is always laid out right-to-left so the two names keep their places in both languages. */
  const sitebar = () => {
    const u = M.store.get().user;
    const cta = u
      ? `<a class="btn btn-primary btn-sm" href="#${M.roleHome(u.role)}">${L('لوحتي', 'My dashboard')}</a>`
      : `<a class="btn btn-primary btn-sm" href="#/roles">${L('اختر مسارك', 'Choose your path')}</a>`;
    const links = `
      <a href="#/" data-jump="how">${L('كيف يعمل', 'How it works')}</a>
      <a href="#/" data-jump="paths">${L('المسارات', 'Paths')}</a>
      <a href="#/" data-jump="journey">${L('رحلة المعرفة', 'Knowledge journey')}</a>
      <a href="#/" data-jump="talent">${L('للجهات والشركات', 'For organizations')}</a>`;
    return `
    <header class="sitebar" dir="rtl">
      <a class="brand-ar" href="#/" aria-label="${L('مِراس، الرئيسية', 'MIRAS home')}">${M.logo()}<b>مِراس</b></a>
      <nav class="sitenav" aria-label="${L('أقسام الصفحة', 'Page sections')}" dir="${M.lang() === 'en' ? 'ltr' : 'rtl'}">${links}</nav>
      <div class="sb-end">
        <button class="iconbtn" data-act="lang" aria-label="${L('English', 'العربية')}">${icon('globe')}<span>${L('EN', 'ع')}</span></button>
        ${cta}
      </div>
      <button class="sb-menu" data-act="menu" aria-expanded="false" aria-controls="sbsheet" aria-label="${L('القائمة', 'Menu')}">${icon('menu')}</button>
      <a class="brand-en" href="#/" tabindex="-1" aria-hidden="true"><span>MIRAS</span></a>
      <div class="sb-sheet" id="sbsheet" hidden dir="${M.lang() === 'en' ? 'ltr' : 'rtl'}">
        <nav aria-label="${L('أقسام الصفحة', 'Page sections')}">${links}</nav>
        <div class="sb-sheet-end">
          <button class="iconbtn" data-act="lang">${icon('globe')}<span>${L('English', 'العربية')}</span></button>
          ${cta}
        </div>
      </div>
    </header>`;
  };

  /* The development cycle: Learner -> Practitioner -> Expert -> mentors the next learners */
  M.cycleSVG = (current = 0, opts = {}) => {
    const label = lv => opts.labels ? T(opts.labels[lv]) : T(D.level(lv).name);
    const nodes = [{ x: 160, y: 38, lv: 1 }, { x: 266, y: 222, lv: 2 }, { x: 54, y: 222, lv: 3 }];
    return `<svg class="cycle" viewBox="-14 -14 348 336" role="img" aria-label="${L('دورة المعرفة: المتعلّم ثم الممارس ثم الخبير الذي يُرشد المتعلمين الجدد', 'Knowledge cycle: learner, practitioner, then the expert who mentors new learners')}">
      <defs><path id="cyc" d="M160 38 A 122 122 0 0 1 266 222 A 122 122 0 0 1 54 222 A 122 122 0 0 1 160 38"/></defs>
      <g class="cy-orbit" aria-hidden="true"><circle cx="160" cy="160" r="150"/><circle class="cy-orbit-dot" cx="160" cy="10" r="3.5"/></g>
      <g class="cy-orbit b" aria-hidden="true"><circle cx="160" cy="160" r="104"/></g>
      <use href="#cyc" class="cy-track"/>
      <use href="#cyc" class="cy-flow"/>
      <circle r="5" class="cy-dot"><animateMotion dur="7s" repeatCount="indefinite" rotate="auto"><mpath href="#cyc"/></animateMotion></circle>
      <circle r="4" class="cy-dot b"><animateMotion dur="7s" begin="-2.33s" repeatCount="indefinite"><mpath href="#cyc"/></animateMotion></circle>
      <circle r="4" class="cy-dot b"><animateMotion dur="7s" begin="-4.66s" repeatCount="indefinite"><mpath href="#cyc"/></animateMotion></circle>
      ${nodes.map(nd => `<g class="cy-node ${current === nd.lv ? 'on' : ''}" data-lv="${nd.lv}" transform="translate(${nd.x} ${nd.y})"${opts.interactive ? ` tabindex="0" role="button" aria-label="${label(nd.lv)}: ${T(opts.roles[nd.lv])}"` : ''}><g class="cy-node-in">
        <circle r="30"/><text class="cy-n" y="-2">${pad(nd.lv)}</text>
        <text class="cy-l" y="52">${label(nd.lv)}</text></g></g>`).join('')}
      <text class="cy-mid" x="160" y="150">${L('دورة المعرفة', 'Knowledge cycle')}</text>
      <text class="cy-mid2" x="160" y="172">${L('الخبير يُرشد، والمتعلّم ينمو', 'Experts mentor, learners grow')}</text>
    </svg>`;
  };

  const FAQ = [
    [['هل تحدد النقاط والساعات مستواي؟', 'Do points and hours decide my level?'],
     ['لا. النقاط تشجّع المشاركة، لكن الترقي بين المستويات يعتمد على مهارات موثّقة وخبرة عملية وتدريب وجودة أداء وتقييمات الجهات. لن تنتقل إلى مستوى أعلى بالنقاط وحدها.', 'No. Points encourage engagement, but moving between levels depends on verified skills, practical experience, training, quality of work and organisation evaluations. Points alone never promote you.']],
    [['كيف تُوثَّق مهاراتي؟', 'How are my skills verified?'],
     ['تُوثَّق المهارة عندما تؤكدها جهة عملتَ معها: بتقييم الأداء، أو سجل حضور، أو عمل مُسلَّم، أو تقييم مشرف. كل مهارة في ملفك تظهر مع الدليل والجهة التي وثّقتها.', 'A skill is verified when an organisation you worked with confirms it: through a performance evaluation, attendance record, delivered work or a supervisor review. Each skill shows its evidence and who verified it.']],
    [['لماذا تقترح المنصة هذه الفرصة أو هذا التحدي؟', 'Why does MIRAS suggest this opportunity or challenge?'],
     ['كل ترشيح يأتي مع أسبابه: المهارات المطابقة، المجال، المدينة، والمستوى. إن كانت فرصة مقفلة فستعرف بالضبط ما الذي ينقصك لفتحها.', 'Every suggestion comes with its reasons: matching skills, field, city and level. If an opportunity is locked, you see exactly what is missing to unlock it.']],
    [['كيف تختار الشركات المواهب؟', 'How do companies discover talent?'],
     ['يُرتَّب المرشحون حسب الكفاءة الموثّقة والخبرة ذات الصلة وجودة الأداء، لا حسب عدد الساعات أو النقاط. الترشيح يُشرح دائمًا، والقرار النهائي بيد إنسان.', 'Candidates are ranked by verified competence, relevant experience and quality of work, not by hours or points. Rankings are always explained and a person makes the final decision.']],
    [['هل يمكن للخبير أن يساهم دون التزام ميداني كامل؟', 'Can experts contribute without full field commitment?'],
     ['نعم. يستطيع الخبير الإرشاد عن بُعد، أو تقييم المشاريع، أو تقديم ورشة، أو ساعة استشارة. المعرفة تنتقل دون أن يُطلب منه الحضور نفسه المطلوب من المبتدئ.', 'Yes. Experts can mentor remotely, evaluate projects, run a workshop or give an advisory hour. Knowledge moves on without the same field commitment asked of beginners.']]
  ];

  const STEPS = [
    [['اختر مسارك وابنِ ملفك', 'Choose your path, build your profile'], ['دقيقتان: مدينتك، وقتك، والمجالات التي تهمك.', 'Two minutes: your city, your time and the fields you care about.']],
    [['تطوّع وخُض التحديات', 'Volunteer and take on challenges'], ['فرص تناسبك، وتحديات تكسب منها XP (نقاط الخبرة) وأوسمة.', 'Opportunities that fit you, and challenges that earn XP (experience points) and badges.']],
    [['تُوثّق الجهة ما أتقنته', 'Organizations verify what you mastered'], ['كل مهارة تُضاف إلى ملفك مع دليلها.', 'Every skill joins your profile with its evidence.']],
    [['تُفتح لك أبواب أكبر', 'Bigger doors open'], ['فرص متقدمة، وجهات وشركات تبحث عنك.', 'Advanced opportunities, and organizations looking for you.']]
  ];

  /* The empowerment cycle as shown on the homepage */
  const CYCLE_LABELS = { 1: ['المتعلّم', 'Learner'], 2: ['الممارس', 'Practitioner'], 3: ['المُمكّن', 'Empowered'] };
  const CYCLE_ROLES = { 1: ['المتعلّمون ينمون', 'Learners grow'], 2: ['الممارسون يكتسبون الخبرة', 'Practitioners gain experience'], 3: ['المُمكّنون يُرشدون الجدد', 'The empowered mentor newcomers'] };

  /* A volunteer's growth path (a general journey, not a specific person) */
  const GROWTH = [
    { lv: 1, t: ['بدأت متطوعة', 'She started as a volunteer'], d: ['كانت هذه أول خطوة لها في عالم التطوع، وبدأت من فرص بسيطة ساعدتها على اكتساب التجربة.', 'This was her first step into volunteering, starting with simple opportunities that helped her gain experience.'] },
    { lv: 1, t: ['اكتشفت مهاراتها', 'She discovered her skills'], d: ['من خلال التجارب والمشاركة في الفرص التطوعية، بدأت تكتشف مهارات وقدرات جديدة لم تكن تعرف أنها تمتلكها.', 'Through experience and taking part in opportunities, she began discovering skills and abilities she did not know she had.'] },
    { lv: 2, t: ['اكتسبت الخبرة والمهارات', 'She gained experience and skills'], d: ['تراكمت لديها الخبرة، وأصبحت أكثر قدرة على تنفيذ المهام وتحمل المسؤولية وتقديم قيمة حقيقية.', 'Her experience built up, and she became more able to deliver tasks, take responsibility and add real value.'] },
    { lv: 3, t: ['تمكّنت ومكّنت غيرها', 'Empowered, she empowered others'], d: ['لم يتوقف أثرها عند تطوير نفسها، بل بدأت تنقل خبرتها ومهاراتها إلى متطوعين آخرين، وتساعدهم على التطور واكتساب المهارات.', 'Her impact did not stop at her own growth; she began passing her experience and skills to other volunteers, helping them develop.'] },
    { lv: 3, t: ['أصبحت صاحبة أثر وخبرة', 'She became a person of impact and expertise'], d: ['استقطبتها إحدى الشركات للاستفادة من مهاراتها وخبرتها، وأصبحت مؤهلة لتقديم الاستشارات أو قيادة فريق تطوعي جديد وتمكين أفراده.', 'A company brought her on for her skills and experience, and she became qualified to advise or to lead and empower a new volunteer team.'] }
  ];


  const partnerMark = p => `<li class="pm"><b>${typeof p.short === 'string' ? p.short : T(p.short)}</b><span>${T(p.name)}</span></li>`;

  /* A hand-drawn stroke, used where the layout itself is a path */
  const scribble = cls => `<svg class="scrib ${cls}" viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true"><path d="M4 26 C 70 6, 120 34, 190 20 S 320 6, 380 24 S 520 34, 596 14"/></svg>`;

  function home() {
    const stats = D.demoStats;
    return `<div class="site">
      ${sitebar()}
      <main id="main">
        <!-- 1. Hero -->
        <section class="film hero" aria-labelledby="heroTitle">
          <div class="beams" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
          <div class="hero-mark" aria-hidden="true"><div class="hero-mark-in" data-logo></div></div>
          <canvas class="particles" aria-hidden="true"></canvas>
          <div class="wrap hero-grid">
            <div class="film-core">
              <h1 class="film-slogan" id="heroTitle">${SLOGAN()}</h1>
              <p class="hero-sub">${L('مِراس منصة سعودية تحوّل التطوع إلى رحلة نمو: فرص تناسبك، مهارات تُوثّقها الجهات، وأبواب تُفتح لك.', 'MIRAS is a Saudi platform that turns volunteering into a growth journey: opportunities that fit you, skills verified by organizations, and doors that open.')}</p>
              <div class="film-ctas">
                <a class="btn btn-primary btn-lg" href="#/roles">${L('اختر مسارك', 'Choose your path')}</a>
                <a class="btn btn-ghost btn-lg" href="#/" data-jump="how">${L('كيف يعمل مِراس', 'How MIRAS works')}</a>
              </div>
            </div>
            <div class="hero-art" aria-hidden="true">
              <img class="hero-mascot" src="img/mascot-hero.png" alt="" width="472" height="696" loading="eager">
            </div>
          </div>
        </section>

        <!-- 2. How MIRAS works -->
        <section class="how" id="how" aria-labelledby="howTitle">
          <div class="wrap">
            <div class="how-msg">
              <h2 class="msg-big" id="howTitle">${L('كل عطاء يترك أثرًا، وكل مهارة تفتح فرصة', 'Every contribution leaves an impact, and every skill opens an opportunity')}</h2>
              <p class="msg-read" data-highlight>${L(
                'يحوّل مِراس التطوع إلى <em>رحلة نمو</em>. كل ساعة تقضيها تصبح <em>دليلًا موثّقًا</em> على ما تستطيع، وكل تقييم يقرّبك من <em>فرصة جديدة</em>.',
                'MIRAS turns volunteering into <em>a journey of growth</em>. Every hour becomes <em>verified evidence</em> of what you can do, and every evaluation brings you closer to <em>a new opportunity</em>.')}</p>
            </div>
            <ol class="how-steps">
              ${scribble('how-line')}
              ${STEPS.map((s, i) => `<li data-reveal class="${i === 0 ? 'on' : ''}" data-step="${i}" tabindex="0" role="button" aria-pressed="${i === 0}"><span class="hs-n">${pad(i + 1)}</span><h3>${T(s[0])}</h3><p>${T(s[1])}</p></li>`).join('')}
            </ol>
          </div>
        </section>

        <!-- 3. Choose your path -->
        <section class="roles-sec" id="paths" aria-labelledby="pathsTitle">
          <div class="wrap">
            <div class="sec-head left"><h2 id="pathsTitle">${L('اختر مسارك', 'Choose your path')}</h2><p>${L('ثلاثة مسارات، ولكلٍّ منها تجربته الخاصة داخل مِراس.', 'Three paths, each with its own experience inside MIRAS.')}</p></div>
            <div class="rolegrid">${homeRoles().map(roleCard).join('')}</div>
          </div>
        </section>

        <!-- 4. Knowledge journey: the empowerment cycle, then a volunteer's growth path -->
        <section class="journey-sec" id="journey" aria-labelledby="journeyTitle">
          <div class="wrap jr-center">
            <h2 class="h2 jr-title" id="journeyTitle">${L('رحلة لا تنتهي عند التمكين', 'A journey that does not end at empowerment')}</h2>
            <p class="jr-intro">${L('ثلاثة مستويات تدور في دورة واحدة: المُمكّنون يُرشدون الجدد، والمتعلّمون ينمون، والممارسون يكتسبون الخبرة، ثم تنتقل المعرفة إلى الجيل التالي.', 'Three levels turning in one cycle: the empowered mentor newcomers, learners grow, practitioners gain experience, and knowledge passes on to the next generation.')}</p>
            <div class="jr-orbit">${M.cycleSVG(0, { interactive: true, labels: CYCLE_LABELS, roles: CYCLE_ROLES })}</div>
            <p class="jr-hint" aria-hidden="true">${L('مرّر على أي مستوى أو اضغط عليه', 'Hover or tap any level')}</p>
            <h3 class="fz-title">${L('رحلة متطوعة: من أول فرصة إلى صاحبة أثر', 'A volunteer\'s path: from a first opportunity to lasting impact')}</h3>
            <ol class="fz-story" aria-label="${L('مراحل رحلة المتطوعة', 'Stages of the volunteer\'s journey')}">
              ${GROWTH.map((st, i) => `<li class="fz ${i === 0 ? 'on' : ''}" data-i="${i}" data-lv="${st.lv}">
                <span class="fz-n">${pad(i + 1)}</span>
                <div class="fz-body"><h3>${T(st.t)}</h3><p>${T(st.d)}</p></div>
              </li>`).join('')}
            </ol>
            <p class="lvl-rule">${icon('shield')}<span>${L('الانتقال بين المستويات يعتمد على المهارات الموثّقة والخبرة العملية والتدريب وتقييمات الجهات. النقاط والساعات وحدها لا ترفع المستوى.', 'Moving up depends on verified skills, practical experience, training and organisation evaluations. Points and hours alone never raise a level.')}</span></p>
          </div>
        </section>

        <!-- 6. Discover talent (deep green island) -->
        <section class="talent" id="talent" aria-labelledby="talentTitle">
          <div class="wrap talent-grid solo">
            <div class="talent-copy">
              <h2 class="h2" id="talentTitle">${L('ابحثوا عن الموهبة بالدليل، لا بالسيرة الذاتية', 'Find talent by evidence, not by CV')}</h2>
              <p class="lead">${L('للجهات والشركات: متطوعون بمهارات موثّقة وتجارب حقيقية وتقييمات جهات سبقتكم، مرتّبون بعدل وبأسباب واضحة.', 'For organizations and companies: volunteers with verified skills, real experience and evaluations from others, ranked fairly with clear reasons.')}</p>
              <ul class="talent-points">
                <li><b>${L('المهارات', 'Skills')}</b>${L('موثّقة من جهات، مع دليلها', 'verified by organizations, with evidence')}</li>
                <li><b>${L('الخبرة', 'Experience')}</b>${L('تجارب فعلية وتقييمات أداء', 'real experiences and performance reviews')}</li>
                <li><b>${L('الإمكانات', 'Potential')}</b>${L('المستوى والاهتمامات والتحديات المكتملة', 'level, interests and completed challenges')}</li>
              </ul>
              <a class="btn btn-sage btn-lg talent-cta" href="#/auth/company">${L('اكتشف المواهب وابدأ رحلتك', 'Discover talent and start your journey')}${icon('arrow', 'ico-dir')}</a>
              <a class="talent-alt" href="#/auth/organization">${L('أنتم جمعية؟ ابدأوا من لوحة الجهات', 'A non-profit? Start from the organization dashboard')}</a>
            </div>
          </div>
        </section>

        <!-- 7. Impact in numbers (DEMO figures) -->
        <section class="impact" id="impact" aria-labelledby="impactTitle">
          <div class="wrap">
            <div class="impact-head">
              <h2 id="impactTitle">${L('أثر يتراكم', 'Impact that adds up')}</h2>
              ${stats.isDemo ? `<span class="demo-flag">${L('أرقام توضيحية لنموذج العرض، وليست بيانات فعلية', 'Illustrative demo figures, not real data')}</span>` : ''}
            </div>
            <dl class="impact-nums">
              ${stats.items.map(s => `<div><dt>${T(s.label)}</dt><dd><span data-count>${n(s.value)}</span>${s.suffix}</dd></div>`).join('')}
            </dl>
          </div>
        </section>

        <!-- FAQ -->
        <section class="faq" id="faq" aria-labelledby="faqTitle">
          <div class="wrap faq-wrap">
            <div class="faq-head"><h2 id="faqTitle">${L('أسئلة يطرحها الجميع', 'Questions everyone asks')}</h2><p>${L('عن المستويات والتوثيق والعدالة', 'About levels, verification and fairness')}</p></div>
            <div class="faq-list">
              ${FAQ.map((q, i) => `<div class="qa">
                <button class="q" type="button" aria-expanded="false" aria-controls="qa${i}" id="qb${i}"><span>${T(q[0])}</span><i class="q-ico" aria-hidden="true"></i></button>
                <div class="a" id="qa${i}" role="region" aria-labelledby="qb${i}"><div class="a-in"><p>${T(q[1])}</p></div></div>
              </div>`).join('')}
            </div>
          </div>
        </section>

        <!-- Partners: the last section before the closing slogan -->
        <section class="partners-sec" aria-labelledby="partnersTitle">
          <div class="wrap partners-row">
            <h2 id="partnersTitle">${L('شركاء مِراس', 'MIRAS partners')}</h2>
            <ul>${D.partners.map(partnerMark).join('')}</ul>
          </div>
        </section>

      </main>
      ${footer()}
    </div>`;
  }

  function footer() {
    return `<footer class="sitefoot">
      <div class="wrap sf-top">
        <div class="sf-brand">${M.logo()}<div><b>${L('مِراس', 'MIRAS')}</b><p>${SLOGAN()}</p></div></div>
        <nav class="sf-cols" aria-label="${L('روابط', 'Links')}">
          <div><h3>${L('المسارات', 'Paths')}</h3>${M.roles.map(r => `<a href="#/auth/${r.id}">${T(r.title)}</a>`).join('')}</div>
          <div><h3>${L('مِراس', 'MIRAS')}</h3><a href="#/" data-jump="how">${L('كيف يعمل', 'How it works')}</a><a href="#/" data-jump="journey">${L('رحلة المعرفة', 'Knowledge journey')}</a><a href="#/" data-jump="faq">${L('الأسئلة الشائعة', 'FAQ')}</a><button class="sf-lang" data-act="lang">${L('English', 'العربية')}</button></div>
        </nav>
      </div>
      <div class="wrap sf-bottom"><span>© ${L('٢٠٢٦', '2026')} ${L('مِراس', 'MIRAS')}</span><span>${L('نموذج أولي تفاعلي', 'Interactive prototype')}</span></div>
      <div class="sf-finale">
        <span class="sf-fin-mark" aria-hidden="true">${M.logo()}</span>
        <p class="sf-fin-text">${L('من العطاء تبدأ الحكاية، وبالأثر تستمر.', 'Every story begins with giving, and lives on through impact.')}</p>
      </div>
    </footer>`;
  }

  function mountSite(root) {
    const cleanups = [];
    const fineHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const sheet = root.querySelector('.sb-sheet'), menuBtn = root.querySelector('.sb-menu');
    const closeMenu = () => { if (sheet) { sheet.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); } };
    const off = M.on(root, {
      lang: () => M.setLang(M.lang() === 'ar' ? 'en' : 'ar'),
      menu: () => { const open = sheet.hidden; sheet.hidden = !open; menuBtn.setAttribute('aria-expanded', open); }
    });
    // In-page jumps (hash routing owns the URL, so anchors scroll programmatically)
    const jump = e => {
      const a = e.target.closest('[data-jump]');
      if (!a) return;
      e.preventDefault();
      closeMenu();
      const el = document.getElementById(a.dataset.jump);
      if (el) { if (M.motion && M.motion.scrollTo) M.motion.scrollTo(el); else el.scrollIntoView({ behavior: 'smooth' }); }
      else { M.pendingJump = a.dataset.jump; M.go('/'); } // from sign-in pages: go home, then scroll
    };
    if (M.pendingJump) {
      const id = M.pendingJump; M.pendingJump = null;
      setTimeout(() => { const el = document.getElementById(id); if (el) el.scrollIntoView(); }, 900);
    }
    root.addEventListener('click', jump);
    const onKey = e => { if (e.key === 'Escape') closeMenu(); };
    document.addEventListener('keydown', onKey);
    // How it works: one active step; hover, click, keyboard focus and tap all move it
    const steps = root.querySelectorAll('.how-steps li[data-step]');
    const setStep = el => steps.forEach(li => { const on = li === el; li.classList.toggle('on', on); li.setAttribute('aria-pressed', on); });
    steps.forEach(li => {
      li.addEventListener('mouseenter', () => setStep(li));
      li.addEventListener('click', () => setStep(li));
      li.addEventListener('focus', () => setStep(li));
      li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setStep(li); } });
    });

    // Empowerment cycle: focus one level, dim the others, show its role in the center
    const orbit = root.querySelector('.jr-orbit');
    if (orbit) {
      const svg = orbit.querySelector('.cycle'), mid = svg.querySelector('.cy-mid'), mid2 = svg.querySelector('.cy-mid2');
      const base = [mid.textContent, mid2.textContent];
      let shown = 0, swapT;
      const write = (a, b) => { svg.classList.add('swap'); clearTimeout(swapT); swapT = setTimeout(() => { mid.textContent = a; mid2.textContent = b; svg.classList.remove('swap'); }, 160); };
      const focusLv = lv => {
        if (lv === shown) return;
        shown = lv;
        svg.classList.toggle('focus', !!lv);
        svg.querySelectorAll('.cy-node').forEach(g => g.classList.toggle('on', +g.dataset.lv === lv));
        if (lv) write(T(CYCLE_LABELS[lv]), T(CYCLE_ROLES[lv])); else write(base[0], base[1]);
      };
      svg.querySelectorAll('.cy-node').forEach(g => {
        const lv = +g.dataset.lv;
        if (fineHover) { // touch screens use the tap only, so a tap is not undone by its own emulated hover
          g.addEventListener('mouseenter', () => focusLv(lv));
          g.addEventListener('focus', () => focusLv(lv));
        }
        g.addEventListener('click', e => { e.stopPropagation(); focusLv(shown === lv && !fineHover ? 0 : lv); });
        g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); focusLv(lv); } });
      });
      if (fineHover) svg.addEventListener('mouseleave', () => focusLv(0));
      const outside = e => { if (!fineHover && !svg.contains(e.target)) focusLv(0); };
      document.addEventListener('click', outside);
      cleanups.push(() => { document.removeEventListener('click', outside); clearTimeout(swapT); });
    }

    // Growth story: the active stage lights the matching level on the cycle
    M.setStory = i => {
      const items = root.querySelectorAll('.fz-story .fz');
      if (!items[i]) return;
      items.forEach((el, k) => { el.classList.toggle('on', k === i); el.classList.toggle('done', k < i); });
      items[0].parentNode.style.setProperty('--fz-prog', items.length > 1 ? i / (items.length - 1) : 1);
    };
    root.querySelectorAll('.fz-story .fz').forEach(el => el.addEventListener('mouseenter', () => M.setStory(+el.dataset.i)));
    // FAQ: one answer open at a time, revealed smoothly
    const qas = root.querySelectorAll('.faq .qa');
    qas.forEach(qa => qa.querySelector('.q').addEventListener('click', () => {
      const open = !qa.classList.contains('open');
      qas.forEach(o => { o.classList.remove('open'); o.querySelector('.q').setAttribute('aria-expanded', 'false'); });
      if (open) { qa.classList.add('open'); qa.querySelector('.q').setAttribute('aria-expanded', 'true'); }
    }));
    root.querySelectorAll('[data-logo]').forEach(el => { if (!el.innerHTML && window.MIRAS_LOGO) el.innerHTML = window.MIRAS_LOGO.svg(el.getAttribute('data-logo')); });
    return () => { off(); root.removeEventListener('click', jump); document.removeEventListener('keydown', onKey); cleanups.forEach(f => f()); };
  }
  M.mountSite = mountSite;
  M.siteChrome = { sitebar, footer };

  M.route('/', { title: ['عطاء يُقدّر، وكفاءة تُثبت، وفرص تُصنع', 'Giving valued, competence proven, opportunities made'], render: home, mount: mountSite });

  /* Standalone path selection */
  M.route('/roles', {
    title: ['اختر مسارك', 'Choose your path'],
    render: () => `<div class="site">${sitebar()}
      <main id="main" class="roles-page">
        <div class="beams soft" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="wrap">
          <div class="sec-head"><h1>${L('من أنت؟', 'Who are you?')}</h1><p>${L('اختر مسارك في مِراس', 'Choose your path in MIRAS')}</p></div>
          <div class="rolegrid">${homeRoles().map(roleCard).join('')}</div>
        </div>
      </main></div>`,
    mount: mountSite
  });
})();
