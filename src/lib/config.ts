export interface BookChapter {
  number: string;
  title: string;
  topics: string[];
}

export interface EbookItem {
  id: string;
  slug: string;
  seriesLabel: string;
  title: string;
  subtitle: string;
  description: string;
  status: "available" | "upcoming" | "bundle";
  badge: string;
  priceBdt: number;
  originalPriceBdt?: number;
  priceUsd: number;
  originalPriceUsd?: number;
  pages?: string;
  format: string;
  highlights: string[];
  chapters: BookChapter[];
  gumroadUrl?: string;
  downloadUrl?: string;
  storagePath?: string;
  coverImage?: string;
}

export const SITE_CONFIG = {
  brandName: "Bug to Release",
  brandMark: "< Bug to Release />",
  tagline:
    "From Finding Bugs to Confident Releases — Practical SQA Playbooks, Guides & Engineering Insights.",
  author: {
    name: "Bug to Release",
    shortName: "Bug to Release",
    role: "Software Quality Assurance & Business Analysis",
    defectsIdentified: "5,000+",
    testCasesExecuted: "1,200+",
    email: "bugtorelease@gmail.com",
  },
  leadMagnet: {
    title: "Mobile App Testing Checklist (PDF)",
    subtitle:
      "The exact pre-release mobile QA checklist for Android & iOS — covering UI/UX, Network & Offline states, Interruptions (calls/notifications), Permissions, Performance, and Store Readiness.",
    downloadPath: "/free/mobile-app-testing-checklist.pdf",
  },
};

export function getPaymentConfig() {
  return {
    bkashNumber: process.env.BKASH_NUMBER || "8801772173075",
    rocketNumber:
      process.env.ROCKET_NUMBER ||
      process.env.NAGAD_NUMBER ||
      "8801772173075",
    gumroadBook1Url:
      process.env.GUMROAD_BOOK1_URL ||
      "https://gumroad.com/l/practical-manual-qa-handbook",
    gumroadBundleUrl:
      process.env.GUMROAD_BUNDLE_URL ||
      "https://gumroad.com/l/complete-fullstack-sqa-bundle",
  };
}

