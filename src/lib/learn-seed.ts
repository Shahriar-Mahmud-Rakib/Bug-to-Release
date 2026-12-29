export interface LearningDay {
  day_number: number;
  title: string;
  subtitle: string;
  category: string;
  lesson_content: string;
  mcq_question: string;
  mcq_options: string[];
  mcq_correct_index: number;
  mcq_explanation: string;
  practical_prompt: string;
  evaluation_rubric: string;
  is_pro: boolean;
  xp_reward: number;
}

export const INITIAL_LEARNING_DAYS: LearningDay[] = [
  {
    day_number: 1,
    title: "SQA Mindset, SDLC, STLC & The 7 Testing Principles",
    subtitle: "সফটওয়্যার কোয়ালিটি মাইন্ডসেট, SDLC vs STLC এবং টেস্টিংয়ের ৭টি মূলনীতি।",
    category: "SQA Foundations",
    lesson_content: `### ১. QA vs QC vs Testing
- **QA (Quality Assurance):** প্রসেস ঠিক রাখা যেন বাগ তৈরিই না হয় (Defect Prevention)।
- **QC (Quality Control):** প্রোডাক্ট তৈরি হওয়ার পর বাগ খুঁজে বের করা (Defect Detection)।
- **SDLC vs STLC:** SDLC পুরো সফটওয়্যার তৈরির চক্র, আর STLC হলো QA-এর ৬টি ধাপ: Requirement Analysis → Test Planning → Test Case Design → Environment Setup → Execution → Closure।

### ২. The 7 Testing Principles
1. Testing shows presence of defects, not their absence.
2. Exhaustive testing is impossible (সব ইনপুট টেস্ট সম্ভব নয়, তাই EP/BVA লাগে)।
3. Early testing saves time and money.
4. Defects cluster together (Pareto: 80% বাগ 20% মডিউলে থাকে)।
5. Pesticide paradox (একই টেস্ট বারবার চালালে নতুন বাগ ধরা পড়ে না)।
6. Testing is context dependent.
7. Absence-of-errors is a fallacy (বাগ না থাকলেও ইউজারের চাহিদা না মিটলে সফটওয়্যার ব্যর্থ)।`,
    mcq_question: "একই টেস্ট কেসগুলো বারবার রান করলে একটা সময় পর আর নতুন বাগ ধরা পড়ে না। এটি টেস্টিংয়ের কোন Principle?",
    mcq_options: ["Defect Clustering", "Pesticide Paradox", "Early Testing", "Absence-of-errors Fallacy"],
    mcq_correct_index: 1,
    mcq_explanation: "সঠিক উত্তর: Pesticide Paradox। তাই সময়ের সাথে সাথে টেস্ট কেস রিভিউ ও আপডেট করতে হয়।",
    practical_prompt: "আপনি একটি নতুন ই-কমার্স অ্যাপের Requirement পেজ থেকেই টেস্টিং শুরু করলেন এবং ৩টি লজিক্যাল গ্যাপ পেলেন। এটি কোন Testing Principle-এর উদাহরণ এবং STLC-এর কোন ধাপে এটি ঘটে?",
    evaluation_rubric: "Must identify Early Testing principle and Requirement Analysis phase of STLC, explaining why finding gaps early saves cost/time.",
    is_pro: false,
    xp_reward: 50,
  },
  {
    day_number: 2,
    title: "Bug Life Cycle, Severity vs Priority & Pro Bug Reporting",
    subtitle: "বাগের জীবনচক্র, Severity vs Priority ম্যাট্রিক্স এবং প্রফেশনাল বাগ রিপোর্ট লেখা।",
    category: "Bug Reporting",
    lesson_content: `### ১. Bug Life Cycle
\`New\` → \`Assigned\` → \`Open / In Progress\` → \`Fixed\` → \`Retest\` → \`Closed\` (অথবা বাগ থাকলে \`Reopened\`)।

### ২. Severity vs Priority
- **Severity (QA ঠিক করে):** সিস্টেমের ওপর প্রযুক্তিগত প্রভাব (Critical, High, Medium, Low)।
- **Priority (PM/Business ঠিক করে):** কত দ্রুত ফিক্স করতে হবে (P1–P4)।
- **ক্লাসিক উদাহরণ:** লোগো বানান ভুল = *Low Severity, High Priority*; বছরে ১ বার চলা অ্যাডমিন রিপোর্ট ক্র্যাশ = *High Severity, Low Priority*।

### ৩. প্রো Bug Report ফরম্যাট
Title (\`[Module] কী + কোথায়\`), Steps to Reproduce, Expected vs Actual Result, Environment, Evidence (Screenshot/Console) এবং Severity/Priority।`,
    mcq_question: "Fixed স্ট্যাটাসে আসা একটি বাগ Retest করার সময় আবারও ফেইল করলে QA কী স্ট্যাটাস দেবে?",
    mcq_options: ["Deferred", "Closed", "Reopened", "Duplicate"],
    mcq_correct_index: 2,
    mcq_explanation: "সঠিক উত্তর: Reopened। Retest-এ বাগ থেকে গেলে সেটি Reopened করে Developer-এর কাছে ফেরত পাঠানো হয়।",
    practical_prompt: "ShopKori অ্যাপের Checkout পেজে ব্র্যান্ডের নামের বানান ভুল আছে, কিন্তু অর্ডার ও পেমেন্ট ঠিকমতো কাজ করছে। এর Severity, Priority এবং ২ লাইনের একটি স্পষ্ট Bug Title + Expected vs Actual লিখুন।",
    evaluation_rubric: "Must state Low Severity + High Priority, write a clear module-tagged Title, and contrast Expected vs Actual spelling.",
    is_pro: false,
    xp_reward: 50,
  },
  {
    day_number: 3,
    title: "Equivalence Partitioning (EP) in Action",
    subtitle: "ইনপুট ডেটাকে Valid ও Invalid ক্লাসে ভাগ করে কম টেস্ট কেসে স্মার্ট কভারেজ।",
    category: "Test Design",
    lesson_content: `### Equivalence Partitioning (EP) কী?
একই আচরণ করে এমন ইনপুটগুলোকে একেকটি **Partition**-এ ভাগ করে প্রতি ক্লাস থেকে **১টি** প্রতিনিধি মান নিয়ে টেস্ট করাই EP।

### ShopKori উদাহরণ (Quantity: 1–10)
- **Invalid Partition 1 (Too Low):** \`<= 0\` (যেমন \`0\` বা \`-2\`) → Error।
- **Valid Partition:** \`1 থেকে 10\` (যেমন \`5\`) → Success।
- **Invalid Partition 2 (Too High):** \`>= 11\` (যেমন \`15\`) → Error।`,
    mcq_question: "একটি ফিল্ডে বয়স ১৮ থেকে ৬০ গ্রহণযোগ্য। EP অনুযায়ী ন্যূনতম কয়টি Partition হবে?",
    mcq_options: ["২টি", "৩টি (1 Valid, 2 Invalid)", "৪টি", "৪৩টি"],
    mcq_correct_index: 1,
    mcq_explanation: "সঠিক উত্তর: ৩টি — Invalid (<18), Valid (18-60), এবং Invalid (>60)।",
    practical_prompt: "একটি ফর্মে পিন কোড (PIN) ঠিক ৪ থেকে ৬ ডিজিটের সংখ্যার মধ্যে হতে হবে। Equivalence Partitioning দিয়ে এর Valid ও Invalid Partition-গুলো উদাহরণসহ লিখুন।",
    evaluation_rubric: "Must list 3 partitions: <4 digits (e.g. 123), 4-6 digits valid (e.g. 12345), >6 digits (e.g. 1234567), plus bonus if non-numeric invalid partition is mentioned.",
    is_pro: false,
    xp_reward: 50,
  },
  {
    day_number: 4,
    title: "Boundary Value Analysis (BVA) — Catching Edge Bugs",
    subtitle: "সীমান্তের Off-by-one (< vs <=) বাগ ধরার ৬-পয়েন্ট ফর্মুলা ও প্র্যাকটিস।",
    category: "Test Design",
    lesson_content: `### 6-Point BVA ফর্মুলা (Min থেকে Max)
সবচেয়ে বেশি বাগ লুকিয়ে থাকে সীমান্তে (\`<\` বনাম \`<=\` ভুলের কারণে):
1. \`Min - 1\` (Invalid)
2. \`Min\` (Valid)
3. \`Min + 1\` (Valid)
4. \`Max - 1\` (Valid)
5. \`Max\` (Valid)
6. \`Max + 1\` (Invalid)

> **ShopKori উদাহরণ:** কার্টের Quantity \`1–10\` হলে BVA মান: \`0, 1, 2, 9, 10, 11\`।`,
    mcq_question: "একটি কুপন কোড ৳৫০০ থেকে ৳২,০০০ অর্ডারে কাজ করে। 6-Point BVA সেট কোনটি?",
    mcq_options: [
      "499, 500, 501 এবং 1999, 2000, 2001",
      "0, 500, 1000, 2000",
      "400, 500, 2000, 2100",
      "500, 1500, 2000",
    ],
    mcq_correct_index: 0,
    mcq_explanation: "সঠিক উত্তর: 499, 500, 501 এবং 1999, 2000, 2001।",
    practical_prompt: "EP/BVA Drills টুলে গিয়ে Boundary চ্যালেঞ্জ প্র্যাকটিস করুন। এবার বলুন: একটি কোর্স ফি ডিসকাউন্ট ৳১,০০০ থেকে ৳৫,০০০ পর্যন্ত বৈধ হলে 6-Point BVA মানগুলো কী কী হবে এবং প্রতিটির Expected Result কী?",
    evaluation_rubric: "Must provide exact 6 values: 999 (Invalid), 1000 (Valid), 1001 (Valid), 4999 (Valid), 5000 (Valid), 5001 (Invalid) with Expected Results.",
    is_pro: false,
    xp_reward: 50,
  },
  {
    day_number: 5,
    title: "First Live Bug Hunt in ShopKori Sandbox",
    subtitle: "প্র্যাকটিস ল্যাবে নেমে বাস্তব বাগ খুঁজে বের করা এবং পূর্ণাঙ্গ বাগ রিপোর্ট লেখা।",
    category: "Hands-On Lab Hook",
    lesson_content: `### আপনার প্রথম লাইভ বাগ হান্ট!
থিউরি শেষ—এবার **ShopKori Bug-Hunt Sandbox**-এ গিয়ে হাতে-কলমে বাগ খুঁজুন। নিচের ফ্লো-গুলো টেস্ট করুন:
1. **Login (REQ-01):** পরপর ৩ বার ভুল পাসওয়ার্ড দিলে লক হচ্ছে কি না?
2. **Cart Quantity (REQ-04):** \`0\`, \`-1\`, বা \`11\` দিলে অ্যাপ আটকাচ্ছে কি না?
3. **Coupon SAVE10 (REQ-05):** ৳১,০০০-এর নিচে বা সর্বোচ্চ ৳২০০ ক্যাপ মানছে কি না?

> **টিপস:** \`F12\` (DevTools) খোলা রেখে টেস্ট করলে লুকানো Console/Network বাগও দেখতে পাবেন!`,
    mcq_question: "ShopKori-তে REQ-01 অনুযায়ী ৩ বার ভুল পাসওয়ার্ড দিলে অ্যাকাউন্ট লক হওয়ার কথা, কিন্তু ৪র্থ বারে গিয়ে লক হচ্ছে। এটি কোন ধরনের বাগ?",
    mcq_options: [
      "Off-by-one Boundary Bug",
      "CSS Alignment Bug",
      "Memory Leak",
      "Cross-Site Scripting",
    ],
    mcq_correct_index: 0,
    mcq_explanation: "সঠিক উত্তর: Off-by-one Boundary Bug (যেখানে >= 3 এর বদলে > 3 লেখা হয়েছে)।",
    practical_prompt: "ShopKori Sandbox ওপেন করে যেকোনো ১টি বাস্তব বাগ (যেমন REQ-01 লকআউট, Cart Negative Qty, বা SAVE10 Cap বাগ) খুঁজে বের করুন এবং সেটির Title, Steps to Reproduce, Expected vs Actual Result লিখুন।",
    evaluation_rubric: "Must describe an actual ShopKori bug (login lockout off-by-one, cart qty <=0 or >10, SAVE10 cap/min bug, delivery fee, console error, or failed API) with Steps + Expected vs Actual.",
    is_pro: false,
    xp_reward: 50,
  },
  {
    day_number: 6,
    title: "Decision Table Testing (SAVE10 & Free Delivery)",
    subtitle: "একাধিক শর্ত ও বিজনেস রুলের কম্বিনেশন টেস্ট করার নিখুঁত টেবিল।",
    category: "Test Design",
    lesson_content: `### Decision Table Testing
যখন একাধিক শর্ত (Conditions) মিলে একটি সিদ্ধান্ত নেয়:
- **ShopKori Delivery Rule:** অর্ডার \`>= ৳2000\` হলে Free Delivery, নাহলে Dhaka = ৳60, Outside Dhaka = ৳120।
- **Rule Matrix:** $2^n$ কম্বিনেশন। ২টি শর্ত থাকলে ৪টি Rule তৈরি হয়, ফলে কোনো Edge Case বাদ পড়ে না।`,
    mcq_question: "একটি ফিচারে ৪টি Boolean শর্ত (True/False) আছে। পূর্ণ Decision Table-এ মোট কয়টি Rule তৈরি হবে?",
    mcq_options: ["৮টি", "১২টি", "১৬টি", "৪টি"],
    mcq_correct_index: 2,
    mcq_explanation: "সঠিক উত্তর: 2^4 = 16টি Rule।",
    practical_prompt: "ShopKori Sandbox-এ Delivery Rule যাচাই করুন: (১) Order >= 2000 কি না এবং (২) Location = Dhaka কি না—এই ২ শর্তের ৪টি Rule-এর Decision Table ও Expected Delivery Fee লিখুন।",
    evaluation_rubric: "Must list all 4 combinations: (>=2000 & Dhaka -> 0), (>=2000 & Outside -> 0), (<2000 & Dhaka -> 60), (<2000 & Outside -> 120).",
    is_pro: true,
    xp_reward: 50,
  },
  {
    day_number: 7,
    title: "State Transition Testing (Order & Login Lockout)",
    subtitle: "সময়ের সাথে ও অ্যাকশনের ফলে সিস্টেমের State পরিবর্তনের টেস্ট ডিজাইন।",
    category: "Test Design",
    lesson_content: `### State Transition Testing
একটি সিস্টেম এক স্টেট থেকে আরেক স্টেটে কীভাবে যায় তা টেস্ট করা:
- **Order States:** \`Pending\` → \`Verified\` → \`Downloaded\` (অথবা \`Pending\` → \`Rejected\`)। \`Rejected\` অর্ডার থেকে \`Download\` হওয়া যাবে না (Invalid Transition)!
- **Login Lockout:** \`Attempt 1\` → \`Attempt 2\` → \`Attempt 3 (Locked)\`।`,
    mcq_question: "একটি 'Rejected' অর্ডার দিয়ে ডাউনলোড API হিট করলে সার্ভার ফাইল দিয়ে দিল। এটি কোন ধরনের ব্যর্থতা?",
    mcq_options: [
      "Invalid State Transition Bug",
      "UI Font Bug",
      "Typo Error",
      "Browser Cache Issue",
    ],
    mcq_correct_index: 0,
    mcq_explanation: "সঠিক উত্তর: Invalid State Transition Bug।",
    practical_prompt: "একটি ই-কমার্স অর্ডারের ৪টি Valid State Transition এবং ২টি Invalid State Transition (যা সিস্টেমে ব্লক থাকা উচিত) উদাহরণসহ লিখুন।",
    evaluation_rubric: "Must mention valid transitions (e.g., Pending->Verified, Pending->Cancelled/Rejected, Verified->Delivered) and invalid transitions (e.g., Rejected->Verified/Downloaded, Cancelled->Shipped).",
    is_pro: true,
    xp_reward: 50,
  },
  {
    day_number: 8,
    title: "Exploratory Testing, Error Guessing & Risk-Based Testing",
    subtitle: "স্ক্রিপ্টের বাইরে গিয়ে অভিজ্ঞতা ও রিস্ক অনুযায়ী স্মার্ট বাগ খোঁজার কৌশল।",
    category: "Test Design",
    lesson_content: `### ১. Exploratory Testing
আগে থেকে টেস্ট কেস না লিখে, **Time-boxed Session (যেমন ৩০ মিনিট)** নিয়ে একই সাথে শেখা, টেস্ট ডিজাইন ও এক্সিকিউশন করা।

### ২. Error Guessing & Risk-Based Testing
- **Error Guessing:** খালি ফিল্ড, স্পেস, \`0\`, নেগেটিভ সংখ্যা, ডাবল ক্লিক—কোথায় ডেভেলপার ভুল করতে পারে তা অনুমান করা।
- **Risk-Based Testing:** Checkout/Payment (High Risk) আগে ও বেশি টেস্ট করা, About পেজ (Low Risk) পরে টেস্ট করা।`,
    mcq_question: "সময় খুব কম থাকলে রিলিজের আগে কোন মডিউলটি সবার আগে টেস্ট করা উচিত?",
    mcq_options: [
      "Footer Copyright Text",
      "Payment & Checkout Flow (High Risk)",
      "About Us Image",
      "Privacy Policy Font",
    ],
    mcq_correct_index: 1,
    mcq_explanation: "সঠিক উত্তর: Risk-Based Testing অনুযায়ী High Impact & High Likelihood মডিউল (Payment/Checkout) আগে টেস্ট করতে হয়।",
    practical_prompt: "একটি ই-কমার্স অ্যাপে রিলিজের আগে মাত্র ১ ঘণ্টা সময় আছে। আপনি Risk-Based Testing এবং Error Guessing ব্যবহার করে কোন ৩টি এরিয়া ও ৩টি ট্রিকি ইনপুট টেস্ট করবেন?",
    evaluation_rubric: "Must prioritize high-risk flows (Auth, Cart/Checkout, Payment) and mention realistic error-guessing inputs (negative qty, double click, empty/whitespace, special chars).",
    is_pro: true,
    xp_reward: 50,
  },
  {
    day_number: 9,
    title: "Requirement Analysis (Finding Ambiguities in SRS)",
    subtitle: "কোড লেখার আগেই User Story ও SRS-এর অস্পষ্টতা এবং গ্যাপ খুঁজে বের করা।",
    category: "Requirement Analysis",
    lesson_content: `### Requirement-এ কী কী গ্যাপ খুঁজবেন?
1. **Ambiguity (অস্পষ্ট শব্দ):** "ফাস্ট লোড হবে", "বড় ফাইল" — এখানে সংখ্যা কত? (যেমন \`< 2s\`, \`Max 5MB\`)।
2. **Missing Negative/Boundary Rules:** "ইউজার প্রোফাইল ছবি আপলোড করবে" — কিন্তু কী কী ফরম্যাট (JPG/PNG)? কত MB? ভুল ফরম্যাটে কী এরর?
3. **Contradiction:** এক জায়গায় লেখা Free Delivery ৳2000+, আরেক জায়গায় ৳1500+।`,
    mcq_question: "একটি User Story-তে লেখা আছে: 'The search page should load fast.' এটি কোন ধরনের Requirement গ্যাপ?",
    mcq_options: [
      "Non-testable / Ambiguous Requirement",
      "Security Vulnerability",
      "Database Deadlock",
      "Regression Bug",
    ],
    mcq_correct_index: 0,
    mcq_explanation: "সঠিক উত্তর: Non-testable / Ambiguous। 'fast' মানে কত সেকেন্ড তা নির্দিষ্ট নেই।",
    practical_prompt: "একটি রিকোয়ারমেন্টে লেখা: 'User can apply a promo code at checkout to get a discount.' এর ভেতর থেকে ৩টি মিসিং বা অস্পষ্ট প্রশ্ন বের করুন যা আপনি PM/BA-কে জিজ্ঞেস করবেন।",
    evaluation_rubric: "Must ask at least 3 concrete clarification questions: discount type/cap, minimum order amount, expiry/max uses, stacking multiple promos, or invalid code error message.",
    is_pro: true,
    xp_reward: 50,
  },
  {
    day_number: 10,
    title: "Writing Project-Ready Test Scenarios & Test Cases",
    subtitle: "High-level Test Scenario থেকে বিস্তারিত Step-by-Step Test Case লেখার নিয়ম।",
    category: "Test Documentation",
    lesson_content: `### Test Scenario vs Test Case
- **Test Scenario (কী টেস্ট করব):** যেমন "Verify Login functionality"।
- **Test Case (কীভাবে টেস্ট করব):** TC_ID, Title, Pre-condition, Test Steps, Test Data, Expected Result, Actual Result, Status।

> **নিয়ম:** পজিটিভের পাশাপাশি সবসময় **Negative Test Cases** (ভুল পাসওয়ার্ড, খালি ইনপুট, SQL/XSS স্ট্রিং) লিখবেন।`,
    mcq_question: "একটি Test Case-এ 'Test Data' এবং 'Pre-condition' থাকার মূল উদ্দেশ্য কী?",
    mcq_options: [
      "ফাইল বড় দেখানো",
      "যেকোনো QA যেন ঠিক একই ডেটা ও শর্তে টেস্টটি রিপিট করতে পারে",
      "শুধু ম্যানেজারকে খুশি করা",
      "কোড কম্পাইল করা",
    ],
    mcq_correct_index: 1,
    mcq_explanation: "সঠিক উত্তর: Reproducibility — যেকোনো টেস্টার যেন একইভাবে টেস্ট এক্সিকিউট করতে পারে।",
    practical_prompt: "'Forgot Password' ফিচারের জন্য ১টি Positive এবং ২টি Negative Test Case লিখুন (ID, Pre-condition, Steps, Test Data, Expected Result সহ)।",
    evaluation_rubric: "Must include 1 Positive (valid registered email -> reset link sent) and 2 Negative cases (unregistered email, invalid format or empty field) with structured fields.",
    is_pro: true,
    xp_reward: 50,
  },
  {
    day_number: 11,
    title: "Test Plan, RTM & Smoke / Sanity / Regression",
    subtitle: "Test Plan, Requirement Traceability Matrix (RTM) এবং রিগ্রেশন স্ট্র্যাটেজি।",
    category: "Test Documentation",
    lesson_content: `### ১. RTM (Requirement Traceability Matrix)
প্রতিটি Requirement (\`REQ-01\`) যেন অন্তত একটি Test Case (\`TC-01\`) দিয়ে কভার থাকে তা নিশ্চিত করার ম্যাপিং টেবিল।

### ২. Smoke vs Sanity vs Regression
- **Smoke Testing:** নতুন বিল্ড আসামাত্র মূল ফাংশনগুলো (Build Verification) চলছে কি না দ্রুত দেখা।
- **Sanity Testing:** নির্দিষ্ট বাগ ফিক্স বা ছোট পরিবর্তনের পর ওই অংশটা ঠিক হয়েছে কি না চেক করা।
- **Regression Testing:** নতুন কোডের কারণে পুরনো ফিচার ভেঙেছে কি না পুরোটা যাচাই করা।`,
    mcq_question: "ডেভেলপার নতুন একটি পেমেন্ট বাগ ফিক্স করে বিল্ড দিল। প্রথমেই ওই পেমেন্ট ফিক্সটা কাজ করছে কি না সংক্ষেপে চেক করাকে কী বলে?",
    mcq_options: ["Sanity Testing", "Load Testing", "Penetration Testing", "Alpha Testing"],
    mcq_correct_index: 0,
    mcq_explanation: "সঠিক উত্তর: Sanity Testing।",
    practical_prompt: "একটি উদাহরণ দিয়ে Smoke, Sanity এবং Regression Testing-এর মধ্যে পার্থক্য ৩–৪ লাইনে ব্যাখ্যা করুন।",
    evaluation_rubric: "Must accurately differentiate Smoke (broad shallow build check), Sanity (narrow check after bug fix/change), and Regression (ensuring existing features didn't break).",
    is_pro: true,
    xp_reward: 50,
  },
  {
    day_number: 12,
    title: "Chrome DevTools: Elements & Mobile Responsive QA",
    subtitle: "DevTools Device Toolbar দিয়ে মোবাইল ব্রেকপয়েন্ট, হরাইজন্টাল স্ক্রল ও ওভারল্যাপ ধরা।",
    category: "Web & DevTools",
    lesson_content: `### Responsive QA চেকলিস্ট (\`F12\` → Toggle Device Toolbar)
1. **375px (Mobile) & 768px (Tablet) চেক:** ডানে-বামে অপ্রয়োজনীয় Horizontal Scrollbar আসছে কি না।
2. **Text Clipping & Overlap:** বাটন বা মডাল স্ক্রিনের বাইরে কেটে যাচ্ছে কি না।
3. **Touch Targets:** মোবাইল বাটন অন্তত \`40x40px\` কি না যেন আঙুলে চাপ দিতে সমস্যা না হয়।`,
    mcq_question: "মোবাইল ভিউতে (375px) পেজ ডানে-বামে নড়ে যাচ্ছে (Horizontal Scroll)। এর মূল কারণ সাধারণত কী?",
    mcq_options: [
      "কোনো এলিমেন্টের fixed width বা overflow স্ক্রিনের চেয়ে বড় হয়ে গেছে",
      "SSL সার্টিফিকেট এক্সপায়ার হয়েছে",
      "ডাটাবেজ কানেকশন স্লো",
      "JWT টোকেন ভুল",
    ],
    mcq_correct_index: 0,
    mcq_explanation: "সঠিক উত্তর: কোনো এলিমেন্টের width 375px-এর বেশি হয়ে ওভারফ্লো করলে Horizontal Scroll আসে।",
    practical_prompt: "আপনি 375px মোবাইল ভিউতে একটি Checkout Modal-এর 'Confirm' বাটন স্ক্রিনের বাইরে কেটে যেতে দেখলেন। এর জন্য একটি সংক্ষিপ্ত Responsive Bug Report লিখুন।",
    evaluation_rubric: "Must include viewport size (375px), Steps to open modal, Expected (button fully visible/scrollable) vs Actual (clipped off-screen), and Severity.",
    is_pro: true,
    xp_reward: 50,
  },
  {
    day_number: 13,
    title: "Chrome DevTools: Console Tab Forensics",
    subtitle: "UI ঠিক মনে হলেও Console-এ লুকিয়ে থাকা JavaScript Error ও Warning খুঁজে বের করা।",
    category: "Web & DevTools",
    lesson_content: `### Console Tab Forensics
অনেক সময় ইউজার বাটনে ক্লিক করলে স্ক্রিনে কোনো লাল মেসেজ আসে না, কিন্তু **DevTools Console**-এ লাল \`Uncaught TypeError: Cannot read properties of undefined\` পড়ে থাকে!
- সবসময় **Preserve log** অন রাখুন যাতে পেজ রিডাইরেক্ট হলেও আগের এরর মুছে না যায়।
- Console Error-এর স্ক্রিনশট ও স্ট্যাক ট্রেস বাগ রিপোর্টে দিলে ডেভেলপার তাৎক্ষণিক সমাধান করতে পারে।`,
    mcq_question: "একটি ফর্ম সাবমিট করলে পেজ রিডাইরেক্ট হয়। রিডাইরেক্টের আগের Console Error ধরে রাখতে কোন অপশন অন করবেন?",
    mcq_options: ["Disable Cache", "Preserve log", "Slow 3G", "Capture Screenshot"],
    mcq_correct_index: 1,
    mcq_explanation: "সঠিক উত্তর: Preserve log।",
    practical_prompt: "ShopKori Sandbox-এ DevTools Console ট্যাব খুলে বাটনগুলো ক্লিক করুন এবং লুকানো Console Error-টি খুঁজে বের করে সেটির মেসেজ ও প্রভাবসহ একটি বাগ নোট লিখুন।",
    evaluation_rubric: "Must reference checking Console tab in ShopKori, identifying an error/exception or failed network console log, and explaining why Console errors matter even if UI looks normal.",
    is_pro: true,
    xp_reward: 50,
  },
  {
    day_number: 14,
    title: "Chrome DevTools: Network Tab, Payload & HAR Evidence",
    subtitle: "Network Fetch/XHR ট্যাবে Request Payload, Response JSON ও HAR ফাইল সংগ্রহ।",
    category: "Web & DevTools",
    lesson_content: `### Network Tab (Fetch/XHR) মাস্টারি
- **Payload Tab:** ফ্রন্টএন্ড আসলেই সঠিক JSON ডেটা পাঠাচ্ছে কি না।
- **Preview / Response Tab:** সার্ভার থেকে কী JSON আসছে।
- **Export HAR:** জটিল বাগ হলে পুরো নেটওয়ার্ক লগ \`.har\` ফাইল হিসেবে সেভ করে বাগ রিপোর্টে যুক্ত করা যায়।`,
    mcq_question: "ফ্রন্টএন্ড থেকে ভুল 'total_amount' সার্ভারে যাচ্ছে—এটি DevTools-এর কোন ট্যাব ও সাব-ট্যাবে দেখা যায়?",
    mcq_options: [
      "Network → Fetch/XHR → Payload",
      "Elements → Styles",
      "Application → Manifest",
      "Performance → Memory",
    ],
    mcq_correct_index: 0,
    mcq_explanation: "সঠিক উত্তর: Network → Fetch/XHR → Payload।",
    practical_prompt: "ShopKori Sandbox-এ Network ট্যাব অন করে Place Order / Checkout অ্যাকশন চালান। কোনো Failed Request বা Payload গড়মিল দেখলে সেটি কীভাবে বাগ রিপোর্টে প্রমাণ করবেন লিখুন।",
    evaluation_rubric: "Must mention Network -> Fetch/XHR, checking Status Code (e.g. 4xx/5xx), Request Payload, Response body, and attaching screenshot or HAR file.",
    is_pro: true,
    xp_reward: 50,
  },
  {
    day_number: 15,
    title: "Network Throttling (Slow 3G) & Duplicate Payment Prevention",
    subtitle: "দুর্বল ইন্টারনেটে ডাবল ক্লিক করে ডুপ্লিকেট অর্ডার বা পেমেন্ট বাগ ধরা।",
    category: "Web & DevTools",
    lesson_content: `### Slow 3G & Race Condition Testing
বাস্তব ইউজাররা সবসময় হাই-স্পিড ওয়াইফাইতে থাকে না। DevTools Network ট্যাবে **Slow 3G** সিলেক্ট করে:
1. 'Confirm Order' বাটনে পরপর ৩ বার ক্লিক করুন।
2. বাটনটি কি প্রথম ক্লিকেই \`Disabled + Loading Spinner\` হয়েছে? নাকি ৩টা অর্ডার তৈরি হয়ে গেছে?
3. **Offline** মোড সিলেক্ট করে সাবমিট করলে ইউজার-ফ্রেন্ডলি মেসেজ দেখাচ্ছে কি না?`,
    mcq_question: "Slow 3G-তে Submit বাটনে দ্রুত ২ বার ক্লিক করায় ২টি অর্ডার তৈরি হলো। এর সঠিক সমাধান কী হওয়া উচিত?",
    mcq_options: [
      "সাবমিট শুরু হলেই বাটন Disable করা + সার্ভারে Idempotency/Rate Check রাখা",
      "Slow 3G ব্যবহার নিষিদ্ধ করা",
      "বাটনটি লুকিয়ে ফেলা",
      "ব্রাউজার রিস্টার্ট করা",
    ],
    mcq_correct_index: 0,
    mcq_explanation: "সঠিক উত্তর: ক্লায়েন্টে বাটন Disable + Loading state এবং সার্ভারে Idempotency check।",
    practical_prompt: "Slow 3G এবং Offline মোডে একটি পেমেন্ট বা অর্ডার ফর্ম টেস্ট করার জন্য ৩টি টেস্ট কেস লিখুন।",
    evaluation_rubric: "Must cover: 1) Double-click prevention during Slow 3G loading, 2) Offline error message handling without data loss, 3) Recovery when connection returns.",
    is_pro: true,
    xp_reward: 50,
  },
  {
    day_number: 16,
    title: "Browser Storage: Cookies, LocalStorage & Session Bugs",
    subtitle: "Application ট্যাবে Auth Cookie, LocalStorage, Logout ও Back-Button সেশন বাগ।",
    category: "Web & DevTools",
    lesson_content: `### Application Tab Security & State QA
1. **HttpOnly Cookies:** সংবেদনশীল সেশন টোকেন \`HttpOnly\` কি না (যেন \`document.cookie\` দিয়ে চুরি না হয়)।
2. **Logout + Back Button Test:** লগআউট করার পর ব্রাউজারের Back বাটন চাপলে প্রাইভেট পেজ আবার খুলে যায় কি না!
3. **Multi-Tab Sync:** এক ট্যাবে লগআউট করলে অন্য ট্যাবে অ্যাকশন কাজ করে কি না।`,
    mcq_question: "সেশন কুকিতে 'HttpOnly' ফ্ল্যাগ সেট করা থাকলে কী সুবিধা হয়?",
    mcq_options: [
      "পেজ দ্রুত লোড হয়",
      "JavaScript (document.cookie) দিয়ে XSS অ্যাটাকার কুকিটি পড়তে পারে না",
      "ছবি কম্প্রেস হয়",
      "CSS ক্যাশ হয়",
    ],
    mcq_correct_index: 1,
    mcq_explanation: "সঠিক উত্তর: HttpOnly কুকি JavaScript থেকে অ্যাক্সেস করা যায় না, ফলে XSS সেশন চুরি আটকায়।",
    practical_prompt: "একটি Admin বা User Dashboard-এ Logout করার পর আপনি কীভাবে Browser Back-Button এবং Multi-Tab Session বাগ টেস্ট করবেন? ধাপগুলো লিখুন।",
    evaluation_rubric: "Must include steps: Login -> Logout -> Click Browser Back -> Verify redirect/401 (no cached private data), plus checking Application -> Cookies/LocalStorage cleared.",
    is_pro: true,
    xp_reward: 50,
  },
  {
    day_number: 17,
    title: "Cross-Browser & Input Validation Edge Cases",
    subtitle: "বাংলা ইউনিকোড, স্পেশাল ক্যারেক্টার, অতিরিক্ত স্পেস ও ব্রাউজার পার্থক্য টেস্ট।",
    category: "Web & DevTools",
    lesson_content: `### Input Validation Edge Cases
- **Leading/Trailing Spaces:** \`"  user@gmail.com  "\` দিলে সিস্টেম \`trim()\` করে নাকি ইনভ্যালিড বলে?
- **Unicode / Bangla Text:** ফর্মে বাংলা লিখলে ডাটাবেজ ও PDF-এ ভেঙে (\`???\`) যায় কি না।
- **Emoji & Special Chars:** \`<script>alert(1)</script>\`, \`O'Reilly\`, বা লম্বা 300-অক্ষরের নাম দিলে UI ভেঙে যায় কি না।`,
    mcq_question: "একটি নামের ফিল্ডে শুধু স্পেস ('     ') দিয়ে সাবমিট করলে ফর্মটি সেভ হয়ে গেল। এটি কোন ধরনের বাগ?",
    mcq_options: [
      "Missing Whitespace Trimming / Input Validation Bug",
      "DNS Error",
      "SSL Handshake Failure",
      "Hardware Bug",
    ],
    mcq_correct_index: 0,
    mcq_explanation: "সঠিক উত্তর: Whitespace Trimming/Validation না থাকায় খালি স্পেস ভ্যালিড হিসেবে গৃহীত হয়েছে।",
    practical_prompt: "একটি User Registration ফর্মের 'Full Name' এবং 'Email' ফিল্ডের জন্য ৫টি Negative/Edge-Case টেস্ট ডেটা লিখুন।",
    evaluation_rubric: "Must list 5 concrete edge inputs (e.g., spaces-only, leading/trailing spaces, >100 chars, invalid email formats, XSS/special chars, unicode).",
    is_pro: true,
    xp_reward: 50,
  },
  {
    day_number: 18,
    title: "Mobile App QA Foundations (Android vs iOS)",
    subtitle: "মোবাইল অ্যাপ টেস্টিংয়ে স্ক্রিন সাইজ, OS ভার্সন, ব্যাটারি ও মেমোরি চ্যালেঞ্জ।",
    category: "Mobile QA",
    lesson_content: `### Web QA বনাম Mobile App QA
1. **Device Fragmentation:** ছোট স্ক্রিন (iPhone SE / Budget Android) বনাম বড় স্ক্রিন।
2. **OS Differences:** Android Hardware Back Button আচরণ বনাম iOS Swipe-Back।
3. **Orientation & Keyboard:** ভার্চুয়াল কীবোর্ড উঠলে নিচের Submit বাটন ঢেকে যায় কি না!`,
    mcq_question: "মোবাইল ফর্ম পূরণ করার সময় অন-স্ক্রিন কীবোর্ড ওপেন হলে নিচের 'Submit' বাটনটি দেখা যাচ্ছে না এবং স্ক্রলও হচ্ছে না। এটি কোন ক্যাটাগরির বাগ?",
    mcq_options: [
      "Mobile UI / Keyboard Overlap Bug",
      "API Rate Limit",
      "SQL Join Bug",
      "SSL Error",
    ],
    mcq_correct_index: 0,
    mcq_explanation: "সঠিক উত্তর: Mobile UI / Keyboard Overlap Bug।",
    practical_prompt: "একটি মোবাইল ই-কমার্স অ্যাপে Android ও iOS-এ চেক করার জন্য ৪টি গুরুত্বপূর্ণ Mobile-Specific টেস্ট পয়েন্ট লিখুন।",
    evaluation_rubric: "Must cover mobile specifics like keyboard overlap, hardware back button / swipe back, screen sizes/orientation, battery/memory or OS version compatibility.",
    is_pro: true,
    xp_reward: 50,
  },
  {
    day_number: 19,
    title: "Mobile Interruptions, Network Switching & Offline Sync",
    subtitle: "কল, নোটিফিকেশন ও WiFi থেকে 4G সুইচিংয়ের সময় অ্যাপের আচরণ টেস্ট।",
    category: "Mobile QA",
    lesson_content: `### Mobile Interruption & Network Switching
- **Interruptions:** পেমেন্ট বা আপলোডের মাঝখানে ইনকামিং কল, SMS বা অ্যালার্ম এলে অ্যাপ ক্র্যাশ করে কি না বা ফর্মের ডেটা হারিয়ে যায় কি না।
- **Network Switching:** WiFi → Mobile Data (4G) → Airplane Mode → আবার অন করলে রিকোয়েস্ট আটকে থাকে নাকি সুন্দরভাবে রিকভার হয়।`,
    mcq_question: "পেমেন্ট প্রসেসিং চলাকালীন হঠাৎ ফোন কল এলো, কল কেটে অ্যাপে ফিরতেই অ্যাপ ক্র্যাশ করল। এটি কী ধরনের টেস্টিংয়ে ধরা পড়ে?",
    mcq_options: [
      "Interruption Testing",
      "Unit Testing",
      "Static Code Analysis",
      "Localization Testing",
    ],
    mcq_correct_index: 0,
    mcq_explanation: "সঠিক উত্তর: Interruption Testing।",
    practical_prompt: "একটি মোবাইল চ্যাট বা অর্ডার অ্যাপে 'WiFi থেকে Airplane Mode এবং পুনরায় 4G'-তে সুইচ করার ৩টি টেস্ট স্টেপ ও Expected Behavior লিখুন।",
    evaluation_rubric: "Must outline switching network states during an active action, verifying offline banner/graceful error, and clean sync/retry upon reconnection without duplicate entries.",
    is_pro: true,
    xp_reward: 50,
  },
  {
    day_number: 20,
    title: "Mobile Permissions, Push Notifications & Store Checklist",
    subtitle: "Camera/Location Permission Deny করলে ফলব্যাক এবং Play/App Store রিলিজ চেকলিস্ট।",
    category: "Mobile QA",
    lesson_content: `### Permission & Store Release QA
1. **Deny / Don't Allow:** ইউজার ক্যামেরা বা লোকেশন পারমিশন Deny করলে অ্যাপ ক্র্যাশ না করে সুন্দরভাবে Settings-এ যাওয়ার গাইড দেয় কি না।
2. **Push Notifications:** অ্যাপ Closed (Killed), Background, এবং Foreground — এই ৩ অবস্থায় নোটিফিকেশনে ট্যাপ করলে সঠিক স্ক্রিনে (Deep Link) যায় কি না।
3. **Store Sign-off:** Debug logs বন্ধ, সঠিক App Icon/Version Code, Privacy Policy লিংক।`,
    mcq_question: "অ্যাপটি পুরোপুরি বন্ধ (Killed State) থাকা অবস্থায় Push Notification-এ ট্যাপ করলে অ্যাপ খুলে হোমপেজে চলে যায়, অর্ডার ডিটেইলস পেজে যায় না। কী কাজ করছে না?",
    mcq_options: ["Deep Linking from Killed State", "Dark Mode", "Font Rendering", "Bluetooth Pairing"],
    mcq_correct_index: 0,
    mcq_explanation: "সঠিক উত্তর: Killed State থেকে Deep Linking কাজ করছে না।",
    practical_prompt: "মোবাইল অ্যাপে Location Permission একবার 'Allow' এবং একবার 'Deny (Don't Ask Again)' করার জন্য ২টি টেস্ট কেস লিখুন।",
    evaluation_rubric: "Must test Allow (location fetched properly) and Deny/Permanent Deny (no crash, friendly prompt + redirect to App Settings).",
    is_pro: true,
    xp_reward: 50,
  },
  {
    day_number: 21,
    title: "REST API Testing & HTTP Status Codes",
    subtitle: "Postman দিয়ে GET/POST/PUT/DELETE এবং 200, 201, 400, 401, 403, 404, 422, 429, 500 যাচাই।",
    category: "API Testing",
    lesson_content: `### অপরিহার্য HTTP Status Codes
- \`200 OK\`: সফল GET/PUT
- \`201 Created\`: নতুন রিসোর্স তৈরি
- \`400 Bad Request\` / \`422 Unprocessable Entity\`: ইনপুট বা ভ্যালিডেশন ভুল
- \`401 Unauthorized\`: টোকেন নেই বা ভুল
- \`403 Forbidden\`: লগইন আছে কিন্তু অনুমতি নেই (IDOR ব্লক)
- \`404 Not Found\`: ডেটা নেই
- \`429 Too Many Requests\`: Rate Limit
- \`500 Internal Server Error\`: সার্ভার ক্র্যাশ (High/Critical Bug!)`,
    mcq_question: "টোকেন ছাড়া একটি প্রাইভেট `/api/orders` এন্ডপয়েন্টে রিকোয়েস্ট পাঠালে সঠিক Status Code কোনটি হওয়া উচিত?",
    mcq_options: ["200 OK", "401 Unauthorized", "404 Not Found", "500 Internal Server Error"],
    mcq_correct_index: 1,
    mcq_explanation: "সঠিক উত্তর: 401 Unauthorized।",
    practical_prompt: "ShopKori API Playground ওপেন করে `POST /api/cart`-এ `qty: 15` (সর্বোচ্চ সীমা 10) পাঠান। কী Status Code আসা উচিত এবং কেন `201` আসলে সেটি বাগ হবে লিখুন।",
    evaluation_rubric: "Must state 422 (or 400) should be returned for qty > 10, and explain why returning 201 Created allows invalid/oversized cart quantities.",
    is_pro: true,
    xp_reward: 50,
  },
  {
    day_number: 22,
    title: "API Auth Headers, JSON Validation & Negative Payloads",
    subtitle: "Bearer Token, Missing Fields, Wrong Data Types এবং Postman Assertions।",
    category: "API Testing",
    lesson_content: `### API Negative Testing Checklist
শুধু UI দিয়ে নয়—সার্ভার নিজেই সব ভ্যালিডেশন করে কি না Postman/API Playground দিয়ে দেখুন:
1. \`Authorization: Bearer <token>\` ছাড়া বা মেয়াদোত্তীর্ণ টোকেন দিয়ে হিট করা।
2. সংখ্যার জায়গায় স্ট্রিং (\`"qty": "abc"\`) বা নেগেটিভ সংখ্যা (\`"qty": -5\`) পাঠানো।
3. **JSON Schema & Assertions:** Status code, response time (\`< 500ms\`), এবং required keys চেক করা।`,
    mcq_question: "UI-তে মাইনাস কোয়ান্টিটি (-5) ব্লক করা আছে, কিন্তু Postman দিয়ে সরাসরি API-তে `qty: -5` পাঠালে সার্ভার অর্ডার নিয়ে নিল! এটি কী ধরনের গ্যাপ?",
    mcq_options: [
      "Missing Server-Side API Validation",
      "UI Color Contrast Bug",
      "Slow Internet Issue",
      "Font Size Bug",
    ],
    mcq_correct_index: 0,
    mcq_explanation: "সঠিক উত্তর: Missing Server-Side API Validation। শুধু ফ্রন্টএন্ড ভ্যালিডেশন কখনোই নিরাপদ নয়।",
    practical_prompt: "ShopKori API Playground-এ `POST /api/login` বা `POST /api/cart`-এর জন্য ২টি Negative API Payload ও ২টি Postman Assertion (`pm.test...`) উদাহরণ লিখুন।",
    evaluation_rubric: "Must give 2 negative payloads (e.g. missing token, wrong password, qty: -1/15) and 2 clear assertions checking status code (401/422) and error JSON property.",
    is_pro: true,
    xp_reward: 50,
  },
  {
    day_number: 23,
    title: "SQL for QA Engineers: SELECT, WHERE & ORDER BY",
    subtitle: "UI-তে যা দেখাচ্ছে ডাটাবেজেও ঠিক সেই ডেটা সেভ হয়েছে কি না SQL দিয়ে যাচাই।",
    category: "SQL & Data QA",
    lesson_content: `### Backend Data Verification
একজন ভালো QA শুধু UI-তে "Order Success" দেখেই থামে না—ডাটাবেজে গিয়ে চেক করে:
\`\`\`sql
SELECT id, status, total FROM orders
WHERE status = 'delivered'
ORDER BY total DESC LIMIT 5;
\`\`\`
- \`COUNT(*)\` দিয়ে UI কাউন্টারের সাথে DB রেকর্ড মেলে কি না যাচাই করুন।`,
    mcq_question: "অর্ডার টেবিল থেকে সবচেয়ে বেশি দামের ৫টি 'delivered' অর্ডার বের করার সঠিক SQL ক্লজ কোনটি?",
    mcq_options: [
      "WHERE status = 'delivered' ORDER BY total DESC LIMIT 5",
      "SORT BY total ASC TOP 5",
      "GROUP BY total LIMIT 5",
      "FILTER status = 'delivered'",
    ],
    mcq_correct_index: 0,
    mcq_explanation: "সঠিক উত্তর: WHERE status = 'delivered' ORDER BY total DESC LIMIT 5।",
    practical_prompt: "SQLite Lab ওপেন করে `orders` টেবিল থেকে `pending` বা `delivered` অর্ডার খুঁজে দেখুন। এবার এমন একটি SQL query লিখুন যা ১০০০ টাকার বেশি সব অর্ডার বড় থেকে ছোট ক্রমে দেখাবে।",
    evaluation_rubric: "Must write valid SQL: SELECT ... FROM orders WHERE total > 1000 (or >= 1000) ORDER BY total DESC.",
    is_pro: true,
    xp_reward: 50,
  },
  {
    day_number: 24,
    title: "SQL JOINs & GROUP BY HAVING Integrity Checks",
    subtitle: "INNER JOIN, LEFT JOIN দিয়ে Orphan Records এবং GROUP BY HAVING দিয়ে ডুপ্লিকেট ধরা।",
    category: "SQL & Data QA",
    lesson_content: `### ডেটা ইন্টিগ্রিটি কুয়েরি
1. **INNER JOIN:** অর্ডারের সাথে ইউজারের নাম মিলিয়ে দেখা:
   \`SELECT o.id, u.name, o.total FROM orders o JOIN users u ON o.user_id = u.id;\`
2. **LEFT JOIN:** কোন কোন ইউজার এখনো কোনো অর্ডার করেনি তা খোঁজা (\`WHERE o.id IS NULL\`)।
3. **GROUP BY ... HAVING:** ডুপ্লিকেট ইমেইল বা TrxID ধরে ফেলা:
   \`SELECT email, COUNT(*) FROM users GROUP BY email HAVING COUNT(*) > 1;\``,
    mcq_question: "ডাটাবেজে কোনো ডুপ্লিকেট ইমেইল সেভ হয়েছে কি না তা ধরার জন্য কোন SQL প্যাটার্ন ব্যবহার করবেন?",
    mcq_options: [
      "GROUP BY email HAVING COUNT(*) > 1",
      "ORDER BY email DESC",
      "LEFT JOIN email",
      "DISTINCT email LIMIT 1",
    ],
    mcq_correct_index: 0,
    mcq_explanation: "সঠিক উত্তর: GROUP BY email HAVING COUNT(*) > 1।",
    practical_prompt: "SQLite Lab-এ Challenge #5 বা #6 সমাধান করুন এবং `users` ও `orders` টেবিল জয়েন করে কোনো ইউজারের অর্ডার নেই (LEFT JOIN) অথবা ডুপ্লিকেট ইমেইল বের করার SQL query লিখুন।",
    evaluation_rubric: "Must write a valid LEFT JOIN ... WHERE o.id IS NULL OR a valid GROUP BY ... HAVING COUNT(*) > 1 query.",
    is_pro: true,
    xp_reward: 50,
  },
  {
    day_number: 25,
    title: "Practical Security Checks for Manual QAs (XSS, IDOR, Rate Limit)",
    subtitle: "IDOR (403), Stored XSS, Brute Force Rate Limit এবং Sensitive Data Exposure চেক।",
    category: "Security QA",
    lesson_content: `### Manual QA-দের ৫টি সহজ সিকিউরিটি চেক
1. **IDOR:** URL বা API-তে নিজের Order ID (\`1001\`) বদলে অন্যের (\`999\`) দিলে \`403 Forbidden\` আসছে কি না।
2. **XSS Check:** ইনপুটে \`<script>alert(1)</script>\` দিলে সেটি এক্সিকিউট হচ্ছে নাকি নিরাপদ টেক্সট হিসেবে এস্কেপ হচ্ছে।
3. **Rate Limiting:** লগইন বা OTP API-তে দ্রুত ২০ বার হিট করলে \`429 Too Many Requests\` দেয় কি না।
4. **No Secret Leakage:** API রেসপন্সে পাসওয়ার্ড বা প্রাইভেট PDF লিংক লিক হচ্ছে না তো?`,
    mcq_question: "একজন ক্রেতা `/api/orders/1001`-এর জায়গায় `/api/orders/1002` দিয়ে অন্য ক্রেতার অর্ডার ও ফোন নম্বর দেখতে পেল। এটি কী ধরনের বাগ?",
    mcq_options: [
      "IDOR (Insecure Direct Object Reference)",
      "Memory Overflow",
      "CSS Grid Bug",
      "404 Redirect",
    ],
    mcq_correct_index: 0,
    mcq_explanation: "সঠিক উত্তর: IDOR (Broken Access Control)।",
    practical_prompt: "একটি ওয়েব অ্যাপে IDOR এবং Rate Limiting টেস্ট করার জন্য আপনি কী কী টেস্ট স্টেপ চালাবেন তা সংক্ষেপে লিখুন।",
    evaluation_rubric: "Must describe testing IDOR (changing resource ID while logged in as another user, expecting 403/404) and Rate Limiting (repeated rapid requests expecting 429).",
    is_pro: true,
    xp_reward: 50,
  },
  {
    day_number: 26,
    title: "Agile, Scrum Ceremonies & Sprint QA Workflow",
    subtitle: "Sprint Planning, Daily Standup, Shift-Left QA এবং Sprint Review-তে QA-এর ভূমিকা।",
    category: "Agile & Process",
    lesson_content: `### Agile-এ QA-এর ভূমিকা
- **Sprint Planning & Grooming:** স্টোরি পয়েন্টে টেস্টিং সময় যোগ করা এবং Acceptance Criteria পরিষ্কার করা।
- **Daily Standup:** গতকাল কী টেস্ট করেছি, আজ কী করব, কোনো Blocker আছে কি না বলা।
- **Shift-Left Testing:** ডেভেলপমেন্ট শেষের অপেক্ষায় না থেকে শুরু থেকেই Test Cases ও Test Data রেডি রাখা।`,
    mcq_question: "Agile Sprint Planning মিটিংয়ে QA-এর সবচেয়ে গুরুত্বপূর্ণ কাজ কী?",
    mcq_options: [
      "চুপ করে বসে থাকা",
      "Acceptance Criteria স্পষ্ট করা এবং টেস্টিং Effort এস্টিমেট করা",
      "সার্ভার ডিপ্লয় করা",
      "স্যালারি ঠিক করা",
    ],
    mcq_correct_index: 1,
    mcq_explanation: "সঠিক উত্তর: Acceptance Criteria স্পষ্ট করা এবং টেস্টিং Effort এস্টিমেট করা।",
    practical_prompt: "একটি Daily Standup মিটিংয়ে আপনি গতকাল ২টি বাগ পেয়েছেন এবং আজ API ও পেমেন্ট টেস্ট করতে গিয়ে একটি Blocker-এ আটকে আছেন—১৫ সেকেন্ডের একটি Standup Update লিখুন।",
    evaluation_rubric: "Must cover the 3 standup pillars clearly: Yesterday (2 bugs found), Today (API & payment testing), Blockers (the specific blocker needing help).",
    is_pro: true,
    xp_reward: 50,
  },
  {
    day_number: 27,
    title: "Bug Triage & Release Sign-Off Report",
    subtitle: "Jira/Plane বাগ ট্রায়াজ মিটিং, Test Summary Report এবং Go/No-Go সিদ্ধান্ত।",
    category: "Release Management",
    lesson_content: `### Go / No-Go Release Checklist
রিলিজের আগে QA Lead/Engineer একটি **QA Sign-Off Report** দেয়:
- মোট Test Cases Executed vs Passed vs Failed।
- কোনো **Open Critical / Blocker Bug** আছে কি না? (থাকলে **NO-GO**!)
- Regression Passed? Database Backup & Rollback Plan রেডি?`,
    mcq_question: "রিলিজের ঠিক আগে Checkout পেমেন্টে ১টি Open Critical Bug আছে, বাকি ৯৯% ফিচার ঠিক আছে। QA-এর সিদ্ধান্ত কী হবে?",
    mcq_options: ["GO (Release Now)", "NO-GO (Hold Release until fixed)", "Ignore Bug", "Delete Test Case"],
    mcq_correct_index: 1,
    mcq_explanation: "সঠিক উত্তর: NO-GO। Open Critical/Blocker বাগ নিয়ে কখনোই প্রোডাকশন রিলিজ দেওয়া যায় না।",
    practical_prompt: "একটি রিলিজের জন্য সংক্ষিপ্ত Go/No-Go QA Sign-Off Summary লিখুন যেখানে ৪৫/৫০ টেস্ট পাস, ০ Critical বাগ এবং ২টি Minor UI বাগ আছে (তাই আপনার সিদ্ধান্ত কী হবে?)।",
    evaluation_rubric: "Must state GO (or Conditional GO) since Critical/High blockers = 0, summarize 45/50 pass rate, and log the 2 minor UI bugs for next sprint.",
    is_pro: true,
    xp_reward: 50,
  },
  {
    day_number: 28,
    title: "Building a Job-Winning SQA CV & GitHub Portfolio",
    subtitle: "রিজিউমে ইমপ্যাক্ট ম্যাট্রিক্স, Bug Report স্যাম্পল এবং GitHub QA Portfolio সাজানো।",
    category: "Career Prep",
    lesson_content: `### রিক্রুটাররা SQA CV-তে কী খোঁজে?
- শুধু "Tested websites" না লিখে **Impact Metrics** লিখুন: *"Executed 150+ test cases, identified 40+ UI/API defects using Chrome DevTools & Postman"*.
- **GitHub Portfolio:** ShopKori বা অন্য কোনো প্রোজেক্টের Test Plan, Test Cases (CSV/Markdown), Bug Reports এবং Playwright অটোমেশন রিপো রাখুন।`,
    mcq_question: "একজন জুনিয়র SQA-এর CV-তে নিচের কোন বুলেট পয়েন্টটি সবচেয়ে শক্তিশালী?",
    mcq_options: [
      "I know manual testing.",
      "Designed 80+ EP/BVA test cases and reported 25+ reproducible defects with DevTools HAR & Postman logs.",
      "I worked on a computer.",
      "I like finding bugs.",
    ],
    mcq_correct_index: 1,
    mcq_explanation: "সঠিক উত্তর: সংখ্যা, টেকনিক (EP/BVA) এবং টুলস (DevTools/Postman) উল্লেখ থাকা বুলেট পয়েন্ট সবচেয়ে শক্তিশালী।",
    practical_prompt: "আপনার নিজের SQA CV-এর জন্য ২টি শক্তিশালী Impact Bullet Point লিখুন যেখানে আপনি Test Design (EP/BVA), DevTools/API, এবং ShopKori বা প্র্যাকটিস প্রোজেক্টের কথা উল্লেখ করবেন।",
    evaluation_rubric: "Must include 2 action-oriented CV bullets with measurable impact, specific QA techniques (EP/BVA), and tools (DevTools/Postman/SQL).",
    is_pro: true,
    xp_reward: 50,
  },
  {
    day_number: 29,
    title: "Top Real SQA Interview Scenarios & Structured Answers",
    subtitle: "ইন্টারভিউ বোর্ডের সবচেয়ে কঠিন ৫টি সিনারিও প্রশ্নের স্ট্রাকচার্ড উত্তর।",
    category: "Career Prep",
    lesson_content: `### ইন্টারভিউতে কীভাবে উত্তর দেবেন?
1. **"What if a developer rejects your bug as 'Not Reproducible'?"**
   → শান্তভাবে Environment, Steps, Video/Screenshot, Console & HAR log শেয়ার করে একসাথে স্ক্রিন-শেয়ারে Reproduce করে দেখাব।
2. **"How do you test a Login / Pen / ATM?"**
   → Functional + Negative + Boundary + UI + Security + Performance এই ৬টি ক্যাটাগরিতে ভাগ করে বলবেন।`,
    mcq_question: "Developer বলল 'It works on my machine!' এবং আপনার বাগ Reject করল। আপনার প্রথম পেশাদার পদক্ষেপ কী হবে?",
    mcq_options: [
      "তর্ক করা",
      "Environment, exact test data, video/HAR log দেওয়া এবং একসাথে reproduce করে দেখা",
      "বাগ ডিলিট করা",
      "ম্যানেজারকে নালিশ করা",
    ],
    mcq_correct_index: 1,
    mcq_explanation: "সঠিক উত্তর: প্রমাণ (Environment, test data, logs/video) সহ সহযোগিতামূলকভাবে reproduce করা।",
    practical_prompt: "ইন্টারভিউ প্রশ্ন: 'আপনি একটি Search Bar কীভাবে টেস্ট করবেন?' — Functional, Boundary, Negative এবং Performance মিলিয়ে ৪টি আলাদা টেস্ট আইডিয়া লিখুন।",
    evaluation_rubric: "Must cover 4 distinct angles: Functional (exact/partial match), Boundary/Edge (empty, max length, spaces), Negative/Security (special chars, XSS/SQLi, no results), and Performance/UI.",
    is_pro: true,
    xp_reward: 50,
  },
  {
    day_number: 30,
    title: "Final Capstone Challenge: Complete Release Audit",
    subtitle: "৩০ দিনের অর্জিত সব স্কিল দিয়ে ShopKori অ্যাপের চূড়ান্ত Release Audit ও Go/No-Go রিপোর্ট।",
    category: "Capstone",
    lesson_content: `### অভিনন্দন! আজ আপনার Final Capstone!
গত ২৯ দিনে আপনি শিখেছেন: SDLC/STLC, Bug Reporting, EP/BVA, Decision Table, DevTools (Console/Network/Slow 3G), Mobile QA, REST API, SQL এবং Security (IDOR/XSS)!
আজ **ShopKori Sandbox** (এবং API/SQL ল্যাব) মিলিয়ে একটি চূড়ান্ত **Release Readiness Audit** তৈরি করবেন।`,
    mcq_question: "একটি অ্যাপের চূড়ান্ত Release Audit-এ UI সব ঠিক আছে, কিন্তু API-তে IDOR (অন্যের অর্ডার দেখা যায়) ও Slow 3G-তে ডুপ্লিকেট অর্ডার বাগ আছে। আপনার চূড়ান্ত সিদ্ধান্ত কী?",
    mcq_options: [
      "GO — UI সুন্দর তাই রিলিজ হবে",
      "NO-GO — Security (IDOR) এবং Data Integrity (Duplicate Order) ব্লকার ফিক্স না হওয়া পর্যন্ত রিলিজ বন্ধ থাকবে",
      "শুধু লোগো বদলে রিলিজ",
      "ক্লায়েন্টকে না জানিয়ে রিলিজ",
    ],
    mcq_correct_index: 1,
    mcq_explanation: "সঠিক উত্তর: NO-GO! Security ও Payment/Order Integrity ইস্যু সবসময় Release Blocker।",
    practical_prompt: "ShopKori Sandbox-এ অন্তত ২টি বাগ যাচাই করে একটি চূড়ান্ত Capstone Release Audit Summary লিখুন: (১) টেস্ট করা ২টি মডিউল, (২) পাওয়া ২টি বাগ ও তাদের Severity, (৩) আপনার চূড়ান্ত Go/No-Go সিদ্ধান্ত ও কারণ।",
    evaluation_rubric: "Must include 2 tested modules, 2 concrete ShopKori bugs with Severity, and a justified Go/No-Go release decision.",
    is_pro: true,
    xp_reward: 100,
  },
];
