import express from "express";
import jwt from "jsonwebtoken";
import SOSRequest from "../models/SOSRequest.js";
import User from "../models/User.js";
import { io } from "../index.js";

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

// CREATE SOS
router.post("/create", protect, async (req, res) => {
  try {
    const { bloodGroup, unitsNeeded, latitude, longitude } = req.body;

    const sos = await SOSRequest.create({
      patientId: req.user.id,
      bloodGroup,
      unitsNeeded,
      location: {
        type: "Point",
        coordinates: [longitude, latitude],
      },
    });

    const nearbyDonors = await User.find({
      isDonor: true,
      bloodGroup,
      location: {
        $nearSphere: {
          $geometry: {
            type: "Point",
            coordinates: [longitude, latitude],
          },
          $maxDistance: 10000,
        },
      },
    }).limit(5);

    io.emit("sos:created", {
      sosId: sos._id,
      bloodGroup,
      unitsNeeded,
      location: { latitude, longitude },
      message: `🚨 Emergency! ${bloodGroup} blood needed nearby!`,
    });

    res.status(201).json({
      message: "✅ SOS created! Donors notified!",
      sos,
      nearbyDonorsCount: nearbyDonors.length,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ACCEPT SOS
router.post("/:id/accept", protect, async (req, res) => {
  try {
    const sos = await SOSRequest.findById(req.params.id);
    if (!sos) return res.status(404).json({ message: "SOS not found!" });
    if (sos.status !== "OPEN") {
      return res.status(400).json({ message: "SOS already handled!" });
    }

    sos.status = "MATCHED";
    sos.matchedDonorId = req.user.id;
    await sos.save();

    const donor = await User.findById(req.user.id).select("name phone bloodGroup");

    io.emit("sos:accepted", {
      sosId: sos._id,
      donor: { name: donor.name, phone: donor.phone },
      message: `✅ Donor found! ${donor.name} is coming!`,
    });

    res.json({ message: "✅ SOS accepted!", sos, donor });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// FULFILL SOS
router.post("/:id/fulfill", protect, async (req, res) => {
  try {
    const sos = await SOSRequest.findById(req.params.id);
    if (!sos) return res.status(404).json({ message: "SOS not found!" });

    sos.status = "FULFILLED";
    await sos.save();

    await User.findByIdAndUpdate(sos.matchedDonorId, {
      lastDonatedAt: new Date(),
      $inc: { points: 100 },
      $push: { badges: "Lifesaver" },
    });

    io.emit("sos:fulfilled", {
      sosId: sos._id,
      message: "🎉 Blood donated! Life saved!",
    });

    res.json({ message: "🎉 SOS fulfilled! Life saved!" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET SOS
router.get("/:id", protect, async (req, res) => {
  try {
    const sos = await SOSRequest.findById(req.params.id)
      .populate("patientId", "name phone")
      .populate("matchedDonorId", "name phone bloodGroup");
    if (!sos) return res.status(404).json({ message: "SOS not found!" });
    res.json({ sos });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ACTIVE NEARBY SOS
router.get("/active/nearby", protect, async (req, res) => {
  try {
    const { lat, lng } = req.query;
    const activeSOS = await SOSRequest.find({
      status: "OPEN",
      location: {
        $nearSphere: {
          $geometry: {
            type: "Point",
            coordinates: [parseFloat(lng), parseFloat(lat)],
          },
          $maxDistance: 10000,
        },
      },
    }).populate("patientId", "name phone");
    res.json({ activeSOS });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
``