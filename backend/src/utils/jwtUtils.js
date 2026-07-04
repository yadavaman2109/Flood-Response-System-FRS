import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'mySuperSecretKeyThatIsAtLeast32CharactersLong!';
const JWT_EXPIRES_IN = parseInt(process.env.JWT_EXPIRES_IN) || 86400000; // 24 hours in ms

export const generateToken = (username, role) => {
  return jwt.sign(
    { sub: username, role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN / 1000 } // jwt expects seconds
  );
};

export const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return null;
  }
};

export const extractRole = (token) => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded.role;
  } catch {
    return null;
  }
};
