export type SkillLevel = "Core" | "Working" | "Basics";
export type ProjectStatus = "Production" | "Preview" | "Building" | "Archived";
export type ServiceIcon =
  | "ClipboardCheck"
  | "Headset"
  | "Code2"
  | "ShieldCheck"
  | "Bug"
  | "Wrench"
  | "Layers"
  | "Globe";

export type SocialLinks = {
  github: string;
  linkedin: string;
  instagram?: string;
  email: string;
  twitter?: string;
  website?: string;
};

export type ProfileData = {
  name: string;
  logoText?: string;
  role: string;
  badgeText: string;
  tagline: string;
  about: string[];
  location: string;
  photo: string;
  resumeUrl: string;
  siteUrl: string;
  roles: string[];
  terminalHost: string;
  terminalUser: string;
  terminalFocus: string;
  terminalStatus: string;
};

export type SeoData = {
  metaTitle: string;
  titleTemplate: string;
  metaDescription: string;
  keywords: string[];
  ogTitle: string;
  ogSubtitle: string;
  ogFooter: string;
  locale: string;
};

export type JsonLdData = {
  worksFor: string;
  alumniOf: string[];
  knowsAbout: string[];
  addressRegion: string;
  addressCountry: string;
};

export type FactItem = {
  id: string;
  label: string;
  value: string;
};

export type StatItem = {
  id: string;
  label: string;
  value: number;
  auto?: "none" | "experience" | "projects" | "certificates";
};

export type ServiceItem = {
  id: string;
  title: string;
  text: string;
  icon: ServiceIcon;
  points: string[];
};

export type ProjectItem = {
  id: string;
  title: string;
  slug: string;
  description: string;
  kind: string;
  role: string;
  status: ProjectStatus;
  featured: boolean;
  branch: string;
  commitMessage: string;
  updatedAt: string;
  domainLabel?: string;
  previewImage?: string;
  tech: string[];
  highlights: string[];
  github?: string;
  live?: string;
};

export type SkillItem = {
  name: string;
  level: SkillLevel;
};

export type SkillGroup = {
  id: string;
  category: string;
  items: SkillItem[];
};

export type ExperienceItem = {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  bullets: string[];
};

export type CertificateItem = {
  id: string;
  title: string;
  issuer: string;
  date: string;
  note: string;
  category: string;
  image: string;
  width: number;
  height: number;
};

export type QaLabData = {
  title: string;
  severity: "Critical" | "Major" | "Minor" | "Trivial";
  priority: "P1" | "P2" | "P3" | "P4";
  env: string;
  steps: string;
  expected: string;
  actual: string;
};

export type SectionsConfig = {
  heroCtaPrimary: string;
  heroCtaSecondary: string;
  aboutTitle: string;
  servicesTitle: string;
  servicesIntro: string;
  projectsTitle: string;
  projectsIntro: string;
  skillsTitle: string;
  skillsIntro: string;
  experienceTitle: string;
  experienceIntro: string;
  qaLabTitle: string;
  qaLabIntro: string;
  certificatesTitle: string;
  certificatesIntro: string;
  contactTitle: string;
  contactIntro: string;
  footerNote: string;
  showMarquee: boolean;
  showStats: boolean;
  showServices: boolean;
  showQaLab: boolean;
  showCertificates: boolean;
};

export type SiteData = {
  profile: ProfileData;
  links: SocialLinks;
  seo: SeoData;
  jsonLd: JsonLdData;
  facts: FactItem[];
  stats: StatItem[];
  services: ServiceItem[];
  projects: ProjectItem[];
  skills: SkillGroup[];
  experience: ExperienceItem[];
  certificates: CertificateItem[];
  qaLab: QaLabData;
  sections: SectionsConfig;
};

export type StorageMode = "supabase" | "local";

export type MediaAsset = {
  name: string;
  path: string;
  url: string;
  size: number;
  contentType: string;
  createdAt?: string;
};

export type MessageStatus = "unread" | "read" | "replied";

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  message: string;
  status: MessageStatus;
  createdAt: string;
};

export type EnvStatus = {
  supabaseUrl: boolean;
  supabaseServiceKey: boolean;
  adminPassword: boolean;
  resendApiKey: boolean;
  contactToEmail: boolean;
  mode: StorageMode;
};
