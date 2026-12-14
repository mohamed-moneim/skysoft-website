// Creates the database tables, the first admin user and (only if empty) sample content.
// Usage: npm run db:migrate            (reads .env / .env.local)
//        npm run db:migrate -- --no-seed
import "dotenv/config";
import { readFileSync, existsSync } from "node:fs";
import { config } from "dotenv";
import pg from "pg";
import bcrypt from "bcryptjs";
import { seedSamples } from "./seed-samples.mjs";

if (existsSync(".env.local")) config({ path: ".env.local", override: true });

const url = process.env.DATABASE_URL;
const onBuild = process.argv.includes("--on-build");
if (!url) {
  if (onBuild) {
    console.log("! DATABASE_URL not set — skipping database migration.");
    process.exit(0);
  }
  console.error("DATABASE_URL is not set. Copy .env.example to .env and fill it in.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: url });
await client.connect();

console.log("→ Creating tables…");
await client.query(readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8"));

// Give older case studies a URL slug (needed for their detail pages)
const slugify = (s) =>
  s.toLowerCase().normalize("NFKC").replace(/[\u064B-\u065F\u0640]/g, "").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 80);
const { rows: noSlug } = await client.query("SELECT id, title_en FROM case_studies WHERE slug IS NULL OR slug = ''");
for (const r of noSlug) {
  let slug = slugify(r.title_en) || `project-${r.id}`;
  const taken = await client.query("SELECT 1 FROM case_studies WHERE slug = $1 AND id <> $2", [slug, r.id]);
  if (taken.rowCount) slug = `${slug}-${r.id}`;
  await client.query("UPDATE case_studies SET slug = $1 WHERE id = $2", [slug, r.id]);
}

const email = (process.env.ADMIN_EMAIL || "").toLowerCase();
const password = process.env.ADMIN_PASSWORD || "";
if (email && password) {
  const exists = await client.query("SELECT 1 FROM admin_users WHERE lower(email) = $1", [email]);
  if (exists.rowCount === 0) {
    await client.query("INSERT INTO admin_users (email, name, password_hash) VALUES ($1, $2, $3)", [
      email,
      process.env.ADMIN_NAME || "Admin",
      await bcrypt.hash(password, 12),
    ]);
    console.log(`→ Admin user created: ${email}`);
  } else {
    console.log(`→ Admin user ${email} already exists`);
  }
} else {
  console.log("! ADMIN_EMAIL / ADMIN_PASSWORD not set — no admin created (use `npm run create-admin`).");
}

const coreSeeded = (await client.query("SELECT 1 FROM site_settings WHERE key = '_seed_core'")).rowCount > 0;
if (!process.argv.includes("--no-seed") && process.env.SEED_SAMPLE_DATA !== "false" && !coreSeeded) {
  const { rows: [{ n: cs }] } = await client.query("SELECT count(*)::int AS n FROM case_studies");
  if (cs === 0) {
    console.log("→ Adding sample case studies (edit or delete them from the admin panel)…");
    const samples = [
      ["Logistics Operations Dashboard", "لوحة تحكم لإدارة العمليات اللوجستية",
        "A real-time web platform that lets a logistics company track shipments, drivers and delivery times in one place. Built with Next.js and delivered in 6 weeks.",
        "منصة ويب لحظية تتيح لشركة لوجستية متابعة الشحنات والسائقين وأوقات التسليم في مكان واحد. بُنيت باستخدام Next.js وسُلّمت خلال 6 أسابيع.",
        "/samples/web-dashboard.svg", null, 1],
      ["Food Delivery Mobile App", "تطبيق جوال لتوصيل الطعام",
        "Android and iOS apps for ordering from local restaurants, with live order tracking, online payments and a restaurant management panel.",
        "تطبيقات أندرويد وiOS للطلب من المطاعم المحلية، مع تتبع مباشر للطلبات ودفع إلكتروني ولوحة إدارة للمطاعم.",
        "/samples/mobile-app.svg", null, 2],
      ["AI Customer Support Assistant", "مساعد خدمة عملاء بالذكاء الاصطناعي",
        "An AI chatbot trained on the client's knowledge base that answers customer questions in Arabic and English, 24/7, and hands complex cases to a human.",
        "روبوت محادثة بالذكاء الاصطناعي مُدرَّب على قاعدة معرفة العميل، يجيب عن أسئلة العملاء بالعربية والإنجليزية على مدار الساعة ويحوّل الحالات المعقدة إلى موظف.",
        "/samples/ai-assistant.svg", null, 3],
    ];
    const details = [
      ["logistics-operations-dashboard", "Next.js, PostgreSQL, Maps API",
        "Dispatchers were tracking hundreds of daily shipments across spreadsheets and phone calls, with no live view of where drivers were.",
        "كان فريق التشغيل يتابع مئات الشحنات يومياً عبر جداول ومكالمات هاتفية، دون رؤية مباشرة لأماكن السائقين.",
        "We built a real-time dashboard with live driver locations, automatic delivery-time estimates and daily performance reports.",
        "بنينا لوحة تحكم لحظية تعرض مواقع السائقين مباشرة، وتقديرات تلقائية لأوقات التسليم، وتقارير أداء يومية.",
        "One screen for all shipments\nAutomatic delay alerts\nDelivered in 6 weeks",
        "شاشة واحدة لكل الشحنات\nتنبيهات تلقائية بالتأخير\nتم التسليم خلال 6 أسابيع"],
      ["food-delivery-mobile-app", "Flutter, Firebase, Payment gateway",
        "Local restaurants depended on phone orders and lost customers at busy times.",
        "كانت المطاعم المحلية تعتمد على الطلبات الهاتفية وتخسر عملاء في أوقات الذروة.",
        "A single Flutter codebase for Android and iOS with live tracking, online payment and a web panel for restaurants.",
        "كود Flutter واحد لأندرويد وiOS مع تتبع مباشر ودفع إلكتروني ولوحة ويب للمطاعم.",
        "Published on Google Play and the App Store\nOrders, payments and tracking in one app",
        "منشور على Google Play وApp Store\nالطلب والدفع والتتبع في تطبيق واحد"],
      ["ai-customer-support-assistant", "OpenAI / Claude API, Next.js, Vector search",
        "The support team answered the same questions hundreds of times a week, in two languages.",
        "كان فريق الدعم يجيب عن الأسئلة نفسها مئات المرات أسبوعياً وبلغتين.",
        "An AI assistant trained on the company's documents answers in Arabic and English and hands complex cases to a human agent.",
        "مساعد ذكاء اصطناعي مُدرَّب على مستندات الشركة يجيب بالعربية والإنجليزية ويحوّل الحالات المعقدة إلى موظف.",
        "24/7 answers in Arabic and English\nHuman hand-off for complex cases",
        "إجابات على مدار الساعة بالعربية والإنجليزية\nتحويل الحالات المعقدة إلى موظف"],
    ];
    for (const [i, s] of samples.entries()) {
      const d = details[i];
      await client.query(
        `INSERT INTO case_studies (title_en, title_ar, description_en, description_ar, image_url, link, sort_order,
           slug, tech, challenge_en, challenge_ar, solution_en, solution_ar, results_en, results_ar)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
        [...s, ...d]
      );
    }
  }

  const { rows: [{ n: posts }] } = await client.query("SELECT count(*)::int AS n FROM blog_posts");
  if (posts === 0) {
    console.log("→ Adding sample blog articles…");
    const author = process.env.ADMIN_NAME || "Sky Soft Team";
    const articles = [
      {
        locale: "en", slug: "how-ai-speeds-up-software-delivery", date: "2026-11-20",
        title: "How AI speeds up software delivery — without lowering quality",
        excerpt: "AI coding tools can cut development time dramatically. Here is how we use them while keeping every line of code reviewed and tested.",
        keywords: "AI software development, vibe coding, fast app development, Egypt software company",
        html: `<p>Every client asks the same two questions: <strong>how fast</strong> and <strong>how good</strong>. For years those goals pulled in opposite directions. AI-assisted development changes that balance.</p>
<h2>Where AI saves the most time</h2>
<ul><li><strong>Boilerplate:</strong> forms, CRUD screens, API clients and data models are generated in minutes instead of days.</li><li><strong>Tests:</strong> AI drafts unit and integration tests that engineers then refine.</li><li><strong>Refactoring:</strong> large, repetitive changes across a codebase become safe and quick.</li></ul>
<h2>Where engineers still matter most</h2>
<p>Architecture, security, user experience and product decisions stay with experienced people. AI writes the first draft; our engineers decide what ships.</p>
<blockquote><p>AI handles the repetitive work so our team can focus on what makes your product different.</p></blockquote>
<h2>The result</h2>
<p>Shorter timelines, more time for polish, and delivery dates we can actually commit to. If you have an idea, <a href="/en/contact">talk to us</a> — we'll give you a clear plan and timeline.</p>`,
      },
      {
        locale: "en", slug: "native-or-cross-platform-mobile-app", date: "2026-10-28",
        title: "Native or cross-platform? Choosing the right approach for your mobile app",
        excerpt: "Swift and Kotlin, or one Flutter codebase for both stores? A practical guide to picking the right path for your budget and goals.",
        keywords: "Android app development, iOS app development, Flutter, native apps",
        html: `<p>When you decide to build a mobile app, one of the first technical choices is whether to build <strong>native</strong> apps for Android and iOS separately, or one <strong>cross-platform</strong> app that runs on both.</p>
<h2>Cross-platform (Flutter / React Native)</h2>
<p>One codebase, two stores. It's usually faster and more cost-effective, and it's the right choice for most business apps: e-commerce, booking, delivery and internal tools.</p>
<h2>Native (Kotlin / Swift)</h2>
<p>Best when your app depends heavily on device features, advanced animations or maximum performance — for example camera-heavy or real-time apps.</p>
<h3>Our rule of thumb</h3>
<ol><li>Start cross-platform unless there is a clear reason not to.</li><li>Keep the backend shared so web and mobile use the same data.</li><li>Plan for both stores' review guidelines from day one.</li></ol>
<p>Not sure which fits your project? We're happy to advise — free of charge.</p>`,
      },
      {
        locale: "ar", slug: "كيف-يختصر-الذكاء-الاصطناعي-وقت-تطوير-تطبيقك", date: "2026-11-22",
        title: "كيف يختصر الذكاء الاصطناعي وقت تطوير تطبيقك؟",
        excerpt: "أدوات البرمجة بالذكاء الاصطناعي تختصر وقت التطوير بشكل كبير. إليك كيف نستخدمها مع الحفاظ على جودة كل سطر من الكود.",
        keywords: "تطوير تطبيقات, الذكاء الاصطناعي, شركة برمجيات الإسكندرية, تطوير مواقع",
        html: `<p>يسألنا كل عميل سؤالين: <strong>متى سيكون جاهزاً؟</strong> و<strong>ما مستوى الجودة؟</strong> لسنوات طويلة كان تحقيق الهدفين معاً صعباً، لكن التطوير بمساعدة الذكاء الاصطناعي غيّر المعادلة.</p>
<h2>أين يوفّر الذكاء الاصطناعي الوقت؟</h2>
<ul><li><strong>الأكواد المتكررة:</strong> النماذج وشاشات الإدارة وواجهات الربط تُنشأ في دقائق بدلاً من أيام.</li><li><strong>الاختبارات:</strong> يكتب الذكاء الاصطناعي مسودة الاختبارات ثم يراجعها المهندس ويحسّنها.</li><li><strong>إعادة الهيكلة:</strong> التعديلات الكبيرة على الكود تصبح أسرع وأكثر أماناً.</li></ul>
<h2>أين يبقى دور المهندس أساسياً؟</h2>
<p>بنية النظام والأمان وتجربة المستخدم وقرارات المنتج تبقى مسؤولية مهندسين ذوي خبرة. الذكاء الاصطناعي يكتب المسودة الأولى، وفريقنا يقرر ما يصل إلى مستخدميك.</p>
<blockquote><p>الذكاء الاصطناعي يتولى العمل المتكرر ليتفرغ فريقنا لما يميز منتجك.</p></blockquote>
<p>لديك فكرة؟ <a href="/ar/contact">تواصل معنا</a> وسنقدم لك خطة واضحة وجدولاً زمنياً محدداً.</p>`,
      },
      {
        locale: "ar", slug: "5-أسئلة-قبل-تطوير-موقع-شركتك", date: "2026-11-05",
        title: "٥ أسئلة اسألها قبل أن تبدأ تطوير موقع شركتك",
        excerpt: "قبل أن تبدأ مشروع موقعك الإلكتروني، هذه الأسئلة الخمسة ستوفر عليك الوقت والمال وتضمن نتيجة أفضل.",
        keywords: "تصميم مواقع, تطوير مواقع الشركات, SEO, مصر",
        html: `<p>موقع شركتك هو أول انطباع لدى عملائك. قبل أن تبدأ، أجب عن هذه الأسئلة الخمسة:</p>
<ol><li><strong>من هو جمهورك؟</strong> وبأي لغة يبحث؟ دعم العربية والإنجليزية معاً يفتح لك أسواقاً أوسع.</li><li><strong>ما الهدف الأساسي من الموقع؟</strong> جلب عملاء جدد، أم عرض الأعمال، أم البيع المباشر؟</li><li><strong>من سيحدّث المحتوى؟</strong> لوحة تحكم سهلة تجعل فريقك مستقلاً دون الحاجة لمبرمج.</li><li><strong>هل الموقع مهيأ لمحركات البحث؟</strong> السرعة والعناوين والوصف وروابط اللغات كلها تؤثر في ظهورك على Google.</li><li><strong>هل يعمل جيداً على الجوال؟</strong> أغلب زوارك سيأتون من هواتفهم.</li></ol>
<h2>الخلاصة</h2>
<p>التخطيط الجيد يختصر نصف الطريق. في سكاي سوفت نساعدك على الإجابة عن هذه الأسئلة قبل كتابة أول سطر من الكود.</p>`,
      },
    ];
    for (const a of articles) {
      await client.query(
        `INSERT INTO blog_posts (locale, slug, title, excerpt, content_html, author, published_at, status, seo_keywords)
         VALUES ($1,$2,$3,$4,$5,$6,$7,'published',$8)`,
        [a.locale, a.slug, a.title, a.excerpt, a.html, author, a.date, a.keywords]
      );
    }
  }
}

if (!coreSeeded && !process.argv.includes("--no-seed") && process.env.SEED_SAMPLE_DATA !== "false") {
  await client.query("INSERT INTO site_settings (key, value_en, value_ar) VALUES ('_seed_core', 'done', 'done') ON CONFLICT (key) DO NOTHING");
}

// Sample content (dummy data) — skipped with --no-seed or SEED_SAMPLE_DATA=false
if (!process.argv.includes("--no-seed") && process.env.SEED_SAMPLE_DATA !== "false") {
  await seedSamples(client, { author: process.env.ADMIN_NAME || "Sky Soft Team" });
}

await client.end();
console.log("✓ Database ready");
