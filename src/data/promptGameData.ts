import {
  CompactPromptItem,
  PromptComponentDef,
  PromptComponentId,
  PromptQuestion,
} from '../types/game';
import {hydratePromptItem} from '../utils/promptHydrator';

export const PROMPT_COMPONENTS: PromptComponentDef[] = [
  {
    id: 'persona',
    name: 'Persona / Role',
    shortLabel: 'Role',
    questionPrompt: 'Who is answering?',
    description:
      'Assign a distinct role, expertise, or mentor perspective so the AI responds with the right depth and vocabulary.',
    examples: [
      'Act as an experienced classroom teacher',
      'You are a senior SEO strategist',
    ],
    snippetTemplate: 'Act as a [specific role or expert]. ',
    htmlElementTag: 'role-block',
  },
  {
    id: 'task',
    name: 'Task / Action',
    shortLabel: 'Task',
    questionPrompt: 'What should be created?',
    description:
      'State the exact action verb and deliverable you want produced—explain, outline, compare, draft, or solve.',
    examples: [
      'Create a 4-step study checklist',
      'Write a clear product launch post',
    ],
    snippetTemplate: 'Create a [clear deliverable] that [solves the topic]. ',
    htmlElementTag: 'task-block',
  },
  {
    id: 'context',
    name: 'Context / Audience',
    shortLabel: 'Context',
    questionPrompt: 'Who is it for and why?',
    description:
      'Ground the prompt with who will read it, their skill level, or the real-world scenario.',
    examples: [
      'for high school students learning time management',
      'for a beginner launching a first online shop',
    ],
    snippetTemplate: 'Tailor this for [target audience] in [situation]. ',
    htmlElementTag: 'context-block',
  },
  {
    id: 'tone',
    name: 'Tone / Voice',
    shortLabel: 'Tone',
    questionPrompt: 'How should it feel?',
    description:
      'Steer the emotional temperature and style—encouraging, practical, analytical, clear, or conversational.',
    examples: [
      'Use an encouraging, jargon-free tone',
      'Keep the voice crisp and analytical',
    ],
    snippetTemplate: 'Use a [specific tone, e.g., clear, practical] tone. ',
    htmlElementTag: 'tone-block',
  },
  {
    id: 'constraints',
    name: 'Constraints / Rules',
    shortLabel: 'Rules',
    questionPrompt: 'What boundaries apply?',
    description:
      'Add guardrails like word limits, required examples, banned buzzwords, or exact step counts.',
    examples: [
      'Under 120 words with 3 real examples',
      'Avoid technical jargon and generic filler',
    ],
    snippetTemplate: 'Keep it under [number] words and include [specific rule]. ',
    htmlElementTag: 'constraint-block',
  },
  {
    id: 'format',
    name: 'Output Format',
    shortLabel: 'Format',
    questionPrompt: 'What shape should it take?',
    description:
      'Specify the exact structure—bulleted checklist, numbered steps, comparison table, outline, or script.',
    examples: [
      'Format as a numbered 5-step checklist',
      'Present as a two-column comparison table',
    ],
    snippetTemplate: 'Format the output as a [numbered guide / checklist / table]. ',
    htmlElementTag: 'format-block',
  },
];

export const PROMPT_COMPONENT_MAP: Record<PromptComponentId, PromptComponentDef> =
  PROMPT_COMPONENTS.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<PromptComponentId, PromptComponentDef>
  );

export const FALLBACK_CATEGORIES: string[] = [
  'Education',
  'Prompts for Teachers',
  'Cooking',
  'Productivity and Time Management',
  'Creative Writing',
  'SEO Optimization',
  'SaaS Success',
  'Photography and Visual Storytelling',
];

export const FALLBACK_COMPACT_ITEMS: CompactPromptItem[] = [
  [
    '2809',
    0,
    'Explore the importance of critical thinking skills in education and how they can be fostered in students.',
    0,
  ],
  [
    '7653',
    1,
    'Discuss the impact of effective instructional leadership on student engagement and academic success.',
    1,
  ],
  [
    '3102',
    2,
    'Share your go-to kitchen hacks and tips for improving cooking efficiency.',
    0,
  ],
  [
    '2214',
    3,
    'What are practical time-blocking methods for balancing coursework, deep focus, and rest?',
    1,
  ],
  [
    '10412',
    4,
    'Write a story about a character who discovers a hidden magical world inside an ordinary household item.',
    0,
  ],
  [
    '1815',
    5,
    'Analyze how on-page headings, internal links, and search intent improve organic visibility without keyword stuffing.',
    2,
  ],
  [
    '13502',
    6,
    'How to validate a SaaS idea with prospective users before writing production code?',
    2,
  ],
  [
    '11904',
    7,
    'What are the best techniques for creating captivating portraits that tell a person’s story?',
    1,
  ],
];

export const PROMPT_QUESTIONS: PromptQuestion[] = FALLBACK_COMPACT_ITEMS.map((item) =>
  hydratePromptItem(item, FALLBACK_CATEGORIES)
);
