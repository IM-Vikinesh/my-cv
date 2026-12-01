export interface SkillCategory {
  title: string;
  description: string;
  items: string[];
}

export const skills: SkillCategory[] = [
  {
    title: "Full-Stack Development",
    description: "Building responsive, maintainable web applications from interface to deployment.",
    items: ["React", "JavaScript", "TypeScript", "HTML5", "CSS3", "Bootstrap"],
  },
  {
    title: "Backend APIs",
    description: "Designing server-side logic, APIs, and application workflows.",
    items: ["Python", "Flask", "Node.js", "REST APIs"],
  },
  {
    title: "Database Technologies",
    description: "Structuring, querying, and integrating application data.",
    items: ["MySQL", "Firebase", "SQL", "Data Modeling"],
  },
  {
    title: "AI-Powered Applications",
    description: "Exploring practical AI features for smarter user experiences.",
    items: ["Gemini API", "CV Analysis", "AI Assistants", "Automation"],
  },
  {
    title: "Software Testing & Quality",
    description: "Improving reliability through testing practices and tooling.",
    items: ["Selenium", "TestNG", "Maven", "Extent Reports", "Postman"],
  },
  {
    title: "Software Engineering",
    description: "Applying engineering fundamentals, collaboration, and continuous learning.",
    items: ["Git", "GitHub", "Problem Solving", "Research", "Project Management"],
  },
];
