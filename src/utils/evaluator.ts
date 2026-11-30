import {
  ComponentMatchResult,
  PromptComponentId,
  PromptQuestion,
  RoundEvaluation,
} from '../types/game';

interface DetectorRule {
  strong: RegExp[];
  partial: RegExp[];
}

const COMPONENT_RULES: Record<PromptComponentId, DetectorRule> = {
  persona: {
    strong: [
      /\b(act as|you are|you're|assume the role|speaking as|written by|from the perspective of|pretend to be|pretend you are|imagine you are|role:\s*\w+|persona:\s*\w+)\b/i,
      /\b(as a|as an)\s+[a-z][a-z0-9\s-]{2,36}\b/i,
    ],
    partial: [
      /\b(teacher|educator|instructor|professor|coach|mentor|tutor|strategist|consultant|marketer|copywriter|editor|writer|author|chef|designer|developer|founder|photographer|producer|advisor|specialist|expert|analyst|narrator|curator|critic|manager|planner)\b/i,
    ],
  },
  task: {
    strong: [
      /\b(task:\s*\w+|write a|write an|draft a|draft an|create a|create an|design a|design an|explain|compose a|generate a|generate an|craft a|rewrite|deliver a|produce a|build a|develop a|outline a|compare|analyze|summarize|teach me|break down)\b/i,
    ],
    partial: [
      /\b(write|draft|create|design|compose|generate|craft|summarize|list|reply|answer|explain|explore|discuss|share|recommend|provide|give|help|describe|make|plan|evaluate|audit|optimize|validate|brainstorm)\b/i,
    ],
  },
  context: {
    strong: [
      /\b(context:\s*\w+|audience:\s*\w+|situation:\s*\w+|tailor(ed)? (this |it )?(for|to)|aimed at|targeted at|directed at|for someone who|for a\s+[a-z0-9\s-]{3,32}|for\s+(students|beginners|learners|teachers|educators|founders|creators|customers|clients|readers|subscribers|shoppers|buyers|parents|freelancers|teams)|in a\s+[a-z\s-]{3,28}|during a\s+[a-z\s-]{3,28})\b/i,
    ],
    partial: [
      /\b(student|students|beginner|beginners|learner|learners|classroom|course|school|college|customer|client|reader|subscriber|listener|viewer|audience|startup|business|store|shop|blog|channel|podcast|campaign|kitchen|home cook|freelancer|remote)\b/i,
    ],
  },
  tone: {
    strong: [
      /\b(tone:\s*\w+|voice:\s*\w+|style:\s*\w+|use a\s+[a-z\s,-]{3,34}\s+(tone|voice|style)|keep the (tone|voice)|sound\s+[a-z-]+|in a\s+[a-z\s,-]{3,28}\s+(tone|voice))\b/i,
    ],
    partial: [
      /\b(encouraging|practical|clear|concise|actionable|engaging|friendly|warm|calm|grounded|supportive|analytical|persuasive|confident|professional|conversational|empathetic|beginner-friendly|jargon-free|straightforward|vivid|imaginative|soothing|motivating|honest|transparent|deadpan|dramatic|polite|formal|informal|humorous|witty|playful|reverent)\b/i,
    ],
  },
  constraints: {
    strong: [
      /\b(constraint[s]?:\s*\w+|rule[s]?:\s*\w+|under \d+\s*(words|sentences|lines|minutes)|no more than \d+|at least \d+|exactly \d+|avoid\s+[a-z\s"']+|never\s+(say|use|mention)|do not\s+(use|mention|include)|don't\s+(use|mention)|without\s+[a-z\s-]+|must include|keep it under|skip\s+[a-z\s-]+)\b/i,
    ],
    partial: [
      /\b(ban|forbid|exclude|only|limit|maximum|minimum|zero|no fluff|no jargon|\d+\s+(words|steps|questions|tips|examples|reasons|points|minutes|items|swaps|checks|rules|habits|angles|milestones|beats|slides|lines))\b/i,
    ],
  },
  format: {
    strong: [
      /\b(format:\s*\w+|format (it |the output |the response )?as|present (it )?as|structure (it )?as|bulleted (list|checklist|guide)|numbered (list|checklist|steps|guide|outline)|comparison table|two-column|json|markdown|step-by-step guide|email template|lesson plan|call script|study guide)\b/i,
    ],
    partial: [
      /\b(bullet|bullets|checklist|numbered|list|table|outline|template|script|dialogue|transcript|email|letter|guide|summary|headings|sections|takeaways|steps|framework|breakdown|pros|cons|paragraphs|caption|post|tweet)\b/i,
    ],
  },
};

function stripUnfilledPlaceholders(text: string): {cleaned: string; unfilledCount: number} {
  const placeholderMatches = text.match(/\[[^\]]{2,120}\]/g) || [];
  const cleaned = text.replace(/\[[^\]]{2,120}\]/g, ' ');
  return {cleaned, unfilledCount: placeholderMatches.length};
}

function matchComponent(
  cleanedText: string,
  id: PromptComponentId
): ComponentMatchResult {
  const rules = COMPONENT_RULES[id];

  for (const regex of rules.strong) {
    const match = cleanedText.match(regex);
    if (match) {
      return {
        id,
        detected: true,
        confidence: 'strong',
        matchedPhrase: match[0].trim(),
      };
    }
  }

  for (const regex of rules.partial) {
    const match = cleanedText.match(regex);
    if (match) {
      return {
        id,
        detected: true,
        confidence: 'partial',
        matchedPhrase: match[0].trim(),
      };
    }
  }

  return {
    id,
    detected: false,
    confidence: 'missing',
    matchedPhrase: null,
  };
}

export function analyzePromptComponents(
  rawPrompt: string
): Record<PromptComponentId, ComponentMatchResult> {
  const {cleaned} = stripUnfilledPlaceholders(rawPrompt);
  return {
    persona: matchComponent(cleaned, 'persona'),
    task: matchComponent(cleaned, 'task'),
    context: matchComponent(cleaned, 'context'),
    tone: matchComponent(cleaned, 'tone'),
    constraints: matchComponent(cleaned, 'constraints'),
    format: matchComponent(cleaned, 'format'),
  };
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function evaluatePrompt(
  rawPrompt: string,
  question: PromptQuestion
): RoundEvaluation {
  const {cleaned, unfilledCount} = stripUnfilledPlaceholders(rawPrompt);
  const matches = analyzePromptComponents(rawPrompt);
  const wordCount = countWords(cleaned);

  const requiredTotal = question.requiredComponents.length;
  let requiredWeightSum = 0;
  let requiredMet = 0;

  for (const compId of question.requiredComponents) {
    const res = matches[compId];
    if (res.detected) {
      requiredMet += 1;
      requiredWeightSum += res.confidence === 'strong' ? 1 : 0.78;
    }
  }

  const requiredPoints = Math.round((requiredWeightSum / Math.max(requiredTotal, 1)) * 60);

  let bonusMet = 0;
  let bonusWeightSum = 0;
  for (const compId of question.bonusComponents) {
    const res = matches[compId];
    if (res.detected) {
      bonusMet += 1;
      bonusWeightSum += res.confidence === 'strong' ? 1 : 0.7;
    }
  }
  const bonusPoints = Math.round(
    (bonusWeightSum / Math.max(question.bonusComponents.length, 1)) * 20
  );

  // Craft & Specificity (up to 20 pts)
  let craftPoints = 0;
  if (wordCount >= 12) craftPoints += 6;
  if (wordCount >= 24) craftPoints += 5;
  if (wordCount >= 36 && wordCount <= 160) craftPoints += 4;
  if (
    /[.!?]/.test(cleaned) &&
    cleaned.split(/[.!?]+/).filter((s) => s.trim().length > 4).length >= 2
  ) {
    craftPoints += 3;
  }
  if (/\d+/.test(cleaned)) {
    craftPoints += 2;
  }
  craftPoints = Math.min(20, craftPoints);

  const placeholderPenalty = Math.min(15, unfilledCount * 5);
  const totalScore = Math.max(
    0,
    Math.min(100, requiredPoints + bonusPoints + craftPoints - placeholderPenalty)
  );

  const missingRequired = question.requiredComponents.filter(
    (id) => !matches[id].detected
  );

  let feedbackSummary = '';
  if (unfilledCount > 0) {
    feedbackSummary = `Replace the ${unfilledCount} remaining [bracketed] placeholder${
      unfilledCount > 1 ? 's' : ''
    } with concrete details next time for full credit.`;
  } else if (missingRequired.length === 0 && bonusMet >= 1) {
    feedbackSummary =
      'Sharp prompt craft: every required component landed cleanly, plus bonus structure.';
  } else if (missingRequired.length === 0) {
    feedbackSummary =
      'All required prompt components detected. Adding a bonus component would lock in a near-perfect score.';
  } else {
    feedbackSummary = `Detected ${requiredMet} of ${requiredTotal} required components. Explicitly naming the missing ${missingRequired.join(
      ' and '
    )} block${missingRequired.length > 1 ? 's' : ''} gives an AI much tighter control.`;
  }

  const simulatedLines: string[] = [question.simulatedOutputBody];

  if (matches.persona.detected && matches.persona.matchedPhrase) {
    simulatedLines.push(
      `Persona lock active (${matches.persona.matchedPhrase}) — expertise and perspective anchored to the prompt.`
    );
  } else {
    simulatedLines.push(
      'No explicit persona specified — output defaulted to a neutral generalist.'
    );
  }

  if (matches.constraints.detected && matches.constraints.matchedPhrase) {
    simulatedLines.push(
      `Boundary honored (${matches.constraints.matchedPhrase}) — scope stayed tightly bounded.`
    );
  }

  if (matches.format.detected && matches.format.matchedPhrase) {
    simulatedLines.push(
      `Shape applied (${matches.format.matchedPhrase}) — output formatted to specification.`
    );
  }

  return {
    totalScore,
    requiredPoints,
    bonusPoints,
    craftPoints,
    requiredTotal,
    requiredMet,
    bonusMet,
    wordCount,
    matches,
    feedbackSummary,
    simulatedHeadline: question.simulatedOutputTitle,
    simulatedLines,
  };
}
