
// routes/auth.js
const express = require("express");
const router = express.Router();
const qs = require("qs");
const { AUTHORIZE_URL } = require("../config/airtableClient");
const { exchangeCode, getProfile } = require("../utils/airtable");
const User = require("../models/User");

const CLIENT_ID = process.env.AIRTABLE_CLIENT_ID;
const REDIRECT_URI = process.env.AIRTABLE_REDIRECT_URI;
const FRONTEND = process.env.FRONTEND_URL || "http://localhost:5173";

/**
 * Start OAuth - redirect to Airtable
 */
router.get("/airtable", (req, res) => {
  const state = Math.random().toString(36).slice(2);
  req.session.oauthState = state; // store for CSRF check (dev)
  const params = {
    response_type: "code",
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    state,
    scope: "data.records:read data.records:write bases:read"
  };
  const url = `${AUTHORIZE_URL}?${qs.stringify(params)}`;
  res.redirect(url);
});

/**
 * Callback - exchange & store user
 */
router.get("/airtable/callback", async (req, res) => {
  try {
    const { code, state, error } = req.query;
    if (error) return res.status(400).send(`OAuth error: ${error}`);
    if (!code) return res.status(400).send("Missing code");

    // simple state check
    if (!req.session || req.session.oauthState !== state) {
      // For dev we allow it, but in prod you must validate.
      console.warn("Warning: state mismatch or missing (dev relaxed)");
    }

    // exchange token
    const tokenData = await exchangeCode(code);
    const accessToken = tokenData.access_token;

    // get profile
    const profile = await getProfile(accessToken);

    // upsert user
    let user = await User.findOne({ airtableUserId: profile?.id });
    if (!user) {
      user = new User({
        airtableUserId: profile?.id || profile?.account?.id || null,
        email: profile?.email || profile?.account?.email || "",
        name: profile?.name || profile?.account?.name || ""
      });
    }
    user.accessToken = tokenData.access_token;
    user.refreshToken = tokenData.refresh_token;
    user.tokenType = tokenData.token_type;
    if (tokenData.expires_in) user.expiresAt = new Date(Date.now() + tokenData.expires_in*1000);
    user.lastLoginAt = new Date();
    await user.save();

    // set session
    req.session.userId = user._id;

    // redirect to frontend (do not include tokens in URL)
    return res.redirect(`${FRONTEND}/?oauth=success`);
  } catch (err) {
    console.error("OAuth callback error:", err.response?.data || err.message || err);
    return res.status(500).send("OAuth callback failed");
  }
});

/**
 * Get current logged in user
 */
router.get("/me", async (req, res) => {
  if (!req.session || !req.session.userId) return res.json(null);
  const user = await User.findById(req.session.userId).lean();
  if (!user) return res.json(null);
  // return safe user (no tokens)
  return res.json({ _id: user._id, name: user.name, email: user.email });
});

/**
 * Logout
 */
router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ ok: true });
  });
});

module.exports = router;
