import request from 'supertest';
import { createApp } from '../src/app.js';
import { getPage, validateAnswers, visibleCount } from '../src/services/flow.js';
import { QUESTIONS } from '../src/content/businessFlow.js';

describe('question paging', () => {
  it('shows the intro only on page 1', () => {
    expect(getPage(1, 'free').intro).toContain('Kno U Kno');
    expect(getPage(2, 'free').intro).toBeNull();
  });

  it('limits free plans to five pages', () => {
    expect(visibleCount('free')).toBe(5);
    expect(getPage(5, 'free')).not.toBeNull();
    expect(getPage(6, 'free')).toBeNull();
  });

  it('rejects out-of-range and non-integer pages', () => {
    expect(getPage(0, 'free')).toBeNull();
    expect(getPage(1.5, 'free')).toBeNull();
    expect(getPage(QUESTIONS.length + 1, 'free')).toBeNull();
  });
});

describe('answer validation', () => {
  it('accepts a valid answer for a visible question', () => {
    expect(validateAnswers([{ questionKey: 'law-1', text: 'My answer' }], 'free')).toBeNull();
  });

  it('rejects unknown and locked question keys', () => {
    expect(validateAnswers([{ questionKey: 'nope', text: 'x' }], 'free')).toMatch(/not available/);
    expect(validateAnswers([{ questionKey: 'hiring-3', text: 'x' }], 'free')).toMatch(/not available/);
  });

  it('rejects empty, oversized, and duplicate answers', () => {
    expect(validateAnswers([{ questionKey: 'law-1', text: '   ' }], 'free')).toMatch(/empty/);
    expect(validateAnswers([{ questionKey: 'law-1', text: 'a'.repeat(2001) }], 'free')).toMatch(/over 2000/);
    expect(
      validateAnswers([
        { questionKey: 'law-1', text: 'a' },
        { questionKey: 'law-1', text: 'b' },
      ], 'free'),
    ).toMatch(/Duplicate/);
  });
});

describe('question routes', () => {
  it('requires authentication', async () => {
    const res = await request(createApp()).get('/api/questions/page/1');
    expect(res.status).toBe(401);
  });

  it('requires authentication to save answers', async () => {
    const res = await request(createApp()).put('/api/questions/answers').send({ answers: [] });
    expect(res.status).toBe(401);
  });
});
