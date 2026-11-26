const jwt = require("jsonwebtoken");
const { getDB } = require("../config/db");
const getJwtSecret = require("../config/jwtSecret");

const auth = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Authorization token is required",
    });
  }

  let decoded;

  try {
    const token = authHeader.slice("Bearer ".length);
    decoded = jwt.verify(token, getJwtSecret());
  } catch (error) {
    console.error("Authentication token verification failed:", error.message);
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }

  const user = await getDB().orm.public.User.first({
    id: decoded.id,
  });

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "User not found",
    });
  }

  req.user = user;
  return next();
};

module.exports = auth;
