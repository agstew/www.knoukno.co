import request from 'supertest';
import { createApp } from '../src/app.js';

const app = createApp();

describe('auth validation', () => {
  test('register rejects an invalid email before touching the database', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'not-an-email', password: 'longenough' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/valid email/);
  });

  test('login rejects a password shorter than 8 characters', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'a@b.co', password: 'short' });
    expect(res.status).toBe(400);
  });
});

describe('protected routes', () => {
  test('logout requires a token', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.status).toBe(401);
  });

  test('a malformed token is rejected', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer not.a.jwt');
    expect(res.status).toBe(401);
  });

  test('admin users list requires a token', async () => {
    const res = await request(app).get('/api/admin/users');
    expect(res.status).toBe(401);
  });
});
