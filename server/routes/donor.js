import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

const protect = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ message: "No token!" });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid token!" });
  }
};

// REGISTER AS DONOR
router.post("/register", protect, async (req, res) => {
  try {
    const { bloodGroup, latitude, longitude } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        isDonor: true,
        bloodGroup,
        location: {
          type: "Point",
          coordinates: [longitude, latitude],
        },
      },
      { new: true }
    ).select("-passwordHash -otp");

    res.json({ message: "✅ Registered as donor!", user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// UPDATE LOCATION
router.patch("/location", protect, async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    await User.findByIdAndUpdate(req.user.id, {
      location: {
        type: "Point",
        coordinates: [longitude, latitude],
      },
    });
    res.json({ message: "✅ Location updated!" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// NEARBY DONORS
router.get("/nearby", protect, async (req, res) => {
  try {
    const { lat, lng, bloodGroup } = req.query;

    const query = {
      isDonor: true,
      location: {
        $nearSphere: {
          $geometry: {
            type: "Point",
            coordinates: [parseFloat(lng), parseFloat(lat)],
          },
          $maxDistance: 10000,
        },
      },
      $or: [
        { lastDonatedAt: null },
        {
          lastDonatedAt: {
            $lte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
          },
        },
      ],
    };

    if (bloodGroup) query.bloodGroup = bloodGroup;

    const donors = await User.find(query)
      .select("name bloodGroup location phone")
      .limit(10);

    res.json({ donors });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CHECK ELIGIBILITY
router.get("/eligibility", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user.lastDonatedAt) {
      return res.json({ eligible: true, message: "✅ You can donate!" });
    }

    const daysSince = Math.floor(
      (Date.now() - user.lastDonatedAt) / (1000 * 60 * 60 * 24)
    );

    if (daysSince >= 90) {
      return res.json({ eligible: true, message: "✅ You can donate!" });
    }

    res.json({
      eligible: false,
      message: `❌ Wait ${90 - daysSince} more days.`,
      daysLeft: 90 - daysSince,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DONOR PROFILE
router.get("/profile", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-passwordHash -otp");
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;