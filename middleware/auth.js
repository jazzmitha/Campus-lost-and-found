const jwt = require('jsonwebtoken');

// Allows the request only if a valid token is sent in the header:
//   Authorization: Bearer <token>
function protect(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) return res.status(401).json({ message: 'Please log in first' });

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET); // gives { id, name, role }
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token, please log in again' });
  }
}

// Use after protect: lets only admins continue
function adminOnly(req, res, next) {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin access only' });
  next();
}

module.exports = { protect, adminOnly };
