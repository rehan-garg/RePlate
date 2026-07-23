import mongoose, { Schema } from "mongoose";

const donationSchema = new Schema(
  {
    donorId: { type: String },
    donorName: { type: String, required: true },
    imageUrl: { type: String },
    foodName: { type: String, required: true },
    category: { type: String, required: true },
    quantityServings: { type: Number, required: true, default: 10 },
    storageMethod: { type: String, default: "room_temperature" },
    preparedAt: { type: Date, default: Date.now },
    pickupDeadline: { type: Date },
    address: { type: String, default: "" },
    lat: { type: Number, default: 0 },
    lng: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["pending", "matched", "accepted", "in_transit", "delivered", "expired", "cancelled"],
      default: "pending",
    },
    assignedNgoId: { type: String },
    assignedVolunteerId: { type: String },
    assignedVolunteerName: { type: String },
    estimatedPickupTime: { type: String },
    timeline: [
      {
        at: { type: Date, default: Date.now },
        label: String,
        by: String,
      },
    ],
    ai: {
      foodName: String,
      category: String,
      confidence: Number,
      rescueWindowHours: Number,
      urgencyScore: Number,
      urgencyLevel: String,
      notes: String,
    },
  },
  { timestamps: true },
);

export const Donation = mongoose.models.Donation || mongoose.model("Donation", donationSchema);
