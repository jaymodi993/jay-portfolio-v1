export type SocialLinks = { github: string; linkedin: string; email: string };
export type Project = {
  title: string;
  description: string;
  tech: string[];
  github?: string;
  live?: string;
};
export type SkillGroup = { category: string; items: string[] };
export type Certificate = {
  title: string;
  issuer: string;
  date: string;
  note: string;
  category: string;
  image: string;
  width: number;
  height: number;
};
export type Job = {
  role: string;
  company: string;
  location: string;
  period: string;
  bullets: string[];
};

const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
const siteUrl = rawSiteUrl
  ? /^https?:\/\//i.test(rawSiteUrl)
    ? rawSiteUrl
    : `https://${rawSiteUrl}`
  : "https://jaymodi-portfolio.netlify.app";

export const portfolio = {
  name: "Jay Modi",
  role: "QA Tester & Software Support Engineer",
  tagline:
    "I find bugs before users do, and turn client problems into clear, fixable tasks for the team.",
  about: [
    "I am a QA tester and software support engineer who enjoys understanding real user problems, analysing software issues and helping teams improve product quality.",
    "At Sapphire Software Solutions I guide clients, turn their requirements into clear tasks, reproduce reported issues and help get them resolved. I also build web apps with React and ASP.NET Core, and use AI tools to learn faster and improve documentation.",
  ],
  location: "Gujarat, India",
  photo: "/jay.jpg",
  siteUrl,
  links: {
    github: "https://github.com/jaymodi993",
    linkedin: "https://www.linkedin.com/in/jaymodi-60965519a",
    email: "jaymodi993@gmail.com",
  } satisfies SocialLinks,
  projects: [
    {
      title: "Hospital ERP System",
      description:
        "A hospital management system covering day-to-day hospital operations, built to learn how real software fits together.",
      tech: ["ASP.NET Core", "SQL Server", "Bootstrap"],
    },
    {
      title: "Hotel Guest Management",
      description:
        "Frontend for guest check-in, check-out, booking updates and hotel operations, with a responsive interface. Built during my internship.",
      tech: ["React.js", "JavaScript", "HTML", "CSS"],
    },
    {
      title: "Personal Portfolio",
      description:
        "The site you are on: a responsive one-page portfolio with a working contact form.",
      tech: ["Next.js", "TypeScript", "Tailwind CSS"],
      github: "https://github.com/jaymodi993/portfolio-Test",
      live: "https://jaymodi-portfolio.netlify.app",
    },
  ] satisfies Project[],
  certificates: [
    { title: "Internal Smart India Hackathon 2024", issuer: "Gujarat Technological University", date: "6 Sep 2024", note: "Certificate of participation. Recognised for problem-solving, teamwork and innovative thinking.", category: "Hackathon", image: "/certs/smart-india-hackathon-2024.jpg", width: 1400, height: 952 },
    { title: "New India Vibrant Hackathon 2023", issuer: "SSIP, Ganpat University", date: "4 Nov 2023", note: "Hackathon team member in the regional round.", category: "Hackathon", image: "/certs/vibrant-hackathon-2023.jpg", width: 1400, height: 975 },
    { title: "Social Media Star of the Quarter, 2025-2026", issuer: "Sapphire Software Solutions", date: "21 May 2026", note: "For persistent efforts in branding and growing the company social media presence.", category: "Award", image: "/certs/social-star-2025-26.jpg", width: 1400, height: 983 },
    { title: "Social Media Star of the Quarter, 2026-2027", issuer: "Sapphire Software Solutions", date: "Nov 2026", note: "Awarded again for branding and social media presence.", category: "Award", image: "/certs/social-star-2026-27.jpg", width: 1400, height: 979 },
    { title: "AI Tools & Claude Workshop", issuer: "be10x", date: "8 Feb 2026", note: "Completed the workshop on creating presentations, analysing data, and coding and debugging with AI.", category: "Training", image: "/certs/ai-tools-workshop.jpg", width: 1400, height: 933 },
  ] satisfies Certificate[],
  skills: [
    {
      category: "Testing & QA",
      items: ["Manual Testing", "Test Case Design", "Bug Reporting", "Regression Testing", "Smoke & Sanity Testing", "SDLC / STLC"],
    },
    {
      category: "Frontend",
      items: ["React.js", "JavaScript", "HTML", "CSS", "Bootstrap", "Tailwind CSS"],
    },
    {
      category: "Backend & Data",
      items: ["ASP.NET Core", "REST APIs", "SQL Server", "MySQL", "SQL"],
    },
    {
      category: "Support & Tools",
      items: ["Technical Support", "Issue Analysis", "Client Communication", "Requirement Understanding", "Git & GitHub"],
    },
  ] satisfies SkillGroup[],
  experience: [
    {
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
      role: "Web Developer Intern",
      company: "Augmetic Infinite LLP",
      location: "Ahmedabad",
      period: "Jun 2024 – Jul 2024",
      bullets: [
        "Built the Hotel Guest Management System frontend in React.js.",
        "Delivered check-in, check-out and booking update features with responsive components.",
      ],
    },
  ] satisfies Job[],
};

