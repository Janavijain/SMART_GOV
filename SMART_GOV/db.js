/* =============================================
   SmartGov — db.js  (Mock Backend / Data Store)
   Simulates server-side data & eligibility engine
   ============================================= */

var DB = {};

// ─── SCHEMES DATABASE ─────────────────────────────────────────────────────────
DB.schemes = [
  {
    id: 'NSP001',
    name: 'National Scholarship Portal — Central Sector',
    category: 'scholarship',
    ministry: 'Ministry of Education',
    benefit: '₹10,000 – ₹20,000 per year',
    deadline: '2025-10-31',
    description: 'Merit-based scholarship for students who have passed Class 12 with 80%+ marks and whose family income is below ₹8 lakh per annum.',
    eligibility: { maxIncome: 800000, minAge: 17, maxAge: 25, education: ['12th','graduate'], gender: 'all', category: 'all', employStatus: ['student'] },
    tags: ['education','scholarship','merit','12th'],
    applyLink: 'https://scholarships.gov.in',
    documents: ['Marksheet','Income Certificate','Aadhaar','Bank Passbook'],
    weight: { income:0.25, age:0.20, education:0.20, category:0.15, gender:0.10, location:0.10 }
  },
  {
    id: 'PMK001',
    name: 'PM-KISAN Samman Nidhi Yojana',
    category: 'welfare',
    ministry: 'Ministry of Agriculture',
    benefit: '₹6,000 per year (3 instalments)',
    deadline: 'Ongoing',
    description: 'Direct income support of ₹6000 per year in three equal installments to all land holding farmer families across the country.',
    eligibility: { maxIncome: 200000, minAge: 18, maxAge: 80, education: 'all', gender: 'all', category: 'all', employStatus: ['selfemployed'] },
    tags: ['farmer','agriculture','welfare','income support'],
    applyLink: 'https://pmkisan.gov.in',
    documents: ['Aadhaar','Land Records','Bank Passbook'],
    weight: { income:0.30, age:0.15, education:0.05, category:0.10, gender:0.10, location:0.15 }
  },
  {
    id: 'PMAY001',
    name: 'PM Awas Yojana — Urban',
    category: 'welfare',
    ministry: 'Ministry of Housing',
    benefit: 'Subsidy up to ₹2.67 lakh on home loan',
    deadline: '2025-12-31',
    description: 'Credit linked subsidy scheme for EWS/LIG/MIG beneficiaries for construction, purchase or enhancement of house.',
    eligibility: { maxIncome: 1800000, minAge: 21, maxAge: 70, education: 'all', gender: 'all', category: ['ews','sc','st','obc'], employStatus: 'all', extras: ['bpl'] },
    tags: ['housing','home','loan','subsidy','urban'],
    applyLink: 'https://pmaymis.gov.in',
    documents: ['Aadhaar','Income Proof','Property Documents','Bank Statement'],
    weight: { income:0.30, age:0.10, education:0.05, category:0.25, gender:0.05, location:0.10 }
  },
  {
    id: 'NCS001',
    name: 'National Career Service — Job Fair Recruitment',
    category: 'job',
    ministry: 'Ministry of Labour & Employment',
    benefit: '₹18,000 – ₹55,000 per month',
    deadline: '2025-09-30',
    description: 'Central government job openings across multiple departments for graduates and diploma holders through NCS portal.',
    eligibility: { maxIncome: 'all', minAge: 18, maxAge: 35, education: ['graduate','postgraduate','12th'], gender: 'all', category: 'all', employStatus: ['unemployed','student'] },
    tags: ['job','employment','government','central','NCS'],
    applyLink: 'https://www.ncs.gov.in',
    documents: ['Resume','Education Certificates','Aadhaar','Photograph'],
    weight: { income:0.05, age:0.30, education:0.30, category:0.10, gender:0.05, location:0.10 }
  },
  {
    id: 'PMVY001',
    name: 'PM Vishwakarma Yojana',
    category: 'skill',
    ministry: 'Ministry of Skill Development',
    benefit: 'Free training + ₹500/day stipend + ₹3 lakh collateral-free loan',
    deadline: 'Ongoing',
    description: 'Skill and livelihood support program for traditional artisans and craftspeople. Covers 18 trades including carpenter, blacksmith, potter.',
    eligibility: { maxIncome: 500000, minAge: 18, maxAge: 60, education: 'all', gender: 'all', category: 'all', employStatus: ['selfemployed','unemployed'] },
    tags: ['artisan','skill','training','craft','loan'],
    applyLink: 'https://pmvishwakarma.gov.in',
    documents: ['Aadhaar','Income Certificate','Trade Proof'],
    weight: { income:0.20, age:0.20, education:0.10, category:0.10, gender:0.05, location:0.10 }
  },
  {
    id: 'PMSYM001',
    name: 'PM Scholarship Scheme for Central Armed Police Forces',
    category: 'scholarship',
    ministry: 'Ministry of Home Affairs',
    benefit: '₹2,500/month (boys) · ₹3,000/month (girls)',
    deadline: '2025-11-15',
    description: 'Scholarship for wards and widows of CAPF, AR, RPF/RPSF personnel who have been killed/disabled in action.',
    eligibility: { maxIncome: 600000, minAge: 17, maxAge: 25, education: ['12th','graduate'], gender: 'all', category: 'all', employStatus: ['student'], extras: ['exserviceman'] },
    tags: ['scholarship','defence','ward','CAPF','armed forces'],
    applyLink: 'https://ksb.gov.in',
    documents: ['Aadhaar','Service Certificate','Marksheet','Bank Account'],
    weight: { income:0.20, age:0.20, education:0.25, category:0.05, gender:0.05, location:0.05 }
  },
  {
    id: 'MUDRA001',
    name: 'PM MUDRA Yojana — Shishu Loan',
    category: 'welfare',
    ministry: 'Ministry of Finance',
    benefit: 'Loans up to ₹50,000 without collateral',
    deadline: 'Ongoing',
    description: 'Micro-credit facility for non-corporate, non-farm small/micro enterprises for income generating activities.',
    eligibility: { maxIncome: 300000, minAge: 18, maxAge: 65, education: 'all', gender: 'all', category: 'all', employStatus: ['selfemployed','unemployed'] },
    tags: ['loan','business','startup','micro','finance'],
    applyLink: 'https://mudra.org.in',
    documents: ['Aadhaar','PAN','Business Plan','Bank Statement'],
    weight: { income:0.25, age:0.15, education:0.10, category:0.10, gender:0.05, location:0.10 }
  },
  {
    id: 'PMJDY001',
    name: 'PM Jan Dhan Yojana',
    category: 'welfare',
    ministry: 'Ministry of Finance',
    benefit: 'Zero-balance account + ₹2 lakh accidental insurance + ₹10,000 overdraft',
    deadline: 'Ongoing',
    description: 'Financial inclusion program ensuring access to banking, savings, remittance, credit, insurance and pension to weaker sections.',
    eligibility: { maxIncome: 'all', minAge: 10, maxAge: 100, education: 'all', gender: 'all', category: 'all', employStatus: 'all' },
    tags: ['banking','account','insurance','finance','inclusion'],
    applyLink: 'https://pmjdy.gov.in',
    documents: ['Aadhaar','Address Proof','Photograph'],
    weight: { income:0.10, age:0.10, education:0.05, category:0.05, gender:0.05, location:0.05 }
  },
  {
    id: 'SKILL001',
    name: 'Pradhan Mantri Kaushal Vikas Yojana 4.0',
    category: 'skill',
    ministry: 'Ministry of Skill Development',
    benefit: 'Free certification training + ₹8,000 placement assistance',
    deadline: '2026-03-31',
    description: 'Short-term skill training for youth in industry-relevant areas like IT, healthcare, retail, construction and more. Free of cost.',
    eligibility: { maxIncome: 500000, minAge: 15, maxAge: 45, education: 'all', gender: 'all', category: 'all', employStatus: ['unemployed','student'] },
    tags: ['skill','training','youth','PMKVY','certification'],
    applyLink: 'https://www.pmkvyofficial.org',
    documents: ['Aadhaar','10th Certificate','Photograph'],
    weight: { income:0.15, age:0.25, education:0.15, category:0.10, gender:0.05, location:0.10 }
  },
  {
    id: 'BBBP001',
    name: 'Beti Bachao Beti Padhao — Sukanya Samriddhi',
    category: 'scholarship',
    ministry: 'Ministry of Women and Child Development',
    benefit: 'Up to 7.6% interest p.a. + tax benefits',
    deadline: 'Ongoing',
    description: 'Savings scheme for girl child below 10 years providing financial security and encouraging girl education.',
    eligibility: { maxIncome: 'all', minAge: 0, maxAge: 10, education: 'all', gender: 'female', category: 'all', employStatus: 'all' },
    tags: ['girl','women','education','savings','child'],
    applyLink: 'https://www.india.gov.in/sukanya-samriddhi-yojana',
    documents: ['Birth Certificate','Parent Aadhaar','Photograph'],
    weight: { income:0.05, age:0.30, education:0.05, category:0.05, gender:0.40, location:0.05 }
  }
];

