// Occurrences API endpoints for backend synchronization
const express = require("express");
const router = express.Router();
const { readOccurrencesData, writeOccurrencesData } = require("./occurrencesStore");
//const fs = require("fs");
//const Papa = require("papaparse");

// GET all occurrences
router.get("/", (req, res) => {
  const data = readOccurrencesData();
  res.json(data.occurrences || []);
});

// POST new occurrence (manual entry)
router.post("/", (req, res) => {
  const data = readOccurrencesData();
  const { date, lat, lon, species, datasetId } = req.body;
  if (!date || lat === undefined || lon === undefined || !species || !Array.isArray(species) || species.length === 0) {
    return res.status(400).json({ error: "Missing required fields or invalid species array." });
  }
  // Generate a unique id (timestamp + random)
  const id = `${Date.now()}_${Math.floor(Math.random() * 10000)}`;
  const occurrence = { id, date, lat, lon, species, datasetId };
  data.occurrences.push(occurrence);
  writeOccurrencesData(data);
  res.status(201).json(occurrence);
});

// DELETE occurrence by id (if needed)
router.delete("/:id", (req, res) => {
  const { id } = req.params;
  const data = readOccurrencesData();
  const idx = data.occurrences.findIndex((o) => o.id === id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });
  const deleted = data.occurrences.splice(idx, 1);
  writeOccurrencesData(data);
  res.json({ success: true, deleted: deleted[0] });
});

module.exports = router;
