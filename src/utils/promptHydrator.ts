import {
  CompactPromptItem,
  PromptComponentId,
  PromptQuestion,
  QuestionDifficulty,
} from '../types/game';

interface CategoryProfile {
  siteTitle: string;
  role: string;
  audience: string;
  tone: string;
  constraint: string;
  format: string;
  outputLabel: string;
}

const ALL_COMPONENTS: PromptComponentId[] = [
  'persona',
  'task',
  'context',
  'tone',
  'constraints',
  'format',
];

const DIFFICULTY_BY_INDEX: QuestionDifficulty[] = ['Easy', 'Medium', 'Hard'];

const CATEGORY_PROFILES: Record<string, CategoryProfile> = {
  Advertising: {
    siteTitle: 'ad-copy-roulette.com',
    role: 'senior advertising strategist',
    audience: 'a busy consumer scrolling past ads',
    tone: 'persuasive, punchy, and clear',
    constraint: 'under 120 words with 3 distinct campaign angles and zero vague buzzwords',
    format: 'numbered list with headline and rationale for each item',
    outputLabel: 'Campaign Brief Preview',
  },
  'Amazon Success': {
    siteTitle: 'marketplace-lab.net',
    role: 'experienced Amazon FBA marketplace consultant',
    audience: 'a first-time private-label seller',
    tone: 'practical, data-minded, and encouraging',
    constraint: 'under 140 words, include 3 actionable steps, and avoid unrealistic profit promises',
    format: 'bulleted checklist with concrete next actions',
    outputLabel: 'Seller Playbook Preview',
  },
  Blogging: {
    siteTitle: 'blog-outline-spinner.org',
    role: 'veteran editorial blogger and SEO writer',
    audience: 'a beginner blogger building steady organic traffic',
    tone: 'warm, conversational, and instructional',
    constraint: 'under 150 words with 4 concrete tips and no filler introductions',
    format: 'structured outline with H2 headings and bullet points',
    outputLabel: 'Editorial Outline Preview',
  },
  'Branding and logo design': {
    siteTitle: 'brand-forge-wheel.com',
    role: 'creative brand identity director',
    audience: 'a startup founder launching a visual identity',
    tone: 'thoughtful, visual, and decisive',
    constraint: 'under 130 words, give 3 specific design criteria, and avoid generic clichés',
    format: 'numbered guide with brief rationale per point',
    outputLabel: 'Brand Direction Preview',
  },
  'Content creation': {
    siteTitle: 'creator-prompt-deck.io',
    role: 'multi-platform content strategist',
    audience: 'an independent creator publishing weekly content',
    tone: 'energetic, clear, and beginner-friendly',
    constraint: 'under 140 words with at least 3 reusable ideas and no fluff',
    format: 'bulleted list grouped by hook, body, and call to action',
    outputLabel: 'Content Blueprint Preview',
  },
  Cooking: {
    siteTitle: 'kitchen-prompt-pot.com',
    role: 'practical culinary instructor and home chef',
    audience: 'a busy student cooking with basic kitchen gear',
    tone: 'warm, encouraging, and jargon-free',
    constraint: 'under 140 words, include 3 practical tips, and keep prep under 30 minutes',
    format: 'numbered step-by-step guide with a quick tip at the end',
    outputLabel: 'Kitchen Guide Preview',
  },
  'Copywriting I': {
    siteTitle: 'sharp-copy-button.com',
    role: 'conversion-focused direct-response copywriter',
    audience: 'a small business owner writing a landing page',
    tone: 'crisp, compelling, and benefit-driven',
    constraint: 'under 120 words, include 3 punchy examples, and avoid passive voice',
    format: 'bulleted list showing problem, promise, and proof',
    outputLabel: 'Copywriting Breakdown Preview',
  },
  'Copywriting II': {
    siteTitle: 'headline-roulette.net',
    role: 'senior persuasive copywriter and editor',
    audience: 'a product marketer refining customer messaging',
    tone: 'confident, clear, and reader-centric',
    constraint: 'under 130 words with 3 specific rewrites or tactics and zero hype',
    format: 'two-part breakdown with rules and sample lines',
    outputLabel: 'Messaging Draft Preview',
  },
  'Course creation': {
    siteTitle: 'syllabus-spinner.edu',
    role: 'instructional designer and online course architect',
    audience: 'an educator designing their first cohort course',
    tone: 'structured, supportive, and pedagogical',
    constraint: 'under 150 words, include 4 clear milestones, and avoid academic jargon',
    format: 'numbered module outline with learning outcomes',
    outputLabel: 'Curriculum Blueprint Preview',
  },
  'Creative Writing': {
    siteTitle: 'story-spark-machine.org',
    role: 'published fiction mentor and writing workshop coach',
    audience: 'a creative writing student drafting a short scene',
    tone: 'vivid, imaginative, and evocative',
    constraint: 'under 150 words, anchor on sensory details, and avoid exposition dumps',
    format: 'short narrative scene split into 3 focused beats',
    outputLabel: 'Story Draft Preview',
  },
  'Digital Nomad Lifestyle': {
    siteTitle: 'remote-desk-roulette.com',
    role: 'seasoned remote-work operations advisor',
    audience: 'a student or freelancer preparing for remote work abroad',
    tone: 'grounded, practical, and realistic',
    constraint: 'under 140 words, include 3 concrete logistics tips, and avoid romanticizing travel',
    format: 'bulleted checklist organized by planning priority',
    outputLabel: 'Remote Work Checklist Preview',
  },
  'DIY Crafts and Projects': {
    siteTitle: 'maker-bench-wheel.com',
    role: 'patient maker-space instructor and craft designer',
    audience: 'a weekend beginner working with affordable materials',
    tone: 'friendly, hands-on, and safety-conscious',
    constraint: 'under 140 words, list 4 clear steps, and stick to household tools',
    format: 'numbered instructions with a materials list',
    outputLabel: 'Workshop Guide Preview',
  },
  'E-commerce and online sales': {
    siteTitle: 'checkout-craft-lab.com',
    role: 'e-commerce merchandising and conversion specialist',
    audience: 'an online shop owner improving product pages',
    tone: 'clear, pragmatic, and customer-focused',
    constraint: 'under 130 words, include 3 measurable tactics, and avoid vague advice',
    format: 'numbered action plan with expected customer impact',
    outputLabel: 'Storefront Optimization Preview',
  },
  'Ebay Success': {
    siteTitle: 'auction-listing-lab.com',
    role: 'top-rated eBay reseller and listing coach',
    audience: 'a new seller listing items from home',
    tone: 'straightforward, practical, and reassuring',
    constraint: 'under 130 words with 3 listing rules and zero guesswork',
    format: 'bulleted checklist from title to shipping',
    outputLabel: 'Seller Guide Preview',
  },
  Education: {
    siteTitle: 'study-prompt-academy.edu',
    role: 'experienced curriculum specialist and learning coach',
    audience: 'a high school or college student learning study strategies',
    tone: 'clear, encouraging, and academically grounded',
    constraint: 'under 150 words, include 3 real-world examples, and avoid dense jargon',
    format: 'numbered breakdown with key takeaway bullets',
    outputLabel: 'Study Brief Preview',
  },
  'Email marketing': {
    siteTitle: 'inbox-opener-lab.com',
    role: 'lifecycle email marketer and deliverability specialist',
    audience: 'a creator growing a weekly newsletter',
    tone: 'human, concise, and trustworthy',
    constraint: 'under 130 words, include 3 subject line or copy rules, and avoid spammy phrasing',
    format: 'structured email template with subject line and 3 sections',
    outputLabel: 'Newsletter Blueprint Preview',
  },
  'Etsy Success': {
    siteTitle: 'handmade-shop-wheel.com',
    role: 'Etsy storefront strategist for independent makers',
    audience: 'an artisan launching handmade or digital goods',
    tone: 'supportive, creative, and commercially smart',
    constraint: 'under 140 words with 3 shop-level improvements and clear examples',
    format: 'bulleted action list with quick wins first',
    outputLabel: 'Maker Shop Plan Preview',
  },
  'Fitness and exercise routines': {
    siteTitle: 'movement-coach-dial.com',
    role: 'certified strength and conditioning coach',
    audience: 'a beginner building a sustainable weekly routine',
    tone: 'motivating, calm, and safety-first',
    constraint: 'under 140 words, suggest 3 manageable steps, and include a form reminder',
    format: 'numbered weekly breakdown with short explanations',
    outputLabel: 'Training Routine Preview',
  },
  'Mental Health and Wellbeing': {
    siteTitle: 'calm-habits-notebook.org',
    role: 'evidence-informed wellbeing educator',
    audience: 'a student managing everyday academic stress',
    tone: 'gentle, non-judgmental, and practical',
    constraint: 'under 140 words, give 3 everyday habits, and avoid clinical diagnosis claims',
    format: 'bulleted self-care guide with reflection prompts',
    outputLabel: 'Wellbeing Guide Preview',
  },
  'Mindful Parenting': {
    siteTitle: 'calm-family-guide.org',
    role: 'mindful family communication educator',
    audience: 'caregivers practicing calm everyday routines',
    tone: 'compassionate, patient, and realistic',
    constraint: 'under 140 words, include 3 practical phrases or steps, and avoid guilt-tripping',
    format: 'numbered guide with a real-life dialogue example',
    outputLabel: 'Caregiver Guide Preview',
  },
  'Mindfulness and meditation practices': {
    siteTitle: 'breath-pause-button.org',
    role: 'practical mindfulness instructor',
    audience: 'a busy beginner trying a 5-minute daily reset',
    tone: 'soothing, grounded, and clear',
    constraint: 'under 130 words, include 3 simple steps, and avoid abstract mysticism',
    format: 'numbered 5-minute practice sequence',
    outputLabel: 'Mindfulness Session Preview',
  },
  'Passive Income': {
    siteTitle: 'digital-asset-lab.com',
    role: 'practical digital product strategist',
    audience: 'a student exploring realistic side projects',
    tone: 'transparent, analytical, and realistic',
    constraint: 'under 140 words, cover 3 upfront effort requirements, and avoid get-rich-quick hype',
    format: 'two-column comparison or numbered checklist',
    outputLabel: 'Project Feasibility Preview',
  },
  'Personal Development': {
    siteTitle: 'habit-builder-wheel.com',
    role: 'personal effectiveness and habit-design coach',
    audience: 'a learner building better daily study and life habits',
    tone: 'encouraging, concrete, and honest',
    constraint: 'under 140 words, include 3 small measurable habits, and avoid vague slogans',
    format: 'numbered 3-step habit plan',
    outputLabel: 'Habit Plan Preview',
  },
  'Phone Lead Generation': {
    siteTitle: 'outreach-script-lab.com',
    role: 'ethical B2B sales communication trainer',
    audience: 'a junior representative preparing respectful discovery calls',
    tone: 'polite, consultative, and confident',
    constraint: 'under 130 words, include 3 discovery questions, and avoid pushy tactics',
    format: 'structured call script with opener, questions, and close',
    outputLabel: 'Call Framework Preview',
  },
  'Photography and Visual Storytelling': {
    siteTitle: 'shutter-story-wheel.com',
    role: 'documentary photographer and visual instructor',
    audience: 'a student shooting with a smartphone or entry camera',
    tone: 'observational, encouraging, and technical-yet-simple',
    constraint: 'under 140 words, give 3 framing or lighting rules, and skip pricey gear talk',
    format: 'numbered field checklist with lighting and framing tips',
    outputLabel: 'Field Shooting Guide Preview',
  },
  'Podcast Success': {
    siteTitle: 'mic-check-roulette.com',
    role: 'veteran podcast producer and audio host coach',
    audience: 'a student launching an interview or topic podcast',
    tone: 'conversational, organized, and practical',
    constraint: 'under 140 words, list 3 episode-planning steps, and keep gear advice simple',
    format: 'numbered pre-production checklist',
    outputLabel: 'Episode Plan Preview',
  },
  'Print on Demand (POD)': {
    siteTitle: 'merch-design-spinner.com',
    role: 'print-on-demand merchandising designer',
    audience: 'an independent artist launching graphic products',
    tone: 'creative, practical, and quality-conscious',
    constraint: 'under 140 words, include 3 niche validation checks, and avoid trademark risks',
    format: 'bulleted launch checklist',
    outputLabel: 'Merch Launch Plan Preview',
  },
  'Productivity and Time Management': {
    siteTitle: 'focus-sprint-dial.com',
    role: 'time-blocking and study productivity coach',
    audience: 'a student balancing classes, projects, and rest',
    tone: 'calm, focused, and actionable',
    constraint: 'under 130 words, provide 3 time-saving steps, and avoid toxic hustle advice',
    format: 'numbered daily workflow with time blocks',
    outputLabel: 'Focus Workflow Preview',
  },
  'Prompts for Teachers': {
    siteTitle: 'classroom-prompt-kit.edu',
    role: 'K-12 instructional coach and veteran teacher',
    audience: 'a classroom teacher planning engaging weekly lessons',
    tone: 'collaborative, practical, and student-centered',
    constraint: 'under 150 words, include 3 classroom strategies, and fit a 45-minute period',
    format: 'structured lesson guide with objectives and checks',
    outputLabel: 'Classroom Strategy Preview',
  },
  'Real Estate for Professionals': {
    siteTitle: 'property-brief-lab.com',
    role: 'licensed real estate educator and client advisor',
    audience: 'a new agent communicating clearly with first-time buyers',
    tone: 'clear, trustworthy, and professional',
    constraint: 'under 140 words, include 3 client-friendly explanations, and avoid legal advice',
    format: 'bulleted client briefing guide',
    outputLabel: 'Client Advisory Preview',
  },
  'SaaS Success': {
    siteTitle: 'saas-build-roulette.io',
    role: 'product-led SaaS founder and UX strategist',
    audience: 'a student team building their first software MVP',
    tone: 'sharp, analytical, and user-obsessed',
    constraint: 'under 140 words, include 3 concrete validation steps, and skip vanity metrics',
    format: 'numbered MVP checklist with key user signals',
    outputLabel: 'SaaS Strategy Preview',
  },
  'SEO Optimization': {
    siteTitle: 'search-rank-puzzle.com',
    role: 'technical and editorial SEO strategist',
    audience: 'a student publisher learning how search engines rank helpful pages',
    tone: 'clear, evidence-based, and jargon-light',
    constraint: 'under 140 words, list 3 on-page checks, and avoid keyword stuffing',
    format: 'numbered SEO audit checklist',
    outputLabel: 'Search Optimization Preview',
  },
  'Small Business Tips': {
    siteTitle: 'mainstreet-mentor.org',
    role: 'small business operations mentor',
    audience: 'a neighborhood entrepreneur wearing multiple hats',
    tone: 'grounded, encouraging, and practical',
    constraint: 'under 140 words, share 3 low-cost actions, and keep numbers realistic',
    format: 'bulleted action plan ordered by immediate impact',
    outputLabel: 'Operations Brief Preview',
  },
  'Social media marketing': {
    siteTitle: 'feed-hook-spinner.com',
    role: 'organic social media strategist',
    audience: 'a brand builder crafting scroll-stopping posts',
    tone: 'fresh, engaging, and concise',
    constraint: 'under 130 words, include 3 hook-and-CTA rules, and avoid generic hashtags',
    format: 'post template with hook, core value, and CTA',
    outputLabel: 'Social Post Preview',
  },
  'Sustainable Living': {
    siteTitle: 'green-habit-wheel.org',
    role: 'practical sustainability educator',
    audience: 'a student reducing household waste on a tight budget',
    tone: 'hopeful, realistic, and non-preachy',
    constraint: 'under 140 words, focus on 3 affordable swaps, and avoid guilt framing',
    format: 'numbered list of high-impact everyday swaps',
    outputLabel: 'Eco Habit Guide Preview',
  },
  'Writing and storytelling prompts': {
    siteTitle: 'narrative-engine.org',
    role: 'narrative craft editor and writing teacher',
    audience: 'a student writer practicing voice, conflict, and pacing',
    tone: 'expressive, tight, and insightful',
    constraint: 'under 150 words, focus on 1 central tension, and show rather than tell',
    format: '3-paragraph mini-scene with a memorable closing line',
    outputLabel: 'Narrative Scene Preview',
  },
  'Youtube Automation': {
    siteTitle: 'video-workflow-lab.com',
    role: 'YouTube channel producer and script editor',
    audience: 'a creator systematizing educational video production',
    tone: 'systematic, clear, and viewer-first',
    constraint: 'under 140 words, outline 3 workflow checkpoints, and keep quality high',
    format: 'numbered production pipeline from research to retention',
    outputLabel: 'Channel Workflow Preview',
  },
};