// ─── ELIGIBILITY ENGINE ───────────────────────────────────────────────────────
DB.checkEligibility = function(userProfile) {
  var results = [];
  DB.schemes.forEach(function(scheme) {
    var score = 0;
    var totalWeight = 0;
    var breakdown = [];

    var e = scheme.eligibility;

    // Age check
    if (userProfile.age) {
      totalWeight += 0.20;
      var ageMin = e.minAge || 0;
      var ageMax = e.maxAge || 100;
      if (userProfile.age >= ageMin && userProfile.age <= ageMax) {
        score += 0.20;
        breakdown.push({ criterion: 'Age', status: 'met', detail: 'Age ' + userProfile.age + ' within ' + ageMin + '-' + ageMax });
      } else {
        breakdown.push({ criterion: 'Age', status: 'not_met', detail: 'Age ' + userProfile.age + ' outside ' + ageMin + '-' + ageMax });
      }
    }

    // Income check
    if (userProfile.income !== undefined && e.maxIncome !== 'all') {
      totalWeight += 0.25;
      if (userProfile.income <= e.maxIncome) {
        score += 0.25;
        breakdown.push({ criterion: 'Income', status: 'met', detail: '₹' + userProfile.income.toLocaleString() + ' ≤ ₹' + e.maxIncome.toLocaleString() });
      } else {
        breakdown.push({ criterion: 'Income', status: 'not_met', detail: '₹' + userProfile.income.toLocaleString() + ' exceeds limit of ₹' + e.maxIncome.toLocaleString() });
      }
    } else if (e.maxIncome === 'all') {
      totalWeight += 0.25;
      score += 0.25;
      breakdown.push({ criterion: 'Income', status: 'met', detail: 'No income restriction' });
    }

    // Education check
    if (userProfile.education && e.education !== 'all') {
      totalWeight += 0.20;
      if (Array.isArray(e.education) && e.education.indexOf(userProfile.education) > -1) {
        score += 0.20;
        breakdown.push({ criterion: 'Education', status: 'met', detail: userProfile.education + ' qualifies' });
      } else if (!Array.isArray(e.education)) {
        score += 0.20;
        breakdown.push({ criterion: 'Education', status: 'met', detail: 'Education criteria met' });
      } else {
        breakdown.push({ criterion: 'Education', status: 'not_met', detail: userProfile.education + ' not in required list' });
      }
    } else {
      totalWeight += 0.20;
      score += 0.20;
      breakdown.push({ criterion: 'Education', status: 'met', detail: 'No education restriction' });
    }

    // Category check
    if (userProfile.category && e.category !== 'all') {
      totalWeight += 0.15;
      if (Array.isArray(e.category) && e.category.indexOf(userProfile.category) > -1) {
        score += 0.15;
        breakdown.push({ criterion: 'Category', status: 'met', detail: userProfile.category.toUpperCase() + ' qualifies' });
      } else {
        breakdown.push({ criterion: 'Category', status: 'partial', detail: 'Category preference exists; check details' });
        score += 0.08;
      }
    } else {
      totalWeight += 0.15;
      score += 0.15;
      breakdown.push({ criterion: 'Category', status: 'met', detail: 'Open to all categories' });
    }

    // Gender check
    if (userProfile.gender && e.gender !== 'all') {
      totalWeight += 0.10;
      if (e.gender === userProfile.gender) {
        score += 0.10;
        breakdown.push({ criterion: 'Gender', status: 'met', detail: 'Gender criteria met' });
      } else {
        breakdown.push({ criterion: 'Gender', status: 'not_met', detail: 'Scheme is for ' + e.gender + ' only' });
      }
    } else {
      totalWeight += 0.10;
      score += 0.10;
      breakdown.push({ criterion: 'Gender', status: 'met', detail: 'Open to all genders' });
    }

    // Employment check
    if (userProfile.employ && e.employStatus !== 'all') {
      totalWeight += 0.10;
      if (Array.isArray(e.employStatus) && e.employStatus.indexOf(userProfile.employ) > -1) {
        score += 0.10;
        breakdown.push({ criterion: 'Employment', status: 'met', detail: userProfile.employ + ' status qualifies' });
      } else if (!Array.isArray(e.employStatus)) {
        score += 0.10;
        breakdown.push({ criterion: 'Employment', status: 'met', detail: 'Employment criteria met' });
      } else {
        breakdown.push({ criterion: 'Employment', status: 'not_met', detail: userProfile.employ + ' not in required list' });
      }
    } else {
      totalWeight += 0.10;
      score += 0.10;
      breakdown.push({ criterion: 'Employment', status: 'met', detail: 'No employment restriction' });
    }

    var finalScore = totalWeight > 0 ? score / totalWeight : 0;
    var status = finalScore >= 1.0 ? 'eligible' : finalScore >= 0.70 ? 'partial' : 'not_eligible';

    if (status !== 'not_eligible') {
      results.push({ scheme: scheme, score: finalScore, status: status, breakdown: breakdown });
    }
  });

  // Sort by score descending
  results.sort(function(a, b) { return b.score - a.score; });
  return results;
};

