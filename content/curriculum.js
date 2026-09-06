(function (global) {
  'use strict';

  const seeds = global.SHAGHAF_SEM2_SEEDS || [];
  const source = {
    title: 'الدراسات الإسلامية، الصف السادس، الجزء الثاني من المقرر',
    edition: 'طبعة ١٤٤٧هـ / ٢٠٢٦م · الفصل الدراسي الثاني',
    pages: 125,
    printedPages: [143, 261],
    pdfPageOffset: 136,
    url: '#/book',
    fileUrl: 'assets/book/semester2.pdf',
    parts: [
      { id: 'intro', name: 'المقدمة والفهرس', pages: [143, 143], filePages: [7, 7], url: 'assets/book/semester2.pdf' },
      { id: 'tawheed', name: 'التوحيد', pages: [144, 181], filePages: [8, 45], url: 'assets/book/semester2.pdf' },
      { id: 'hadith', name: 'الحديث والسيرة', pages: [182, 231], filePages: [46, 95], url: 'assets/book/semester2.pdf' },
      { id: 'fiqh', name: 'الفقه', pages: [232, 261], filePages: [96, 125], url: 'assets/book/semester2.pdf' }
    ]
  };

  const subjects = [
    {
      id: 'tawheed',
      name: 'التوحيد',
      symbol: '◈',
      color: 'green',
      description: 'أفهم أصول الاعتقاد وحقوق النبي ﷺ وآل بيته وصحابته، وأربطها بالقول والعمل.'
    },
    {
      id: 'hadith',
      name: 'الحديث والسيرة',
      symbol: '❦',
      color: 'gold',
      description: 'أتعلم من معجزات النبي ﷺ وهديه، وأحسن اختياراتي وتعاملي.'
    },
    {
      id: 'fiqh',
      name: 'الفقه',
      symbol: '◇',
      color: 'purple',
      description: 'أفهم أحكام الزكاة والصيام والحج والعمرة، وأتدرّب على تطبيقها.'
    }
  ];

  function makeQuestions(seed) {
    const multipleChoice = seed.facts.map((fact, index) => ({
      id: seed.id + '-m' + (index + 1),
      type: 'choice',
      prompt: fact.q,
      options: [fact.c, ...fact.w],
      answer: 0,
      explanation: fact.e,
      page: fact.p,
      lessonId: seed.id
    }));
    const truth = seed.facts.map((fact, index) => ({
      id: seed.id + '-c' + (index + 1),
      type: 'truth',
      prompt: fact.t,
      options: ['عبارة صحيحة', 'عبارة تحتاج إلى تصحيح'],
      answer: fact.truth ? 0 : 1,
      explanation: fact.truth ? fact.e : 'الصواب: ' + fact.c + '. ' + fact.e,
      page: fact.p,
      lessonId: seed.id
    }));
    return [...multipleChoice, ...truth];
  }

  const lessons = seeds.map(seed => {
    const questions = makeQuestions(seed);
    return {
      id: seed.id,
      subject: seed.subject,
      unit: seed.unit,
      title: seed.title,
      pages: seed.pages,
      spark: seed.spark,
      goals: seed.goals,
      sections: seed.sections,
      questions,
      checks: questions.filter(q => q.type === 'truth'),
      pairs: seed.pairs.map((pair, index) => ({ ...pair, id: seed.id + '-p' + (index + 1) })),
      reflection: seed.reflection
    };
  });

  global.SHAGHAF = {
    schema: 2,
    edition: '1447-part2',
    title: 'شغف المعرفة 2',
    source,
    subjects,
    lessons
  };
})(globalThis);
