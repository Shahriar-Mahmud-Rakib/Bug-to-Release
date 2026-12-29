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
    title: "SDLC, STLC & Bug Life Cycle",
    subtitle:
      "সফটওয়্যার তৈরি ও টেস্টিংয়ের সম্পূর্ণ লাইফসাইকেল এবং বাগ রিপোর্টের স্টেট ট্রানজিশন।",
    category: "SQA Foundations",
    lesson_content: `### ১. SDLC vs STLC (সহজ পার্থক্য)
- **SDLC (Software Development Life Cycle):** পুরো সফটওয়্যার বানানোর প্রক্রিয়া — Requirement → Design → Development → Testing → Deployment → Maintenance।
- **STLC (Software Testing Life Cycle):** শুধু QA টিমের কাজের ধাপ — Requirement Analysis → Test Planning → Test Case Design → Environment Setup → Test Execution → Test Closure।

### ২. Bug Life Cycle (বাগের জীবনচক্র)
একটি বাগ পাওয়ার পর থেকে বন্ধ হওয়া পর্যন্ত কয়েকটি ধাপ পার করে:
1. **New:** QA বাগটি প্রথম রিপোর্ট করলে।
2. **Assigned:** Team Lead / PM বাগটি Developer-কে অ্যাসাইন করলে।
3. **Open / In Progress:** Developer বাগটি ফিক্স করা শুরু করলে।
4. **Fixed:** কোড ফিক্স করে টেস্ট এনভায়রনমেন্টে দিলে।
5. **Retest / Verified:** QA আবার চেক করে দেখবে ফিক্স হয়েছে কি না।
6. **Closed** (ফিক্স হলে) অথবা **Reopened** (এখনো বাগ থাকলে)।

> **প্র্যাকটিক্যাল টিপস:** কোনো বাগ \`Fixed\` অবস্থায় এলেই \`Closed\` করবেন না—আগে **Retest + Regression** চেক করে নিশ্চিত হয়ে তবেই \`Closed\` করবেন।`,
    mcq_question:
      "একজন Developer একটি বাগ ফিক্স করে 'Fixed' স্ট্যাটাসে দিয়েছে। QA পুনরায় টেস্ট করে দেখল বাগটি এখনো একইভাবে হচ্ছে। এখন বাগটির সঠিক স্ট্যাটাস কী হবে?",
    mcq_options: [
      "Deferred",
      "Reopened",
      "Closed",
      "Duplicate",
    ],
    mcq_correct_index: 1,
    mcq_explanation:
      "সঠিক উত্তর: Reopened। Fixed করার পরও যদি Retest-এ বাগটি থেকে যায়, তাহলে QA সেটিকে Reopened করে Developer-এর কাছে ফেরত পাঠায়।",
    practical_prompt:
      "ধরুন আপনি একটি ই-কমার্স অ্যাপে (যেমন ShopKori) Checkout বাটনে ক্লিক করার পর পেজ ক্র্যাশ করতে দেখলেন। আপনার দেখা এই বাগটির New থেকে Closed পর্যন্ত ৪–৫ লাইনের একটি সংক্ষিপ্ত Bug Life Cycle এবং STLC-এর কোন ধাপে আপনি এটি পেলেন তা লিখুন।",
    evaluation_rubric:
      "Must mention STLC phase (Test Execution) and trace realistic Bug Life Cycle states (New -> Assigned -> In Progress/Open -> Fixed -> Retest/Verified -> Closed, plus Reopened if it fails retest). Accept clear Bangla or English.",
    is_pro: false,
    xp_reward: 50,
  },
  {
    day_number: 2,
    title: "Severity vs Priority & Effective Bug Reporting",
    subtitle:
      "সঠিক Severity ও Priority নির্ধারণ এবং ডেভেলপার-ফ্রেন্ডলি বাগ রিপোর্ট লেখার কৌশল।",
    category: "Bug Reporting",
    lesson_content: `### ১. Severity vs Priority (সবচেয়ে কমন ইন্টারভিউ প্রশ্ন)
- **Severity (তীব্রতা — QA ঠিক করে):** বাগটি সিস্টেম বা বিজনেস ফ্লো-এর কতটা ক্ষতি করছে। (Critical, High, Medium, Low)
- **Priority (অগ্রাধিকার — PM/Business ঠিক করে):** বাগটি কত দ্রুত ফিক্স করতে হবে। (P1/Urgent, P2/High, P3/Medium, P4/Low)

### ২. বাস্তব উদাহরণ ম্যাট্রিক্স
- **High Severity + High Priority:** পেমেন্ট বাটনে ক্লিক করলে অ্যাপ ক্র্যাশ করে (টাকা কাটে না, অর্ডার হয় না)।
- **Low Severity + High Priority:** হোমপেজের ব্যানারে ব্র্যান্ডের নামের বানান ভুল (ফাংশনালিটি ঠিক আছে, কিন্তু ব্র্যান্ড ইমেজের জন্য দ্রুত ঠিক করতে হবে)।
- **High Severity + Low Priority:** বছরের শেষে মাত্র ১ বার ব্যবহার হওয়া অ্যাডমিন আর্কাইভ রিপোর্ট ক্র্যাশ করছে।

### ৩. ভালো Bug Report-এর ৫টি স্তম্ভ
1. **Clear Title:** [Module] + কী হচ্ছে + কোথায় হচ্ছে।
2. **Steps to Reproduce:** ১, ২, ৩ করে পরিষ্কার ধাপ।
3. **Actual vs Expected Result**
4. **Environment & Evidence:** Browser/OS, Screenshot, Console/Network log।
5. **Severity & Priority**`,
    mcq_question:
      "একটি ওয়েবসাইটের Checkout পেজে কোম্পানির লোগোটি সামান্য বাঁকা দেখাচ্ছে, কিন্তু পেমেন্ট ও অর্ডার ১০০% কাজ করছে। এর Severity এবং Priority কী হওয়া উচিত?",
    mcq_options: [
      "High Severity, Low Priority",
      "Low Severity, High Priority",
      "Critical Severity, Low Priority",
      "High Severity, High Priority",
    ],
    mcq_correct_index: 1,
    mcq_explanation:
      "সঠিক উত্তর: Low Severity, High Priority। ফাংশনালিটি ভাঙেনি বলে Severity Low, কিন্তু Checkout পেজে ব্র্যান্ডের লোগো নষ্ট থাকায় দ্রুত ঠিক করতে হবে বলে Priority High।",
    practical_prompt:
      "ShopKori অ্যাপে 'SAVE10' কুপন কোড দিলে ১০% ডিসকাউন্ট সর্বোচ্চ ৳২০০ হওয়ার কথা, কিন্তু ৳৫,০০০ অর্ডারে ৳৫০০ ডিসকাউন্ট দিয়ে দিচ্ছে। এই বাগটির জন্য Title, Steps to Reproduce, Expected vs Actual Result এবং Severity/Priority লিখে একটি পূর্ণাঙ্গ Bug Report তৈরি করুন।",
    evaluation_rubric:
      "Check for: 1) Specific Title mentioning SAVE10 / discount cap bug, 2) Numbered Steps to Reproduce, 3) Expected (max 200 BDT cap) vs Actual (500 BDT / uncapped 10%), 4) High/Critical Severity & High Priority.",
    is_pro: false,
    xp_reward: 50,
  },
  {
    day_number: 3,
    title: "Equivalence Partitioning (EP)",
    subtitle:
      "কম টেস্ট কেসে সর্বোচ্চ কভারেজ পেতে ইনপুট ডেটাকে Valid ও Invalid ক্লাসে ভাগ করা।",
    category: "Test Design",
    lesson_content: `### Equivalence Partitioning (EP) কী?
সব ইনপুট আলাদাভাবে টেস্ট না করে, একই আচরণ করে এমন ইনপুটগুলোকে একেকটি **Partition (Class)**-এ ভাগ করে প্রতিটি ক্লাস থেকে মাত্র **১টি** প্রতিনিধি মান নিয়ে টেস্ট করাকেই EP বলে।

### ShopKori উদাহরণ (Quantity: 1 থেকে 10)
ধরুন কার্টে প্রোডাক্টের Quantity **1 থেকে 10** পর্যন্ত অনুমোদিত:
- **Invalid Partition 1 (Too Low):** \`<= 0\` (যেমন \`0\` বা \`-2\`) → Error দেখাবে।
- **Valid Partition:** \`1 থেকে 10\` (যেমন \`5\`) → কার্টে যোগ হবে।
- **Invalid Partition 2 (Too High):** \`>= 11\` (যেমন \`15\`) → Error দেখাবে।

> **মনে রাখুন:** EP দিয়ে আপনি **৩টি** টেস্ট কেসেই ১ থেকে ১০-এর পুরো লজিক কভার করতে পারছেন—প্রতিটি সংখ্যা (১, ২, ৩... ১০) টেস্ট করার দরকার নেই!`,
    mcq_question:
      "একটি অনলাইন ফর্মে বয়স (Age) ১৮ থেকে ৬০ বছর পর্যন্ত গ্রহণযোগ্য। Equivalence Partitioning অনুযায়ী সর্বনিম্ন কয়টি Valid ও Invalid Partition তৈরি হবে?",
    mcq_options: [
      "১টি Valid, ১টি Invalid (মোট ২টি)",
      "১টি Valid (18-60), ২টি Invalid (<18 এবং >60) — মোট ৩টি",
      "২টি Valid, ২টি Invalid (মোট ৪টি)",
      "৪৩টি আলাদা Partition",
    ],
    mcq_correct_index: 1,
    mcq_explanation:
      "সঠিক উত্তর: ১টি Valid (18–60) এবং ২টি Invalid (<18 ও >60), অর্থাৎ মোট ৩টি Partition। প্রতিটি থেকে ১টি করে টেস্ট ডেটা (যেমন 15, 30, 65) নিলেই হবে।",
    practical_prompt:
      "একটি পাসওয়ার্ড ফিল্ডের নিয়ম হলো: পাসওয়ার্ডের দৈর্ঘ্য কমপক্ষে ৮ এবং সর্বোচ্চ ২০ অক্ষর (8–20 characters) হতে হবে। Equivalence Partitioning ব্যবহার করে এর Valid এবং Invalid Partition-গুলো লিখুন এবং প্রতিটি Partition থেকে ১টি করে উদাহরণ দিন।",
    evaluation_rubric:
      "Must identify 3 partitions: Invalid (<8 chars, e.g. 5 chars), Valid (8-20 chars, e.g. 12 chars), Invalid (>20 chars, e.g. 25 chars). Bonus for mentioning empty/null or special char rules.",
    is_pro: false,
    xp_reward: 50,
  },
  {
    day_number: 4,
    title: "Boundary Value Analysis (BVA)",
    subtitle:
      "সীমান্তের Off-by-one (< vs <=) বাগ ধরার সবচেয়ে শক্তিশালী ৬-পয়েন্ট ফর্মুলা।",
    category: "Test Design",
    lesson_content: `### Boundary Value Analysis (BVA) কেন জরুরি?
ডেভেলপাররা সবচেয়ে বেশি ভুল করে \`<\` বনাম \`<=\` অথবা \`>\` বনাম \`>=\` লেখার সময় (যাকে **Off-by-one Bug** বলে)। আর এই বাগগুলো শুধু **সীমান্তে (Boundary)** ধরা পড়ে।

### 6-Point BVA ফর্মুলা (Min থেকে Max)
যদি Valid রেঞ্জ হয় **Min থেকে Max** (যেমন \`1 থেকে 10\`):
1. **Min - 1** (\`0\`) → Invalid
2. **Min** (\`1\`) → Valid
3. **Min + 1** (\`2\`) → Valid
4. **Max - 1** (\`9\`) → Valid
5. **Max** (\`10\`) → Valid
6. **Max + 1** (\`11\`) → Invalid

> **বাস্তব উদাহরণ:** ShopKori-তে \`SAVE10\` কুপন **৳১,০০০ বা তার বেশি** অর্ডারে কাজ করে। এখানে Boundary হলো: \`999\` (Invalid), \`1000\` (Valid), \`1001\` (Valid)।`,
    mcq_question:
      "একটি ডিসকাউন্ট কুপন ন্যূনতম ৳৫০০ থেকে সর্বোচ্চ ৳২,০০০ অর্ডারে প্রযোজ্য। 6-Point BVA অনুযায়ী টেস্ট করার জন্য সঠিক Boundary সেট কোনটি?",
    mcq_options: [
      "499, 500, 501 এবং 1999, 2000, 2001",
      "0, 500, 1000, 2000",
      "490, 500, 2000, 2010",
      "500, 1250, 2000",
    ],
    mcq_correct_index: 0,
    mcq_explanation:
      "সঠিক উত্তর: 499, 500, 501 (Min-1, Min, Min+1) এবং 1999, 2000, 2001 (Max-1, Max, Max+1)। এতে >= এবং <= সীমান্তের সব বাগ ধরা পড়ে।",
    practical_prompt:
      "একটি ব্যাংক ট্রান্সফার ফিচারে দৈনিক সর্বনিম্ন ৳১০০ এবং সর্বোচ্চ ৳২৫,০০০ পাঠানো যায়। 6-Point BVA ফর্মুলা ব্যবহার করে ৬টি টেস্ট ভ্যালু এবং প্রতিটির Expected Result লিখুন।",
    evaluation_rubric:
      "Must list the exact 6 boundary values: 99 (Invalid/Rejected), 100 (Valid), 101 (Valid), 24999 (Valid), 25000 (Valid), 25001 (Invalid/Rejected) with clear Expected Results.",
    is_pro: false,
    xp_reward: 50,
  },
  {
    day_number: 5,
    title: "Decision Table Testing",
    subtitle:
      "একাধিক শর্ত (Conditions) ও আউটপুটের (Actions) কম্বিনেশন টেস্ট করার নিয়ম।",
    category: "Test Design",
    lesson_content: `### Decision Table কখন ব্যবহার করবেন?
যখন কোনো ফিচারে **একাধিক শর্ত (Multiple Conditions)** একসাথে কাজ করে, তখন Decision Table ব্যবহার করলে কোনো কম্বিনেশন বাদ পড়ে না।

### ShopKori ডেলিভারি চার্জ উদাহরণ:
- **Condition 1:** অর্ডার কি ৳২,০০০+ ? (True / False)
- **Condition 2:** লোকেশন কি ঢাকা? (True / False)

| Rule | Order >= ৳2000? | Location = Dhaka? | Expected Delivery Fee |
| :--- | :--- | :--- | :--- |
| **R1** | True | True | **Free (৳0)** |
| **R2** | True | False | **Free (৳0)** |
| **R3** | False | True | **৳60** |
| **R4** | False | False | **৳120** |

> **সূত্র:** ২টি Boolean শর্ত থাকলে $2^2 = 4$টি কম্বিনেশন (Rule) টেস্ট করতে হবে।`,
    mcq_question:
      "একটি লগইন ফিচারে ৩টি শর্ত আছে: (১) Valid Email, (২) Valid Password, (৩) Account Active। সব শর্তের কম্বিনেশন কভার করতে পূর্ণ Decision Table-এ সর্বোচ্চ কয়টি Rule থাকবে?",
    mcq_options: ["৩টি", "৬টি", "৮টি", "৯টি"],
    mcq_correct_index: 2,
    mcq_explanation:
      "সঠিক উত্তর: ৮টি। প্রতিটি শর্তের ২টি অবস্থা (True/False) থাকলে মোট কম্বিনেশন = 2^3 = 8টি Rule।",
    practical_prompt:
      "একটি কুপন সিস্টেমের নিয়ম: (১) ইউজার Logged In হতে হবে এবং (২) Cart Total >= ৳1000 হতে হবে—তবেই 'SAVE10' কুপন কাজ করবে। এই ২টি শর্ত দিয়ে ৪টি Rule-এর একটি Decision Table (বা Rule List) ও Expected Output লিখুন।",
    evaluation_rubric:
      "Must cover all 4 combinations: (LoggedIn=T, Total>=1000=T -> Coupon Applied), (T, F -> Min order error), (F, T -> Login required), (F, F -> Login required / Rejected).",
    is_pro: false,
    xp_reward: 50,
  },
  {
    day_number: 6,
    title: "Chrome DevTools: Network & Console Forensics",
    subtitle:
      "শুধু স্ক্রিনে দেখে নয়—Console Error, Network Payload ও Status Code দেখে আসল বাগ ধরা।",
    category: "Web & DevTools",
    lesson_content: `### প্রফেশনাল QA কীভাবে DevTools ব্যবহার করে?
একজন জুনিয়র টেস্টার শুধু UI দেখে, কিন্তু সিনিয়র QA সবসময় \`F12\` (Chrome DevTools) খোলা রেখে টেস্ট করে:
1. **Console Tab:** কোনো বাটনে ক্লিক করলে লাল রঙের \`Uncaught TypeError\` বা \`500\` এরর আসছে কি না। (UI-তে কিছু না দেখালেও Console-এ বাগ লুকিয়ে থাকতে পারে!)
2. **Network Tab (Fetch/XHR):**
   - **Status Code:** রিকোয়েস্ট \`200/201\` নাকি \`400/401/500\` দিচ্ছে?
   - **Payload vs Preview:** ফর্ম থেকে সঠিক ডেটা যাচ্ছে কি না, আর সার্ভার থেকে সঠিক রেসপন্স আসছে কি না।
   - **Slow 3G Throttling:** স্লো নেটওয়ার্কে বাটন ডাবল-ক্লিক করলে ডাবল অর্ডার তৈরি হয় কি না!

> **প্রো টিপস:** বাগ রিপোর্টে সবসময় Console Error-এর স্ক্রিনশট বা Network Response যোগ করলে ডেভেলপার ৫ মিনিটেই বাগ ফিক্স করতে পারে।`,
    mcq_question:
      "আপনি একটি 'Save Profile' বাটনে ক্লিক করলেন। স্ক্রিনে কোনো Error মেসেজ দেখাল না, কিন্তু ডেটা সেভও হলো না। DevTools-এর কোন ট্যাবে গিয়ে সবার আগে আসল কারণ খুঁজবেন?",
    mcq_options: [
      "Elements Tab",
      "Network (Fetch/XHR) এবং Console Tab",
      "Lighthouse Tab",
      "Memory Tab",
    ],
    mcq_correct_index: 1,
    mcq_explanation:
      "সঠিক উত্তর: Network (Fetch/XHR) এবং Console Tab। Network ট্যাবে API Failed (4xx/5xx) এবং Console ট্যাবে JavaScript Exception সাথে সাথে ধরা পড়ে।",
    practical_prompt:
      "ধরুন স্লো ইন্টারনেটে (Slow 3G) 'Place Order' বাটনে ২ বার ক্লিক করার কারণে ২টা ডুপ্লিকেট অর্ডার তৈরি হয়ে গেল। আপনি DevTools ব্যবহার করে কীভাবে এটি প্রমাণ করবেন এবং বাগ রিপোর্টে কী কী তথ্য (Evidence) দেবেন?",
    evaluation_rubric:
      "Must mention Network tab showing two identical POST requests, throttling to Slow 3G, checking Status Code / Payload, and suggesting button disable/loading state + idempotency in expected behavior.",
    is_pro: true,
    xp_reward: 50,
  },
  {
    day_number: 7,
    title: "API Testing & HTTP Status Codes",
    subtitle:
      "Postman / REST API টেস্টিংয়ের ১০টি অপরিহার্য স্ট্যাটাস কোড ও পজিটিভ-নেগেটিভ অ্যাসারশন।",
    category: "API Testing",
    lesson_content: `### API টেস্টারের মুখস্থ থাকা দরকার যে Status Code-গুলো:
- **200 OK:** সফল GET/PUT রিকোয়েস্ট।
- **201 Created:** নতুন ডেটা (যেমন Order বা User) সফলভাবে তৈরি হলে।
- **400 Bad Request:** ভুল ফরম্যাট বা মিসিং ফিল্ড পাঠালে।
- **401 Unauthorized:** লগইন টোকেন (JWT) ছাড়া বা ভুল পাসওয়ার্ড দিলে।
- **403 Forbidden:** লগইন করা আছে, কিন্তু অন্য ইউজারের ডেটা (IDOR) অ্যাক্সেস করার চেষ্টা করলে!
- **404 Not Found:** রিসোর্স খুঁজে না পেলে।
- **422 Unprocessable Entity:** ভ্যালিডেশন ফেইল (যেমন \`qty: -1\`)।
- **429 Too Many Requests:** Rate Limiting (অতিরিক্ত রিকোয়েস্ট) ট্রিগার হলে।
- **500 Internal Server Error:** সার্ভার ক্র্যাশ বা আনহ্যান্ডেলড বাগ (সবসময় High/Critical Bug!)।`,
    mcq_question:
      "একজন সাধারণ ইউজার নিজের অ্যাকাউন্টে লগইন করে API-তে `/api/orders/999` (অন্য একজন ক্রেতার অর্ডার) দেখার চেষ্টা করল এবং সার্ভার ডেটা দেখিয়ে দিল! এটি কোন ধরনের সিকিউরিটি বাগ এবং সঠিক Status Code কী হওয়া উচিত ছিল?",
    mcq_options: [
      "SQL Injection — 500 Internal Server Error",
      "IDOR (Broken Access Control) — 403 Forbidden",
      "XSS — 400 Bad Request",
      "Rate Limit Bypass — 429 Too Many Requests",
    ],
    mcq_correct_index: 1,
    mcq_explanation:
      "সঠিক উত্তর: IDOR (Broken Access Control) এবং সার্ভারের উচিত ছিল 403 Forbidden (বা 404) রিটার্ন করা।",
    practical_prompt:
      "POST /api/cart এন্ডপয়েন্টে { productId: 1, qty: 15 } পাঠালে (যেখানে সর্বোচ্চ অনুমোদিত qty হলো 10) সার্ভার 201 Created দিয়ে কার্টে যোগ করে দিচ্ছে। এটি কোন ধরনের বাগ? সঠিক HTTP Status Code এবং ২টি Postman Assertion কী হওয়া উচিত লিখুন।",
    evaluation_rubric:
      "Must identify this as a Boundary/Input Validation bug (qty > 10), state expected status 400 or 422 (instead of 201), and write 2 clear assertions (status code check + error message/json check).",
    is_pro: true,
    xp_reward: 50,
  },
];

