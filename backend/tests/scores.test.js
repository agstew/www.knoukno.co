import request from 'supertest';
import { createApp } from '../src/app.js';
import { averageOf, validateScores } from '../src/services/scores.js';

describe('average', () => {
  it('divides grade by rate, rounded to two decimals', () => {
    expect(averageOf(5, 2)).toBe(2.5);
    expect(averageOf(4, 3)).toBe(1.33);
  });

  it('is null until both grade and rate are set', () => {
    expect(averageOf(null, 3)).toBeNull();
    expect(averageOf(4, null)).toBeNull();
  });
});

describe('score validation', () => {
  it('accepts a grade or rate within 1 to 5', () => {
    expect(validateScores([{ questionKey: 'law-1', grade: 5 }], 'free')).toBeNull();
    expect(validateScores([{ questionKey: 'law-1', rate: 1 }], 'free')).toBeNull();
  });

  it('rejects scores outside 1 to 5 or non-integers', () => {
    expect(validateScores([{ questionKey: 'law-1', grade: 6 }], 'free')).toMatch(/Grade/);
    expect(validateScores([{ questionKey: 'law-1', rate: 2.5 }], 'free')).toMatch(/Rate/);
  });

  it('rejects questions locked to the plan and empty updates', () => {
    expect(validateScores([{ questionKey: 'hiring-3', grade: 3 }], 'free')).toMatch(/not available/);
    expect(validateScores([{ questionKey: 'law-1' }], 'free')).toMatch(/Nothing to save/);
  });
});

describe('score routes', () => {
  it('requires authentication', async () => {
    const res = await request(createApp()).get('/api/scores');
    expect(res.status).toBe(401);
  });
});
