export const locales = ["en", "ar"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export const dir = (l: Locale) => (l === "ar" ? "rtl" : "ltr");

const dictionaries = {
  en: {
    nav: { home: "Home", services: "Services", caseStudies: "Case Studies", about: "About Us", contact: "Contact Us", blog: "Blog" },
    langSwitch: "العربية",
    common: {
      learnMore: "Learn more",
      viewAll: "View all",
      visitProject: "Visit project",
      readMore: "Read article",
      by: "By",
      getInTouch: "Get in touch",
      menu: "Menu",
      whatsapp: "Chat with us on WhatsApp",
    },
    home: {
      servicesEyebrow: "Services",
      workEyebrow: "Selected work",
      workTitle: "Case studies",
      blogEyebrow: "From the blog",
      blogTitle: "Latest articles",
      highlights: ["High quality", "On time", "Powered by AI"],
    },
    services: { eyebrow: "Our services", platforms: "Platforms we ship to", processEyebrow: "Process" },
    caseStudies: {
      eyebrow: "Our work",
      title: "Case studies",
      intro: "A selection of products we have designed, built and launched for our clients.",
      empty: "Case studies are coming soon.",
    },
    about: { eyebrow: "About us", location: "Based in Alexandria, Egypt", values: "What we stand for" },
    contact: {
      eyebrow: "Contact us",
      phone: "Phone",
      email: "Email",
      whatsapp: "WhatsApp",
      address: "Office",
      formTitle: "Send us a message",
      name: "Your name",
      emailField: "Email address",
      phoneField: "Phone (optional)",
      message: "Tell us about your project",
      send: "Send message",
      sending: "Sending…",
      success: "Thank you! Your message has been sent. We'll get back to you soon.",
      error: "Please fill in your name, a valid email and a message.",
      rateLimited: "You've sent several messages already. Please try again later or reach us on WhatsApp.",
      captcha: "Please complete the security check and try again.",
    },
    blog: {
      eyebrow: "Blog",
      title: "Insights & articles",
      intro: "Notes on building software faster with AI, mobile apps and the web.",
      empty: "No articles yet — check back soon.",
      back: "Back to blog",
      related: "More articles",
    },
    caseStudy: {
      challenge: "The challenge",
      solution: "Our solution",
      results: "Results",
      client: "Client",
      tech: "Technologies",
      gallery: "Screenshots",
      back: "All case studies",
      viewCase: "View case study",
      next: "More projects",
    },
    proof: {
      clientsTitle: "Trusted by teams across Egypt and the region",
      testimonialsEyebrow: "Testimonials",
      testimonialsTitle: "What our clients say",
    },
    brief: {
      services: "What do you need?",
      budget: "Estimated budget",
      notSure: "Not sure yet",
      timeline: "When do you want to launch?",
      flexible: "Flexible",
      company: "Company (optional)",
      consent: "By sending this form you agree to our",
    },
    blogX: {
      all: "All",
      minRead: "min read",
      share: "Share this article",
      copy: "Copy link",
      copied: "Link copied!",
      otherLang: "Read this article in Arabic",
      preview: "Preview — this article is not published yet",
    },
    legal: { privacy: "Privacy Policy", updated: "Last updated" },
    faqEyebrow: "FAQ",
    footer: { rights: "All rights reserved.", quickLinks: "Quick links", contact: "Contact" },
    notFound: { title: "Page not found", text: "The page you are looking for doesn't exist.", back: "Back to home" },
  },
  ar: {
    nav: { home: "الرئيسية", services: "خدماتنا", caseStudies: "أعمالنا", about: "من نحن", contact: "تواصل معنا", blog: "المدونة" },
    langSwitch: "English",
    common: {
      learnMore: "اعرف المزيد",
      viewAll: "عرض الكل",
      visitProject: "زيارة المشروع",
      readMore: "اقرأ المقال",
      by: "بقلم",
      getInTouch: "تواصل معنا",
      menu: "القائمة",
      whatsapp: "تحدث معنا على واتساب",
    },
    home: {
      servicesEyebrow: "خدماتنا",
      workEyebrow: "أعمال مختارة",
      workTitle: "دراسات الحالة",
      blogEyebrow: "من المدونة",
      blogTitle: "أحدث المقالات",
      highlights: ["جودة عالية", "في الموعد", "مدعوم بالذكاء الاصطناعي"],
    },
    services: { eyebrow: "خدماتنا", platforms: "المنصات التي نطلق عليها", processEyebrow: "طريقة العمل" },
    caseStudies: {
      eyebrow: "أعمالنا",
      title: "دراسات الحالة",
      intro: "مجموعة مختارة من المنتجات التي صممناها وطورناها وأطلقناها لعملائنا.",
      empty: "دراسات الحالة قريباً.",
    },
    about: { eyebrow: "من نحن", location: "مقرنا الإسكندرية، مصر", values: "ما نؤمن به" },
    contact: {
      eyebrow: "تواصل معنا",
      phone: "الهاتف",
      email: "البريد الإلكتروني",
      whatsapp: "واتساب",
      address: "المكتب",
      formTitle: "أرسل لنا رسالة",
      name: "الاسم",
      emailField: "البريد الإلكتروني",
      phoneField: "الهاتف (اختياري)",
      message: "أخبرنا عن مشروعك",
      send: "إرسال الرسالة",
      sending: "جارٍ الإرسال…",
      success: "شكراً لك! تم إرسال رسالتك وسنتواصل معك قريباً.",
      error: "يرجى إدخال الاسم وبريد إلكتروني صحيح والرسالة.",
      rateLimited: "لقد أرسلت عدة رسائل بالفعل. يرجى المحاولة لاحقاً أو التواصل معنا عبر واتساب.",
      captcha: "يرجى إكمال التحقق الأمني والمحاولة مرة أخرى.",
    },
    blog: {
      eyebrow: "المدونة",
      title: "مقالات ورؤى",
      intro: "ملاحظات حول بناء البرمجيات بسرعة أكبر بالذكاء الاصطناعي، وتطبيقات الجوال والويب.",
      empty: "لا توجد مقالات بعد — تابعنا قريباً.",
      back: "العودة إلى المدونة",
      related: "مقالات أخرى",
    },
    caseStudy: {
      challenge: "التحدي",
      solution: "الحل",
      results: "النتائج",
      client: "العميل",
      tech: "التقنيات",
      gallery: "لقطات من المشروع",
      back: "كل الأعمال",
      viewCase: "عرض المشروع",
      next: "مشاريع أخرى",
    },
    proof: {
      clientsTitle: "شركاء نجاح في مصر والمنطقة",
      testimonialsEyebrow: "آراء العملاء",
      testimonialsTitle: "ماذا يقول عملاؤنا",
    },
    brief: {
      services: "ماذا تحتاج؟",
      budget: "الميزانية التقديرية",
      notSure: "غير محددة بعد",
      timeline: "متى تريد الإطلاق؟",
      flexible: "مرن",
      company: "الشركة (اختياري)",
      consent: "بإرسال هذا النموذج فإنك توافق على",
    },
    blogX: {
      all: "الكل",
      minRead: "دقائق قراءة",
      share: "شارك المقال",
      copy: "نسخ الرابط",
      copied: "تم نسخ الرابط!",
      otherLang: "اقرأ هذا المقال بالإنجليزية",
      preview: "معاينة — هذا المقال غير منشور بعد",
    },
    legal: { privacy: "سياسة الخصوصية", updated: "آخر تحديث" },
    faqEyebrow: "الأسئلة الشائعة",
    footer: { rights: "جميع الحقوق محفوظة.", quickLinks: "روابط سريعة", contact: "تواصل" },
    notFound: { title: "الصفحة غير موجودة", text: "الصفحة التي تبحث عنها غير موجودة.", back: "العودة للرئيسية" },
  },
} as const;

export type Dictionary = (typeof dictionaries)["en"];
export const getDictionary = (l: Locale): Dictionary => dictionaries[l] as unknown as Dictionary;

export function formatDate(date: string | Date, l: Locale) {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat(l === "ar" ? "ar-EG" : "en-GB", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(d);
}

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
