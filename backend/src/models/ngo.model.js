import mongoose, { Schema } from "mongoose";

const ngoSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    address: { type: String, default: "" },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    capacity: { type: Number, default: 100 },
    demandScore: { type: Number, default: 0.5 },
    userId: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

export const Ngo = mongoose.models.Ngo || mongoose.model("Ngo", ngoSchema);
