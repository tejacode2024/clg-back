const router = require("express").Router();
const auth = require("../middleware/auth");
const { generateExcel } = require("../utils/excel");

/* GET /api/export/excel — admin: download full Excel report */
router.get("/excel", auth, async (req, res) => {
  try {
    const buffer = await generateExcel();
    const today = new Date().toISOString().slice(0, 10);
    res.setHeader("Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition",
      `attachment; filename="clgbites-orders-${today}.xlsx"`);
    res.send(buffer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate Excel" });
  }
});

module.exports = router;
