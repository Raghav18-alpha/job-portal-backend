const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({
        message: "Not authorized, token missing"
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = {
      _id: decoded._id || decoded.id,
      role: decoded.role
    };

    if (!req.user._id) {
      return res.status(401).json({
        message: "Not authorized, user ID missing from token"
      });
    }

    next();

  } catch (error) {
    return res.status(401).json({
      message: "Not authorized, invalid token"
    });
  }
};

module.exports = protect;