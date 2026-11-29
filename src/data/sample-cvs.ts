// Fictional CVs for the public demo (/sample). Plain data in a .ts file: no
// database needed, and TypeScript checks every entry against the types below.
// Every person, company and contact detail here is made up: emails use
// example.com (reserved for examples) and phone numbers use 07700 900xxx
// (a UK range reserved for fiction), so none can belong to a real person.

// A `type` describes the shape of an object: which fields it has and their
// types. It exists only for TypeScript and disappears from the JavaScript.
export type Experience = {
  role: string;
  company: string;
  years: string;
  highlights: string[]; // string[] = an array of strings
};

export type SampleCv = {
  id: string; // unique and URL-friendly: /sample/<id>/<job>; also the React key
  name: string;
  headline: string;
  email: string;
  phone: string;
  skills: string[];
  experience: Experience[]; // types can use other types
  education: string;
  portfolioUrl?: string; // `?` = optional: string | undefined
};

// `: SampleCv[]` = an array of SampleCv. If any entry is missing a field or
// has a typo in a field name, TypeScript shows a red error.
export const sampleCvs: SampleCv[] = [
  {
    id: "sam",
    name: "Sam Example",
    headline: "Junior Web Developer",
    email: "sam.example@example.com",
    phone: "+44 7700 900123",
    skills: ["JavaScript", "React", "HTML", "CSS", "Git"],
    experience: [
      {
        role: "Web Development Intern",
        company: "Sample Studio",
        years: "2025 - 2026",
        highlights: [
          "Built 12 landing pages with React and CSS",
          "Fixed layout bugs on mobile screens",
        ],
      },
      {
        role: "Freelance Web Developer",
        company: "Self-employed",
        years: "2024 - 2025",
        highlights: [
          "Built a booking website for a local café with React and a REST API",
          "Deployed client sites on Vercel and kept them updated with Git",
        ],
      },
    ],
    education: "BSc in Computer Science, Example University (2021 - 2024)",
    portfolioUrl: "https://example.com",
  },
  {
    id: "riley",
    name: "Riley Sample",
    headline: "Junior Data Analyst",
    email: "riley.sample@example.com",
    phone: "+44 7700 900456",
    skills: ["SQL", "Excel", "Power BI", "Python", "Data Cleaning"],
    experience: [
      {
        role: "Data Analyst Intern",
        company: "Sample Retail Co",
        years: "2025 - 2026",
        highlights: [
          "Built 5 Power BI dashboards to track weekly sales",
          "Cleaned 50,000 customer records using SQL and Excel",
        ],
      },
      {
        role: "Retail Assistant",
        company: "Sample Retail Co",
        years: "2023 - 2025",
        highlights: ["Prepared weekly stock reports in Excel for the store manager"],
      },
    ],
    education: "BSc in Mathematics, Example University (2022 - 2025)",
  },
  {
    id: "jordan",
    name: "Jordan Demo",
    headline: "Senior Data Analyst",
    email: "jordan.demo@example.com",
    phone: "+44 7700 900789",
    skills: ["SQL", "Python", "Looker", "dbt", "BigQuery", "Stakeholder Management"],
    experience: [
      {
        role: "Senior Data Analyst",
        company: "Sample Finance Ltd",
        years: "2022 - 2026",
        highlights: [
          "Led a customer churn analysis that helped cut churn by 8%",
          "Mentored 3 junior analysts on SQL and reporting standards",
        ],
      },
      {
        role: "Data Analyst",
        company: "Sample Insurance Group",
        years: "2019 - 2022",
        highlights: [
          "Built Looker dashboards used by 40 managers",
          "Automated monthly reporting with Python and dbt on BigQuery",
        ],
      },
    ],
    education: "MSc in Statistics, Example University (2017 - 2019)",
  },
];

// Finds a sample CV by its id, or undefined if there's none.
export function findSampleCv(id: string): SampleCv | undefined {
  return sampleCvs.find((cv) => cv.id === id);
}

// Turns a sample CV into plain CV text, shaped like the text extractCvText
// gets from a real PDF, so the demo results come from the same pipeline as
// real uploads (including hiding the contact details).
export function sampleCvToText(cv: SampleCv): string {
  // The contact line: email | phone | portfolio (if any).
  // filter(Boolean) drops the missing portfolio (undefined).
  const contact = [cv.email, cv.phone, cv.portfolioUrl].filter(Boolean).join(" | ");
  const jobs = cv.experience.map((job) =>
    [`${job.role}, ${job.company} (${job.years})`, ...job.highlights.map((h) => `- ${h}`)].join("\n"),
  );
  return [
    cv.name,
    cv.headline,
    contact,
    "Skills",
    cv.skills.join(", "),
    "Experience",
    ...jobs,
    "Education",
    cv.education,
  ].join("\n");
}
