export interface StatItem { value: number; suffix: string; label: string; }
export interface EducationItem { period: string; title: string; institution: string; desc: string; highlights: string[]; }
export interface ProjectItem { id: string; title: string; type: string; tags: string[]; desc: string; impact: string; image: string; live: string; github: string; status?: string; }
export interface ServiceItem { id: string; title: string; specialty: boolean; price: string; desc: string; deliverables: string[]; subtitle?: string; priceLabel?: string; }
export interface SkillCategoryItem { title: string; items: string; badge: string; description?: string; }
export interface TechItem { name: string; icon: string; color: string; }
export interface ContactConfig { email: string; phone: string; whatsapp: string; github: string; linkedin: string; instagram: string; }
export interface SocialLink { label: string; url: string; iconSvg?: string; }
export interface ResumeFile { fileName: string; data: string; }
export interface ThemeConfig { accent: string; accentHot: string; bg: string; bg2: string; }
export interface SiteConfig { name: string; shortName: string; firstLetter: string; restName: string; roles: string[]; heroSubtitle: string; tagline: string; label?: string; title?: string; heroDescription?: string; location?: string; portrait: string; portraitAlt?: string; }
export interface SEOConfig { title: string; description: string; ogTitle: string; ogDescription: string; }
export interface NavLink { label: string; href: string; }
export interface UIConfig {
  navLinks: NavLink[];
  navCta: string;
  heroPrimaryCta: string;
  heroResumeCta: string;
  heroSecondaryCta: string;
  aboutTechLabel: string;
  aboutFocusLabel: string;
  servicesPriceLabel: string;
  servicesSpecialtyLabel: string;
  servicesBookLabel: string;
  contactStatus: string;
  contactNameLabel: string;
  contactEmailLabel: string;
  contactMessageLabel: string;
  contactMessagePlaceholder: string;
  contactSubmit: string;
  contactSuccess: string;
  contactError: string;
  footerLinks: NavLink[];
  footerText: string;
  preloaderLine: string;
  sectionOrder: string[];
  sectionVisibility: Record<string, boolean>;
}

export interface PortfolioData {
  site: SiteConfig;
  seo: SEOConfig;
  stats: StatItem[];
  about: string[];
  aboutTech: string[];
  aboutFocus: string[];
  education: EducationItem[];
  projects: ProjectItem[];
  services: ServiceItem[];
  skillCategories: SkillCategoryItem[];
  techStack: TechItem[];
  contact: ContactConfig;
  socialLinks: SocialLink[];
  resume: ResumeFile | null;
  theme: ThemeConfig;
  headings: Record<string, { eyebrow: string; title: string }>;
  interests: string[];
  achievements: string[];
  settings: { maintenanceMode: boolean; showPreloader: boolean; };
  ui: UIConfig;
}

export interface AdminSession { token: string; username: string; issuedAt: number; expiresAt: number; }
export interface MessageItem { id?: string; name: string; email: string; subject?: string; message: string; createdAt?: string | null; }
