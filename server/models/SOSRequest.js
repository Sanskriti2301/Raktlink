import mongoose from "mongoose";

const sosRequestSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    bloodGroup: {
      type: String,
      enum: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"],
      required: true,
    },
    unitsNeeded: {
      type: Number,
      required: true,
      default: 1,
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number],
        required: true,
      },
    },
    status: {
      type: String,
      enum: ["OPEN", "MATCHED", "FULFILLED", "EXPIRED"],
      default: "OPEN",
    },
    matchedDonorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 2 * 60 * 60 * 1000),
    },
  },
  { timestamps: true }
);

sosRequestSchema.index({ location: "2dsphere" });

const SOSRequest = mongoose.model("SOSRequest", sosRequestSchema);
export default SOSRequest;