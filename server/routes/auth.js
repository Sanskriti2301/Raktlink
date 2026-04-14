import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

const generateTokens = (userId) => {
  const accessToken = jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: "15m" }
  );
  const refreshToken = jwt.sign(
    { id: userId },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: "7d" }
  );
  return { accessToken, refreshToken };
};

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const { name, phone, password, bloodGroup } = req.body;

    const existing = await User.findOne({ phone });
    if (existing) {
      return res.status(400).json({ message: "Phone already registered!" });
    }

    const user = await User.create({
      name,
      phone,
      passwordHash: password,
      bloodGroup,
    });

    const { accessToken, refreshToken } = generateTokens(user._id);

    res.status(201).json({
      message: "✅ Registered successfully!",
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        bloodGroup: user.bloodGroup,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { phone, password } = req.body;

    const user = await User.findOne({ phone });
    if (!user) {
      return res.status(404).json({ message: "User not found!" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Wrong password!" });
    }

    const { accessToken, refreshToken } = generateTokens(user._id);

    res.json({
      message: "✅ Login successful!",
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        bloodGroup: user.bloodGroup,
        isDonor: user.isDonor,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET PROFILE
router.get("/me", async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ message: "No token!" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-passwordHash -otp");

    res.json({ user });
  } catch (err) {
    res.status(401).json({ message: "Invalid token!" });
  }
});

export default router;