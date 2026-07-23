import mongoose, { Schema } from "mongoose";

const volunteerSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    score: { type: Number, default: 0 },
    deliveries: { type: Number, default: 0 },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    available: { type: Boolean, default: true },
    userId: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

export const Volunteer = mongoose.models.Volunteer || mongoose.model("Volunteer", volunteerSchema);
