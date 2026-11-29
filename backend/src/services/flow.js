import { INTRO, QUESTIONS, STAGES } from '../content/businessFlow.js';
import { limitFor } from '../config/plans.js';

export const MAX_ANSWER_LENGTH = 2000;
const MAX_ANSWERS_PER_SAVE = 50;

// Questions a plan can open. Free plans see the first five questions.
export function visibleCount(plan) {
  return Math.min(limitFor(plan), QUESTIONS.length);
}

// Returns null when the page is outside the plan's visible range.
export function getPage(page, plan) {
  if (!Number.isInteger(page) || page < 1 || page > visibleCount(plan)) return null;

  const question = QUESTIONS[page - 1];
  const stage = STAGES.find((s) => s.key === question.stage);
  return {
    page,
    totalPages: visibleCount(plan),
    stage: stage.title,
    question: { key: question.key, text: question.text, example: question.example },
    intro: page === 1 ? INTRO : null,
  };
}

// Returns an error message, or null when the answers are valid.
export function validateAnswers(answers, plan) {
  if (!Array.isArray(answers)) return 'answers must be an array';
  if (answers.length > MAX_ANSWERS_PER_SAVE) return `Save at most ${MAX_ANSWERS_PER_SAVE} answers at once`;

  const allowed = new Set(QUESTIONS.slice(0, visibleCount(plan)).map((q) => q.key));
  const seen = new Set();

  for (const item of answers) {
    if (!item || typeof item.questionKey !== 'string' || typeof item.text !== 'string') {
      return 'Each answer needs a questionKey and text';
    }
    if (!allowed.has(item.questionKey)) return `Question not available on your plan: ${item.questionKey}`;
    if (seen.has(item.questionKey)) return `Duplicate answer for ${item.questionKey}`;
    seen.add(item.questionKey);

    const length = item.text.trim().length;
    if (length === 0) return `Answer for ${item.questionKey} is empty`;
    if (length > MAX_ANSWER_LENGTH) return `Answer for ${item.questionKey} is over ${MAX_ANSWER_LENGTH} characters`;
  }
  return null;
}
