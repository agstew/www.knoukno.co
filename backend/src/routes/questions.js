import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { Answer } from '../models/Answer.js';
import { QUESTIONS } from '../content/businessFlow.js';
import { getPage, validateAnswers, visibleCount } from '../services/flow.js';

const router = Router();

router.use(requireAuth);

router.get('/page/:page', async (req, res) => {
  const page = Number(req.params.page);
  const plan = req.user.plan;
  const view = getPage(page, plan);

  if (!view) {
    if (!Number.isInteger(page) || page < 1 || page > QUESTIONS.length) {
      return res.status(404).json({ error: 'Page not found' });
    }
    return res.status(403).json({ error: 'This page requires a paid plan', visible: visibleCount(plan) });
  }

  const saved = await Answer.findOne({ userId: req.user._id, questionKey: view.question.key }).lean();
  return res.json({ ...view, answer: saved?.text ?? '' });
});

router.put('/answers', async (req, res) => {
  const { answers } = req.body ?? {};
  const error = validateAnswers(answers, req.user.plan);
  if (error) return res.status(400).json({ error });

  if (answers.length > 0) {
    await Answer.bulkWrite(
      answers.map((a) => ({
        updateOne: {
          filter: { userId: req.user._id, questionKey: a.questionKey },
          update: { $set: { text: a.text.trim() } },
          upsert: true,
        },
      })),
    );
  }
  return res.json({ saved: answers.length });
});

export default router;
