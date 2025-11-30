// models/Response.js
const mongoose = require("mongoose");

const ResponseSchema = new mongoose.Schema({
  formId: { type: mongoose.Schema.Types.ObjectId, ref: 'Form' },
  airtableRecordId: String,
  answers: { type: mongoose.Schema.Types.Mixed },
  status: { type: String, default: "synced" },
  deletedInAirtable: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model("Response", ResponseSchema);
