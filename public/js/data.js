/* =========================================================
   MIRAS data: fields, cities, skills, levels, organizations,
   talent profiles, opportunities, badges, partners & demo stats.
   ========================================================= */
(function () {
  const fields = [
    { id: 'edu', name: { ar: 'التعليم والتدريب', en: 'Education & training' }, color: '#1E7A4C', icon: 'book' },
    { id: 'tech', name: { ar: 'التقنية والبيانات', en: 'Tech & data' }, color: '#2F5C59', icon: 'spark' },
    { id: 'env', name: { ar: 'البيئة والاستدامة', en: 'Environment' }, color: '#4F6B32', icon: 'leaf' },
    { id: 'health', name: { ar: 'الصحة والرعاية', en: 'Health & care' }, color: '#B4442F', icon: 'heart' },
    { id: 'community', name: { ar: 'التنمية المجتمعية', en: 'Community' }, color: '#B7861A', icon: 'users' },
    { id: 'events', name: { ar: 'تنظيم الفعاليات', en: 'Events' }, color: '#6A5BD6', icon: 'flag' }
  ];

  const cities = [
    { id: 'madinah', name: { ar: 'المدينة المنورة', en: 'Madinah' } },
    { id: 'riyadh', name: { ar: 'الرياض', en: 'Riyadh' } },
    { id: 'jeddah', name: { ar: 'جدة', en: 'Jeddah' } },
    { id: 'khobar', name: { ar: 'الخبر', en: 'Khobar' } },
    { id: 'abha', name: { ar: 'أبها', en: 'Abha' } },
    { id: 'remote', name: { ar: 'عن بُعد', en: 'Remote' } }
  ];

  const skills = {
    data: { ar: 'تحليل البيانات', en: 'Data analysis' },
    report: { ar: 'إعداد التقارير', en: 'Report writing' },
    kpi: { ar: 'قياس الأثر ومؤشرات الأداء', en: 'Impact KPIs' },
    speak: { ar: 'الإلقاء والتقديم', en: 'Public speaking' },
    lead: { ar: 'قيادة الفرق', en: 'Team leadership' },
    teach: { ar: 'التدريب والإرشاد', en: 'Training & mentoring' },
    pm: { ar: 'إدارة المشاريع', en: 'Project management' },
    team: { ar: 'العمل الجماعي', en: 'Teamwork' },
    comms: { ar: 'التواصل المجتمعي', en: 'Community comms' },
    event: { ar: 'تنظيم الفعاليات', en: 'Event organisation' },
    design: { ar: 'التصميم وتجربة المستخدم', en: 'UX & design' },
    research: { ar: 'البحث الميداني', en: 'Field research' }
  };

  const levels = [
    {
      id: 1,
      name: { ar: 'المتعلّم', en: 'Learner' },
      line: { ar: 'يستكشف التطوع ويبني مهاراته الأولى بالتجربة', en: 'Explores volunteering and builds first skills through experience' },
      does: [
        { ar: 'يشارك في فرص قصيرة وموجّهة مع إشراف مباشر', en: 'Joins short, guided opportunities with supervision' },
        { ar: 'يوثّق أولى مهاراته بتأكيد الجهات', en: 'Gets first skills verified by organisations' },
        { ar: 'يخوض تحديات اكتشاف الذات لاكتشاف ميوله', en: 'Takes discovery challenges to find strengths' }
      ]
    },
    {
      id: 2,
      name: { ar: 'الممارس', en: 'Practitioner' },
      line: { ar: 'يتولى مهام تخصصية ويسلّم نتائج قابلة للقياس', en: 'Handles specialist tasks and delivers measurable results' },
      does: [
        { ar: 'ينفّذ مهام تخصصية باستقلالية وجودة موثّقة', en: 'Delivers specialist work independently with verified quality' },
        { ar: 'ينسّق ضمن فرق متعددة التخصصات', en: 'Coordinates within cross-functional teams' },
        { ar: 'يُرشَّح لفرص نوعية وأدوار قيادية مبتدئة', en: 'Eligible for selective roles and first leadership steps' }
      ]
    },
    {
      id: 3,
      name: { ar: 'الخبير والمُمكّن', en: 'Expert & Mentor' },
      line: { ar: 'يقود الفرق ويُشرف على المتعلّمين وينقل الخبرة', en: 'Leads teams, mentors learners and passes knowledge on' },
      does: [
        { ar: 'يقود المبادرات والفرق التطوعية عالية الأثر', en: 'Leads high-impact initiatives and volunteer teams' },
        { ar: 'يُرشد المتطوعين الجدد ويقيّم مخرجاتهم', en: 'Mentors new volunteers and reviews their work' },
        { ar: 'تسعى الشركات والمشاريع للاستفادة من خبرته الموثّقة', en: 'Sought by companies and founders for proven expertise' }
      ],
      flexible: {
        ar: 'مساهمة مرنة: يستطيع الخبير تقديم جلسات إرشاد عن بُعد أو تقييم مشاريع دون التفرغ الميداني الكامل.',
        en: 'Flexible contribution: experts can mentor remotely or review projects without full on-site hours.'
      }
    }
  ];

  const orgs = [
    { id: 'o1', name: { ar: 'جمعية أثر للتنمية', en: 'Athar Development Society' }, color: '#1E7A4C', city: 'madinah' },
    { id: 'o2', name: { ar: 'مبادرة غِراس الخضراء', en: 'Ghiras Green Initiative' }, color: '#4F6B32', city: 'madinah' },
    { id: 'o3', name: { ar: 'مركز تمكين للبيانات والمعرفة', en: 'Tamkeen Data & Knowledge' }, color: '#2F5C59', city: 'riyadh' },
    { id: 'o4', name: { ar: 'جمعية عناية الصحية', en: 'Enayah Health Society' }, color: '#B4442F', city: 'jeddah' },
    { id: 'o5', name: { ar: 'ملتقى رُواد المدينة', en: 'Madinah Pioneers Forum' }, color: '#6A5BD6', city: 'madinah' },
    { id: 'o6', name: { ar: 'مؤسسة نماء المجتمعية', en: 'Namaa Community Foundation' }, color: '#B7861A', city: 'khobar' }
  ];

  const talent = [
    {
      id: 't1',
      name: { ar: 'فاطمة زللي', en: 'Fatimah Zalli' },
      spec: { ar: 'تحليل البيانات والأثر', en: 'Data & Impact Analysis' },
      city: 'madinah',
      color: '#1E7A4C',
      level: 2,
      exp: 5,
      rating: 4.8,
      evals: 5,
      hours: 68,
      points: 1450,
      skills: { data: 3, kpi: 3, report: 2, team: 2, event: 1 },
      summary: {
        ar: 'صممت لوحات متابعة الأثر لثلاث مبادرات تنموية وحوّلت مسوحات المستفيدين إلى قرارات عملية.',
        en: 'Built impact dashboards for three community initiatives and turned beneficiary surveys into actionable decisions.'
      }
    },
    {
      id: 't2',
      name: { ar: 'سلمان الحربي', en: 'Salman Al-Harbi' },
      spec: { ar: 'إدارة المشاريع والفرق', en: 'Project & Team Management' },
      city: 'madinah',
      color: '#2F5C59',
      level: 3,
      exp: 11,
      rating: 4.9,
      evals: 9,
      hours: 142,
      points: 2800,
      skills: { lead: 3, pm: 3, event: 3, speak: 2, comms: 2 },
      summary: {
        ar: 'قاد ٤ فرق تطوعية تضم أكثر من ٦٠ متطوعًا في فعاليات كبرى بالمدينة المنورة بنسبة التزام عالية.',
        en: 'Led 4 volunteer teams totalling 60+ people across major Madinah events with consistently high delivery.'
      }
    },
    {
      id: 't3',
      name: { ar: 'نورة القحطاني', en: 'Noura Al-Qahtani' },
      spec: { ar: 'التصميم وتجربة المستخدم', en: 'UX & Visual Design' },
      city: 'riyadh',
      color: '#6A5BD6',
      level: 2,
      exp: 6,
      rating: 4.7,
      evals: 6,
      hours: 74,
      points: 1620,
      skills: { design: 3, research: 2, comms: 2, team: 2 },
      summary: {
        ar: 'أعادت تصميم رحلة المستفيد الرقمية لجمعيتين، ما رفع إتمام التسجيل بنسبة ٤٢٪.',
        en: 'Redesigned digital beneficiary journeys for two non-profits, raising registration completion by 42%.'
      }
    },
    {
      id: 't4',
      name: { ar: 'عبدالرحمن الشهري', en: 'Abdulrahman Al-Shehri' },
      spec: { ar: 'التدريب وبناء القدرات', en: 'Training & Facilitation' },
      city: 'jeddah',
      color: '#B7861A',
      level: 3,
      exp: 9,
      rating: 4.8,
      evals: 8,
      hours: 116,
      points: 2340,
      skills: { teach: 3, speak: 3, lead: 2, comms: 3 },
      summary: {
        ar: 'قدّم ١٢ ورشة عمل تدريبية للشباب المتطوعين، وحصل على تقييمات متميزة من جميع الجهات.',
        en: 'Delivered 12 capacity-building workshops for young volunteers with top evaluations across every host.'
      }
    },
    {
      id: 't5',
      name: { ar: 'ريم العتيبي', en: 'Reem Al-Otaibi' },
      spec: { ar: 'البحث الميداني والتقارير', en: 'Field Research & Reporting' },
      city: 'madinah',
      color: '#B4442F',
      level: 2,
      exp: 4,
      rating: 4.6,
      evals: 4,
      hours: 52,
      points: 1180,
      skills: { research: 3, report: 3, data: 2, comms: 2 },
      summary: {
        ar: 'نفّذت دراسات ميدانية لاحتياجات الأسر في ٥ أحياء وأعدت تقارير شاملة لصناع القرار.',
        en: 'Conducted household needs studies across 5 neighbourhoods and authored clear reports for programme leads.'
      }
    },
    {
      id: 't6',
      name: { ar: 'ياسر الغامدي', en: 'Yasser Al-Ghamdi' },
      spec: { ar: 'تنظيم الفعاليات والتواصل', en: 'Events & Community Outreach' },
      city: 'khobar',
      color: '#4F6B32',
      level: 2,
      exp: 7,
      rating: 4.5,
      evals: 6,
      hours: 88,
      points: 1790,
      skills: { event: 3, comms: 2, team: 3, lead: 2 },
      summary: {
        ar: 'أدار العمليات اللوجستية لاستقبال ٨٠٠ زائر في ملتقيات مجتمعية متتابعة.',
        en: 'Coordinated logistics for 800+ attendees across successive community forums.'
      }
    },
    {
      id: 't7',
      name: { ar: 'شهد الدوسري', en: 'Shahad Al-Dosari' },
      spec: { ar: 'تطوير الويب والأدوات الرقمية', en: 'Web & Digital Tools' },
      city: 'riyadh',
      color: '#2F5C59',
      level: 3,
      exp: 8,
      rating: 4.9,
      evals: 7,
      hours: 95,
      points: 2150,
      skills: { data: 3, design: 2, pm: 2, teach: 2 },
      summary: {
        ar: 'بنت أدوات رقمية مفتوحة لجمعيات صغيرة وأتمتت تقارير التطوع الشهرية.',
        en: 'Built lightweight digital tools for small non-profits and automated monthly volunteer reporting.'
      }
    },
    {
      id: 't8',
      name: { ar: 'ماجد العنزي', en: 'Majed Al-Enezi' },
      spec: { ar: 'الإعلام والتواصل المجتمعي', en: 'Media & Community Comms' },
      city: 'abha',
      color: '#C25E22',
      level: 1,
      exp: 3,
      rating: 4.4,
      evals: 3,
      hours: 34,
      points: 690,
      skills: { comms: 2, team: 2, event: 1 },
      summary: {
        ar: 'متطوع صاعد أدار تغطية ٣ حملات توعوية ميدانية بروح تعاون عالية.',
        en: 'Emerging volunteer who covered 3 community campaigns with strong team collaboration.'
      }
    }
  ];

  const me = {
    id: 'me',
    name: { ar: 'فاطمة زللي', en: 'Fatimah Zalli' },
    level: 2,
    spec: { ar: 'تحليل البيانات والأثر الاجتماعي', en: 'Data & Social Impact Analysis' },
    city: 'madinah',
    color: '#1E7A4C',
    hours: 68,
    interests: ['edu', 'tech', 'community'],
    skills: [
      { id: 'data', level: 3, verified: true, evidence: 3, by: ['o1', 'o3'] },
      { id: 'kpi', level: 3, verified: true, evidence: 2, by: ['o1'] },
      { id: 'report', level: 2, verified: true, evidence: 2, by: ['o3'] },
      { id: 'team', level: 2, verified: true, evidence: 2, by: ['o2'] },
      { id: 'event', level: 1, verified: true, evidence: 1, by: ['o2'] },
      { id: 'lead', level: 1, verified: false, evidence: 1, by: [] },
      { id: 'speak', level: 0, verified: false, evidence: 0, by: [] }
    ],
    stats: { exp: 5, training: 3, rating: 4.8, lead: 0, evidence: 6 },
    orgs: ['o1', 'o2', 'o3'],
    experiences: [
      {
        org: 'o1',
        role: { ar: 'محللة بيانات أثر — برنامج تمكين الأسر', en: 'Impact Data Analyst — Family Empowerment' },
        when: { ar: 'أكتوبر ٢٠٢٦', en: 'Oct 2026' },
        hours: 22,
        rating: 5,
        skills: ['data', 'kpi'],
        outcome: { ar: 'تصميم لوحة مؤشرات خفّضت وقت إعداد التقرير الشهري إلى النصف.', en: 'Built a KPI dashboard that cut monthly reporting time in half.' }
      },
      {
        org: 'o3',
        role: { ar: 'معدّة تقرير مسح احتياجات الشباب', en: 'Youth Needs Survey Lead Analyst' },
        when: { ar: 'أغسطس ٢٠٢٦', en: 'Aug 2026' },
        hours: 18,
        rating: 5,
        skills: ['data', 'report'],
        outcome: { ar: 'تحليل ٤٥٠ استبانة واستخلاص ٤ توصيات اعتُمدت في الخطة السنوية.', en: 'Analysed 450 responses and delivered 4 recommendations adopted in the annual plan.' }
      },
      {
        org: 'o2',
        role: { ar: 'منسقة نقطة ميدانية في حملة غِراس', en: 'Field Point Coordinator — Ghiras' },
        when: { ar: 'مايو ٢٠٢٦', en: 'May 2026' },
        hours: 14,
        rating: 4,
        skills: ['team', 'event'],
        outcome: { ar: 'تطوع خارج التخصص الأساسي في التشجير الميداني وتنسيق ١٢ متطوعًا.', en: 'Stepped outside core field for hands-on planting and coordinating 12 volunteers.' }
      }
    ],
    recommendations: [
      {
        org: 'o1',
        by: { ar: 'أ. هند المطيري — مديرة البرامج', en: 'Hind Al-Mutairi — Programme Director' },
        skills: ['data', 'kpi'],
        text: {
          ar: 'فاطمة لا تكتفي بتحليل الأرقام، بل تربط كل مؤشر بالقرار العملي الذي تحتاجه الجمعية.',
          en: 'Fatimah goes beyond numbers — she connects every metric to a clear decision for the team.'
        }
      },
      {
        org: 'o3',
        by: { ar: 'م. طارق السبيعي — مشرف المعرفة', en: 'Tariq Al-Subaie — Knowledge Lead' },
        skills: ['report', 'data'],
        text: {
          ar: 'التزام دقيق بالمواعيد وجودة عالية في عرض نتائج المسوحات بلغة يفهمها غير المختصين.',
          en: 'Reliable delivery and crystal-clear survey synthesis accessible to non-technical teams.'
        }
      }
    ],
    portfolio: [
      {
        title: { ar: 'لوحة مؤشرات أثر برنامج تمكين الأسر', en: 'Family Empowerment Impact Dashboard' },
        kind: { ar: 'لوحة بيانات', en: 'Dashboard' },
        note: { ar: 'تتبع ٨ مؤشرات رئيسية عبر ٤ أحياء', en: 'Tracked 8 core KPIs across 4 neighbourhoods' },
        org: 'o1'
      },
      {
        title: { ar: 'تقرير احتياجات الشباب الرقمية ٢٠٢٦', en: 'Youth Digital Needs Report 2026' },
        kind: { ar: 'تقرير', en: 'Report' },
        note: { ar: 'تحليل ٤٥٠ مشاركًا', en: '450 respondents analysed' },
        org: 'o3'
      }
    ],
    activity: [
      { icon: 'shield', text: { ar: 'وثّقت جمعية أثر مهارة «قياس الأثر»', en: 'Athar Society verified "Impact KPIs"' }, when: { ar: 'قبل ٣ أيام', en: '3 days ago' } },
      { icon: 'flame', text: { ar: 'حافظتِ على سلسلة ٦ أسابيع متتالية', en: 'Kept a 6-week consecutive streak' }, when: { ar: 'هذا الأسبوع', en: 'This week' } },
      { icon: 'trophy', text: { ar: 'أتممتِ تحدي «اخرج من تخصصك»', en: 'Completed "Step outside your field"' }, when: { ar: 'قبل أسبوعين', en: '2 weeks ago' } }
    ],
    learning: [
      {
        id: 'l1',
        title: { ar: 'أساسيات قيادة الفرق التطوعية', en: 'Volunteer Team Leadership Essentials' },
        by: { ar: 'جمعية أثر للتنمية', en: 'Athar Development Society' },
        hours: 4,
        progress: 60,
        why: { ar: 'يقوّي معيار القيادة للوصول إلى مستوى الخبير', en: 'Builds leadership toward Expert & Mentor' }
      },
      {
        id: 'l2',
        title: { ar: 'مهارات الإلقاء وإدارة الحوار', en: 'Public Speaking & Facilitation' },
        by: { ar: 'ملتقى رُواد المدينة', en: 'Madinah Pioneers Forum' },
        hours: 3,
        progress: 20,
        why: { ar: 'مهارة مطلوبة في ٦ فرص حالية', en: 'Asked for across 6 open opportunities' }
      }
    ]
  };

  const opps = [
    {
      id: 'opp1',
      org: 'o1',
      field: 'tech',
      city: 'madinah',
      mode: 'onsite',
      exclusive: true,
      rare: true,
      isNew: true,
      friend: false,
      title: { ar: 'قائد فريق قياس الأثر — مبادرة شتاء أثر', en: 'Impact Measurement Lead — Winter Initiative' },
      desc: {
        ar: 'قيادة فريق من ٤ متطوعين لبناء إطار قياس أثر ميداني وتقديم التوصيات الختامية لمجلس الإدارة.',
        en: 'Lead a 4-volunteer team to build a field impact framework and present final findings to the board.'
      },
      skills: ['data', 'kpi', 'lead'],
      level: 2,
      hours: 24,
      date: '2026-12-12',
      dateTxt: { ar: '١٢ ديسمبر', en: '12 Dec' },
      duration: { ar: '٣ أسابيع', en: '3 weeks' },
      seats: 2,
      total: 4,
      points: 350,
      requires: { level: 2, skills: ['data', 'kpi'], minPoints: 800 }
    },
    {
      id: 'opp2',
      org: 'o5',
      field: 'events',
      city: 'madinah',
      mode: 'onsite',
      exclusive: true,
      rare: true,
      isNew: false,
      friend: false,
      title: { ar: 'عريف ومقدّم جلسات ملتقى رُواد المدينة', en: 'Stage Host — Madinah Pioneers Forum' },
      desc: {
        ar: 'تقديم ٣ جلسات حوارية رئيسية أمام ٢٠٠ حاضر وإدارة أسئلة الجمهور.',
        en: 'Host 3 keynote panels in front of 200 attendees and moderate audience Q&A.'
      },
      skills: ['speak', 'comms', 'event'],
      level: 2,
      hours: 10,
      date: '2026-12-20',
      dateTxt: { ar: '٢٠ ديسمبر', en: '20 Dec' },
      duration: { ar: 'يوم واحد', en: '1 day' },
      seats: 1,
      total: 2,
      points: 300,
      requires: { level: 2, skills: ['speak'] }
    },
    {
      id: 'opp3',
      org: 'o3',
      field: 'tech',
      city: 'remote',
      mode: 'remote',
      exclusive: false,
      rare: false,
      isNew: true,
      friend: false,
      title: { ar: 'تحليل بيانات مسح التعليم الرقمي', en: 'Digital Education Survey Data Analysis' },
      desc: {
        ar: 'تنظيف وتحليل بيانات مسح يشمل ١٢٠٠ معلم وإعداد ملخص بصري للنتائج.',
        en: 'Clean and analyse survey responses from 1,200 teachers and produce a visual summary.'
      },
      skills: ['data', 'report'],
      level: 2,
      hours: 16,
      date: '2026-12-08',
      dateTxt: { ar: '٨ ديسمبر', en: '8 Dec' },
      duration: { ar: 'أسبوعان', en: '2 weeks' },
      seats: 3,
      total: 5,
      points: 220,
      requires: { level: 2, skills: ['data'] }
    },
    {
      id: 'opp4',
      org: 'o6',
      field: 'community',
      city: 'remote',
      mode: 'remote',
      exclusive: false,
      rare: false,
      isNew: true,
      friend: true,
      title: { ar: 'إعداد دليل مؤشرات لمشاريع الأسر المنتجة', en: 'KPI Guide for Home-Makers Projects' },
      desc: {
        ar: 'تطوير نموذج مبسط لقياس نمو المبيعات ورضا الأسر المشاركة في الأسواق المجتمعية.',
        en: 'Develop a simple model tracking sales growth and satisfaction for community market makers.'
      },
      skills: ['kpi', 'report', 'team'],
      level: 2,
      hours: 14,
      date: '2026-12-15',
      dateTxt: { ar: '١٥ ديسمبر', en: '15 Dec' },
      duration: { ar: 'أسبوعان', en: '2 weeks' },
      seats: 4,
      total: 6,
      points: 190,
      requires: { level: 1, skills: [] }
    },
    {
      id: 'opp5',
      org: 'o2',
      field: 'env',
      city: 'madinah',
      mode: 'onsite',
      exclusive: false,
      rare: false,
      isNew: true,
      friend: true,
      title: { ar: 'حملة تشجير حديقة العوالي المجتمعية', en: 'Al-Awali Community Garden Planting' },
      desc: {
        ar: 'يوم تطوعي ميداني لغرس ٣٠٠ شتلة وتنظيم مشاركة العائلات والأطفال.',
        en: 'A hands-on field day planting 300 saplings and welcoming local families.'
      },
      skills: ['team', 'event'],
      level: 1,
      hours: 6,
      date: '2026-12-05',
      dateTxt: { ar: '٥ ديسمبر', en: '5 Dec' },
      duration: { ar: 'يوم واحد', en: '1 day' },
      seats: 12,
      total: 25,
      points: 120,
      requires: { level: 1, skills: [] }
    },
    {
      id: 'opp6',
      org: 'o4',
      field: 'health',
      city: 'jeddah',
      mode: 'onsite',
      exclusive: false,
      rare: false,
      isNew: false,
      friend: true,
      title: { ar: 'تنظيم قافلة الفحص التوعوي', en: 'Preventive Screening Caravan Support' },
      desc: {
        ar: 'استقبال المراجعين وتنظيم مسار الفحوصات المبدئية بالتعاون مع الفريق الطبي.',
        en: 'Welcome visitors and coordinate check-in flow alongside the medical crew.'
      },
      skills: ['comms', 'team'],
      level: 1,
      hours: 8,
      date: '2026-12-18',
      dateTxt: { ar: '١٨ ديسمبر', en: '18 Dec' },
      duration: { ar: 'يوم واحد', en: '1 day' },
      seats: 6,
      total: 12,
      points: 140,
      requires: { level: 1, skills: [] }
    },
    {
      id: 'opp7',
      org: 'o3',
      field: 'edu',
      city: 'riyadh',
      mode: 'onsite',
      exclusive: true,
      rare: true,
      isNew: false,
      friend: false,
      title: { ar: 'مرشد مشاريع تخرج — معسكر البيانات للشباب', en: 'Project Mentor — Youth Data Bootcamp' },
      desc: {
        ar: 'مراجعة مشاريع ٣ فرق طلابية وتوجيههم في عرض النتائج أمام لجنة التحكيم.',
        en: 'Coach 3 student teams on their data projects ahead of final demo day.'
      },
      skills: ['teach', 'data', 'lead'],
      level: 3,
      hours: 20,
      date: '2027-01-05',
      dateTxt: { ar: '٥ يناير', en: '5 Jan' },
      duration: { ar: '٣ أسابيع', en: '3 weeks' },
      seats: 2,
      total: 3,
      points: 400,
      requires: { level: 3, skills: ['data', 'teach'] }
    }
  ];

  const badges = [
    { id: 'b1', icon: 'leaf', name: { ar: 'بذرة الأثر', en: 'Seed of Impact' }, desc: { ar: 'أول فرصة تطوع موثّقة', en: 'First verified volunteering' }, on: true },
    { id: 'b2', icon: 'shield', name: { ar: 'مهارة موثّقة', en: 'Verified Skill' }, desc: { ar: 'توثيق ٣ مهارات من جهتين', en: '3 skills verified by 2 orgs' }, on: true },
    { id: 'b3', icon: 'flame', name: { ar: 'نفس طويل', en: 'Steady Flame' }, desc: { ar: 'سلسلة ٤ أسابيع متتالية', en: '4-week consecutive streak' }, on: true },
    { id: 'b4', icon: 'compass', name: { ar: 'خارج المألوف', en: 'Beyond Comfort' }, desc: { ar: 'تطوع موثّق خارج تخصصك', en: 'Verified work outside your field' }, on: true },
    { id: 'b5', icon: 'mic', name: { ar: 'صوت حاضر', en: 'Voice on Stage' }, desc: { ar: 'تحدي «جرّب تكون مقدم»', en: '"Try being the host" challenge' }, on: false },
    { id: 'b6', icon: 'flag', name: { ar: 'قائد أول مرة', en: 'First-Time Lead' }, desc: { ar: 'تحدي «قُد لأول مرة»', en: '"Lead for the first time" challenge' }, on: false },
    { id: 'b7', icon: 'book', name: { ar: 'ناقل المعرفة', en: 'Knowledge Bearer' }, desc: { ar: 'تحدي «علّم مهارة»', en: '"Teach a skill" challenge' }, on: false }
  ];

  const partners = [
    { short: 'أثر', name: { ar: 'جمعية أثر للتنمية', en: 'Athar Development' } },
    { short: 'تمكين', name: { ar: 'مركز تمكين للبيانات', en: 'Tamkeen Data' } },
    { short: 'غِراس', name: { ar: 'مبادرة غِراس الخضراء', en: 'Ghiras Green' } },
    { short: 'رُواد', name: { ar: 'ملتقى رُواد المدينة', en: 'Madinah Pioneers' } },
    { short: 'نماء', name: { ar: 'مؤسسة نماء المجتمعية', en: 'Namaa Foundation' } }
  ];

  const demoStats = {
    isDemo: true,
    items: [
      { label: { ar: 'متطوع في رحلة النمو', en: 'Volunteers growing' }, value: 4280, suffix: '+' },
      { label: { ar: 'مهارة موثّقة بأدلة', en: 'Skills verified with evidence' }, value: 11640, suffix: '' },
      { label: { ar: 'جهة وشريك موثّق', en: 'Verified organizations' }, value: 185, suffix: '' },
      { label: { ar: 'نسبة إتمام الفرص', en: 'Opportunity completion' }, value: 94, suffix: '٪' }
    ]
  };

  const byId = (arr, id) => arr.find(x => x.id === id);

  M.data = {
    fields,
    cities,
    skills,
    levels,
    orgs,
    talent,
    me,
    opps,
    badges,
    partners,
    demoStats,
    field: id => byId(fields, id) || fields[0],
    city: id => byId(cities, id) || cities[0],
    skill: id => skills[id] || { ar: id, en: id },
    level: id => byId(levels, id) || levels[0],
    org: id => byId(orgs, id),
    person: id => byId(talent, id),
    opp: id => {
      const storeOpps = (M.store.get().org && M.store.get().org.opps) || [];
      return byId(opps, id) || byId(storeOpps, id);
    }
  };
})();
