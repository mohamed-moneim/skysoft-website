// Sample ("dummy") content so the site looks complete before real content is added.
// Every row is flagged is_sample = true and can be removed in one click from the admin dashboard.
// Each block runs once per database (tracked in site_settings) so deleted samples never come back.

async function once(client, marker, fn) {
  const done = await client.query("SELECT 1 FROM site_settings WHERE key = $1", [marker]);
  if (done.rowCount) return false;
  await fn();
  await client.query("INSERT INTO site_settings (key, value_en, value_ar) VALUES ($1, 'done', 'done') ON CONFLICT (key) DO NOTHING", [marker]);
  return true;
}

export async function seedSamples(client, { author = "Sky Soft Team" } = {}) {
  /* ---------- project-form options (real defaults, not samples) ---------- */
  await once(client, "_seed_brief_options", async () => {
    const opts = [
      ["service", "web", "Website / Web app", "موقع / تطبيق ويب"],
      ["service", "android", "Android app", "تطبيق أندرويد"],
      ["service", "ios", "iOS app", "تطبيق iOS"],
      ["service", "ai", "AI features", "ميزات ذكاء اصطناعي"],
      ["service", "design", "UI/UX design", "تصميم واجهات"],
      ["service", "other", "Other", "أخرى"],
      ["budget", "<50k", "Under 50,000 EGP", "أقل من 50,000 جنيه"],
      ["budget", "50-150k", "50,000 – 150,000 EGP", "50,000 – 150,000 جنيه"],
      ["budget", "150-400k", "150,000 – 400,000 EGP", "150,000 – 400,000 جنيه"],
      ["budget", ">400k", "400,000+ EGP", "أكثر من 400,000 جنيه"],
      ["timeline", "asap", "As soon as possible", "في أقرب وقت"],
      ["timeline", "1m", "Within 1 month", "خلال شهر"],
      ["timeline", "1-3m", "1 – 3 months", "من 1 إلى 3 أشهر"],
      ["timeline", "3m+", "3+ months", "أكثر من 3 أشهر"],
    ];
    const order = {};
    for (const o of opts) {
      order[o[0]] = (order[o[0]] ?? -1) + 1; // numbering restarts for each list
      await client.query(
        "INSERT INTO brief_options (kind, value, label_en, label_ar, sort_order) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (kind, value) DO NOTHING",
        [...o, order[o[0]]]
      );
    }
    console.log("→ Project-form options added");
  });

  /* ---------- flag the original 3 sample case studies & 4 articles ---------- */
  await once(client, "_seed_flag_v1_samples", async () => {
    await client.query(`UPDATE case_studies SET is_sample = true WHERE image_url LIKE '/samples/%'`);
    await client.query(`UPDATE blog_posts SET is_sample = true WHERE slug IN ('how-ai-speeds-up-software-delivery','native-or-cross-platform-mobile-app','كيف-يختصر-الذكاء-الاصطناعي-وقت-تطوير-تطبيقك','5-أسئلة-قبل-تطوير-موقع-شركتك')`);
    // add galleries to the original samples
    const galleries = {
      "logistics-operations-dashboard": ["/samples/gallery/dashboard-analytics.svg", "/samples/gallery/dashboard-map.svg"],
      "food-delivery-mobile-app": ["/samples/gallery/app-home.svg", "/samples/gallery/app-tracking.svg"],
      "ai-customer-support-assistant": ["/samples/gallery/chat-ai.svg", "/samples/gallery/dashboard-analytics.svg"],
    };
    for (const [slug, g] of Object.entries(galleries)) {
      await client.query(`UPDATE case_studies SET gallery = $1::jsonb, client_name = COALESCE(client_name, $3) WHERE slug = $2 AND is_sample AND gallery = '[]'::jsonb`, [
        JSON.stringify(g), slug, { "logistics-operations-dashboard": "NileCargo", "food-delivery-mobile-app": "DeltaFresh", "ai-customer-support-assistant": "PharaohPay" }[slug],
      ]);
    }
  });

  /* ---------- 3 more case studies ---------- */
  await once(client, "_seed_case_studies_v2", async () => {
    const rows = [
      {
        slug: "online-store-pharaohpay", title_en: "E-commerce Store with Local Payments", title_ar: "متجر إلكتروني بوسائل دفع محلية",
        description_en: "A bilingual online store with card, wallet and cash-on-delivery payments, plus an admin dashboard for orders and stock.",
        description_ar: "متجر إلكتروني بلغتين يدعم الدفع بالبطاقات والمحافظ الإلكترونية والدفع عند الاستلام، مع لوحة تحكم للطلبات والمخزون.",
        image_url: "/samples/ecommerce-store.svg", client_name: "PharaohPay", tech: "Next.js, Stripe / Paymob, PostgreSQL, Vercel",
        challenge_en: "The client sold through Instagram messages and lost orders that were never followed up. They needed a real store that customers in Egypt trust.",
        challenge_ar: "كان العميل يبيع عبر رسائل إنستجرام ويخسر طلبات لا تتم متابعتها، واحتاج متجراً حقيقياً يثق به العملاء في مصر.",
        solution_en: "We built a fast Arabic/English store with local payment methods, automatic order emails and WhatsApp notifications, and a simple dashboard for the team.",
        solution_ar: "بنينا متجراً سريعاً بالعربية والإنجليزية بوسائل دفع محلية، ورسائل تلقائية بالبريد وواتساب للطلبات، ولوحة تحكم بسيطة للفريق.",
        results_en: "Live in 5 weeks\nCash-on-delivery and online payments\nOrders tracked in one dashboard",
        results_ar: "الإطلاق خلال 5 أسابيع\nدفع عند الاستلام ودفع إلكتروني\nمتابعة كل الطلبات من لوحة واحدة",
        gallery: ["/samples/gallery/ecommerce.svg", "/samples/gallery/dashboard-analytics.svg"], sort_order: 4,
      },
      {
        slug: "clinic-booking-system", title_en: "Clinic Booking System", title_ar: "نظام حجز مواعيد للعيادات",
        description_en: "Online appointment booking for a chain of clinics in Alexandria, with SMS reminders and a doctor schedule dashboard.",
        description_ar: "حجز مواعيد أونلاين لسلسلة عيادات في الإسكندرية، مع تذكير برسائل SMS ولوحة لجداول الأطباء.",
        image_url: "/samples/clinic-booking.svg", client_name: "AlexClinics", tech: "React, Node.js, PostgreSQL, SMS gateway",
        challenge_en: "Reception staff spent hours on the phone and patients often missed appointments.",
        challenge_ar: "كان موظفو الاستقبال يقضون ساعات على الهاتف، وكثير من المرضى يفوتون مواعيدهم.",
        solution_en: "Patients now book online in under a minute. Doctors manage their availability, and the system sends automatic reminders the day before.",
        solution_ar: "أصبح المرضى يحجزون أونلاين في أقل من دقيقة، ويدير الأطباء أوقات عملهم، ويرسل النظام تذكيراً تلقائياً قبل الموعد بيوم.",
        results_en: "Booking online in under a minute\nAutomatic SMS reminders\nOne schedule for all branches",
        results_ar: "حجز أونلاين في أقل من دقيقة\nتذكير تلقائي برسائل SMS\nجدول واحد لكل الفروع",
        gallery: ["/samples/gallery/booking.svg", "/samples/gallery/app-home.svg"], sort_order: 5,
      },
      {
        slug: "e-learning-mobile-app", title_en: "E-learning Mobile App", title_ar: "تطبيق تعليم إلكتروني",
        description_en: "Android and iOS learning app with video lessons, quizzes and progress tracking for students across Egypt.",
        description_ar: "تطبيق تعليمي لأندرويد وiOS يضم دروس فيديو واختبارات ومتابعة للتقدم لطلاب في أنحاء مصر.",
        image_url: "/samples/learning-app.svg", client_name: "MediTerra Edu", tech: "Flutter, Firebase, Video streaming",
        challenge_en: "The education center wanted to reach students outside Alexandria without losing the quality of its in-class teaching.",
        challenge_ar: "أراد المركز التعليمي الوصول إلى طلاب خارج الإسكندرية دون أن يفقد جودة التدريس داخل الفصل.",
        solution_en: "A single Flutter app for both stores with protected video lessons, quizzes after every lesson and a progress dashboard for parents.",
        solution_ar: "تطبيق Flutter واحد للمتجرين مع دروس فيديو محمية، واختبار بعد كل درس، ولوحة متابعة لأولياء الأمور.",
        results_en: "Published on Google Play and the App Store\nLessons work on slow connections\nParents follow progress in real time",
        results_ar: "منشور على Google Play وApp Store\nالدروس تعمل على الإنترنت الضعيف\nمتابعة لحظية لأولياء الأمور",
        gallery: ["/samples/gallery/learning.svg", "/samples/gallery/app-tracking.svg"], sort_order: 6,
      },
    ];
    for (const r of rows) {
      await client.query(
        `INSERT INTO case_studies (slug, title_en, title_ar, description_en, description_ar, image_url, client_name, tech, challenge_en, challenge_ar,
           solution_en, solution_ar, results_en, results_ar, gallery, sort_order, is_sample)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15::jsonb,$16,true) ON CONFLICT (slug) DO NOTHING`,
        [r.slug, r.title_en, r.title_ar, r.description_en, r.description_ar, r.image_url, r.client_name, r.tech, r.challenge_en, r.challenge_ar,
         r.solution_en, r.solution_ar, r.results_en, r.results_ar, JSON.stringify(r.gallery), r.sort_order]
      );
    }
    console.log("→ Sample case studies added");
  });

  /* ---------- testimonials ---------- */
  await once(client, "_seed_testimonials", async () => {
    const t = [
      ["Ahmed Samir", "Operations Manager, NileCargo", "مدير العمليات، نايل كارجو", 5,
        "Sky Soft turned our messy spreadsheets into a live dashboard in six weeks. Our dispatch team can't imagine working without it now.",
        "حوّلت سكاي سوفت جداولنا المبعثرة إلى لوحة تحكم لحظية خلال ستة أسابيع، ولا يتخيل فريقنا العمل بدونها الآن."],
      ["Mona El-Sherif", "Founder, DeltaFresh", "المؤسسة، دلتا فريش", 5,
        "They delivered our Android and iOS apps on the exact date they promised. Communication was clear every single week.",
        "سلّموا تطبيقاتنا لأندرويد وiOS في الموعد الذي وعدوا به بالضبط، وكان التواصل واضحاً كل أسبوع."],
      ["Dr. Karim Fawzy", "Medical Director, AlexClinics", "المدير الطبي، أليكس كلينكس", 5,
        "Missed appointments dropped noticeably after the booking system went live. Patients love booking from their phones.",
        "انخفضت المواعيد الفائتة بشكل ملحوظ بعد إطلاق نظام الحجز، والمرضى سعداء بالحجز من هواتفهم."],
      ["Youssef Hassan", "CTO, PharaohPay", "المدير التقني، فرعون باي", 5,
        "Fast, professional and honest about trade-offs. Using AI in their workflow clearly saved us weeks.",
        "سرعة واحترافية ووضوح في شرح الخيارات. استخدامهم للذكاء الاصطناعي في العمل وفّر علينا أسابيع بالفعل."],
      ["Nour Adel", "Marketing Lead, SinaiTours", "مسؤولة التسويق، سيناء تورز", 4,
        "Our new bilingual website loads fast and we finally rank on Google for the searches that matter to us.",
        "موقعنا الجديد بلغتين سريع جداً، وأخيراً أصبحنا نظهر على Google في عمليات البحث المهمة لنا."],
      ["Omar Tarek", "Academic Director, MediTerra Edu", "المدير الأكاديمي، ميديتيرا إديو", 5,
        "The learning app works even on weak connections, which was critical for our students outside the big cities.",
        "يعمل التطبيق التعليمي حتى مع الإنترنت الضعيف، وكان ذلك أساسياً لطلابنا خارج المدن الكبرى."],
    ];
    for (const [i, x] of t.entries()) {
      await client.query(
        "INSERT INTO testimonials (name, role_en, role_ar, rating, quote_en, quote_ar, sort_order, is_sample) VALUES ($1,$2,$3,$4,$5,$6,$7,true)",
        [...x, i]
      );
    }
    console.log("→ Sample testimonials added");
  });

  /* ---------- client logos ---------- */
  await once(client, "_seed_clients", async () => {
    const c = [["NileCargo", "nilecargo"], ["PharaohPay", "pharaoh-pay"], ["AlexClinics", "alex-clinics"], ["DeltaFresh", "deltafresh"],
      ["SinaiTours", "sinai-tours"], ["CairoBuild", "cairobuild"], ["MediTerra Edu", "mediterra-edu"], ["RedSea Energy", "redsea-energy"]];
    for (const [i, [name, file]] of c.entries()) {
      await client.query("INSERT INTO clients (name, logo_url, sort_order, is_sample) VALUES ($1,$2,$3,true)", [name, `/samples/clients/${file}.svg`, i]);
    }
    console.log("→ Sample client logos added");
  });

  /* ---------- sample project requests (admin inbox) ---------- */
  await once(client, "_seed_messages", async () => {
    const m = [
      ["Hany Mostafa", "hany@example.com", "+201001112233", "Coastline Hotels", "web,android,ios", "150-400k", "1-3m", "en",
        "We run 3 hotels on the North Coast and want a booking website plus a guest app for room service and activities."],
      ["سارة إبراهيم", "sara@example.com", "+201223344556", "مطاعم سارة", "android,ios", "50-150k", "1m", "ar",
        "نريد تطبيق طلبات لمطعمنا مع الدفع الإلكتروني وتتبع التوصيل."],
      ["Mark Wilson", "mark@example.com", "", "BrightPath Consulting", "ai,web", ">400k", "3m+", "en",
        "Looking for an AI assistant that answers client questions from our internal documents, in English and Arabic."],
    ];
    for (const [i, x] of m.entries()) {
      await client.query(
        `INSERT INTO contact_messages (name, email, phone, company, services, budget, timeline, locale, message, is_sample, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,true, now() - make_interval(hours => $10))`,
        [...x, (i + 1) * 7]
      );
    }
    console.log("→ Sample project requests added");
  });

  /* ---------- more articles (categories + linked translations) ---------- */
  await once(client, "_seed_posts_v2", async () => {
    await client.query(`UPDATE blog_posts SET category = 'AI' WHERE is_sample AND locale='en' AND slug='how-ai-speeds-up-software-delivery' AND category IS NULL`);
    await client.query(`UPDATE blog_posts SET category = 'Mobile apps' WHERE is_sample AND locale='en' AND slug='native-or-cross-platform-mobile-app' AND category IS NULL`);
    await client.query(`UPDATE blog_posts SET category = 'الذكاء الاصطناعي' WHERE is_sample AND locale='ar' AND slug='كيف-يختصر-الذكاء-الاصطناعي-وقت-تطوير-تطبيقك' AND category IS NULL`);
    await client.query(`UPDATE blog_posts SET category = 'تطوير المواقع' WHERE is_sample AND locale='ar' AND slug='5-أسئلة-قبل-تطوير-موقع-شركتك' AND category IS NULL`);
    const posts = [
      ["en", "how-much-does-an-app-cost-in-egypt", "How much does it cost to build an app in Egypt?", "Business",
        "A practical breakdown of what drives the cost of a mobile app or website — and how to keep your budget under control.",
        `<p>"How much will my app cost?" is the first question almost every client asks. The honest answer is: it depends on a few clear factors.</p><h2>What drives the cost</h2><ul><li><strong>Platforms:</strong> web only, Android, iOS, or all three.</li><li><strong>Features:</strong> payments, maps, chat and AI add time.</li><li><strong>Design:</strong> a custom design system costs more than adapting a template.</li><li><strong>Integrations:</strong> ERP, accounting or delivery partners.</li></ul><h2>How to control your budget</h2><ol><li>Start with an MVP that solves one problem very well.</li><li>Use one cross-platform codebase for Android and iOS.</li><li>Plan the second version after real users give feedback.</li></ol><p>Tell us about your idea and we'll send a clear estimate and timeline — free.</p>`,
        "تكلفة-تطبيق-الجوال-في-مصر", "2026-12-08"],
      ["ar", "تكلفة-تطبيق-الجوال-في-مصر", "كم تكلفة برمجة تطبيق جوال في مصر؟", "أعمال",
        "دليل عملي لما يحدد تكلفة تطبيق الجوال أو الموقع الإلكتروني، وكيف تتحكم في ميزانيتك.",
        `<p>"كم سيتكلف تطبيقي؟" هو أول سؤال يطرحه أغلب العملاء، والإجابة الصادقة أنها تعتمد على عوامل واضحة.</p><h2>ما الذي يحدد التكلفة؟</h2><ul><li><strong>المنصات:</strong> ويب فقط أم أندرويد أم iOS أم جميعها.</li><li><strong>الميزات:</strong> الدفع والخرائط والمحادثة والذكاء الاصطناعي تحتاج وقتاً أطول.</li><li><strong>التصميم:</strong> التصميم المخصص بالكامل أعلى تكلفة من تعديل قالب جاهز.</li><li><strong>الربط مع أنظمة أخرى:</strong> مثل أنظمة المحاسبة أو شركات الشحن.</li></ul><h2>كيف تتحكم في الميزانية؟</h2><ol><li>ابدأ بنسخة أولى تحل مشكلة واحدة بشكل ممتاز.</li><li>استخدم كوداً واحداً متعدد المنصات لأندرويد وiOS.</li><li>خطط للنسخة الثانية بعد آراء المستخدمين الحقيقيين.</li></ol><p>أخبرنا بفكرتك وسنرسل لك تقديراً واضحاً وجدولاً زمنياً مجاناً.</p>`,
        "how-much-does-an-app-cost-in-egypt", "2026-12-08"],
    ];
    for (const [locale, slug, title, category, excerpt, html, tr, date] of posts) {
      await client.query(
        `INSERT INTO blog_posts (locale, slug, title, category, excerpt, content_html, translation_slug, author, published_at, status, is_sample)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'published',true) ON CONFLICT (locale, slug) DO NOTHING`,
        [locale, slug, title, category, excerpt, html, tr, author, date]
      );
    }
    console.log("→ Sample articles added");
  });
}
