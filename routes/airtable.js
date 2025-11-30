// routes/airtable.js
const express = require("express");
const router = express.Router();
const ensureAuth = require("../utils/ensureAuth");
const User = require("../models/User");
const { axios } = require("../config/airtableClient");

// Fetch list of bases accessible by logged-in user (best-effort)
router.get("/bases", ensureAuth, async (req, res) => {
  try {
    const user = await User.findById(req.session.userId);
    if (!user || !user.accessToken) return res.status(400).json({ message: "No token" });

    // Airtable meta endpoints may differ; using meta/me
    const profile = await axios.get("https://api.airtable.com/v0/meta/bases", {
      headers: { Authorization: `Bearer ${user.accessToken}` }
    }).catch(async () => {
      // fallback to meta/me
      const me = await axios.get("https://api.airtable.com/v0/meta/me", {
        headers: { Authorization: `Bearer ${user.accessToken}` }
      });
      return me;
    });

    return res.json(profile.data || {});
  } catch (err) {
    console.error("Error fetching bases:", err.response?.data || err.message || err);
    return res.status(500).json({ message: "Failed to fetch bases" });
  }
});

// Fetch tables for base (this uses Airtable REST Table endpoint - adapt if needed)
router.get("/bases/:baseId/tables", ensureAuth, async (req, res) => {
  try {
    const user = await User.findById(req.session.userId);
    const baseId = req.params.baseId;
    // Airtable metadata api for tables may be under meta/bases/{baseId}/tables
    const resp = await axios.get(`https://api.airtable.com/v0/meta/bases/${baseId}/tables`, {
      headers: { Authorization: `Bearer ${user.accessToken}` }
    }).catch(e => {
      console.error("tables fetch error:", e.response?.data || e.message);
      return { data: { tables: [] } };
    });
    return res.json(resp.data);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to fetch tables" });
  }
});

// Fetch fields for a table
router.get("/bases/:baseId/tables/:tableId/fields", ensureAuth, async (req, res) => {
  try {
    const user = await User.findById(req.session.userId);
    const { baseId, tableId } = req.params;
    const resp = await axios.get(`https://api.airtable.com/v0/meta/bases/${baseId}/tables/${tableId}/fields`, {
      headers: { Authorization: `Bearer ${user.accessToken}` }
    }).catch(e => {
      console.error("fields fetch error:", e.response?.data || e.message);
      return { data: { fields: [] } };
    });
    // Normalize types to frontend mapping if needed
    return res.json(resp.data);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to fetch fields" });
  }
});

module.exports = router;
