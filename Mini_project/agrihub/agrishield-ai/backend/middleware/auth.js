const jwt = require("jsonwebtoken");
const User = require("../models/User");

const auth = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({ msg: "Not authorized to access this route, missing token" });
    }

    try {
      const secret = process.env.JWT_SECRET || "default_jwt_secret_agrihub";
      const decoded = jwt.verify(token, secret);
      // Exclude password and base64 avatar for lightweight, fast auth lookups
      const user = await User.findById(decoded.id).select("-password -avatar").lean();
      if (!user) {
        return res.status(401).json({ msg: "User no longer exists" });
      }
      user.id = user._id.toString();
      req.user = user;
      next();
    } catch (err) {
      return res.status(401).json({ msg: "Not authorized to access this route, invalid token" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).send("Server Error");
  }
};

module.exports = auth;
