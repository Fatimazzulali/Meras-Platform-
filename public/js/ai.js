/* =========================================================
   MIRAS explainable matching, eligibility & promotion logic.
   Rule: hours and points NEVER rank talent or promote levels.
   ========================================================= */
(function () {
  const { L, T, n } = M;
  const D = M.data;

  function verifiedSkills(person) {
    if (!person || !person.skills) return {};
    if (Array.isArray(person.skills)) {
      const map = {};
      person.skills.forEach(s => { if (s.verified) map[s.id] = s.level || 1; });
      return map;
    }
    return person.skills;
  }

  /* Explainable talent ranking:
     45% verified competence in requested skills
     25% relevant practical experience
     25% performance quality (org ratings & count)
      5% level fit */
  function rankTalent(people, opts = {}) {
    const reqSkills = opts.skills || [];
    const reqLevel = opts.level || 0;
    const reqCity = opts.city || '';

    return people
      .map(p => {
        const sk = verifiedSkills(p);
        const reasons = [];

        // 1. Verified competence (45)
        let skScore = 0;
        if (reqSkills.length) {
          const hits = reqSkills.filter(k => sk[k]);
          const depth = hits.reduce((acc, k) => acc + (sk[k] / 3), 0) / reqSkills.length;
          skScore = depth * 45;
          if (hits.length === reqSkills.length) {
            reasons.push(L(
              `يتقن كل المهارات المطلوبة موثّقة (${hits.map(k => T(D.skill(k))).join('، ')})`,
              `Verified in all requested skills (${hits.map(k => T(D.skill(k))).join(', ')})`
            ));
          } else if (hits.length > 0) {
            const miss = reqSkills.filter(k => !sk[k]);
            reasons.push(L(
              `موثّق في ${hits.map(k => T(D.skill(k))).join('، ')}`,
              `Verified in ${hits.map(k => T(D.skill(k))).join(', ')}`
            ));
            reasons.push(L(
              `غير موثّق بعد في: ${miss.map(k => T(D.skill(k))).join('، ')}`,
              `Not yet verified in: ${miss.map(k => T(D.skill(k))).join(', ')}`
            ));
          } else {
            reasons.push(L('المهارات المطلوبة غير موثّقة في ملفه بعد', 'Requested skills are not yet verified on this profile'));
          }
        } else {
          const count = Object.keys(sk).length;
          skScore = Math.min(45, count * 10);
          reasons.push(L(`${n(count)} مهارات موثّقة من جهات`, `${count} organisation-verified skills`));
        }

        // 2. Practical experience (25)
        const expRatio = Math.min(1, (p.exp || 0) / 8);
        const expScore = expRatio * 25;
        reasons.push(L(`${n(p.exp)} تجارب عملية موثّقة`, `${p.exp} verified practical experiences`));

        // 3. Quality of performance (25)
        const ratingRatio = Math.max(0, ((p.rating || 4) - 3) / 2);
        const evalWeight = Math.min(1, (p.evals || 1) / 5);
        const qualScore = ratingRatio * (0.7 + 0.3 * evalWeight) * 25;
        reasons.push(L(`متوسط تقييم ${n(p.rating)} من ٥ (${n(p.evals)} تقييمات)`, `Rated ${p.rating}/5 across ${p.evals} evaluations`));

        // 4. Level fit (5) + city note
        let lvlScore = 5;
        if (reqLevel && p.level < reqLevel) {
          lvlScore = 1;
          reasons.push(L(`المستوى الحالي (${T(D.level(p.level).name)}) أقل من المطلوب`, `Current level (${T(D.level(p.level).name)}) is below target`));
        } else if (reqLevel) {
          reasons.push(L(`يستوفي مستوى «${T(D.level(reqLevel).name)}»`, `Meets "${T(D.level(reqLevel).name)}" level`));
        }

        if (reqCity && p.city !== reqCity) {
          reasons.push(L(`المدينة (${T(D.city(p.city).name)}) خارج النطاق المحدد`, `Outside selected city (${T(D.city(p.city).name)})`));
        }

        const score = Math.round(Math.min(99, Math.max(25, skScore + expScore + qualScore + lvlScore)));
        return { p, score, reasons };
      })
      .sort((a, b) => b.score - a.score);
  }

  function match(opp, me) {
    const sk = verifiedSkills(me);
    const reasons = [];
    let score = 30;

    const hits = (opp.skills || []).filter(k => sk[k]);
    if (hits.length) {
      score += Math.round((hits.length / opp.skills.length) * 40);
      reasons.push(L(
        `تطابق في المهارات الموثّقة: ${hits.map(k => T(D.skill(k))).join('، ')}`,
        `Matches verified skills: ${hits.map(k => T(D.skill(k))).join(', ')}`
      ));
    }

    if ((me.interests || []).includes(opp.field)) {
      score += 15;
      reasons.push(L(`ضمن مجالات اهتمامك (${T(D.field(opp.field).name)})`, `Within your interests (${T(D.field(opp.field).name)})`));
    }

    if (opp.mode === 'remote' || opp.city === me.city) {
      score += 10;
      reasons.push(opp.mode === 'remote'
        ? L('متاحة عن بُعد وتناسب جدولك', 'Remote format fits your location')
        : L(`في مدينتك (${T(D.city(opp.city).name)})`, `In your city (${T(D.city(opp.city).name)})`));
    }

    if ((me.level || 1) >= (opp.level || 1)) {
      score += 5;
      reasons.push(L(`تناسب مستواك الحالي (${T(D.level(me.level || 1).name)})`, `Fits your current level (${T(D.level(me.level || 1).name)})`));
    }

    return { score: Math.min(98, score), reasons };
  }

  function eligibility(opp, me) {
    const req = opp.requires || {};
    const sk = verifiedSkills(me);
    const checks = [];

    if (req.level && req.level > 1) {
      const ok = (me.level || 1) >= req.level;
      checks.push({
        ok,
        text: ok
          ? L(`مستواك «${T(D.level(me.level).name)}» يستوفي الشرط`, `Your level (${T(D.level(me.level).name)}) qualifies`)
          : L(`يتطلب مستوى «${T(D.level(req.level).name)}» موثّقًا`, `Requires verified "${T(D.level(req.level).name)}" level`)
      });
    }

    if (req.skills && req.skills.length) {
      req.skills.forEach(k => {
        const ok = !!sk[k];
        checks.push({
          ok,
          text: ok
            ? L(`مهارة «${T(D.skill(k))}» موثّقة لديك`, `"${T(D.skill(k))}" is verified`)
            : L(`ينقصك توثيق مهارة «${T(D.skill(k))}»`, `Needs verified "${T(D.skill(k))}"`)
        });
      });
    }

    if (req.minPoints) {
      const pts = (M.store.get().vol && M.store.get().vol.points) || 0;
      const ok = pts >= req.minPoints;
      checks.push({
        ok,
        text: ok
          ? L(`رصيد النقاط كافٍ (${n(pts)} / ${n(req.minPoints)})`, `Points met (${pts} / ${req.minPoints})`)
          : L(`يتطلب ${n(req.minPoints)} نقطة (لديك ${n(pts)})`, `Needs ${req.minPoints} points (you have ${pts})`)
      });
    }

    return { ok: checks.every(c => c.ok), checks };
  }

  function bucket(opp, me) {
    if (opp.exclusive || opp.rare) return 1;
    const sk = verifiedSkills(me);
    const hits = (opp.skills || []).filter(k => sk[k]).length;
    if ((opp.level || 1) >= 2 && hits >= 1) return 2;
    if (hits >= 1 || (me.interests || []).includes(opp.field) || opp.city === me.city) return 3;
    return 4;
  }

  function promotion(me) {
    const lv = me.level || 1;
    if (lv >= 3) return { done: true, next: 3, pct: 100, items: [] };

    const skCount = Object.keys(verifiedSkills(me)).length;
    const st = me.stats || { exp: 0, training: 0, rating: 0, lead: 0 };
    const learnBonus = Object.values((M.store.get().vol && M.store.get().vol.learning) || {}).filter(p => p >= 100).length;
    const chVerified = Object.values((M.store.get().vol && M.store.get().vol.challenges) || {}).filter(c => c.status === 'verified').length;

    const items = lv === 1
      ? [
          { label: { ar: 'مهارات موثّقة من جهات', en: 'Verified skills' }, have: skCount, need: 3 },
          { label: { ar: 'تجارب تطوعية موثّقة', en: 'Verified experiences' }, have: st.exp, need: 3 },
          { label: { ar: 'برامج تدريبية مكتملة', en: 'Completed trainings' }, have: st.training + learnBonus, need: 2 },
          { label: { ar: 'متوسط تقييم الجهات', en: 'Avg. org rating' }, have: st.rating || 0, need: 4.0, unit: 'rating' }
        ]
      : [
          { label: { ar: 'مهارات موثّقة بمستوى متقدم', en: 'Verified skills' }, have: skCount, need: 6 },
          { label: { ar: 'تجارب عملية موثّقة', en: 'Verified experiences' }, have: st.exp, need: 6 },
          { label: { ar: 'تجربة قيادة أو إرشاد موثّقة', en: 'Verified leadership or mentoring' }, have: st.lead + (chVerified ? 1 : 0), need: 1 },
          { label: { ar: 'برامج تدريبية وتطويرية', en: 'Completed trainings' }, have: st.training + learnBonus, need: 4 },
          { label: { ar: 'متوسط تقييم الجهات', en: 'Avg. org rating' }, have: st.rating || 0, need: 4.5, unit: 'rating' }
        ];

    items.forEach(it => {
      it.ratio = Math.min(1, it.have / it.need);
      it.ok = it.have >= it.need;
    });
    const pct = Math.round((items.reduce((a, x) => a + x.ratio, 0) / items.length) * 100);
    return { done: false, next: lv + 1, pct, items };
  }

  function gaps(me) {
    const sk = verifiedSkills(me);
    const counts = {};
    D.opps.forEach(o => (o.skills || []).forEach(k => {
      if (!sk[k]) counts[k] = (counts[k] || 0) + 1;
    }));
    return Object.entries(counts)
      .map(([id, nCount]) => ({ id, n: nCount }))
      .sort((a, b) => b.n - a.n);
  }

  M.ai = { verifiedSkills, rankTalent, match, eligibility, bucket, promotion, gaps };
})();
