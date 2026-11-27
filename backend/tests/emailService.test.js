const mockSend = jest.fn();
jest.mock('resend', () => ({
  Resend: jest.fn().mockImplementation(() => ({ emails: { send: mockSend } })),
}));

const mockUser = {
  findById: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  updateOne: jest.fn(),
};
jest.mock('../src/models/User', () => mockUser);

const { requireRole } = require('../src/middleware/auth');
const { handlePaymentCompleted } = require('../src/services/emailService');

describe('handlePaymentCompleted', () => {
  beforeEach(() => {
    process.env.RESEND_API_KEY = 'test-key';
    jest.clearAllMocks();
  });

  test('upgrades a frontend user to backend and sends the welcome email once', async () => {
    mockUser.findById.mockResolvedValue({ _id: 'u1', role: 'frontend' });
    mockUser.findByIdAndUpdate.mockResolvedValue({
      _id: 'u1',
      email: 'a@example.com',
      name: 'Ann',
      role: 'backend',
      unsubscribeToken: 't',
      welcomeEmailSentAt: null,
    });
    mockSend.mockResolvedValue({ data: { id: 'msg_1' }, error: null });

    await expect(handlePaymentCompleted('u1')).resolves.toEqual({ sent: true });
    expect(mockUser.findByIdAndUpdate).toHaveBeenCalledWith(
      'u1',
      expect.objectContaining({ role: 'backend', paid: true }),
      { new: true }
    );
    expect(mockSend).toHaveBeenCalledWith(expect.objectContaining({ to: 'a@example.com' }));
  });

  test('keeps the admin role when an admin is marked paid', async () => {
    mockUser.findById.mockResolvedValue({ _id: 'a1', role: 'admin' });
    mockUser.findByIdAndUpdate.mockResolvedValue({ _id: 'a1', role: 'admin', welcomeEmailSentAt: new Date() });

    await handlePaymentCompleted('a1');
    expect(mockUser.findByIdAndUpdate).toHaveBeenCalledWith(
      'a1',
      expect.objectContaining({ role: 'admin' }),
      { new: true }
    );
  });
});

describe('requireRole', () => {
  const run = (role, allowed) => {
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();
    requireRole(...allowed)({ user: { role } }, res, next);
    return { res, next };
  };

  test('allows a listed role', () => {
    const { next } = run('backend', ['backend', 'admin']);
    expect(next).toHaveBeenCalled();
  });

  test('blocks a frontend user from backend routes with 403', () => {
    const { res, next } = run('frontend', ['backend', 'admin']);
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(403);
  });
});
