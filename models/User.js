// models/User.js
const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  airtableUserId: { type: String, index: true },
  email: String,
  name: String,
  accessToken: String,
  refreshToken: String,
  tokenType: String,
  expiresAt: Date,
  lastLoginAt: Date
}, { timestamps: true });

module.exports = mongoose.model("User", UserSchema);
