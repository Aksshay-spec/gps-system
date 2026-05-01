//server/models/Location.js
import mongoose from "mongoose";

const locationSchema = new mongoose.Schema(
  {
    name: String,
    lat: Number,
    lng: Number,
  },
  { timestamps: true }
);

export default mongoose.model("Location", locationSchema);