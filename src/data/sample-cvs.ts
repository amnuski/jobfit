// Fictional CVs for the public /sample page. Plain data in a .ts file: no
// database needed, and TypeScript checks every entry against the types below.

// A `type` describes the shape of an object: which fields it has and their
// types. It exists only for TypeScript and disappears from the JavaScript.
export type Experience = {
  role: string;
  company: string;
  years: string;
  highlights: string[]; // string[] = an array of strings
};

export type SampleCv = {
  id: string; // unique, used as the React `key` in lists
  name: string;
  headline: string;
  skills: string[];
  experience: Experience[]; // types can use other types
  portfolioUrl?: string; // `?` = optional: string | undefined
};

// `: SampleCv[]` = an array of SampleCv. If any entry is missing a field or
// has a typo in a field name, TypeScript shows a red error.
export const sampleCvs: SampleCv[] = [
  {
    id: "junior-web-developer",
    name: "Sam Example",
    headline: "Junior Web Developer",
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
    ],
    portfolioUrl: "https://example.com",
  },
  {
    id: "junior-data-analyst",
    name: "Nuski",
    headline: "Junior Data Analyst",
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
    ],
  },
  {
    id: "senior-data-analyst",
    name: "Jordan Demo",
    headline: "Senior Data Analyst",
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
    ],
  },
];
