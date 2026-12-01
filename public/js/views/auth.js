/* =========================================================
   MIRAS sign-in and registration, tailored to each path.
   Prototype: accounts live in this browser only and passwords are never stored.
   ========================================================= */
(function () {
  const { L, T, icon, esc } = M;
  const D = M.data;

  const DEMO = {
    volunteer: { email: 'fatimah@miras.sa', name: D.me.name, demo: true },
    organization: { email: 'athar@miras.sa', name: D.org('o1').name, org: 'o1', demo: true },
    company: { email: 'talent@ruya.sa', name: { ar: 'شركة رؤية للحلول', en: 'Ruya Solutions' }, demo: true },
    business: { email: 'hello@qitaf.sa', name: { ar: 'مشروع قِطاف', en: 'Qitaf Project' }, demo: true }
  };

  let authMode = 'login';

  const F = {
    name: () => ({ id: 'name', label: L('الاسم الكامل', 'Full name'), type: 'text', auto: 'name', ph: L('مثال: سارة العتيبي', 'e.g. Sara Al-Otaibi'), err: L('اكتب اسمك.', 'Enter your name.'), test: v => v.trim().length >= 1 }),
    loginName: () => ({ id: 'name', label: L('الاسم', 'Name'), type: 'text', auto: 'name', ph: L('أدخل أي اسم للعرض التجريبي', 'Enter any display name'), err: L('اكتب اسمك.', 'Enter your name.'), test: v => v.trim().length >= 1 }),
    orgName: () => ({ id: 'orgName', label: L('اسم الجهة', 'Organization name'), type: 'text', auto: 'organization', err: L('اكتب اسم الجهة.', 'Enter the organization name.'), test: v => v.trim().length >= 1 }),
    company: () => ({ id: 'company', label: L('اسم الشركة', 'Company name'), type: 'text', auto: 'organization', err: L('اكتب اسم الشركة.', 'Enter the company name.'), test: v => v.trim().length >= 1 }),
    project: () => ({ id: 'project', label: L('اسم المشروع', 'Project name'), type: 'text', err: L('اكتب اسم المشروع.', 'Enter the project name.'), test: v => v.trim().length >= 1 }),
    contact: () => ({ id: 'contact', label: L('اسم مسؤول التواصل', 'Contact person'), type: 'text', auto: 'name', err: L('اكتب اسم مسؤول التواصل.', 'Enter a contact name.'), test: v => v.trim().length >= 1 }),
    title: () => ({ id: 'jobtitle', label: L('المسمى الوظيفي', 'Job title'), type: 'text', auto: 'organization-title', err: L('اكتب المسمى الوظيفي.', 'Enter a job title.'), test: v => v.trim().length >= 1 }),
    spec: () => ({ id: 'spec', label: L('تخصصك أو مجالك المهني', 'Your specialization'), type: 'text', hint: L('مثال: تحليل البيانات، التصميم، التمريض', 'e.g. Data analysis, Design, Nursing'), err: L('اكتب تخصصك.', 'Enter your specialization.'), test: v => v.trim().length >= 1 }),
    sector: () => ({ id: 'sector', label: L('القطاع', 'Sector'), type: 'select', options: [['tech', L('التقنية', 'Technology')], ['finance', L('المالية', 'Finance')], ['health', L('الصحة', 'Health')], ['edu', L('التعليم', 'Education')], ['retail', L('التجزئة', 'Retail')], ['other', L('قطاع آخر', 'Other')]] }),
    orgType: () => ({ id: 'orgType', label: L('نوع الجهة', 'Organization type'), type: 'select', options: [['assoc', L('جمعية أهلية', 'Non-profit association')], ['foundation', L('مؤسسة', 'Foundation')], ['initiative', L('مبادرة مجتمعية', 'Community initiative')], ['gov', L('جهة حكومية', 'Government entity')]] }),
    bizField: () => ({ id: 'bizField', label: L('مجال المشروع', 'Project field'), type: 'select', options: D.fields.map(f => [f.id, T(f.name)]) }),
    city: () => ({ id: 'city', label: L('المدينة', 'City'), type: 'select', options: D.cities.filter(c => c.id !== 'remote').map(c => [c.id, T(c.name)]) }),
    email: () => ({ id: 'email', label: L('البريد الإلكتروني', 'Email'), type: 'email', auto: 'email', ltr: true, ph: 'name@example.com', err: L('أدخل بريدًا إلكترونيًا.', 'Enter an email.'), test: v => v.trim().length >= 1 }),
    pass: () => ({ id: 'pass', label: L('كلمة المرور', 'Password'), type: 'password', auto: 'new-password', hint: L('أي كلمة مرور تجريبية', 'Any demo password'), err: L('اكتب كلمة مرور تجريبية.', 'Enter a demo password.'), test: v => v.length >= 1 }),
    loginPass: () => ({ id: 'pass', label: L('كلمة المرور', 'Password'), type: 'password', auto: 'current-password', hint: L('أي كلمة مرور تجريبية', 'Any demo password'), err: L('اكتب كلمة المرور.', 'Enter your password.'), test: v => v.length >= 1 })
  };

  const FORMS = {
    volunteer: ['name', 'email', 'pass', 'city', 'spec'],
    organization: ['orgName', 'orgType', 'city', 'contact', 'email', 'pass'],
    company: ['company', 'sector', 'contact', 'title', 'email', 'pass'],
    business: ['name', 'project', 'bizField', 'city', 'email', 'pass']
  };

  const field = f => {
    if (f.type === 'select') return `<div class="field"><label for="f-${f.id}">${f.label}</label><select class="select" id="f-${f.id}" name="${f.id}">${f.options.map(o => `<option value="${o[0]}">${esc(o[1])}</option>`).join('')}</select></div>`;
    return `<div class="field" data-f="${f.id}"><label for="f-${f.id}">${f.label}</label>
      <input class="input" id="f-${f.id}" name="${f.id}" type="${f.type}" ${f.auto ? `autocomplete="${f.auto}"` : ''} ${f.ltr ? 'dir="ltr"' : ''} ${f.ph ? `placeholder="${f.ph}"` : ''} aria-describedby="e-${f.id}">
      ${f.hint ? `<span class="hint">${f.hint}</span>` : ''}<span class="err-msg" id="e-${f.id}">${f.err}</span></div>`;
  };

  function render({ role }) {
    const r = M.roles.find(x => x.id === role) || M.roles[0];
    const mode = authMode;
    const fields = mode === 'register' ? FORMS[r.id].map(k => F[k]()) : [F.loginName(), F.email(), F.loginPass()];
    return `<div class="site">${M.siteChrome.sitebar()}
      <main id="main" class="auth" style="--accent:${r.accent}">
        <aside class="auth-side">
          <div>
            <svg class="rc-glyph" viewBox="0 0 120 120" aria-hidden="true">${r.glyph}</svg>
            <h1>${T(r.title)}</h1>
            <span class="rc-line">${T(r.line)}</span>
            <ul class="rc-points">${r.points.map(p => `<li>${T(p)}</li>`).join('')}</ul>
          </div>
          <nav class="auth-switch" aria-label="${L('مسارات أخرى', 'Other paths')}">${M.roles.map(x => `<a href="#/auth/${x.id}" class="${x.id === r.id ? 'on' : ''}" style="--accent:${x.accent}">${T(x.title)}</a>`).join('')}</nav>
        </aside>
        <section class="auth-main">
          <div class="auth-card" data-reveal>
            <div class="tabs" role="tablist">
              <button role="tab" aria-selected="${mode === 'login'}" data-mode="login">${L('تسجيل الدخول', 'Sign in')}</button>
              <button role="tab" aria-selected="${mode === 'register'}" data-mode="register">${L('حساب جديد', 'Create account')}</button>
            </div>
            <h2>${mode === 'register' ? L(`انضم إلى مِراس`, 'Join MIRAS') : L('أهلًا بك في النسخة التجريبية', 'Welcome to the prototype')}</h2>
            <p class="sub">${mode === 'register' ? L(`ستدخل بعدها مباشرة إلى مسار «${T(r.title)}».`, `You will go straight into the "${r.en}" path.`) : L(`أدخل أي اسم وبريد إلكتروني وكلمة مرور تجريبية للدخول إلى مسار «${T(r.title)}».`, `Enter any name, email, and demo password to explore the "${r.en}" path.`)}</p>
            <div class="form-err" role="alert" hidden></div>
            <form novalidate>
              ${mode === 'register' && r.id === 'volunteer'
                ? (() => { const fs = fields.map(field); return fs.slice(0, 3).join('') + `<div class="auth-row">${fs[3]}${fs[4]}</div>` + `<div class="field"><span class="lbl">${L('المجالات التي تهمك', 'Fields you care about')}</span><div class="chips" role="group">${D.fields.map(f => `<button type="button" class="chip" aria-pressed="false" data-int="${f.id}">${T(f.name)}</button>`).join('')}</div></div>`; })()
                : fields.map(field).join('')}
              ${mode === 'register' ? `<label class="check"><input type="checkbox" name="terms" checked><span>${L('أوافق على شروط الاستخدام وسياسة الخصوصية في مِراس.', 'I agree to the MIRAS terms of use and privacy policy.')}</span></label><span class="err-msg terms-err">${L('يلزم الموافقة على الشروط للمتابعة.', 'You need to accept the terms to continue.')}</span>` : ''}
              <button class="btn btn-primary btn-block btn-lg" type="submit" style="margin-top:18px">${mode === 'register' ? L('أنشئ حسابي', 'Create my account') : L('دخول', 'Sign in')}</button>
            </form>
            <div class="auth-demo">
              <p>${L('تريد الاستكشاف بضغطة واحدة؟', 'Want one-click exploration?')}</p>
              <button class="btn btn-ghost btn-block" data-demo>${L(`دخول سريع بالحساب التجريبي (${T(DEMO[r.id].name)})`, `Quick demo sign-in (${T(DEMO[r.id].name)})`)}</button>
            </div>
            <p class="auth-note">${icon('info')}<span>${L('نسخة تجريبية (Prototype): الدخول مؤقت للجلسة الحالية فقط دون حفظ بيانات أو ربط بقاعدة بيانات.', 'Prototype: session-only mock sign-in with no database or persistent storage.')}</span></p>
          </div>
        </section>
      </main></div>`;
  }

  function signIn(user) {
    M.store.update(s => { s.user = user; });
    M.toast(L(`أهلًا ${esc(String(T(user.name)).split(' ')[0])}، دخلت إلى مسارك.`, `Welcome ${esc(String(T(user.name)).split(' ')[0])}, you're in.`));
    M.go(M.roleHome(user.role));
  }

  function mount(root, { role }) {
    const r = M.roles.find(x => x.id === role) || M.roles[0];
    const offSite = M.mountSite(root);
    const form = root.querySelector('form'), errBox = root.querySelector('.form-err');
    root.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { authMode = b.dataset.mode; M.refresh(); }));
    root.querySelectorAll('[data-int]').forEach(b => b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')));
    root.querySelector('[data-demo]').addEventListener('click', () => signIn({ role: r.id, ...DEMO[r.id] }));

    form.addEventListener('submit', e => {
      e.preventDefault();
      errBox.hidden = true;
      const mode = authMode;
      const keys = mode === 'register' ? FORMS[r.id] : ['loginName', 'email', 'loginPass'];
      let firstBad = null;
      const val = {};
      keys.forEach(k => {
        const f = F[k](); const el = form.elements[f.id];
        val[f.id] = el.value;
        if (f.test) { const ok = f.test(el.value); el.closest('.field').classList.toggle('invalid', !ok); el.setAttribute('aria-invalid', !ok); if (!ok && !firstBad) firstBad = el; }
      });
      if (mode === 'register') {
        const t = form.elements.terms; const ok = t.checked;
        form.querySelector('.terms-err').style.display = ok ? 'none' : 'block';
        if (!ok && !firstBad) firstBad = t;
      }
      if (firstBad) { firstBad.focus(); return; }

      const email = val.email.trim();
      const rawName = (val.name || val.orgName || val.company || val.project || '').trim();
      const displayName = rawName || (email.includes('@') ? email.split('@')[0] : T(DEMO[r.id].name));
      const user = { role: r.id, email, name: { ar: displayName, en: displayName }, demo: true };
      if (r.id === 'organization') { user.org = 'o1'; user.contact = val.contact || displayName; }
      if (r.id === 'volunteer' && mode === 'register') {
        user.profile = {
          city: val.city || 'madinah',
          spec: (val.spec || '').trim(),
          interests: [...root.querySelectorAll('[data-int][aria-pressed="true"]')].map(b => b.dataset.int)
        };
      }
      signIn(user);
    });
    return offSite;
  }

  M.route('/auth/:role', { title: ['الدخول إلى مِراس', 'Sign in to MIRAS'], render, mount });
})();
