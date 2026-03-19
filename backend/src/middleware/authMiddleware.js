const jwt = require("jsonwebtoken");

function authMiddleware(requiredRole) {
  return (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Missing or invalid token" });
    }

    const token = authHeader.split(" ")[1];

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;

      if (requiredRole && req.user.role !== requiredRole) {
        return res.status(403).json({ message: "Forbidden for this role" });
      }

      return next();
    } catch (_error) {
      return res.status(401).json({ message: "Token verification failed" });
    }
  };
}

module.exports = authMiddleware;