// ─── CHAT RESPONSES ───────────────────────────────────────────────────────────
DB.chatResponses = [
  {
    triggers: ['scholarship', 'study', 'education', 'student', 'college', 'स्कॉलरशिप', 'शिक्षा'],
    response: "Based on our database, here are some top **scholarships** available:\n\n📚 **National Scholarship Portal** — Merit-based, up to ₹20,000/yr for students with 80%+\n📚 **PM Scholarship for CAPF** — ₹36,000/yr for wards of defence personnel\n📚 **Central Sector Scholarship** — For Class 12 toppers from state boards\n\nWould you like me to check your eligibility for any of these?"
  },
  {
    triggers: ['pm-kisan', 'kisan', 'farmer', 'farming', 'agriculture', 'किसान', 'खेती'],
    response: "**PM-KISAN Samman Nidhi** is a great scheme for farmers! Here's a quick overview:\n\n🌾 **Benefit**: ₹6,000 per year in 3 instalments (₹2,000 each)\n📋 **Eligibility**: Land-holding farmers, family income below ₹2 lakh\n📄 **Documents**: Aadhaar, Land records, Bank passbook\n\nYou can register at [pmkisan.gov.in](https://pmkisan.gov.in) or visit your nearest CSC centre."
  },
  {
    triggers: ['job', 'employment', 'work', 'vacancy', 'recruitment', 'नौकरी', 'रोजगार'],
    response: "Here are the top **government job opportunities** right now:\n\n💼 **NCS Job Fair** — Multiple departments, 18–35 years, Graduate/Diploma\n💼 **IBPS Bank Recruitment** — Clerk & PO posts, open applications\n💼 **SSC CGL 2025** — Group B & C posts, graduates eligible\n\nVisit **ncs.gov.in** or use our Browse Schemes section for a filtered list. Want me to match jobs to your profile?"
  },
  {
    triggers: ['document', 'required', 'apply', 'application', 'कागजात', 'दस्तावेज'],
    response: "Most government schemes require these **common documents**:\n\n📄 Aadhaar Card (mandatory for most)\n📄 Income Certificate from Tehsildar\n📄 Caste/Category Certificate (if applicable)\n📄 Bank Account Passbook (linked to Aadhaar)\n📄 Recent Passport-size Photographs\n📄 Education/Marksheets\n\nScheme-specific documents vary. Which scheme are you applying for?"
  },
  {
    triggers: ['women', 'girl', 'female', 'mahila', 'beti', 'महिला', 'बेटी'],
    response: "Here are key **welfare schemes for women**:\n\n👩 **Sukanya Samriddhi Yojana** — For girl child below 10 years, 7.6% interest\n👩 **PM Matru Vandana Yojana** — ₹5,000 for first child, pregnant women\n👩 **Mahila Shakti Kendra** — Skill training and support for rural women\n👩 **Stand Up India** — Loans ₹10L–₹1 Cr for women entrepreneurs\n\nWould you like eligibility details for any of these?"
  },
  {
    triggers: ['skill', 'training', 'course', 'pmkvy', 'vocational', 'कौशल', 'प्रशिक्षण'],
    response: "**Skill Development** options available for you:\n\n🛠 **PMKVY 4.0** — Free short-term courses, ₹8,000 placement support, ages 15–45\n🛠 **PM Vishwakarma** — For artisans & craftspeople, ₹500/day stipend + ₹3L loan\n🛠 **DDU-GKY** — Rural youth skill training with job guarantee\n\nAll these are **completely free**. Certificates are industry-recognized."
  },
  {
    triggers: ['welfare', 'bpl', 'poverty', 'ration', 'food', 'housing', 'house', 'घर', 'राशन'],
    response: "Here are key **welfare schemes**:\n\n🏠 **PM Awas Yojana** — Housing subsidy up to ₹2.67L for EWS/LIG/MIG\n🍚 **PM Garib Kalyan Anna Yojana** — Free foodgrain for BPL families\n💊 **Ayushman Bharat** — Health cover ₹5 lakh/family/year\n💰 **PM Jan Dhan Yojana** — Free bank account + ₹2L insurance\n\nWhich of these would you like more details about?"
  },
  {
    triggers: ['hello', 'hi', 'help', 'start', 'namaste', 'नमस्ते', 'हेल्लो'],
    response: "Hello! 👋 Welcome to SmartGov AI Assistant!\n\nI can help you with:\n- 🎓 Finding scholarships\n- 💼 Government job openings\n- 🏠 Welfare & housing schemes\n- 🛠 Skill development programs\n- 📄 Required documents\n- ✅ Eligibility checks\n\nJust ask me anything in English, हिंदी, or मराठी!"
  }
];

