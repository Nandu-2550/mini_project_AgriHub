const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { body, validationResult } = require("express-validator");
const User = require("../models/User");
const auth = require("../middleware/auth");
const { ensureDB } = require("../config/db");
const { isValidPhoneNumber } = require("libphonenumber-js");

// Middleware to check/wait for database connectivity cleanly on cold starts
const checkDbConnection = async (req, res, next) => {
  if (mongoose.connection.readyState === 1) {
    return next();
  }
  const connected = await ensureDB();
  if (!connected) {
    return res.status(503).json({
      msg: "Database is not connected. Please verify that your MongoDB cluster is active and your current IP address is whitelisted in MongoDB Atlas Network Access."
    });
  }
  next();
};

// @route   POST api/auth/register
router.post(
  "/register",
  checkDbConnection,
  [
    body("name", "Name is required").not().isEmpty(),
    body("phone", "Please include a valid phone number").isLength({ min: 10, max: 15 }),
    body("email", "Please include a valid email").optional({ values: "falsy" }).isEmail(),
    body("password", "Please enter a password with 6 or more characters").isLength({ min: 6 }),
    body("district", "District is required").not().isEmpty()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, phone, email, password, state, district } = req.body;

    try {
      const cleanPhone = typeof phone === "string" ? phone.trim() : "";
      const isPhoneValid = isValidPhoneNumber(cleanPhone, "IN");
      if (!isPhoneValid) {
        return res.status(400).json({
          msg: "The phone number is invalid. Please enter a real 10-digit mobile number.",
        });
      }

      const cleanEmail = email && typeof email === "string" && email.trim() !== ""
        ? email.trim().toLowerCase()
        : undefined;

      // Single combined DB lookup instead of 2 sequential round-trips
      const duplicateCriteria = cleanEmail
        ? [{ phone: cleanPhone }, { email: cleanEmail }]
        : [{ phone: cleanPhone }];

      const existingUser = await User.findOne({ $or: duplicateCriteria })
        .select("phone email")
        .lean();

      if (existingUser) {
        if (existingUser.phone === cleanPhone) {
          return res.status(400).json({ errors: [{ msg: "User with this phone number already exists" }] });
        }
        return res.status(400).json({ errors: [{ msg: "User with this email already exists" }] });
      }

      // 8 rounds is ~4x faster than 10 rounds in pure-JS bcryptjs on low-CPU containers
      const salt = await bcrypt.genSalt(8);
      const hashedPassword = await bcrypt.hash(password, salt);

      const user = new User({
        name: typeof name === "string" ? name.trim() : name,
        phone: cleanPhone,
        email: cleanEmail,
        password: hashedPassword,
        state,
        district
      });

      await user.save();

      const payload = { id: user.id };
      const secret = process.env.JWT_SECRET || "default_jwt_secret_agrihub";
      const token = jwt.sign(payload, secret, { expiresIn: "7d" });

      const userResponse = user.toObject();
      delete userResponse.password;
      return res.json({ token, user: userResponse });
    } catch (err) {
      console.error("Register error:", err);

      if (err.code === 11000) {
        const duplicateField = err.keyPattern?.phone ? "phone number" : err.keyPattern?.email ? "email" : "details";
        return res.status(400).json({
          msg: `A user with this ${duplicateField} already exists. Please login instead.`
        });
      }

      if (err.name === "MongooseError" && err.message.includes("buffering timed out")) {
        return res.status(503).json({
          msg: "Database connection timed out. Please check your internet connection and verify MongoDB Atlas IP whitelist."
        });
      }

      return res.status(500).json({ msg: err.message || "Server error" });
    }
  }
);

