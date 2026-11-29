import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { Answer } from '../models/Answer.js';
import { QUESTIONS, STAGES } from '../content/businessFlow.js';
import { averageOf, validateScores } from '../services/scores.js';
import { visibleCount } from '../services/flow.js';

const router = Router();

router.use(requireAuth);

router.get('/', async (req, res) => {
  const visible = QUESTIONS.slice(0, visibleCount(req.user.plan));
  const answers = await Answer.find({
    userId: req.user._id,
    questionKey: { $in: visible.map((q) => q.key) },
  }).lean();
  const byKey = new Map(answers.map((a) => [a.questionKey, a]));

  const rows = visible.map((q, i) => {
    const saved = byKey.get(q.key);
    const grade = saved?.grade ?? null;
    const rate = saved?.rate ?? null;
    return {
      page: i + 1,
      questionKey: q.key,
      stage: STAGES.find((s) => s.key === q.stage).title,
      answer: saved?.text ?? '',
      grade,
      rate,
      average: averageOf(grade, rate),
    };
  });
  return res.json({ rows });
});

router.put('/', async (req, res) => {
  const { scores } = req.body ?? {};
  const error = validateScores(scores, req.user.plan);
  if (error) return res.status(400).json({ error });

  const keys = scores.map((s) => s.questionKey);
  const existing = await Answer.find({ userId: req.user._id, questionKey: { $in: keys } })
    .select('questionKey')
    .lean();
  const saved = new Set(existing.map((a) => a.questionKey));
  const missing = keys.filter((k) => !saved.has(k));
  if (missing.length > 0) {
    return res.status(400).json({ error: `Save an answer before scoring it: ${missing.join(', ')}` });
  }

  await Answer.bulkWrite(
    scores.map((s) => {
      const $set = {};
      if (s.grade !== undefined) $set.grade = s.grade;
      if (s.rate !== undefined) $set.rate = s.rate;
      return { updateOne: { filter: { userId: req.user._id, questionKey: s.questionKey }, update: { $set } } };
    }),
  );
  return res.json({ saved: scores.length });
});

export default router;
