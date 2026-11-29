import jwt from 'jsonwebtoken';

const ALGORITHM = 'HS256';
const PURPOSE = 'email-opt';

// Signed links in emails carry a purpose claim so they can't be used as login tokens.
export function signEmailOptToken(uuid, choice) {
  return jwt.sign({ sub: uuid, purpose: PURPOSE, choice }, process.env.JWT_SECRET, {
    algorithm: ALGORITHM,
    expiresIn: '30d',
  });
}

export function verifyEmailOptToken(token) {
  const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: [ALGORITHM] });
  if (payload.purpose !== PURPOSE || !['in', 'out'].includes(payload.choice)) {
    throw new Error('Wrong token type');
  }
  return payload;
}
