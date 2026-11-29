// GENERATED FILE: real JobFit results for the public demo (/sample).
// Each sample CV (sample-cvs.ts) was matched against each sample job
// (sample-jobs.ts) ONCE with the real pipeline (contact details hidden,
// Gemini, evidence check, score formula), on 2026-11-29. Saving them means
// visitors see real results instantly, without calling Gemini: no cost, no
// waiting, and no quota used by strangers.
// To refresh: rerun the generator script and replace this file.
import type { MatchResult } from "@/lib/match/types";

export type SampleMatch = {
  score: number;
  model: string; // which Gemini model produced it
  result: MatchResult;
};

export const SAMPLE_MATCHES_DATE = "2026-11-29";

// Keyed by "<cv id>/<job id>", e.g. "sam/frontend-developer".
export const sampleMatches: Record<string, SampleMatch> = {
  "sam/frontend-developer": {
    "score": 67,
    "model": "gemini-3.1-flash-lite",
    "result": {
      "summary": "You have a solid foundation in core frontend technologies and practical project experience that aligns well with the requirements for this position.",
      "skillsYouHave": [
        {
          "name": "JavaScript (ES6+)",
          "importance": "required",
          "evidence": "JavaScript"
        },
        {
          "name": "React",
          "importance": "required",
          "evidence": "Built 12 landing pages with React and CSS"
        },
        {
          "name": "HTML",
          "importance": "required",
          "evidence": "HTML"
        },
        {
          "name": "CSS",
          "importance": "required",
          "evidence": "CSS"
        },
        {
          "name": "Responsive layouts",
          "importance": "required",
          "evidence": "Fixed layout bugs on mobile screens"
        },
        {
          "name": "Git",
          "importance": "required",
          "evidence": "kept them updated with Git"
        },
        {
          "name": "REST APIs",
          "importance": "nice-to-have",
          "evidence": "Built a booking website for a local café with React and a REST API"
        },
        {
          "name": "Portfolio or GitHub projects",
          "importance": "nice-to-have",
          "evidence": "Built a booking website for a local café"
        }
      ],
      "gaps": [
        {
          "name": "GitHub",
          "importance": "required",
          "howToClose": "Mention your GitHub profile link prominently in your CV contact section.",
          "reason": "not-in-cv"
        },
        {
          "name": "Willingness to learn and ask questions",
          "importance": "required",
          "howToClose": "Use your cover letter to explicitly describe a time you proactively learned a new tool or sought feedback from a mentor.",
          "reason": "not-in-cv"
        },
        {
          "name": "TypeScript",
          "importance": "nice-to-have",
          "howToClose": "Refactor one of your existing React projects to use TypeScript to demonstrate your proficiency.",
          "reason": "not-in-cv"
        },
        {
          "name": "Next.js",
          "importance": "nice-to-have",
          "howToClose": "Build a small demo application using Next.js to showcase your ability to handle server-side rendering.",
          "reason": "not-in-cv"
        },
        {
          "name": "Tailwind CSS",
          "importance": "nice-to-have",
          "howToClose": "Try restyling one of your freelance projects using Tailwind CSS and list it as a project feature.",
          "reason": "not-in-cv"
        }
      ],
      "redacted": {
        "emails": 1,
        "phones": 1,
        "links": 1,
        "names": 1
      }
    }
  },
  "sam/full-stack-developer": {
    "score": 40,
    "model": "gemini-3.6-flash",
    "result": {
      "summary": "You have a solid foundation in frontend React development and REST API integration, though you'll need to expand your experience with TypeScript, backend databases, and testing tools to fully align with this role.",
      "skillsYouHave": [
        {
          "name": "Next.js or another React framework",
          "importance": "required",
          "evidence": "React"
        },
        {
          "name": "Git",
          "importance": "required",
          "evidence": "Git"
        },
        {
          "name": "REST APIs",
          "importance": "required",
          "evidence": "REST API"
        },
        {
          "name": "Vercel",
          "importance": "required",
          "evidence": "Deployed client sites on Vercel"
        }
      ],
      "gaps": [
        {
          "name": "TypeScript",
          "importance": "required",
          "howToClose": "Build a full-stack project using TypeScript to gain hands-on experience and showcase it on your CV.",
          "reason": "not-in-cv"
        },
        {
          "name": "Node.js",
          "importance": "required",
          "howToClose": "Create a backend server project with Node.js and express to learn runtime fundamentals.",
          "reason": "not-in-cv"
        },
        {
          "name": "SQL and PostgreSQL",
          "importance": "required",
          "howToClose": "Practice designing database schemas and writing SQL queries in PostgreSQL for a sample app.",
          "reason": "not-in-cv"
        },
        {
          "name": "Writing unit tests (Jest or Vitest)",
          "importance": "required",
          "howToClose": "Add unit tests using Jest or Vitest to your existing React projects.",
          "reason": "not-in-cv"
        },
        {
          "name": "An ORM such as Drizzle or Prisma",
          "importance": "nice-to-have",
          "howToClose": "Integrate Prisma or Drizzle ORM into a Node.js project connected to PostgreSQL.",
          "reason": "not-in-cv"
        },
        {
          "name": "Authentication (sessions, OAuth)",
          "importance": "nice-to-have",
          "howToClose": "Implement standard user login and OAuth authentication in a personal web app project.",
          "reason": "not-in-cv"
        },
        {
          "name": "Docker",
          "importance": "nice-to-have",
          "howToClose": "Containerize a simple full-stack app using Docker and Docker Compose.",
          "reason": "not-in-cv"
        },
        {
          "name": "CI/CD pipelines",
          "importance": "nice-to-have",
          "howToClose": "Set up GitHub Actions to run tests and automated deployments for your repositories.",
          "reason": "not-in-cv"
        }
      ],
      "redacted": {
        "emails": 1,
        "phones": 1,
        "links": 1,
        "names": 1
      }
    }
  },
  "sam/data-analyst": {
    "score": 0,
    "model": "gemini-3.1-flash-lite",
    "result": {
      "summary": "You have a technical foundation in web development, but you need to transition your skills toward data analytics to match this specific role.",
      "skillsYouHave": [],
      "gaps": [
        {
          "name": "SQL",
          "importance": "required",
          "howToClose": "Take a short online SQL course and create a small project using a public dataset to practice querying.",
          "reason": "not-in-cv"
        },
        {
          "name": "Advanced Excel",
          "importance": "required",
          "howToClose": "List any personal or academic projects where you used Excel for data management or calculations.",
          "reason": "not-in-cv"
        },
        {
          "name": "Power BI or Tableau",
          "importance": "required",
          "howToClose": "Build a dashboard using free data sources in Power BI Public and link it on your CV.",
          "reason": "not-in-cv"
        },
        {
          "name": "Data cleaning and validation",
          "importance": "required",
          "howToClose": "Showcase a project where you processed raw, messy data into a clean, usable format.",
          "reason": "not-in-cv"
        },
        {
          "name": "Clear communication with stakeholders",
          "importance": "required",
          "howToClose": "Highlight specific instances from your past roles where you explained technical decisions to non-technical clients.",
          "reason": "not-in-cv"
        },
        {
          "name": "Python for analysis (pandas)",
          "importance": "nice-to-have",
          "howToClose": "Use Python libraries like pandas to analyze a dataset and include the code in your portfolio.",
          "reason": "not-in-cv"
        },
        {
          "name": "Statistics (A/B testing, regression)",
          "importance": "nice-to-have",
          "howToClose": "Complete a certification or online course covering basic statistical analysis methods.",
          "reason": "not-in-cv"
        },
        {
          "name": "dbt",
          "importance": "nice-to-have",
          "howToClose": "Work through the free dbt Fundamentals course and apply it to a sample project.",
          "reason": "not-in-cv"
        },
        {
          "name": "Experience in hospitality or retail data",
          "importance": "nice-to-have",
          "howToClose": "Mention your work on the booking website for a café as a relevant example of hospitality project work.",
          "reason": "not-in-cv"
        }
      ],
      "redacted": {
        "emails": 1,
        "phones": 1,
        "links": 1,
        "names": 1
      }
    }
  },
  "sam/data-engineer": {
    "score": 6,
    "model": "gemini-3.1-flash-lite",
    "result": {
      "summary": "You have a solid Computer Science foundation, but you will need to gain significant experience with Python and big data tools to pivot into this Data Engineering role.",
      "skillsYouHave": [
        {
          "name": "A degree in Computer Science, Statistics or similar",
          "importance": "nice-to-have",
          "evidence": "BSc in Computer Science, Example University"
        }
      ],
      "gaps": [
        {
          "name": "Python",
          "importance": "required",
          "howToClose": "Build a data processing script or automation project using Python to demonstrate your coding ability.",
          "reason": "not-in-cv"
        },
        {
          "name": "SQL",
          "importance": "required",
          "howToClose": "Take a course or complete a project involving complex SQL queries and database management.",
          "reason": "not-in-cv"
        },
        {
          "name": "Apache Spark or Databricks",
          "importance": "required",
          "howToClose": "Learn the basics of distributed computing by processing a dataset using PySpark.",
          "reason": "not-in-cv"
        },
        {
          "name": "Building ETL pipelines with Airflow",
          "importance": "required",
          "howToClose": "Create a personal project that orchestrates a simple data pipeline using Apache Airflow.",
          "reason": "not-in-cv"
        },
        {
          "name": "Cloud data warehouses (Snowflake or BigQuery)",
          "importance": "required",
          "howToClose": "Set up a free tier account on Snowflake or BigQuery and load a dataset for analysis.",
          "reason": "not-in-cv"
        },
        {
          "name": "AWS (S3, Glue, Lambda)",
          "importance": "required",
          "howToClose": "Sign up for an AWS free tier account and practice storing files in S3 and running basic Lambda functions.",
          "reason": "not-in-cv"
        },
        {
          "name": "Kafka or other streaming tools",
          "importance": "nice-to-have",
          "howToClose": "Build a small application that consumes a live data stream to practice handling real-time data.",
          "reason": "not-in-cv"
        },
        {
          "name": "dbt",
          "importance": "nice-to-have",
          "howToClose": "Follow a dbt tutorial to transform data within a data warehouse project.",
          "reason": "not-in-cv"
        },
        {
          "name": "Terraform",
          "importance": "nice-to-have",
          "howToClose": "Write a simple Terraform script to provision a basic cloud infrastructure resource.",
          "reason": "not-in-cv"
        }
      ],
      "redacted": {
        "emails": 1,
        "phones": 1,
        "links": 1,
        "names": 1
      }
    }
  },
  "riley/frontend-developer": {
    "score": 0,
    "model": "gemini-3.6-flash",
    "result": {
      "summary": "You have a solid quantitative background and data analytics experience, but you will need to build and showcase frontend development skills like JavaScript, React, HTML, and CSS to transition into this role.",
      "skillsYouHave": [],
      "gaps": [
        {
          "name": "JavaScript (ES6+)",
          "importance": "required",
          "howToClose": "Complete an online JavaScript course and build interactive web projects to feature on your resume.",
          "reason": "not-in-cv"
        },
        {
          "name": "React",
          "importance": "required",
          "howToClose": "Build a few frontend apps using React, such as a booking form or dashboard, and post them on GitHub.",
          "reason": "not-in-cv"
        },
        {
          "name": "HTML",
          "importance": "required",
          "howToClose": "Practice semantic HTML layout design by building website templates.",
          "reason": "not-in-cv"
        },
        {
          "name": "CSS",
          "importance": "required",
          "howToClose": "Create responsive Web pages using CSS Flexbox and Grid.",
          "reason": "not-in-cv"
        },
        {
          "name": "responsive layouts",
          "importance": "required",
          "howToClose": "Design web pages that adapt cleanly across mobile, tablet, and desktop screens.",
          "reason": "not-in-cv"
        },
        {
          "name": "Git",
          "importance": "required",
          "howToClose": "Use Git for version control on your personal projects and host them on GitHub.",
          "reason": "not-in-cv"
        },
        {
          "name": "GitHub",
          "importance": "required",
          "howToClose": "Publish your project repositories on GitHub and add a link to your CV.",
          "reason": "not-in-cv"
        },
        {
          "name": "Willingness to learn and ask questions",
          "importance": "required",
          "howToClose": "Highlight instances in your cover letter or summary where you independently learned new tools or sought mentorship.",
          "reason": "not-in-cv"
        },
        {
          "name": "TypeScript",
          "importance": "nice-to-have",
          "howToClose": "Convert a small JavaScript React project into TypeScript to gain hands-on experience.",
          "reason": "not-in-cv"
        },
        {
          "name": "Next.js",
          "importance": "nice-to-have",
          "howToClose": "Build a small full-stack or static website using Next.js.",
          "reason": "not-in-cv"
        },
        {
          "name": "Tailwind CSS",
          "importance": "nice-to-have",
          "howToClose": "Style a personal project using Tailwind CSS utility classes.",
          "reason": "not-in-cv"
        },
        {
          "name": "Experience calling REST APIs",
          "importance": "nice-to-have",
          "howToClose": "Create a frontend project that fetches and displays data from a public REST API.",
          "reason": "not-in-cv"
        },
        {
          "name": "A portfolio or GitHub projects",
          "importance": "nice-to-have",
          "howToClose": "Assemble a portfolio website linking to your personal frontend GitHub repositories.",
          "reason": "not-in-cv"
        }
      ],
      "redacted": {
        "emails": 1,
        "phones": 1,
        "links": 0,
        "names": 1
      }
    }
  },
  "riley/full-stack-developer": {
    "score": 11,
    "model": "gemini-3.1-flash-lite",
    "result": {
      "summary": "You have a strong foundation in SQL, but will need to focus on gaining web development experience with TypeScript and frameworks like Next.js to qualify for this role.",
      "skillsYouHave": [
        {
          "name": "SQL",
          "importance": "required",
          "evidence": "Cleaned 50,000 customer records using SQL and Excel"
        }
      ],
      "gaps": [
        {
          "name": "TypeScript",
          "importance": "required",
          "howToClose": "Build a small web application using TypeScript to demonstrate your understanding of typed code.",
          "reason": "not-in-cv"
        },
        {
          "name": "Next.js or another React framework",
          "importance": "required",
          "howToClose": "Create a portfolio project using Next.js or React to show you can build modern user interfaces.",
          "reason": "not-in-cv"
        },
        {
          "name": "Node.js",
          "importance": "required",
          "howToClose": "Create a simple backend server using Express or Node.js to practice server-side JavaScript.",
          "reason": "not-in-cv"
        },
        {
          "name": "PostgreSQL",
          "importance": "required",
          "howToClose": "Translate one of your Excel datasets into a PostgreSQL database and write queries to extract insights.",
          "reason": "not-in-cv"
        },
        {
          "name": "Writing unit tests (Jest or Vitest)",
          "importance": "required",
          "howToClose": "Include testing in your next coding project by writing unit tests for your functions using Jest.",
          "reason": "not-in-cv"
        },
        {
          "name": "Git",
          "importance": "required",
          "howToClose": "Upload your code projects to GitHub to demonstrate familiarity with version control.",
          "reason": "not-in-cv"
        },
        {
          "name": "An ORM such as Drizzle or Prisma",
          "importance": "nice-to-have",
          "howToClose": "Connect your SQL database to a project using Prisma or Drizzle to simplify your database interactions.",
          "reason": "not-in-cv"
        },
        {
          "name": "Authentication (sessions, OAuth)",
          "importance": "nice-to-have",
          "howToClose": "Add a login system to a web project using a library like Auth.js to demonstrate secure user sessions.",
          "reason": "not-in-cv"
        },
        {
          "name": "Docker",
          "importance": "nice-to-have",
          "howToClose": "Containerize a small web application using Docker to demonstrate your understanding of deployment environments.",
          "reason": "not-in-cv"
        },
        {
          "name": "CI/CD pipelines",
          "importance": "nice-to-have",
          "howToClose": "Set up a GitHub Actions workflow to automatically test your code whenever you push to a repository.",
          "reason": "not-in-cv"
        }
      ],
      "redacted": {
        "emails": 1,
        "phones": 1,
        "links": 0,
        "names": 1
      }
    }
  },
  "riley/data-analyst": {
    "score": 71,
    "model": "gemini-3.6-flash",
    "result": {
      "summary": "You have strong core skills in SQL, Excel, and Power BI along with relevant retail experience that aligns well with many of the job requirements.",
      "skillsYouHave": [
        {
          "name": "SQL",
          "importance": "required",
          "evidence": "SQL, Excel, Power BI"
        },
        {
          "name": "Advanced Excel",
          "importance": "required",
          "evidence": "SQL, Excel, Power BI"
        },
        {
          "name": "Power BI or Tableau",
          "importance": "required",
          "evidence": "Built 5 Power BI dashboards"
        },
        {
          "name": "Data cleaning and validation",
          "importance": "required",
          "evidence": "Data Cleaning"
        },
        {
          "name": "Python for analysis (pandas)",
          "importance": "nice-to-have",
          "evidence": "Python"
        },
        {
          "name": "Experience in hospitality or retail data",
          "importance": "nice-to-have",
          "evidence": "Data Analyst Intern, Sample Retail Co"
        }
      ],
      "gaps": [
        {
          "name": "Clear communication with stakeholders",
          "importance": "required",
          "howToClose": "Add an example to your experience section highlighting presentation of analysis to non-technical stakeholders.",
          "reason": "not-in-cv"
        },
        {
          "name": "Statistics (A/B testing, regression)",
          "importance": "nice-to-have",
          "howToClose": "Complete a small project applying A/B testing or regression analysis on open datasets.",
          "reason": "not-in-cv"
        },
        {
          "name": "dbt",
          "importance": "nice-to-have",
          "howToClose": "Take an introductory dbt course or build a basic data transformation pipeline with dbt.",
          "reason": "not-in-cv"
        }
      ],
      "redacted": {
        "emails": 1,
        "phones": 1,
        "links": 0,
        "names": 1
      }
    }
  },
  "riley/data-engineer": {
    "score": 19,
    "model": "gemini-3.1-flash-lite",
    "result": {
      "summary": "You have a strong foundation in SQL and Python, but you will need to gain professional experience with cloud data engineering tools like Airflow and AWS to qualify for this role.",
      "skillsYouHave": [
        {
          "name": "Strong SQL skills",
          "importance": "required",
          "evidence": "Cleaned 50,000 customer records using SQL"
        },
        {
          "name": "A degree in Computer Science, Statistics or similar",
          "importance": "nice-to-have",
          "evidence": "BSc in Mathematics"
        }
      ],
      "gaps": [
        {
          "name": "3+ years of professional Python experience",
          "importance": "required",
          "howToClose": "Focus on showcasing larger data automation projects in your portfolio that demonstrate multi-year professional use.",
          "reason": "not-in-cv"
        },
        {
          "name": "Apache Spark or Databricks",
          "importance": "required",
          "howToClose": "Try building a small project that processes a large dataset using PySpark locally.",
          "reason": "not-in-cv"
        },
        {
          "name": "Building ETL pipelines with Airflow",
          "importance": "required",
          "howToClose": "Create a simple DAG in Airflow that automates a data extraction and loading task.",
          "reason": "not-in-cv"
        },
        {
          "name": "Cloud data warehouses (Snowflake or BigQuery)",
          "importance": "required",
          "howToClose": "Sign up for a free tier account on BigQuery and load a public dataset to practice SQL queries.",
          "reason": "not-in-cv"
        },
        {
          "name": "Experience with AWS (S3, Glue, Lambda)",
          "importance": "required",
          "howToClose": "Complete a cloud certification or a guided project deploying a Lambda function that triggers from S3.",
          "reason": "not-in-cv"
        },
        {
          "name": "Kafka or other streaming tools",
          "importance": "nice-to-have",
          "howToClose": "Experiment with Kafka by setting up a local producer and consumer in a tutorial environment.",
          "reason": "not-in-cv"
        },
        {
          "name": "dbt",
          "importance": "nice-to-have",
          "howToClose": "Connect dbt to a free data warehouse instance and model a sample dataset.",
          "reason": "not-in-cv"
        },
        {
          "name": "Terraform",
          "importance": "nice-to-have",
          "howToClose": "Practice writing basic infrastructure-as-code scripts to provision a simple resource in AWS.",
          "reason": "not-in-cv"
        }
      ],
      "redacted": {
        "emails": 1,
        "phones": 1,
        "links": 0,
        "names": 1
      }
    }
  },
  "jordan/frontend-developer": {
    "score": 0,
    "model": "gemini-3.1-flash-lite",
    "result": {
      "summary": "You have a strong analytical background, but you will need to build a portfolio demonstrating your frontend web development skills to be competitive for this role.",
      "skillsYouHave": [],
      "gaps": [
        {
          "name": "React",
          "importance": "required",
          "howToClose": "Build a small web application using React and host the code on your GitHub.",
          "reason": "not-in-cv"
        },
        {
          "name": "JavaScript (ES6+)",
          "importance": "required",
          "howToClose": "Complete an online JavaScript project and include a link to the code on your CV.",
          "reason": "not-in-cv"
        },
        {
          "name": "HTML",
          "importance": "required",
          "howToClose": "Create a personal portfolio website or a landing page to showcase your HTML proficiency.",
          "reason": "not-in-cv"
        },
        {
          "name": "CSS",
          "importance": "required",
          "howToClose": "Style your portfolio projects with CSS and document the repository.",
          "reason": "not-in-cv"
        },
        {
          "name": "Responsive layouts",
          "importance": "required",
          "howToClose": "Ensure any web projects you build are fully responsive across mobile and desktop devices.",
          "reason": "not-in-cv"
        },
        {
          "name": "Git",
          "importance": "required",
          "howToClose": "Start using Git for your personal projects and push the code to a public repository.",
          "reason": "not-in-cv"
        },
        {
          "name": "GitHub",
          "importance": "required",
          "howToClose": "Create a GitHub profile and add links to the repositories of your coding projects.",
          "reason": "not-in-cv"
        },
        {
          "name": "Willingness to learn and ask questions",
          "importance": "required",
          "howToClose": "In your cover letter, provide an example of how you proactively learned a new technical skill.",
          "reason": "not-in-cv"
        },
        {
          "name": "TypeScript",
          "importance": "nice-to-have",
          "howToClose": "Refactor one of your JavaScript projects to use TypeScript to demonstrate your interest in type safety.",
          "reason": "not-in-cv"
        },
        {
          "name": "Next.js",
          "importance": "nice-to-have",
          "howToClose": "Build a simple static site or blog using Next.js to gain practical exposure.",
          "reason": "not-in-cv"
        },
        {
          "name": "Tailwind CSS",
          "importance": "nice-to-have",
          "howToClose": "Use Tailwind CSS to style one of your projects and mention this framework in your skill set.",
          "reason": "not-in-cv"
        },
        {
          "name": "Experience calling REST APIs",
          "importance": "nice-to-have",
          "howToClose": "Integrate a public API into a web project to fetch and display dynamic data.",
          "reason": "not-in-cv"
        },
        {
          "name": "A portfolio or GitHub projects",
          "importance": "nice-to-have",
          "howToClose": "Compile your various coding projects into a single portfolio website or clean up your public GitHub repositories.",
          "reason": "not-in-cv"
        }
      ],
      "redacted": {
        "emails": 1,
        "phones": 1,
        "links": 0,
        "names": 1
      }
    }
  },
  "jordan/full-stack-developer": {
    "score": 11,
    "model": "gemini-3.1-flash-lite",
    "result": {
      "summary": "You have a strong foundation in SQL, but you need to bridge the gap into full-stack web development by gaining experience with TypeScript and modern frontend frameworks.",
      "skillsYouHave": [
        {
          "name": "SQL",
          "importance": "required",
          "evidence": "Mentored 3 junior analysts on SQL"
        }
      ],
      "gaps": [
        {
          "name": "TypeScript",
          "importance": "required",
          "howToClose": "Build a small web application using TypeScript and add the project to your GitHub.",
          "reason": "not-in-cv"
        },
        {
          "name": "Next.js or another React framework",
          "importance": "required",
          "howToClose": "Create a personal portfolio or project site using Next.js and showcase the source code.",
          "reason": "not-in-cv"
        },
        {
          "name": "Node.js",
          "importance": "required",
          "howToClose": "Build a simple backend API server using Node.js to practice server-side JavaScript.",
          "reason": "not-in-cv"
        },
        {
          "name": "PostgreSQL",
          "importance": "required",
          "howToClose": "Transition your existing SQL skills to PostgreSQL by setting up a local database and writing schema queries.",
          "reason": "not-in-cv"
        },
        {
          "name": "Writing unit tests (Jest or Vitest)",
          "importance": "required",
          "howToClose": "Learn to write test suites for your JavaScript functions using Jest.",
          "reason": "not-in-cv"
        },
        {
          "name": "Git",
          "importance": "required",
          "howToClose": "Host your coding projects on GitHub or GitLab to demonstrate version control experience.",
          "reason": "not-in-cv"
        },
        {
          "name": "An ORM such as Drizzle or Prisma",
          "importance": "nice-to-have",
          "howToClose": "Integrate Prisma into a small Node.js project to handle database interactions.",
          "reason": "not-in-cv"
        },
        {
          "name": "Authentication (sessions, OAuth)",
          "importance": "nice-to-have",
          "howToClose": "Implement a simple login feature using NextAuth or similar in a web project.",
          "reason": "not-in-cv"
        },
        {
          "name": "Docker",
          "importance": "nice-to-have",
          "howToClose": "Create a Dockerfile to containerize a local web application project.",
          "reason": "not-in-cv"
        },
        {
          "name": "CI/CD pipelines",
          "importance": "nice-to-have",
          "howToClose": "Set up a basic GitHub Actions workflow to run your tests automatically on push.",
          "reason": "not-in-cv"
        }
      ],
      "redacted": {
        "emails": 1,
        "phones": 1,
        "links": 0,
        "names": 1
      }
    }
  },
  "jordan/data-analyst": {
    "score": 50,
    "model": "gemini-3.1-flash-lite",
    "result": {
      "summary": "You have a strong technical foundation in SQL and data tools, but you should explicitly highlight your Excel skills and familiarity with Power BI or Tableau to be a perfect match.",
      "skillsYouHave": [
        {
          "name": "Strong SQL",
          "importance": "required",
          "evidence": "Mentored 3 junior analysts on SQL"
        },
        {
          "name": "Clear communication with stakeholders",
          "importance": "required",
          "evidence": "Stakeholder Management"
        },
        {
          "name": "Python for analysis (pandas)",
          "importance": "nice-to-have",
          "evidence": "Automated monthly reporting with Python"
        },
        {
          "name": "Statistics (A/B testing, regression)",
          "importance": "nice-to-have",
          "evidence": "MSc in Statistics"
        },
        {
          "name": "dbt",
          "importance": "nice-to-have",
          "evidence": "Automated monthly reporting with Python and dbt"
        }
      ],
      "gaps": [
        {
          "name": "Advanced Excel",
          "importance": "required",
          "howToClose": "Add a project description mentioning complex formulas, PivotTables, or VBA to demonstrate your Excel proficiency.",
          "reason": "not-in-cv"
        },
        {
          "name": "Power BI or Tableau",
          "importance": "required",
          "howToClose": "Build a small dashboard project in either Power BI or Tableau and include it in your portfolio.",
          "reason": "not-in-cv"
        },
        {
          "name": "Data cleaning and validation",
          "importance": "required",
          "howToClose": "Describe a project where you handled dirty data or mention data validation steps in your past roles.",
          "reason": "not-in-cv"
        },
        {
          "name": "Experience in hospitality or retail data",
          "importance": "nice-to-have",
          "howToClose": "Highlight any transferable metrics or customer-facing analysis you have done that relates to consumer behavior.",
          "reason": "not-in-cv"
        }
      ],
      "redacted": {
        "emails": 1,
        "phones": 1,
        "links": 0,
        "names": 1
      }
    }
  },
  "jordan/data-engineer": {
    "score": 50,
    "model": "gemini-3.1-flash-lite",
    "result": {
      "summary": "You have a strong foundation in SQL, Python, and analytics-focused tools like BigQuery and dbt, though you should highlight your backend engineering experience with Apache Spark, Airflow, and AWS to align better with the data engineering role.",
      "skillsYouHave": [
        {
          "name": "Python",
          "importance": "required",
          "evidence": "Automated monthly reporting with Python and dbt"
        },
        {
          "name": "SQL",
          "importance": "required",
          "evidence": "Mentored 3 junior analysts on SQL and reporting standards"
        },
        {
          "name": "Snowflake or BigQuery",
          "importance": "required",
          "evidence": "Automated monthly reporting with Python and dbt on BigQuery"
        },
        {
          "name": "dbt",
          "importance": "nice-to-have",
          "evidence": "Automated monthly reporting with Python and dbt on BigQuery"
        },
        {
          "name": "A degree in Computer Science, Statistics or similar",
          "importance": "nice-to-have",
          "evidence": "MSc in Statistics, Example University"
        }
      ],
      "gaps": [
        {
          "name": "Apache Spark or Databricks",
          "importance": "required",
          "howToClose": "Build a data processing project using PySpark and include a link to your repository on your CV.",
          "reason": "not-in-cv"
        },
        {
          "name": "Airflow",
          "importance": "required",
          "howToClose": "Create a sample ETL pipeline using Airflow to orchestrate Python scripts and mention it in your experience section.",
          "reason": "not-in-cv"
        },
        {
          "name": "AWS",
          "importance": "required",
          "howToClose": "Complete a cloud certification or build a project using S3 and Lambda functions to demonstrate your AWS familiarity.",
          "reason": "not-in-cv"
        },
        {
          "name": "Kafka or other streaming tools",
          "importance": "nice-to-have",
          "howToClose": "Create a real-time data streaming pipeline project and detail the implementation on your CV.",
          "reason": "not-in-cv"
        },
        {
          "name": "Terraform",
          "importance": "nice-to-have",
          "howToClose": "Write a Terraform configuration script to deploy infrastructure as code for a small project.",
          "reason": "not-in-cv"
        }
      ],
      "redacted": {
        "emails": 1,
        "phones": 1,
        "links": 0,
        "names": 1
      }
    }
  }
};

export function findSampleMatch(cvId: string, jobId: string): SampleMatch | undefined {
  return sampleMatches[`${cvId}/${jobId}`];
}
