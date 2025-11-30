// server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const session = require("express-session");
const mongoose = require("mongoose");
const authRoutes = require("./routes/auth");
const airtableRoutes = require("./routes/airtable");
const formRoutes = require("./routes/forms");
const webhookRoutes = require("./routes/webhooks");
const mockRoutes = require("./mock/mockRoutes");

const app = express();
app.use(express.json());

// CORS - allow frontend host
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true
}));

// session (dev friendly)
app.use(session({
  secret: process.env.SESSION_SECRET || "devsecret",
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false } // secure:true if HTTPS
}));

// connect mongo
mongoose.connect(process.env.MONGO_URI)
  .then(()=> console.log("MongoDB connected"))
  .catch(err => {
    console.error("MongoDB connection error:", err.message || err);
    process.exit(1);
  });

// routes
app.use("/auth", authRoutes);
app.use("/airtable", airtableRoutes);
app.use("/forms", formRoutes);
app.use("/webhooks", webhookRoutes);

// optional mock routes for dev (remove in prod)
app.use("/mock", mockRoutes);

app.get("/", (req, res) => res.send("Airtable Forms Backend running"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server listening ${PORT}`));
