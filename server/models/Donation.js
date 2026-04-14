import mongoose from "mongoose";

const donationSchema = new mongoose.Schema(
  {
    donorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    bloodBankId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BloodBank",
      required: true,
    },
    sosId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SOSRequest",
      default: null,
    },
    units: {
      type: Number,
      required: true,
      default: 1,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    blockchainTxHash: {
      type: String,
      default: null,
    },
    nftTokenId: {
      type: Number,
      default: null,
    },
    certificateQR: {
      type: String,
      default: null,
    },
    donatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const Donation = mongoose.model("Donation", donationSchema);
export default Donation;