export type Level = "Core" | "Working" | "Basics";

export const extras = {
  roles: ["find bugs before users do", "write clear test cases", "troubleshoot client issues", "build responsive web apps"],
  facts: [
    { label: "Based in", value: "Gujarat, India" },
    { label: "Focus", value: "Manual testing and software support" },
    { label: "Education", value: "B.E. Computer Engineering, 2025" },
    { label: "Open to", value: "QA, tester and support roles" },
  ],
  services: [
    { title: "QA & Software Testing", text: "Manual testing of web and software applications, from test case design to bug reports and regression checks.", points: ["Test case design and execution", "Functional, regression, smoke and sanity testing", "Clear bug reports with steps, severity and evidence"] },
    { title: "Software & Technical Support", text: "Helping clients get unstuck and turning their problems into clear, fixable tasks for the team.", points: ["Client guidance and requirement understanding", "Issue analysis and reproduction", "Troubleshooting, documentation and follow-up"] },
    { title: "Web Development", text: "Responsive interfaces and small full-stack apps, built to learn and to ship.", points: ["React.js, JavaScript, HTML and CSS", "ASP.NET Core, REST APIs and SQL", "Next.js and Tailwind CSS for this site"] },
  ],
  projectMeta: {
    "Hospital ERP System": { kind: "ERP", role: "Student developer", highlights: ["Brings day-to-day hospital operations into one system", "Backed by a relational database", "Where I first practised reading requirements and checking that features work"] },
    "Hotel Guest Management": { kind: "Frontend", role: "Web developer intern, Augmetic Infinite LLP", highlights: ["Guest check-in and check-out flows", "Booking updates and hotel operations screens", "Responsive React.js components built from client requirements"] },
    "Personal Portfolio": { kind: "Portfolio", role: "Design and development", highlights: ["Next.js App Router, TypeScript and Tailwind CSS", "Contact form using a Server Action and Resend", "SEO set up with metadata, sitemap, structured data and a generated social image"] },
  } as Record<string, { kind: string; role: string; highlights: string[] }>,
  skillLevels: {
    "Manual Testing": "Core", "Test Case Design": "Core", "Bug Reporting": "Core", "Regression Testing": "Core", "Smoke & Sanity Testing": "Core", "SDLC / STLC": "Core",
    "React.js": "Basics", JavaScript: "Working", HTML: "Working", CSS: "Working", Bootstrap: "Working", "Tailwind CSS": "Basics",
    "ASP.NET Core": "Basics", "REST APIs": "Basics", "SQL Server": "Working", MySQL: "Working", SQL: "Core",
    "Technical Support": "Core", "Issue Analysis": "Core", "Client Communication": "Core", "Requirement Understanding": "Core", "Git & GitHub": "Working",
  } as Record<string, Level>,
};
