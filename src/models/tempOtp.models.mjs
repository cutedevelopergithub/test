import mongoose from "mongoose";

const tempOtpSchema = new mongoose.Schema(
  {
    UserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    Otp: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

// Add TTL index for document expiration
tempOtpSchema.index({ createdAt: 1 }, { expireAfterSeconds: 600 });

export default mongoose.model("TempOtp", tempOtpSchema);