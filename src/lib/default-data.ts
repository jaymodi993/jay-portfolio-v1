import type { SiteData } from "@/lib/types";

const DEFAULT_SITE_URL = "https://jaymodi993.vercel.app";

export function normalizeSiteUrl(raw?: string | null): string {
  const cleaned = typeof raw === "string" ? raw.trim().replace(/\/+$/, "") : "";
  if (!cleaned) return DEFAULT_SITE_URL;
  const candidate = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return DEFAULT_SITE_URL;
    return parsed.toString().replace(/\/+$/, "");
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export function sanitizeHref(raw?: string | null): string {
  const trimmed = typeof raw === "string" ? raw.trim() : "";
  if (!trimmed) return "";
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? trimmed : "";
  } catch {
    return "";
  }
}

export const defaultSiteData: SiteData = {
  profile: {
    name: "Jay Modi",
    logoText: "Jay Modi",
    role: "QA Tester & Software Support Engineer",
    badgeText: "Open to QA and support roles",
    tagline:
      "I find bugs before users do, and turn client problems into clear, fixable tasks for the team.",
    about: [
      "I am a QA tester and software support engineer who enjoys understanding real user problems, analysing software issues and helping teams improve product quality.",
      "At Sapphire Software Solutions I guide clients, turn their requirements into clear tasks, reproduce reported issues and help get them resolved. I also build web apps with React and ASP.NET Core, and use AI tools to learn faster and improve documentation.",
    ],
    location: "Gujarat, India",
    photo: "/jay.jpg",
    resumeUrl: "/resume.pdf",
    siteUrl: normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
    roles: [
      "find bugs before users do",
      "write clear test cases",
      "troubleshoot client issues",
      "build responsive web apps",
    ],
    terminalHost: "~/jay: zsh",
    terminalUser: "jay_modi",
    terminalFocus: "manual-testing, bug-reporting, support",
    terminalStatus: "open to work",
  },
  links: {
    github: "https://github.com/jaymodi993",
    linkedin: "https://www.linkedin.com/in/jaymodi993",
    instagram: "https://www.instagram.com/jaymodi993",
    email: "jaymodi993@gmail.com",
    twitter: "",
    website: "",
  },
  seo: {
    metaTitle: "Jay Modi | QA Tester & Software Support Engineer, Gujarat",
    titleTemplate: "%s | Jay Modi",
    metaDescription:
      "Jay Modi (jaymodi993) is a QA tester and software support engineer in Gujarat, India. Manual testing, bug reporting, SQL, technical support and React / ASP.NET Core web development.",
    keywords: [
      "Jay Modi",
      "jaymodi993",
      "QA tester",
      "manual testing",
      "software tester",
      "bug reporting",
      "technical support engineer",
      "software support",
      "SQL",
      "React developer",
      "ASP.NET Core",
      "Gujarat",
      "Ahmedabad",
    ],
    ogTitle: "Jay Modi",
    ogSubtitle: "QA Tester & Software Support Engineer",
    ogFooter: "Manual testing · Bug reporting · SQL · Gujarat, India",
    locale: "en_IN",
  },
  jsonLd: {
    worksFor: "Sapphire Software Solutions",
    alumniOf: [
      "Smt. S. R. Patel Engineering College, Unjha",
      "Tolani F. G. Polytechnic",
    ],
    knowsAbout: [
      "Manual testing",
      "Software testing",
      "Bug reporting",
      "Regression testing",
      "Technical support",
      "SQL",
      "React",
      "ASP.NET Core",
    ],
    addressRegion: "Gujarat",
    addressCountry: "IN",
  },
  facts: [
    { id: "fact-1", label: "Based in", value: "Gujarat, India" },
    { id: "fact-2", label: "Focus", value: "Manual testing and software support" },
    { id: "fact-3", label: "Education", value: "B.E. Computer Engineering, 2025" },
    { id: "fact-4", label: "Open to", value: "QA, tester and support roles" },
  ],
  stats: [
    { id: "stat-1", label: "roles: support, QA, web dev", value: 3, auto: "experience" },
    { id: "stat-2", label: "projects shown here", value: 3, auto: "projects" },
    { id: "stat-3", label: "certificates and awards", value: 5, auto: "certificates" },
    { id: "stat-4", label: "hackathons joined", value: 2, auto: "none" },
  ],
  services: [
    {
      id: "srv-1",
      title: "QA & Software Testing",
      text: "Manual testing of web and software applications, from test case design to bug reports and regression checks.",
      icon: "ClipboardCheck",
      points: [
        "Test case design and execution",
        "Functional, regression, smoke and sanity testing",
        "Clear bug reports with steps, severity and evidence",
      ],
    },
    {
      id: "srv-2",
      title: "Software & Technical Support",
      text: "Helping clients get unstuck and turning their problems into clear, fixable tasks for the team.",
      icon: "Headset",
      points: [
        "Client guidance and requirement understanding",
        "Issue analysis and reproduction",
        "Troubleshooting, documentation and follow-up",
      ],
    },
    {
      id: "srv-3",
      title: "Web Development",
      text: "Responsive interfaces and small full-stack apps, built to learn and to ship.",
      icon: "Code2",
      points: [
        "React.js, JavaScript, HTML and CSS",
        "ASP.NET Core, REST APIs and SQL",
        "Next.js and Tailwind CSS for this site",
      ],
    },
  ],
  projects: [
    {
      id: "prj-portfolio",
      title: "Personal Portfolio",
      slug: "jay-portfolio",
      description:
        "The site you are on: a responsive portfolio with a full Supabase-backed admin panel, interactive QA lab, and working contact form.",
      kind: "Portfolio",
      role: "Design and development",
      status: "Production",
      featured: true,
      branch: "main",
      commitMessage: "feat: add Supabase admin CMS and Vercel-style project cards",
      updatedAt: "Today",
      domainLabel: "jaymodi993.vercel.app",
      previewImage: "",
      tech: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase"],
      highlights: [
        "Next.js App Router, TypeScript and Tailwind CSS",
        "Contact form using a Server Action, Resend and Inbox persistence",
        "Password-protected /admin CMS to edit every section and image",
        "SEO set up with metadata, sitemap, structured data and Edge OG image",
      ],
      github: "https://github.com/jaymodi993/jay-portfolio-v1",
      live: "https://jaymodi993.vercel.app",
    },
    {
      id: "prj-hospital",
      title: "Hospital ERP System",
      slug: "hospital-erp",
      description:
        "A hospital management system covering day-to-day hospital operations, built to learn how real software fits together.",
      kind: "ERP",
      role: "Student developer",
      status: "Archived",
      featured: false,
      branch: "main",
      commitMessage: "feat: complete core patient, billing and ward workflows",
      updatedAt: "2024",
      domainLabel: "local-mssql.internal",
      previewImage: "",
      tech: ["ASP.NET Core", "SQL Server", "Bootstrap"],
      highlights: [
        "Brings day-to-day hospital operations into one system",
        "Backed by a relational database",
        "Where I first practised reading requirements and checking that features work",
      ],
    },
    {
      id: "prj-hotel",
      title: "Hotel Guest Management",
      slug: "hotel-guest-ui",
      description:
        "Frontend for guest check-in, check-out, booking updates and hotel operations, with a responsive interface. Built during my internship.",
      kind: "Frontend",
      role: "Web developer intern, Augmetic Infinite LLP",
      status: "Preview",
      featured: true,
      branch: "release/v1",
      commitMessage: "ui: responsive booking & check-out dashboard",
      updatedAt: "Jul 2024",
      domainLabel: "hotel-guest-ui.preview",
      previewImage: "",
      tech: ["React.js", "JavaScript", "HTML", "CSS"],
      highlights: [
        "Guest check-in and check-out flows",
        "Booking updates and hotel operations screens",
        "Responsive React.js components built from client requirements",
      ],
    },
  ],
  skills: [
    {
      id: "skg-qa",
      category: "Testing & QA",
      items: [
        { name: "Manual Testing", level: "Core" },
        { name: "Test Case Design", level: "Core" },
        { name: "Bug Reporting", level: "Core" },
        { name: "Regression Testing", level: "Core" },
        { name: "Smoke & Sanity Testing", level: "Core" },
        { name: "SDLC / STLC", level: "Core" },
      ],
    },
    {
      id: "skg-fe",
      category: "Frontend",
      items: [
        { name: "React.js", level: "Basics" },
        { name: "JavaScript", level: "Working" },
        { name: "HTML", level: "Working" },
        { name: "CSS", level: "Working" },
        { name: "Bootstrap", level: "Working" },
        { name: "Tailwind CSS", level: "Basics" },
      ],
    },
    {
      id: "skg-be",
      category: "Backend & Data",
      items: [
        { name: "ASP.NET Core", level: "Basics" },
        { name: "REST APIs", level: "Basics" },
        { name: "SQL Server", level: "Working" },
        { name: "MySQL", level: "Working" },
        { name: "SQL", level: "Core" },
      ],
    },
    {
      id: "skg-sup",
      category: "Support & Tools",
      items: [
        { name: "Technical Support", level: "Core" },
        { name: "Issue Analysis", level: "Core" },
        { name: "Client Communication", level: "Core" },
        { name: "Requirement Understanding", level: "Core" },
        { name: "Git & GitHub", level: "Working" },
      ],
    },
  ],
  experience: [
    {
      id: "exp-1",
      role: "Software Support Engineer",
      company: "Sapphire Software Solutions",
      location: "Ahmedabad",
      period: "Jul 2025 – Present",
      bullets: [
        "Give clients software support and technical guidance, and pass their requirements to the team clearly.",
        "Reproduce reported issues, analyse them and help resolve them.",
        "Assist with testing, quality verification, issue tracking and documentation.",
        "Named Social Media Star of the Quarter twice (2025-26 and 2026-27) for growing the company social media presence.",
      ],
    },
    {
      id: "exp-2",
      role: "Quality Assurance Tester (Training)",
      company: "QSpiders",
      location: "Ahmedabad",
      period: "Jan 2025 – Jun 2025",
      bullets: [
        "Learned SDLC, STLC, the defect life cycle and testing methodologies.",
        "Wrote and ran test scenarios and test cases for web and software applications.",
        "Practised functional, regression, smoke and sanity testing, plus bug reporting.",
      ],
    },
    {
      id: "exp-3",
      role: "Web Developer Intern",
      company: "Augmetic Infinite LLP",
      location: "Ahmedabad",
      period: "Jun 2024 – Jul 2024",
      bullets: [
        "Built the Hotel Guest Management System frontend in React.js.",
        "Delivered check-in, check-out and booking update features with responsive components.",
      ],
    },
  ],
  certificates: [
    {
      id: "cert-1",
      title: "Internal Smart India Hackathon 2024",
      issuer: "Gujarat Technological University",
      date: "6 Sep 2024",
      note: "Certificate of participation. Recognised for problem-solving, teamwork and innovative thinking.",
      category: "Hackathon",
      image: "/certs/smart-india-hackathon-2024.jpg",
      width: 1400,
      height: 952,
    },
    {
      id: "cert-2",
      title: "New India Vibrant Hackathon 2023",
      issuer: "SSIP, Ganpat University",
      date: "4 Nov 2023",
      note: "Hackathon team member in the regional round.",
      category: "Hackathon",
      image: "/certs/vibrant-hackathon-2023.jpg",
      width: 1400,
      height: 975,
    },
    {
      id: "cert-3",
      title: "Social Media Star of the Quarter, 2025-2026",
      issuer: "Sapphire Software Solutions",
      date: "21 May 2026",
      note: "For persistent efforts in branding and growing the company social media presence.",
      category: "Award",
      image: "/certs/social-star-2025-26.jpg",
      width: 1400,
      height: 983,
    },
    {
      id: "cert-4",
      title: "Social Media Star of the Quarter, 2026-2027",
      issuer: "Sapphire Software Solutions",
      date: "Nov 2026",
      note: "Awarded again for branding and social media presence.",
      category: "Award",
      image: "/certs/social-star-2026-27.jpg",
      width: 1400,
      height: 979,
    },
    {
      id: "cert-5",
      title: "AI Tools & Claude Workshop",
      issuer: "be10x",
      date: "8 Feb 2026",
      note: "Completed the workshop on creating presentations, analysing data, and coding and debugging with AI.",
      category: "Training",
      image: "/certs/ai-tools-workshop.jpg",
      width: 1400,
      height: 933,
    },
  ],
  qaLab: {
    title: "Login button stays disabled after entering a valid email and password",
    severity: "Major",
    priority: "P2",
    env: "Chrome 126, Windows 11, staging build 2.4.1",
    steps:
      "Open the login page\nEnter a valid email\nEnter a valid password\nObserve the Login button",
    expected: "The Login button becomes enabled and the user can sign in",
    actual: "The Login button stays disabled, so the user cannot sign in",
  },
  sections: {
    heroCtaPrimary: "View Projects",
    heroCtaSecondary: "Download Resume",
    aboutTitle: "About me",
    servicesTitle: "What I can help with",
    servicesIntro:
      "Testing and support are my main focus. Development is the skill that helps me understand the products I check.",
    projectsTitle: "Projects",
    projectsIntro:
      "Deployments, builds and case studies styled like a Vercel dashboard. Search, filter by status, or switch between grid and list views.",
    skillsTitle: "Skills",
    skillsIntro:
      "Rated honestly: Core is what I do every day, Working is what I use regularly, Basics is what I can use and am still growing in.",
    experienceTitle: "Experience",
    experienceIntro: "Tap a role to see what I did there.",
    qaLabTitle: "QA Lab: bug report builder",
    qaLabIntro:
      "A clear bug report saves everyone time. Pick a scenario preset or edit the fields, then copy or download the report.",
    certificatesTitle: "Certificates & awards",
    certificatesIntro:
      "Hackathons, workplace recognition and training. Click a card to inspect the full certificate.",
    contactTitle: "Contact",
    contactIntro:
      "I am open to QA, testing and software support roles. Send a message, or write directly to",
    footerNote: "QA tester and software support engineer",
    showMarquee: true,
    showStats: true,
    showServices: true,
    showQaLab: true,
    showCertificates: true,
  },
};

