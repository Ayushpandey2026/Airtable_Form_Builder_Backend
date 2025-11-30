// routes/forms.js
const express = require("express");
const router = express.Router();
const ensureAuth = require("../utils/ensureAuth");
const Form = require("../models/Form");
const ResponseModel = require("../models/Response");
const User = require("../models/User");
const { axios } = require("../config/airtableClient");

/**
 * Create a new form (save schema)
 */
router.post("/", ensureAuth, async (req, res) => {
  try {
    const { title, baseId, tableId, questions } = req.body;
    const form = new Form({
      owner: req.session.userId,
      title,
      baseId,
      tableId,
      questions
    });
    await form.save();
    return res.json(form);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to create form" });
  }
});

/**
 * List forms for current user
 */
router.get("/", ensureAuth, async (req, res) => {
  const forms = await Form.find({ owner: req.session.userId }).lean();
  res.json(forms);
});

/**
 * Get a single form by id
 */
router.get("/:id", ensureAuth, async (req, res) => {
  const form = await Form.findById(req.params.id).lean();
  if (!form) return res.status(404).json({ message: "Not found" });
  res.json(form);
});

/**
 * Submit form answers (save to Airtable and DB)
 */
router.post("/:id/submit", ensureAuth, async (req, res) => {
  try {
    const form = await Form.findById(req.params.id);
    if (!form) return res.status(404).json({ message: "Form not found" });

    const user = await User.findById(req.session.userId);
    if (!user) return res.status(400).json({ message: "User token missing" });

    const answers = req.body.answers || {};

    // Map answers to Airtable record fields: mapping expects question.airtableFieldId
    const fields = {};
    form.questions.forEach(q => {
      const val = answers[q.questionKey];
      if (val === undefined || val === null) return;
      // convert to Airtable expected shape
      if (q.type === "multi_select" && Array.isArray(val)) {
        fields[q.airtableFieldId] = val;
      } else if (q.type === "attachment") {
        // attachments must be an array of objects with url/name
        // For simplicity: if frontend uploads file to some hosting and provides url
        fields[q.airtableFieldId] = val; // expect proper shape
      } else {
        fields[q.airtableFieldId] = val;
      }
    });

    // Create Airtable record
    const airtableResp = await axios.post(`https://api.airtable.com/v0/${form.baseId}/${encodeURIComponent(form.tableId)}`, {
      fields
    }, {
      headers: { Authorization: `Bearer ${user.accessToken}`, "Content-Type": "application/json" }
    }).catch(e => {
      console.error("Airtable record create error:", e.response?.data || e.message);
      throw e;
    });

    const recordId = airtableResp.data?.id || null;

    const responseDoc = new ResponseModel({
      formId: form._id,
      airtableRecordId: recordId,
      answers,
      status: "synced"
    });
    await responseDoc.save();

    res.json({ ok: true, airtableRecordId: recordId, savedResponse: responseDoc });
  } catch (err) {
    console.error("submit error:", err.response?.data || err.message || err);
    res.status(500).json({ message: "Submit failed" });
  }
});

/**
 * Get responses for a form (DB only)
 */
router.get("/:id/responses", ensureAuth, async (req, res) => {
  const responses = await ResponseModel.find({ formId: req.params.id }).sort({ createdAt: -1 }).lean();
  res.json(responses);
});

module.exports = router;
