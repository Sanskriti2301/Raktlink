import express from "express";
import jwt from "jsonwebtoken";
import BloodBank from "../models/BloodBank.js";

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

// ADD BANK
router.post("/add", protect, async (req, res) => {
  try {
    const { name, address, latitude, longitude, contactPhone } = req.body;
    const bank = await BloodBank.create({
      name,
      address,
      location: {
        type: "Point",
        coordinates: [longitude, latitude],
      },
      contactPhone,
      inventory: [
        { bloodGroup: "A+", units: 0 },
        { bloodGroup: "A-", units: 0 },
        { bloodGroup: "B+", units: 0 },
        { bloodGroup: "B-", units: 0 },
        { bloodGroup: "O+", units: 0 },
        { bloodGroup: "O-", units: 0 },
        { bloodGroup: "AB+", units: 0 },
        { bloodGroup: "AB-", units: 0 },
      ],
    });
    res.status(201).json({ message: "✅ Blood bank added!", bank });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// NEARBY BANKS
router.get("/nearby", protect, async (req, res) => {
  try {
    const { lat, lng } = req.query;
    const banks = await BloodBank.find({
      location: {
        $nearSphere: {
          $geometry: {
            type: "Point",
            coordinates: [parseFloat(lng), parseFloat(lat)],
          },
          $maxDistance: 20000,
        },
      },
    }).limit(10);
    res.json({ banks });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// UPDATE INVENTORY
router.patch("/:id/inventory", protect, async (req, res) => {
  try {
    const { bloodGroup, units } = req.body;
    const bank = await BloodBank.findById(req.params.id);
    if (!bank) return res.status(404).json({ message: "Bank not found!" });

    const item = bank.inventory.find((i) => i.bloodGroup === bloodGroup);
    if (item) {
      item.units = units;
      item.lastUpdated = new Date();
    }
    await bank.save();
    res.json({ message: `✅ Updated! ${bloodGroup}: ${units} units`, bank });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET ALL BANKS
router.get("/", protect, async (req, res) => {
  try {
    const banks = await BloodBank.find({ isVerified: true });
    res.json({ banks });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET SINGLE BANK
router.get("/:id", protect, async (req, res) => {
  try {
    const bank = await BloodBank.findById(req.params.id);
    if (!bank) return res.status(404).json({ message: "Bank not found!" });
    res.json({ bank });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;