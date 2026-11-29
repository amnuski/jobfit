// Fictional job ads for the public demo (/sample). Each sample CV was matched
// against each of these once with the real JobFit pipeline, and the results
// were saved in sample-matches.ts (see that file).

export type SampleJob = {
  id: string; // URL-friendly: /sample/<cv>/<id>
  title: string;
  company: string;
  description: string; // the full ad, as a user would paste it
};

export const sampleJobs: SampleJob[] = [
  {
    id: "frontend-developer",
    title: "Junior Frontend Developer",
    company: "Brightleaf Labs",
    description: `Junior Frontend Developer - Brightleaf Labs

Brightleaf Labs builds booking and scheduling tools for small businesses. We are looking for a Junior Frontend Developer to join our product team of six.

What you'll do:
- Build new screens and components in React
- Turn Figma designs into responsive, accessible pages
- Fix bugs and improve page speed
- Take part in code reviews with senior developers

Requirements:
- Good knowledge of JavaScript (ES6+)
- Experience with React
- Solid HTML and CSS, including responsive layouts
- Git and GitHub
- Willingness to learn and ask questions

Nice to have:
- TypeScript
- Next.js
- Tailwind CSS
- Experience calling REST APIs
- A portfolio or GitHub projects we can look at`,
  },
  {
    id: "full-stack-developer",
    title: "Full-Stack Developer (TypeScript)",
    company: "Pinewood Software",
    description: `Full-Stack Developer (TypeScript) - Pinewood Software

Pinewood Software makes web apps for schools. You will work across the whole stack, from the database to the user interface.

Responsibilities:
- Build features end to end with Next.js and TypeScript
- Design database tables and write queries for PostgreSQL
- Build and maintain REST APIs
- Write unit tests and keep the test suite green
- Deploy and monitor apps on Vercel

Must have:
- 1+ years with TypeScript
- Next.js or another React framework
- Node.js
- SQL and PostgreSQL
- Writing unit tests (Jest or Vitest)
- Git

Desirable:
- An ORM such as Drizzle or Prisma
- Authentication (sessions, OAuth)
- Docker
- CI/CD pipelines`,
  },
  {
    id: "data-analyst",
    title: "Data Analyst",
    company: "Harbourview Group",
    description: `Data Analyst - Harbourview Group

Harbourview Group runs 40 hotels. Our analytics team turns booking and guest data into decisions for managers.

What you'll do:
- Write SQL queries to answer questions from managers
- Build and maintain dashboards in Power BI or Tableau
- Clean and prepare data from several sources
- Present findings clearly to non-technical colleagues

Requirements:
- Strong SQL
- Advanced Excel
- Power BI or Tableau
- Data cleaning and validation
- Clear communication with stakeholders

Nice to have:
- Python for analysis (pandas)
- Statistics (A/B testing, regression)
- dbt
- Experience in hospitality or retail data`,
  },
  {
    id: "data-engineer",
    title: "Data Engineer",
    company: "Riverbend Analytics",
    description: `Data Engineer - Riverbend Analytics

Riverbend Analytics helps retailers understand their sales data. We need a Data Engineer to build and run our data pipelines.

Requirements:
- 3+ years of professional Python experience
- Strong SQL skills
- Apache Spark or Databricks
- Building ETL pipelines with Airflow
- Cloud data warehouses (Snowflake or BigQuery)
- Experience with AWS (S3, Glue, Lambda)

Nice to have:
- Kafka or other streaming tools
- dbt
- Terraform
- A degree in Computer Science, Statistics or similar`,
  },
];

export function findSampleJob(id: string): SampleJob | undefined {
  return sampleJobs.find((job) => job.id === id);
}
