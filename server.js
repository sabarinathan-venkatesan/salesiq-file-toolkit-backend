const express = require("express");
const multer = require("multer");
const sharp = require("sharp");
const fs = require("fs");

const app = express();
app.use(express.json());
app.use("/files", express.static("output"));

const upload = multer({ dest: "uploads/" });

// ------------------ 1) FILE CONVERTER (DEMO: convert to .pdf) ------------------
app.post("/convert", upload.single("file"), async (req, res) => {
  try {
    const input = req.file;
    const newPath = `output/${Date.now()}.pdf`;

    // For contest demo: just copy file & change extension
    fs.copyFileSync(input.path, newPath);

    res.json({
      success: true,
      download_url: `${req.protocol}://${req.get("host")}/${newPath}`
    });
  } catch (err) {
    res.json({ success: false, error: err.toString() });
  }
});

// ------------------ 2) FILE COMPRESS (IMAGE ONLY) ------------------
app.post("/compress", upload.single("file"), async (req, res) => {
  try {
    const input = req.file.path;
    const output = `output/${Date.now()}_compressed.jpg`;

    await sharp(input)
      .jpeg({ quality: 50 }) // compress 50%
      .toFile(output);

    res.json({
      success: true,
      download_url: `${req.protocol}://${req.get("host")}/${output}`
    });
  } catch (err) {
    res.json({ success: false, error: err.toString() });
  }
});

// ------------------ 3) FILE RENAME ------------------
app.post("/rename", upload.single("file"), async (req, res) => {
  try {
    const newName = req.body.new_name || "renamed_file";
    const output = `output/${newName}`;

    fs.copyFileSync(req.file.path, output);

    res.json({
      success: true,
      download_url: `${req.protocol}://${req.get("host")}/${output}`
    });
  } catch (err) {
    res.json({ success: false, error: err.toString() });
  }
});

// ------------------ START SERVER ------------------
app.listen(3000, () => {
  console.log("Backend running on http://localhost:3000");
});
