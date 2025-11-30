// config/airtableClient.js
const axios = require("axios");

const TOKEN_URL = "https://airtable.com/oauth2/v1/token";
const AUTHORIZE_URL = "https://airtable.com/oauth2/v1/authorize";
const META_ME_URL = "https://api.airtable.com/v0/meta/me";
const API_BASE = "https://api.airtable.com/v0";

module.exports = {
  TOKEN_URL,
  AUTHORIZE_URL,
  META_ME_URL,
  API_BASE,
  axios
};