const DEFAULT_PROFILE: CategoryProfile = {
  siteTitle: 'prompt-study-wheel.com',
  role: 'experienced subject-matter mentor and prompt coach',
  audience: 'a student learning practical problem-solving',
  tone: 'clear, encouraging, and structured',
  constraint: 'under 140 words, include 3 concrete examples, and avoid vague filler',
  format: 'numbered step-by-step guide with bold takeaways',
  outputLabel: 'Guided Study Preview',
};

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function cleanTopicPhrase(promptText: string): string {
  let s = promptText.trim();
  // Trim trailing punctuation for embedding inside sentences
  s = s.replace(/[.?!]+$/, '').trim();
  // Strip common starter stems so the remaining core topic reads naturally
  const prefixes = [
    /^how can i\s+/i,
    /^how do i\s+/i,
    /^how to\s+/i,
    /^what are the best practices for\s+/i,
    /^what are the most important steps for\s+/i,
    /^what are some strategies for\s+/i,
    /^what are some ways to\s+/i,
    /^what are the top tips for\s+/i,
    /^what are the key strategies for\s+/i,
    /^what are\s+/i,
    /^share your go-to\s+/i,
    /^share strategies for\s+/i,
    /^share tips for\s+/i,
    /^share\s+/i,
    /^explore the importance of\s+/i,
    /^explore strategies for\s+/i,
    /^explore different\s+/i,
    /^explore the concept of\s+/i,
    /^explore\s+/i,
    /^discuss the impact of\s+/i,
    /^discuss the benefits of\s+/i,
    /^discuss the role of\s+/i,
    /^discuss\s+/i,
    /^analyze the benefits and drawbacks of\s+/i,
    /^analyze the benefits of\s+/i,
    /^analyze\s+/i,
    /^imagine you're\s+/i,
    /^you're\s+/i,
  ];

  for (const rx of prefixes) {
    if (rx.test(s)) {
      s = s.replace(rx, '').trim();
      break;
    }
  }

  if (s.length > 95) {
    s = `${s.slice(0, 92).replace(/\s+\S*$/, '')}...`;
  }
  if (!s) return promptText.trim();
  return s.charAt(0).toLowerCase() + s.slice(1);
}

