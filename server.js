const { matchTracks } = require("./matcher");
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { getSheetRows } = require("./sheets");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    ok: true,
    message: "Music matcher API is running",
  });
});

app.post("/match", async (req, res) => {
  try {
    const tracks = await getSheetRows();
    const input = req.body;

    const matches = matchTracks(tracks, input);

    res.json({
      success: true,
      mode: input.mode || null,
      count: matches.length,
      primary_track: matches[0] || null,
      alternatives: matches.slice(1),
      matches,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      error: "Matching failed",
      details: err.message,
    });
  }
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});