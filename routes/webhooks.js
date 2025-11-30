// routes/webhooks.js
const express = require("express");
const router = express.Router();
const ResponseModel = require("../models/Response");

/**
 * Airtable webhook receiver:
 * Expect events describing record created/updated/deleted with record id and fields.
 * This endpoint must be configured in Airtable webhook settings to call your URL.
 */
router.post("/airtable", async (req, res) => {
  try {
    const payload = req.body;
    // Airtable webhook payload shape varies; handle common cases:
    // For example: { type: "record.updated", record: { id, fields }, baseId, tableId }
    const events = payload.events || (payload.record ? [payload] : []);
    if (!events.length) {
      // fallback: if payload has 'record' directly
      if (payload.record && payload.type) events.push(payload);
    }

    for (const ev of events) {
      const type = ev.type || payload.type;
      const record = ev.record || payload.record;
      const recordId = record?.id;

      if (!recordId) continue;

      // find local response by airtableRecordId
      const doc = await ResponseModel.findOne({ airtableRecordId: recordId });
      if (!doc) continue;

      if (type && type.includes("deleted")) {
        doc.deletedInAirtable = true;
        doc.status = "deleted";
        await doc.save();
      } else {
        // update answers if fields provided
        if (record.fields) {
          doc.answers = { ...doc.answers, ...record.fields };
          doc.status = "updated";
          await doc.save();
        }
      }
    }

    res.json({ ok: true });
  } catch (err) {
    console.error("webhook handling error:", err.message || err);
    res.status(500).json({ message: "Webhook handler error" });
  }
});

module.exports = router;
