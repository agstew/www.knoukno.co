import { QUESTIONS } from '../content/businessFlow.js';
import { visibleCount } from './flow.js';

export const SCORE_MIN = 1;
export const SCORE_MAX = 5;
const MAX_SCORES_PER_SAVE = 50;

export function isScore(value) {
  return Number.isInteger(value) && value >= SCORE_MIN && value <= SCORE_MAX;
}

// Average = grade divided by rate, rounded to two decimals. Null until both are set.
export function averageOf(grade, rate) {
  if (!isScore(grade) || !isScore(rate)) return null;
  return Math.round((grade / rate) * 100) / 100;
}

// Returns an error message, or null when the scores are valid.
export function validateScores(scores, plan) {
  if (!Array.isArray(scores)) return 'scores must be an array';
  if (scores.length > MAX_SCORES_PER_SAVE) return `Save at most ${MAX_SCORES_PER_SAVE} scores at once`;

  const allowed = new Set(QUESTIONS.slice(0, visibleCount(plan)).map((q) => q.key));
  const seen = new Set();

  for (const item of scores) {
    if (!item || typeof item.questionKey !== 'string') return 'Each score needs a questionKey';
    const key = item.questionKey;
    if (!allowed.has(key)) return `Question not available on your plan: ${key}`;
    if (seen.has(key)) return `Duplicate score for ${key}`;
    seen.add(key);

    if (item.grade === undefined && item.rate === undefined) return `Nothing to save for ${key}`;
    if (item.grade !== undefined && !isScore(item.grade)) return `Grade for ${key} must be a whole number from 1 to 5`;
    if (item.rate !== undefined && !isScore(item.rate)) return `Rate for ${key} must be a whole number from 1 to 5`;
  }
  return null;
}
