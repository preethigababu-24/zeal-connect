
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// ======================================================
// PROTECT ADMIN ROUTES
// ======================================================
const protectAdmin = async (req, res, next) => {
  try {
    // Get authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    // Extract token
    const token = authHeader.split(" ")[1];

    // Verify token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // Find user in database
    const user = await User.findById(decoded.id)
      .select("_id role");

    // Allow only authenticated admins
    if (
      !user ||
      user.role !== "admin" ||
      decoded.role !== "admin"
    ) {
      return res.status(403).json({
        message: "Admin access only",
      });
    }

    // Attach authenticated user
    req.user = user;

    return next();
  } catch (error) {
    console.error("Admin Authentication Error:", error.message);

    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};

// ======================================================
// EXPORT MIDDLEWARE
// ======================================================
module.exports = {
  protectAdmin,
};
