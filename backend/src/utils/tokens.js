import jwt from 'jsonwebtoken';

const ALGORITHM = 'HS256';

export function signToken(user) {
  return jwt.sign({ sub: user.uuid, role: user.role, v: user.tokenVersion }, process.env.JWT_SECRET, {
    algorithm: ALGORITHM,
    expiresIn: '7d',
  });
}

export function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET, { algorithms: [ALGORITHM] });
}

export function publicUser(user) {
  return { id: user.uuid, email: user.email, role: user.role };
}