DB.getChatResponse = function(msg) {
  var lower = msg.toLowerCase();
  for (var i = 0; i < DB.chatResponses.length; i++) {
    var r = DB.chatResponses[i];
    for (var j = 0; j < r.triggers.length; j++) {
      if (lower.indexOf(r.triggers[j]) > -1) {
        return r.response;
      }
    }
  }
  return "Thank you for your query! I'm searching our database for **\"" + msg + "\"**.\n\nFor the most accurate information, I recommend:\n1. Use the **Eligibility Check** page with your profile\n2. Browse our **Schemes** section with filters\n3. Visit **myScheme.gov.in** for the official database\n\nCan you give me more details about what you're looking for?";
};

// ─── USERS (localStorage) ────────────────────────────────────────────────────
DB.getUsers  = function() { return JSON.parse(localStorage.getItem('sg_users') || '[]'); };
DB.saveUsers = function(u) { localStorage.setItem('sg_users', JSON.stringify(u)); };
DB.getSession = function() { return JSON.parse(localStorage.getItem('sg_session') || 'null'); };
DB.setSession = function(u) { localStorage.setItem('sg_session', JSON.stringify(u)); };

DB.getSaved = function() { return JSON.parse(localStorage.getItem('sg_saved') || '[]'); };
DB.toggleSaved = function(id) {
  var saved = DB.getSaved();
  var idx = saved.indexOf(id);
  if (idx > -1) saved.splice(idx, 1); else saved.push(id);
  localStorage.setItem('sg_saved', JSON.stringify(saved));
  return saved.indexOf(id) > -1;
};

DB.getLastResults = function() { return JSON.parse(localStorage.getItem('sg_results') || '[]'); };
DB.saveResults = function(r) { localStorage.setItem('sg_results', JSON.stringify(r)); };