// utils/airtable.js
const qs = require("qs");
const { axios } = require("../config/airtableClient");
const { TOKEN_URL, META_ME_URL, API_BASE } = require("../config/airtableClient");

const CLIENT_ID = process.env.AIRTABLE_CLIENT_ID;
const CLIENT_SECRET = process.env.AIRTABLE_CLIENT_SECRET;
const REDIRECT_URI = process.env.AIRTABLE_REDIRECT_URI;

/**
 * Exchange authorization code for tokens
 */
async function exchangeCode(code) {
  const payload = qs.stringify({
    grant_type: "authorization_code",
    code,
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
    redirect_uri: REDIRECT_URI
  });

  const resp = await axios.post(TOKEN_URL, payload, { headers: { "Content-Type": "application/x-www-form-urlencoded" } });
  return resp.data;
}

/**
 * Refresh access token using refresh token
 */
async function refreshToken(refreshToken) {
  const payload = qs.stringify({
    grant_type: "refresh_token",
    refresh_token: refreshToken,
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET
  });
  const resp = await axios.post(TOKEN_URL, payload, { headers: { "Content-Type": "application/x-www-form-urlencoded" } });
  return resp.data;
}

/**
 * Get profile/meta for the current token
 */
async function getProfile(accessToken) {
  const res = await axios.get(META_ME_URL, { headers: { Authorization: `Bearer ${accessToken}` } });
  return res.data;
}

/**
 * Helper to call Airtable REST API table endpoints
 */
async function listBases(accessToken) {
  // Airtable meta doesn't provide a "list bases" endpoint in the same way; 
  // Many implementations use meta API or the user's workspace info. For dev we attempt meta
  const res = await axios.get(`${API_BASE}/meta/bases`, { headers: { Authorization: `Bearer ${accessToken}` } }).catch(() => null);
  // Fallback: try meta/me to extract accessible bases (structure may vary)
  if (res && res.data) return res.data;
  const me = await getProfile(accessToken);
  return me;
}

module.exports = {
  exchangeCode,
  refreshToken,
  getProfile,
  listBases
};
