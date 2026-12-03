const mongoose = require("mongoose");

const CropSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
  location: { type: String, required: true },
  sellerName: { type: String, required: true },
  sellerContact: { type: String, required: true },
  sellerEmail: { type: String },
  status: {
    type: String,
    enum: ["Available", "Sold Out"],
    default: "Available",
  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Crop", CropSchema);
