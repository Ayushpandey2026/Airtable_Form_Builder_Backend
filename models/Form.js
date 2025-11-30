// models/Form.js
const mongoose = require("mongoose");

const QuestionSchema = new mongoose.Schema({
  questionKey: String,
  airtableFieldId: String,
  label: String,
  type: String,
  required: { type:Boolean, default:false },
  options: [String], // for selects
  conditionalRules: { type: mongoose.Schema.Types.Mixed, default: null } // store rules object
}, { _id: false });

const FormSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  title: String,
  baseId: String,
  tableId: String,
  questions: [QuestionSchema]
}, { timestamps: true });

module.exports = mongoose.model("Form", FormSchema);