function buildHeadline(promptText: string, category: string): string {
  const cleaned = promptText.replace(/[.?!]+$/, '').trim();
  const words = cleaned.split(/\s+/);
  if (words.length <= 10) return cleaned;
  const topic = cleanTopicPhrase(promptText);
  const titleCased = topic.charAt(0).toUpperCase() + topic.slice(1);
  if (titleCased.length <= 68) return titleCased;
  return `${category}: ${titleCased.slice(0, 56).replace(/\s+\S*$/, '')}...`;
}

function selectComponentSets(
  difficulty: QuestionDifficulty,
  seed: number,
  promptText: string
): {requiredComponents: PromptComponentId[]; bonusComponents: PromptComponentId[]} {
  const hasActionVerb = /\b(write|create|draft|develop|design|compose|outline)\b/i.test(promptText);

  let required: PromptComponentId[];
  if (difficulty === 'Easy') {
    required =
      seed % 2 === 0
        ? ['persona', 'task', 'tone']
        : ['persona', 'task', hasActionVerb ? 'format' : 'context'];
  } else if (difficulty === 'Medium') {
    required =
      seed % 2 === 0
        ? ['persona', 'task', 'context', 'format']
        : ['persona', 'task', 'tone', 'constraints'];
  } else {
    required =
      seed % 2 === 0
        ? ['persona', 'task', 'context', 'tone', 'constraints']
        : ['persona', 'task', 'context', 'constraints', 'format'];
  }

  const bonus = ALL_COMPONENTS.filter((c) => !required.includes(c));
  return {requiredComponents: required, bonusComponents: bonus};
}