export const EBOOKS: EbookItem[] = [
  {
    id: "book-1",
    slug: "practical-manual-qa-api-devtools-handbook",
    seriesLabel: "Book 01 • Core Foundation",
    title: "The First Bug: Manual SQA Playbook",
    subtitle:
      "Master SQA Foundations, Requirement Analysis, Test Design, DevTools, Mobile Testing, API, SQL & Job-Ready Practice.",
    description:
      "A complete 114-page Bangla field manual for aspiring and working SQA Engineers. Covers SDLC/STLC, EP & BVA test design, bug reporting, Chrome DevTools & mobile testing, Jira & e-commerce practice, plus bonus Postman API, SQL & IDOR security basics.",
    status: "available",
    badge: "Available Now",
    priceBdt: 199,
    originalPriceBdt: 490,
    priceUsd: 9.99,
    originalPriceUsd: 14.99,
    pages: "114 Pages",
    format: "PDF (Bangla)",
    highlights: [
      "SQA Foundations, SDLC, STLC & the 7 testing principles",
      "EP, BVA, Decision Table, State Transition & Risk-Based Testing",
      "DevTools (Console, Network, Throttling), HTTP Codes & Mobile QA",
      "Job-Ready Practice, CV, Interview Q&A + Bonus API, SQL & Security",
    ],
    chapters: [
      {
        number: "01",
        title: "SQA Foundations, SDLC & STLC",
        topics: [
          "QA vs QC vs Testing; Bug, Defect, Error, Failure",
          "SDLC models, STLC & the 7 testing principles",
          "Functional, non-functional, smoke, sanity & regression testing",
        ],
      },
      {
        number: "02",
        title: "Requirement Analysis & Test Design",
        topics: [
          "Business rules & finding requirement gaps",
          "EP, BVA, Decision Table & State Transition",
          "Exploratory, risk-based & pairwise testing",
        ],
      },
      {
        number: "03",
        title: "Test Documentation & Bug Reporting",
        topics: [
          "Test plan, scenario, test case & RTM",
          "Severity vs Priority, bug life cycle & ready templates",
          "Release checklist, QA report & Go/No-Go",
        ],
      },
      {
        number: "04",
        title: "Web, DevTools & Mobile Testing",
        topics: [
          "Website testing checklist",
          "DevTools: Console, Network, Application & throttling",
          "HTTP status codes & mobile app checklist",
        ],
      },
      {
        number: "05",
        title: "Job-Ready Practice & Career",
        topics: [
          "Agile/Scrum, Jira & e-commerce domain testing",
          "Hands-on practice lab & capstone project",
          "CV, interview Q&A & 30-60-90 day plan",
        ],
      },
      {
        number: "06",
        title: "Bonus: API, SQL & Security Basics",
        topics: [
          "Your first API test in Postman",
          "SELECT, WHERE, GROUP BY & JOIN",
          "5 security ideas with an IDOR example",
        ],
      },
    ],
    coverImage: "/covers/the-first-bug-cover.png",
  },
  {
    id: "book-2",
    slug: "performance-security-testing-for-qa",
    seriesLabel: "Book 02 • Scale & Hardening",
    title: "Performance & Security Testing for QA Engineers",
    subtitle:
      "Hands-on Load Testing with JMeter & k6, plus Practical OWASP Top 10 Security Audits.",
    description:
      "Go beyond functional verification. Learn how to simulate thousands of concurrent users with JMeter and k6, spot memory leaks and p95 latency spikes, and run practical OWASP Top 10 security checks on web apps and APIs.",
    status: "upcoming",
    badge: "Upcoming • Q2",
    priceBdt: 199,
    originalPriceBdt: 490,
    priceUsd: 12.99,
    pages: "210+ Pages (Planned)",
    format: "PDF + k6 Scripts + JMeter Plans",
    highlights: [
      "Designing realistic load, stress, soak & spike tests",
      "k6 JavaScript scripting & Grafana threshold dashboards",
      "OWASP Top 10: Broken Access Control, IDOR & Injection checks",
      "API rate-limiting, JWT tampering & security header audits",
    ],
    chapters: [
      {
        number: "01",
        title: "Performance Testing Fundamentals & SLAs",
        topics: [
          "Throughput, p95/p99 latency, and error budgets",
          "Modeling realistic user journeys & think time",
        ],
      },
      {
        number: "02",
        title: "Load & Stress Testing with JMeter and k6",
        topics: [
          "Building parameterized test plans & CSV data feeders",
          "CI/CD performance gates with k6 thresholds",
        ],
      },
      {
        number: "03",
        title: "OWASP Top 10 Practical Audits for QA",
        topics: [
          "Testing for IDOR, privilege escalation & XSS",
          "Security headers, CORS misconfigurations & auth flows",
        ],
      },
    ],
  },
  {
    id: "book-3",
    slug: "modern-test-automation-python-playwright-ai",
    seriesLabel: "Book 03 • Automation & AI",
    title: "Modern Test Automation: Python, Playwright & AI QA",
    subtitle:
      "Build Resilient Page Object Model Frameworks, GitHub Actions CI/CD & AI-Assisted QA Workflows.",
    description:
      "Architect fast, flake-free end-to-end test suites using Python and Playwright. Learn clean Page Object Model patterns, parallel execution in CI/CD, and how to leverage AI responsibly for test generation and triage.",
    status: "upcoming",
    badge: "Upcoming • Q3",
    priceBdt: 199,
    originalPriceBdt: 490,
    priceUsd: 14.99,
    pages: "240+ Pages (Planned)",
    format: "PDF + GitHub Repo + CI Templates",
    highlights: [
      "Python + Pytest + Playwright clean architecture",
      "Zero-flake locators, auto-waiting & network mocking",
      "GitHub Actions CI/CD pipelines with Allure HTML reports",
      "AI-powered test case generation & self-healing strategies",
    ],
    chapters: [
      {
        number: "01",
        title: "Playwright + Python Architecture from Scratch",
        topics: [
          "Fixtures, browser contexts & storage state reuse",
          "Scalable Page Object Model without over-engineering",
        ],
      },
      {
        number: "02",
        title: "CI/CD Pipelines & Flake Elimination",
        topics: [
          "Sharded parallel runs on GitHub Actions",
          "Trace Viewer debugging & visual regression diffs",
        ],
      },
      {
        number: "03",
        title: "AI-Powered QA Engineering",
        topics: [
          "Generating edge-case matrices from PRDs & Swagger specs",
          "Automated log triage & smart regression selection",
        ],
      },
    ],
  },
  {
    id: "bundle",
    slug: "complete-full-stack-sqa-bundle",
    seriesLabel: "All-Access Series Bundle",
    title: "Complete Full-Stack SQA Bundle",
    subtitle:
      "Early-Bird Waitlist — Lock in 30% off all 3 books + bonus QA templates at launch.",
    description:
      "Join the Early-Bird Waitlist for the complete 3-book Bug to Release SQA library. Reserve your 30% launch discount on all 3 playbooks, Postman collections, k6 starter kits, and Notion QA trackers.",
    status: "bundle",
    badge: "Early-Bird Waitlist • Save 30%",
    priceBdt: 419,
    originalPriceBdt: 597,
    priceUsd: 26.5,
    originalPriceUsd: 37.97,
    pages: "630+ Total Pages",
    format: "All 3 E-Books + Templates + Lifetime Updates",
    highlights: [
      "Instant access to Book 1: The First Bug (Manual SQA Playbook)",
      "Automatic delivery of Book 2 (Performance & Security)",
      "Automatic delivery of Book 3 (Python, Playwright & AI QA)",
      "Includes all Notion QA trackers, Postman & k6 starter kits",
    ],
    chapters: [
      {
        number: "01",
        title: "Book 1: The First Bug: Manual SQA Playbook",
        topics: [
          "SQA Foundations, SDLC & STLC, Requirement Analysis & EP/BVA",
          "Test Documentation, Bug Reporting, Web/DevTools & Mobile Testing",
          "Job-Ready Practice, Jira, Postman API, SQL & IDOR Security",
        ],
      },
      {
        number: "02",
        title: "Book 2: Performance & Security Testing for QA Engineers",
        topics: [
          "Load Testing Fundamentals & JMeter",
          "Modern Performance Testing with k6 & CI Thresholds",
          "OWASP Top 10 Security Testing for QA",
        ],
      },
      {
        number: "03",
        title: "Book 3: Modern Test Automation: Python, Playwright & AI QA",
        topics: [
          "Python & Playwright POM Architecture",
          "CI/CD Pipelines & Flake Elimination",
          "AI-Powered QA Engineering",
        ],
      },
    ],
  },
];

export const BLOG_CATEGORIES = [
  "All",
  "Manual QA",
  "API Testing",
  "Automation",
  "Security",
  "Career",
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

