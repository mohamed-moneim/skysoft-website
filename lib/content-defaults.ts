// Default website content. Every key here can be edited from Admin → Website Content.
// Values saved in the database override these defaults.

export type ContentField = {
  key: string;
  label: string;
  type: "text" | "textarea";
  /** Shared fields have one value for both languages (phone, email…) */
  shared?: boolean;
  en: string;
  ar: string;
};

export type ContentGroup = { id: string; title: string; fields: ContentField[] };

export const CONTENT_GROUPS: ContentGroup[] = [
  {
    id: "general",
    title: "General & SEO",
    fields: [
      { key: "site_name", label: "Site name", type: "text", en: "Sky Soft", ar: "سكاي سوفت" },
      { key: "site_tagline", label: "Tagline", type: "text", en: "Web and Software Solutions", ar: "حلول الويب والبرمجيات" },
      {
        key: "seo_description",
        label: "Default SEO description",
        type: "textarea",
        en: "Sky Soft is an AI-powered software company in Alexandria, Egypt. We build high-quality web, Android and iOS apps for companies and clients — fast and on time.",
        ar: "سكاي سوفت شركة برمجيات مدعومة بالذكاء الاصطناعي في الإسكندرية، مصر. نبني تطبيقات ويب وأندرويد وiOS عالية الجودة للشركات والعملاء بسرعة وفي الموعد.",
      },
      { key: "footer_text", label: "Footer text", type: "textarea", en: "AI-accelerated web and mobile development for ambitious companies and clients.", ar: "تطوير ويب وتطبيقات جوال مُسرَّع بالذكاء الاصطناعي للشركات والعملاء الطموحين." },
    ],
  },
  {
    id: "hero",
    title: "Home — Hero",
    fields: [
      { key: "hero_badge", label: "Badge", type: "text", en: "AI-powered software studio", ar: "استوديو برمجيات مدعوم بالذكاء الاصطناعي" },
      { key: "hero_title", label: "Headline", type: "text", en: "Your ideas, shipped at the speed of AI.", ar: "أفكارك تتحول إلى منتجات بسرعة الذكاء الاصطناعي." },
      {
        key: "hero_subtitle",
        label: "Sub-headline",
        type: "textarea",
        en: "We design and build high-quality web, Android and iOS apps — combining senior engineers with AI-accelerated development so you launch faster, without cutting corners.",
        ar: "نصمم ونطور تطبيقات ويب وأندرويد وiOS عالية الجودة، نجمع بين خبرة مهندسين محترفين وتطوير مُسرَّع بالذكاء الاصطناعي لتطلق منتجك أسرع دون التنازل عن الجودة.",
      },
      { key: "hero_cta_primary", label: "Primary button", type: "text", en: "Start your project", ar: "ابدأ مشروعك" },
      { key: "hero_cta_secondary", label: "Secondary button", type: "text", en: "See our work", ar: "شاهد أعمالنا" },
    ],
  },
  {
    id: "pillars",
    title: "Home — Why Sky Soft",
    fields: [
      { key: "why_title", label: "Section title", type: "text", en: "Why teams choose Sky Soft", ar: "لماذا تختار الفرق سكاي سوفت" },
      { key: "pillar1_title", label: "Pillar 1 title", type: "text", en: "AI-accelerated", ar: "مُسرَّع بالذكاء الاصطناعي" },
      { key: "pillar1_text", label: "Pillar 1 text", type: "textarea", en: "AI handles the repetitive work so our engineers focus on architecture, quality and your product.", ar: "يتولى الذكاء الاصطناعي المهام المتكررة ليتفرغ مهندسونا للبنية والجودة ومنتجك." },
      { key: "pillar2_title", label: "Pillar 2 title", type: "text", en: "On time, every time", ar: "في الموعد دائماً" },
      { key: "pillar2_text", label: "Pillar 2 text", type: "textarea", en: "Clear milestones, weekly demos and delivery dates we commit to — and keep.", ar: "مراحل واضحة وعروض أسبوعية ومواعيد تسليم نلتزم بها ونفي بها." },
      { key: "pillar3_title", label: "Pillar 3 title", type: "text", en: "Quality first", ar: "الجودة أولاً" },
      { key: "pillar3_text", label: "Pillar 3 text", type: "textarea", en: "Code reviews, automated tests and real-device QA before anything reaches your users.", ar: "مراجعة للكود واختبارات آلية واختبار على أجهزة حقيقية قبل أن يصل أي شيء إلى مستخدميك." },
      { key: "pillar4_title", label: "Pillar 4 title", type: "text", en: "One team, every platform", ar: "فريق واحد لكل المنصات" },
      { key: "pillar4_text", label: "Pillar 4 text", type: "textarea", en: "Web, Android and iOS built together, sharing one design language and one backend.", ar: "الويب وأندرويد وiOS تُبنى معاً بلغة تصميم واحدة وخادم واحد." },
    ],
  },
  {
    id: "services",
    title: "Services",
    fields: [
      { key: "services_title", label: "Section title", type: "text", en: "What we build", ar: "ماذا نبني" },
      { key: "services_intro", label: "Intro", type: "textarea", en: "From a first prototype to a production app used by thousands — we cover the full journey on every platform.", ar: "من النموذج الأولي إلى تطبيق إنتاجي يستخدمه الآلاف، نغطي الرحلة كاملة على كل المنصات." },
      { key: "service_web_title", label: "Web — title", type: "text", en: "Web Applications", ar: "تطبيقات الويب" },
      { key: "service_web_text", label: "Web — text", type: "textarea", en: "Fast, SEO-friendly websites, dashboards and SaaS platforms built with modern frameworks like Next.js and React.", ar: "مواقع ولوحات تحكم ومنصات SaaS سريعة ومتوافقة مع محركات البحث، مبنية بأحدث التقنيات مثل Next.js وReact." },
      { key: "service_android_title", label: "Android — title", type: "text", en: "Android Apps", ar: "تطبيقات أندرويد" },
      { key: "service_android_text", label: "Android — text", type: "textarea", en: "Smooth, reliable Android apps ready for Google Play, tested across the devices your customers actually use.", ar: "تطبيقات أندرويد سلسة وموثوقة جاهزة لمتجر Google Play، ومختبرة على الأجهزة التي يستخدمها عملاؤك فعلاً." },
      { key: "service_ios_title", label: "iOS — title", type: "text", en: "iOS Apps", ar: "تطبيقات iOS" },
      { key: "service_ios_text", label: "iOS — text", type: "textarea", en: "Polished iPhone and iPad apps that follow Apple's guidelines and pass App Store review the first time.", ar: "تطبيقات أنيقة لآيفون وآيباد تتبع إرشادات Apple وتجتاز مراجعة App Store من أول مرة." },
      { key: "service_ai_title", label: "AI — title", type: "text", en: "AI Integration", ar: "دمج الذكاء الاصطناعي" },
      { key: "service_ai_text", label: "AI — text", type: "textarea", en: "Chatbots, smart search, automation and AI features built into your product — and AI in our own workflow so you ship faster.", ar: "روبوتات محادثة وبحث ذكي وأتمتة وميزات ذكاء اصطناعي داخل منتجك، مع استخدامنا للذكاء الاصطناعي في عملنا لتطلق أسرع." },
    ],
  },
  {
    id: "process",
    title: "Services — How we work",
    fields: [
      { key: "process_title", label: "Section title", type: "text", en: "How we deliver — fast and on time", ar: "كيف نسلّم بسرعة وفي الموعد" },
      { key: "step1_title", label: "Step 1 title", type: "text", en: "Discover", ar: "الاستكشاف" },
      { key: "step1_text", label: "Step 1 text", type: "textarea", en: "We map your goals, users and scope into a clear plan with a fixed timeline.", ar: "نحوّل أهدافك ومستخدميك ونطاق العمل إلى خطة واضحة بجدول زمني محدد." },
      { key: "step2_title", label: "Step 2 title", type: "text", en: "Design", ar: "التصميم" },
      { key: "step2_text", label: "Step 2 text", type: "textarea", en: "Clickable prototypes you can test before a single line of production code.", ar: "نماذج تفاعلية يمكنك تجربتها قبل كتابة أي سطر من كود الإنتاج." },
      { key: "step3_title", label: "Step 3 title", type: "text", en: "Build with AI", ar: "البناء بالذكاء الاصطناعي" },
      { key: "step3_text", label: "Step 3 text", type: "textarea", en: "Engineers paired with AI tools ship features in days, with reviews and tests on every change.", ar: "مهندسون يعملون مع أدوات الذكاء الاصطناعي لتسليم الميزات في أيام، مع مراجعة واختبار كل تغيير." },
      { key: "step4_title", label: "Step 4 title", type: "text", en: "Launch & grow", ar: "الإطلاق والنمو" },
      { key: "step4_text", label: "Step 4 text", type: "textarea", en: "We publish to the web, Google Play and the App Store, then keep improving with you.", ar: "ننشر على الويب وGoogle Play وApp Store، ثم نواصل التطوير معك." },
    ],
  },
  {
    id: "about",
    title: "About us",
    fields: [
      { key: "about_title", label: "Title", type: "text", en: "A software company from Alexandria, built for speed", ar: "شركة برمجيات من الإسكندرية، صُممت للسرعة" },
      {
        key: "about_body",
        label: "Main text",
        type: "textarea",
        en: "Sky Soft is a software company based in Alexandria, Egypt. We create high-quality software for companies and clients — websites, web platforms, Android and iOS apps — and we do it with high speed.\n\nOur secret is simple: experienced engineers working hand in hand with AI. AI takes care of the repetitive parts of development, while our team focuses on what matters — clean architecture, great user experience and reliable code. The result is software you can be proud of, delivered on the date we promised.",
        ar: "سكاي سوفت شركة برمجيات مقرها الإسكندرية، مصر. نصنع برمجيات عالية الجودة للشركات والعملاء — مواقع ومنصات ويب وتطبيقات أندرويد وiOS — وننجزها بسرعة عالية.\n\nسرّنا بسيط: مهندسون ذوو خبرة يعملون جنباً إلى جنب مع الذكاء الاصطناعي. يتولى الذكاء الاصطناعي الأجزاء المتكررة من التطوير، بينما يركز فريقنا على ما يهم حقاً — بنية نظيفة وتجربة استخدام رائعة وكود موثوق. والنتيجة برمجيات تفخر بها، تُسلَّم في الموعد الذي وعدنا به.",
      },
      { key: "mission_title", label: "Mission title", type: "text", en: "Our mission", ar: "مهمتنا" },
      { key: "mission_text", label: "Mission text", type: "textarea", en: "Make high-quality software fast and accessible for every business, from startups to established companies.", ar: "أن نجعل البرمجيات عالية الجودة سريعة ومتاحة لكل الأعمال، من الشركات الناشئة إلى الشركات الكبرى." },
      { key: "vision_title", label: "Vision title", type: "text", en: "Our vision", ar: "رؤيتنا" },
      { key: "vision_text", label: "Vision text", type: "textarea", en: "To be the region's most trusted AI-powered software partner.", ar: "أن نكون الشريك البرمجي الأكثر ثقة في المنطقة المدعوم بالذكاء الاصطناعي." },
    ],
  },
  {
    id: "contact",
    title: "Contact",
    fields: [
      { key: "contact_title", label: "Title", type: "text", en: "Let's build something great", ar: "لنبنِ شيئاً رائعاً معاً" },
      { key: "contact_intro", label: "Intro", type: "textarea", en: "Tell us about your idea. We usually reply within one business day.", ar: "أخبرنا بفكرتك، وعادةً نرد خلال يوم عمل واحد." },
      { key: "contact_phone", label: "Phone", type: "text", shared: true, en: "+201555987676", ar: "+201555987676" },
      { key: "contact_whatsapp", label: "WhatsApp number (digits with country code)", type: "text", shared: true, en: "201555987676", ar: "201555987676" },
      { key: "contact_email", label: "Email", type: "text", shared: true, en: "info@skysofteg.com", ar: "info@skysofteg.com" },
      { key: "contact_address", label: "Address", type: "text", en: "Alexandria, Egypt", ar: "الإسكندرية، مصر" },
      { key: "whatsapp_message", label: "WhatsApp pre-filled message", type: "text", en: "Hello Sky Soft, I'd like to discuss a project.", ar: "مرحباً سكاي سوفت، أود مناقشة مشروع." },
    ],
  },
  {
    id: "faq",
    title: "Services — FAQ",
    fields: [
      { key: "faq_title", label: "Section title", type: "text", en: "Frequently asked questions", ar: "الأسئلة الشائعة" },
      { key: "faq1_q", label: "Question 1", type: "text", en: "How long does it take to build an app?", ar: "كم يستغرق بناء التطبيق؟" },
      { key: "faq1_a", label: "Answer 1", type: "textarea", en: "Most websites take 2–6 weeks and most mobile apps 6–12 weeks, depending on features. Thanks to AI-accelerated development we usually deliver faster than traditional agencies, and we agree on a fixed timeline before we start.", ar: "تستغرق أغلب المواقع من أسبوعين إلى 6 أسابيع، وأغلب تطبيقات الجوال من 6 إلى 12 أسبوعاً حسب الميزات. وبفضل التطوير المُسرَّع بالذكاء الاصطناعي نسلّم عادةً أسرع من الشركات التقليدية، ونتفق على جدول زمني ثابت قبل البدء." },
      { key: "faq2_q", label: "Question 2", type: "text", en: "Does using AI affect the quality of the code?", ar: "هل يؤثر استخدام الذكاء الاصطناعي على جودة الكود؟" },
      { key: "faq2_a", label: "Answer 2", type: "textarea", en: "No. AI speeds up the repetitive work, but every change is reviewed by an experienced engineer and covered by tests before it reaches your users.", ar: "لا. الذكاء الاصطناعي يسرّع العمل المتكرر، لكن كل تغيير يراجعه مهندس ذو خبرة ويُختبر قبل أن يصل إلى مستخدميك." },
      { key: "faq3_q", label: "Question 3", type: "text", en: "Do you build for both Android and iOS?", ar: "هل تطورون لأندرويد وiOS معاً؟" },
      { key: "faq3_a", label: "Answer 3", type: "textarea", en: "Yes. We usually build one cross-platform app (Flutter or React Native) for both stores, and go fully native when your app needs it. We also handle publishing on Google Play and the App Store.", ar: "نعم. عادةً نبني تطبيقاً واحداً متعدد المنصات (Flutter أو React Native) للمتجرين، ونطوّر تطبيقات أصلية بالكامل عند الحاجة. كما نتولى النشر على Google Play وApp Store." },
      { key: "faq4_q", label: "Question 4", type: "text", en: "Will I own the source code?", ar: "هل سأمتلك الكود المصدري؟" },
      { key: "faq4_a", label: "Answer 4", type: "textarea", en: "Yes. When the project is delivered and paid, the source code, designs and accounts belong to you.", ar: "نعم. عند تسليم المشروع وسداد قيمته يصبح الكود والتصميمات والحسابات ملكاً لك." },
      { key: "faq5_q", label: "Question 5", type: "text", en: "Do you offer support after launch?", ar: "هل تقدمون دعماً بعد الإطلاق؟" },
      { key: "faq5_a", label: "Answer 5", type: "textarea", en: "Yes. Every project includes a free support period after launch, and we offer monthly maintenance plans for updates, monitoring and new features.", ar: "نعم. يشمل كل مشروع فترة دعم مجانية بعد الإطلاق، ونوفر باقات صيانة شهرية للتحديثات والمتابعة والميزات الجديدة." },
    ],
  },
  {
    id: "social",
    title: "Social media links",
    fields: [
      { key: "social_facebook", label: "Facebook URL", type: "text", shared: true, en: "", ar: "" },
      { key: "social_instagram", label: "Instagram URL", type: "text", shared: true, en: "", ar: "" },
      { key: "social_linkedin", label: "LinkedIn URL", type: "text", shared: true, en: "", ar: "" },
      { key: "social_x", label: "X (Twitter) URL", type: "text", shared: true, en: "", ar: "" },
      { key: "social_tiktok", label: "TikTok URL", type: "text", shared: true, en: "", ar: "" },
    ],
  },
  {
    id: "privacy",
    title: "Privacy policy",
    fields: [
      { key: "privacy_updated", label: "Last updated (date text)", type: "text", en: "December 2026", ar: "ديسمبر 2026" },
      {
        key: "privacy_body",
        label: "Policy text (use ## for headings, blank line between paragraphs)",
        type: "textarea",
        en: `Sky Soft ("we", "us") respects your privacy. This policy explains what information we collect through skysofteg.com and how we use it.

## Information we collect
When you use our contact form we collect your name, email address, and — if you provide them — your phone number, company name and details about your project. When you browse the site we collect anonymous usage statistics (such as pages visited and device type) to improve the website.

## How we use your information
We use your details only to reply to your enquiry, prepare a proposal, and provide the services you request. We do not sell or rent your personal information to anyone.

## Email
When you send a message we may email you a confirmation and follow up about your project. You can ask us to stop at any time.

## Service providers
We use trusted providers to run this website, such as hosting, database, email delivery and spam-protection services. They process data only on our behalf.

## Data retention
We keep enquiry messages for as long as needed to respond and to keep business records, then delete them.

## Your rights
You can ask us to access, correct or delete the personal information we hold about you by emailing info@skysofteg.com.

## Contact
Sky Soft — Alexandria, Egypt — info@skysofteg.com — +201555987676`,
        ar: `تحترم سكاي سوفت خصوصيتك. توضح هذه السياسة المعلومات التي نجمعها عبر موقع skysofteg.com وكيف نستخدمها.

## المعلومات التي نجمعها
عند استخدامك نموذج التواصل نجمع اسمك وبريدك الإلكتروني، وكذلك رقم هاتفك واسم شركتك وتفاصيل مشروعك إن قدمتها. وعند تصفحك للموقع نجمع إحصاءات استخدام مجهولة الهوية (مثل الصفحات التي زرتها ونوع الجهاز) لتحسين الموقع.

## كيف نستخدم معلوماتك
نستخدم بياناتك فقط للرد على استفسارك وإعداد عرض السعر وتقديم الخدمات التي تطلبها. لا نبيع معلوماتك الشخصية ولا نؤجرها لأي جهة.

## البريد الإلكتروني
عند إرسالك رسالة قد نرسل لك رسالة تأكيد ونتواصل معك بخصوص مشروعك. يمكنك طلب التوقف في أي وقت.

## مزودو الخدمة
نستخدم مزودي خدمة موثوقين لتشغيل الموقع، مثل الاستضافة وقاعدة البيانات وإرسال البريد والحماية من الرسائل المزعجة، ويعالجون البيانات نيابةً عنا فقط.

## مدة الاحتفاظ بالبيانات
نحتفظ برسائل الاستفسار طوال المدة اللازمة للرد عليها وللسجلات التجارية، ثم نحذفها.

## حقوقك
يمكنك طلب الاطلاع على بياناتك الشخصية أو تصحيحها أو حذفها عبر مراسلتنا على info@skysofteg.com.

## التواصل
سكاي سوفت — الإسكندرية، مصر — info@skysofteg.com — ‎+201555987676`,
      },
    ],
  },
  {
    id: "cta",
    title: "Call to action banner",
    fields: [
      { key: "cta_title", label: "Title", type: "text", en: "Have an app idea? Let's ship it.", ar: "لديك فكرة تطبيق؟ لنطلقها معاً." },
      { key: "cta_text", label: "Text", type: "textarea", en: "Get a free consultation and a clear timeline for your project.", ar: "احصل على استشارة مجانية وجدول زمني واضح لمشروعك." },
    ],
  },
];

export const ALL_FIELDS = CONTENT_GROUPS.flatMap((g) => g.fields);
export type ContentKey = (typeof ALL_FIELDS)[number]["key"];