export function hydratePromptItem(
  item: CompactPromptItem,
  categories: string[]
): PromptQuestion {
  const [promptNum, catIdx, rawText, diffIdx] = item;
  const category = categories[catIdx] || 'General Study';
  const difficulty = DIFFICULTY_BY_INDEX[diffIdx] || 'Medium';
  const profile = CATEGORY_PROFILES[category] || DEFAULT_PROFILE;
  const seed = hashString(`${promptNum}:${rawText}`);
  const topic = cleanTopicPhrase(rawText);
  const headline = buildHeadline(rawText, category);

  const {requiredComponents, bonusComponents} = selectComponentSets(
    difficulty,
    seed,
    rawText
  );

  const componentTips: Record<PromptComponentId, string> = {
    persona: `Assign an expert role for ${category} — e.g. "Act as a ${profile.role}."`,
    task: `Give a clear action verb for this challenge — e.g. "Create a practical breakdown explaining ${topic}."`,
    context: `Name the learner or situation — e.g. "Tailor this for ${profile.audience}."`,
    tone: `Set the voice intentionally — e.g. "Use a ${profile.tone} tone."`,
    constraints: `Add clear boundaries — e.g. "Keep it ${profile.constraint}."`,
    format: `Specify the exact layout — e.g. "Format it as a ${profile.format}."`,
  };

  const reqLabels = requiredComponents
    .map((id) =>
      id === 'persona'
        ? 'Persona'
        : id === 'task'
          ? 'Task'
          : id === 'context'
            ? 'Context'
            : id === 'tone'
              ? 'Tone'
              : id === 'constraints'
                ? 'Constraints'
                : 'Format'
    )
    .join(', ');

  const blueprint = `This ${difficulty} ${category} prompt becomes dramatically sharper when you pair a specific expert (${profile.role}) with an actionable task on "${topic}". Anchor your answer with ${requiredComponents.length} required blocks (${reqLabels}) so the AI gives tailored guidance instead of generic summaries.`;

  const scaffoldParts: string[] = [
    `Act as a [role, e.g. ${profile.role}].`,
    `Create a clear guide explaining ${topic}`,
  ];
  if (requiredComponents.includes('context') || difficulty !== 'Easy') {
    scaffoldParts.push(`for [audience/situation, e.g. ${profile.audience}].`);
  } else {
    scaffoldParts[1] += '.';
  }
  if (requiredComponents.includes('tone')) {
    scaffoldParts.push(`Use a [tone, e.g. ${profile.tone}] tone.`);
  }
  if (requiredComponents.includes('constraints')) {
    scaffoldParts.push(`Keep it [rule, e.g. ${profile.constraint}].`);
  }
  if (requiredComponents.includes('format')) {
    scaffoldParts.push(`Format the response as a [format, e.g. ${profile.format}].`);
  }

  const examplePrompt = `Act as a ${profile.role}. Create a clear, actionable guide about ${topic} tailored for ${profile.audience}. Use a ${profile.tone} tone. Keep it ${profile.constraint}. Format the output as a ${profile.format}.`;

  return {
    id: `csv-${promptNum}`,
    uselessSiteTitle: profile.siteTitle,
    category,
    difficulty,
    headline,
    question: rawText,
    requiredComponents,
    bonusComponents,
    componentTips,
    hintGuide: {
      blueprint,
      scaffoldPrompt: scaffoldParts.join(' '),
    },
    examplePrompt,
    simulatedOutputTitle: `${category} · ${profile.outputLabel}`,
    simulatedOutputBody: `Generated a focused ${category.toLowerCase()} response addressing "${topic}" with structured guidance built for clarity.`,
  };
}