export function mergeSiteData(partial?: Partial<SiteData> | null): SiteData {
  if (!partial || typeof partial !== "object" || Array.isArray(partial)) {
    return structuredClone(defaultSiteData);
  }
  const d = defaultSiteData;
  const safePhoto = sanitizeHref(partial.profile?.photo ?? d.profile.photo) || d.profile.photo;
  const safeResume =
    partial.profile?.resumeUrl === ""
      ? ""
      : sanitizeHref(partial.profile?.resumeUrl ?? d.profile.resumeUrl);
  return {
    profile: {
      ...d.profile,
      ...(partial.profile ?? {}),
      logoText:
        typeof partial.profile?.logoText === "string"
          ? partial.profile.logoText
          : d.profile.logoText,
      siteUrl: normalizeSiteUrl(partial.profile?.siteUrl ?? d.profile.siteUrl),
      photo: safePhoto,
      resumeUrl: safeResume,
      about: Array.isArray(partial.profile?.about) ? partial.profile.about : d.profile.about,
      roles:
        Array.isArray(partial.profile?.roles) && partial.profile.roles.length > 0
          ? partial.profile.roles
          : d.profile.roles,
    },
    links: {
      ...d.links,
      ...(partial.links ?? {}),
      github: sanitizeHref(partial.links?.github ?? d.links.github),
      linkedin: sanitizeHref(partial.links?.linkedin ?? d.links.linkedin),
      instagram: sanitizeHref(partial.links?.instagram ?? d.links.instagram),
      twitter: sanitizeHref(partial.links?.twitter ?? d.links.twitter),
      website: sanitizeHref(partial.links?.website ?? d.links.website),
    },
    seo: {
      ...d.seo,
      ...(partial.seo ?? {}),
      keywords: Array.isArray(partial.seo?.keywords) ? partial.seo.keywords : d.seo.keywords,
    },
    jsonLd: {
      ...d.jsonLd,
      ...(partial.jsonLd ?? {}),
      alumniOf: Array.isArray(partial.jsonLd?.alumniOf) ? partial.jsonLd.alumniOf : d.jsonLd.alumniOf,
      knowsAbout: Array.isArray(partial.jsonLd?.knowsAbout) ? partial.jsonLd.knowsAbout : d.jsonLd.knowsAbout,
    },
    facts: Array.isArray(partial.facts) ? partial.facts : d.facts,
    stats: Array.isArray(partial.stats) ? partial.stats : d.stats,
    services: Array.isArray(partial.services) ? partial.services : d.services,
    projects: Array.isArray(partial.projects)
      ? partial.projects.map((p) => ({
          ...p,
          github: p.github ? sanitizeHref(p.github) : "",
          live: p.live ? sanitizeHref(p.live) : "",
          previewImage: p.previewImage ? sanitizeHref(p.previewImage) : "",
        }))
      : d.projects,
    skills: Array.isArray(partial.skills) ? partial.skills : d.skills,
    experience: Array.isArray(partial.experience) ? partial.experience : d.experience,
    certificates: Array.isArray(partial.certificates)
      ? partial.certificates.map((c) => ({
          ...c,
          image: c.image ? sanitizeHref(c.image) : "",
        }))
      : d.certificates,
    qaLab: { ...d.qaLab, ...(partial.qaLab ?? {}) },
    sections: { ...d.sections, ...(partial.sections ?? {}) },
  };
}

export function isExternalImage(src: string): boolean {
  return /^https?:\/\//i.test(src);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "item";
}