// @route   POST api/auth/login
router.post(
  "/login",
  checkDbConnection,
  [
    body("password", "Password is required").exists()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { phone, email, password } = req.body;

    if (!phone && !email) {
      return res.status(400).json({ errors: [{ msg: "Please provide either an email or phone number" }] });
    }

    try {
      const query = email
        ? { email: email.trim().toLowerCase() }
        : { phone: phone.trim() };

      // Lean read skips full Mongoose hydration overhead
      const user = await User.findOne(query).lean();

      if (!user) {
        return res.status(400).json({ errors: [{ msg: "Invalid Credentials" }] });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({ errors: [{ msg: "Invalid Credentials" }] });
      }

      const userId = user._id.toString();
      const payload = { id: userId };
      const secret = process.env.JWT_SECRET || "default_jwt_secret_agrihub";
      const token = jwt.sign(payload, secret, { expiresIn: "7d" });

      delete user.password;
      return res.json({ token, user });
    } catch (err) {
      console.error("Login error:", err);

      if (err.name === "MongooseError" && err.message.includes("buffering timed out")) {
        return res.status(503).json({
          msg: "Database connection timed out. Please check your internet connection and verify MongoDB Atlas IP whitelist."
        });
      }

      return res.status(500).json({ msg: err.message || "Server error" });
    }
  }
);

// @route   GET api/auth/me
router.get("/me", [checkDbConnection, auth], async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password").lean();
    res.json(user);
  } catch (err) {
    console.error("Auth /me error:", err);
    res.status(500).json({ msg: err.message || "Server Error" });
  }
});

// @route   PUT api/auth/me
router.put(
  "/me",
  [
    checkDbConnection,
    auth,
    body("name", "Name cannot be empty").optional().trim().notEmpty(),
    body("email", "Please include a valid email").optional({ values: "falsy" }).isEmail(),
    body("phone", "Please include a valid phone number").optional().isLength({ min: 10, max: 15 }),
    body("district", "District cannot be empty").optional().trim().notEmpty()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const user = await User.findById(req.user.id);
      if (!user) {
        return res.status(404).json({ msg: "User not found" });
      }

      const { name, email, phone, state, district, village, bio, crops, avatar } = req.body;

      if (typeof phone === "string" && phone.trim() !== "") {
        const rawPhone = phone.trim();
        const formattedPhone = rawPhone.startsWith("+") ? rawPhone : `+91${rawPhone}`;
        if (!isValidPhoneNumber(formattedPhone, "IN")) {
          return res.status(400).json({ msg: "The phone number is invalid. Please enter a real 10-digit mobile number." });
        }
        if (formattedPhone !== user.phone) {
          const existingPhone = await User.findOne({ phone: formattedPhone, _id: { $ne: user._id } }).select("_id").lean();
          if (existingPhone) {
            return res.status(400).json({ msg: "Another account is already using this phone number." });
          }
          user.phone = formattedPhone;
        }
      }

      if (email !== undefined) {
        const cleanEmail = typeof email === "string" && email.trim() !== ""
          ? email.trim().toLowerCase()
          : undefined;

        if (cleanEmail) {
          const existingEmail = await User.findOne({ email: cleanEmail, _id: { $ne: user._id } }).select("_id").lean();
          if (existingEmail) {
            return res.status(400).json({ msg: "Another account is already using this email." });
          }
          user.email = cleanEmail;
        } else {
          user.email = undefined;
        }
      }

      if (typeof name === "string" && name.trim()) user.name = name.trim();
      if (typeof state === "string" && state.trim()) user.state = state.trim();
      if (typeof district === "string" && district.trim()) user.district = district.trim();
      if (typeof village === "string") user.village = village.trim();
      if (typeof bio === "string") user.bio = bio.trim().slice(0, 160);
      if (typeof crops === "string") user.crops = crops.trim().slice(0, 100);
      if (typeof avatar === "string") user.avatar = avatar;

      await user.save();

      const updatedUser = user.toObject();
      delete updatedUser.password;
      return res.json({ user: updatedUser });
    } catch (err) {
      console.error("Update profile error:", err);
      if (err.code === 11000) {
        return res.status(400).json({ msg: "Phone number or email is already in use." });
      }
      return res.status(500).json({ msg: err.message || "Server Error" });
    }
  }
);

module.exports = router;
