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
}

export const SITE_CONFIG = {
  brandName: "Bug to Release",
  brandMark: "< Bug to Release />",
  tagline:
    "From Finding Bugs to Confident Releases — Practical SQA Playbooks, Guides & Engineering Insights.",
  author: {
    name: "Md. Rakibul Islam (Shahriar Mahmud)",
    shortName: "Rakibul Islam",
    role: "Software Quality Assurance Engineer & Business Analyst",
    defectsIdentified: "5,000+",
    testCasesExecuted: "1,200+",
    newsletterSubscribers: "260+",
    linkedinNewsletterUrl:
      "https://www.linkedin.com/newsletters/bug-to-release-7126079660848775168/",
    linkedinProfileUrl: "https://www.linkedin.com/in/shahriar-mahmud-rakib/",
    githubUrl: "https://github.com/shahriar-mahmud-rakib",
    portfolioUrl: "https://shahriar-mahmud-rakib.github.io/portfolio/",
    whatsappNumber: "+8801772173075",
    whatsappUrl: "https://wa.me/8801772173075",
    email: "rakib.sqa@bugtorelease.dev",
  },
  leadMagnet: {
    title: "50+ Real-World QA & Chrome DevTools Checklist (PDF)",
    subtitle:
      "The exact pre-release verification checklist used across 1,200+ test executions — covering Network inspection, Console assertions, Edge cases, API status codes, and UI regressions.",
    downloadPath: "/downloads/50-real-world-qa-devtools-checklist.pdf",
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
    title: "Practical Manual QA, API & DevTools Handbook",
    subtitle:
      "Master Test Design, Chrome DevTools Debugging, Postman API Testing & Developer-Ready Bug Reporting.",
    description:
      "A field-tested manual for SQA Engineers & Business Analysts who want to catch critical production bugs before release. Covers real-world test design techniques, DevTools network & console forensics, Postman assertions, and high-signal bug reports.",
    status: "available",
    badge: "Available Now",
    priceBdt: 199,
    originalPriceBdt: 490,
    priceUsd: 9.99,
    originalPriceUsd: 14.99,
    pages: "180+ Pages",
    format: "PDF + Notion Templates + Postman Collection",
    highlights: [
      "Equivalence Partitioning, BVA & Decision Tables with real examples",
      "Chrome DevTools: Network throttling, XHR replay & Console traps",
      "Postman API testing: Environment variables & Chai assertions",
      "Bug reporting templates that eliminate 'Cannot Reproduce'",
    ],
    chapters: [
      {
        number: "01",
        title: "Modern SQA Mindset & SDLC/STLC Mastery",
        topics: [
          "Shift-left testing & requirement ambiguity hunting",
          "Risk-based test prioritization for tight sprints",
          "QA vs Business Analyst collaboration workflows",
        ],
      },
      {
        number: "02",
        title: "Systematic Test Design Techniques",
        topics: [
          "Equivalence Partitioning & Boundary Value Analysis",
          "Decision Table Testing for complex business rules",
          "State Transition & Exploratory Session Charters",
        ],
      },
      {
        number: "03",
        title: "Chrome DevTools Forensics for QA Engineers",
        topics: [
          "Inspecting failed API payloads, CORS & 4xx/5xx responses",
          "Simulating Slow 3G, offline states & race conditions",
          "LocalStorage, SessionStorage, Cookies & JWT debugging",
        ],
      },
      {
        number: "04",
        title: "Postman API Testing & Automated Assertions",
        topics: [
          "RESTful contract checks & status code matrices",
          "Writing JavaScript test scripts & schema validations",
          "Chaining auth tokens & running collections via Newman",
        ],
      },
      {
        number: "05",
        title: "High-Signal Bug Reporting & Release Sign-Off",
        topics: [
          "Severity vs Priority matrix with real production scenarios",
          "Writing reproducible steps with HAR & console logs",
          "Go / No-Go release readiness checklists",
        ],
      },
    ],
    downloadUrl: "/downloads/50-real-world-qa-devtools-checklist.pdf",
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
      "Get Book 1 immediately + Early Access & Lifetime Updates to Books 2 & 3 at 30% Off.",
    description:
      "Lock in the entire 3-book Bug to Release SQA library. Download the Practical Manual QA, API & DevTools Handbook today, and receive Books 2 and 3 automatically upon release along with all bonus templates, Postman collections, and checklists.",
    status: "bundle",
    badge: "Save 30%",
    priceBdt: 419,
    originalPriceBdt: 597,
    priceUsd: 26.5,
    originalPriceUsd: 37.97,
    pages: "630+ Total Pages",
    format: "All 3 E-Books + Templates + Lifetime Updates",
    highlights: [
      "Instant access to Book 1 (Manual QA, API & DevTools)",
      "Automatic delivery of Book 2 (Performance & Security)",
      "Automatic delivery of Book 3 (Python, Playwright & AI QA)",
      "Includes all Notion QA trackers, Postman & k6 starter kits",
    ],
    chapters: [
      {
        number: "01",
        title: "Book 1: Practical Manual QA, API & DevTools Handbook",
        topics: ["Delivered immediately upon verification"],
      },
      {
        number: "02",
        title: "Book 2: Performance & Security Testing for QA Engineers",
        topics: ["Auto-delivered on Q2 release"],
      },
      {
        number: "03",
        title: "Book 3: Modern Test Automation: Python, Playwright & AI QA",
        topics: ["Auto-delivered on Q3 release"],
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

