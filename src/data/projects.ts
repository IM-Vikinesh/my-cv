export interface Project {
  id: string;
  name: string;
  category: string;
  description: string;
  image: string;
  tags: string[];
  features: string[];
  liveUrl: string;
  githubUrl: string;
  status: string;
}

export const projects: Project[] = [
  {
    id: "jobnex-ai",
    name: "JobNex AI",
    category: "AI-Powered Job Portal",
    description:
      "An intelligent job portal that provides CV analysis, ATS simulation, AI career guidance, personalized job recommendations, and resume building features.",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=900&h=600&fit=crop",
    tags: ["React", "Flask", "MySQL", "Firebase", "Gemini API"],
    features: ["CV Analyzer", "ATS Simulation", "AI Career Assistant", "Resume Builder"],
    liveUrl: "#",
    githubUrl: "#",
    status: "In Development",
  },
  {
    id: "automation-testing-framework",
    name: "Automation Testing Framework",
    category: "Selenium + TestNG",
    description:
      "A Selenium-based automation testing framework implementing the Page Object Model design pattern for automated web testing with detailed reporting.",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900&h=600&fit=crop",
    tags: ["Java", "Selenium", "TestNG", "Maven", "Extent Reports"],
    features: ["Automated Testing", "Page Object Model", "Cross Browser", "Extent Reporting"],
    liveUrl: "#",
    githubUrl: "#",
    status: "Completed",
  },
  {
    id: "it-industry-skills-research",
    name: "IT Industry Skills Research",
    category: "Sri Lankan IT Industry Analysis",
    description:
      "A research study conducted to identify technical skills, soft skills, tools, and technologies required by the Sri Lankan IT industry.",
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=900&h=600&fit=crop",
    tags: ["Research", "Data Analysis", "Visualization"],
    features: ["Industry Survey", "Statistical Analysis", "Visualization Reports"],
    liveUrl: "#",
    githubUrl: "#",
    status: "Completed",
  },
];
