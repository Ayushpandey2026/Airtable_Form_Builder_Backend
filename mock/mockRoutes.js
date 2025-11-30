// mock/mockRoutes.js
const express = require("express");
const router = express.Router();

router.get("/airtable/bases", (req,res) => {
  res.json({ bases: [ { id: "base1", name: "Dev Base" } ] });
});

router.get("/airtable/bases/:baseId/tables", (req,res) => {
  res.json({ tables: [ { id: "tblUsers", name: "Users" }, { id: "tblLeads", name: "Leads" } ] });
});

router.get("/airtable/bases/:baseId/tables/:tableId/fields", (req,res) => {
  res.json({
    fields: [
      { id: "fld_name", name: "Name", type: "short_text" },
      { id: "fld_bio", name: "Bio", type: "long_text" },
      { id: "fld_role", name: "Role", type: "single_select", options: { choices: [{name:"Engineer"},{name:"Designer"}] } },
      { id: "fld_skills", name: "Skills", type: "multipleSelects", options: { choices: [{name:"React"},{name:"Node"}] } },
      { id: "fld_cv", name: "CV", type: "attachments" }
    ]
  });
});

module.exports = router;
