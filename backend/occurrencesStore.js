
// Occurrences data store and helpers
const fs = require("fs");
const path = require("path");
const occurrencesFilePath = path.join(__dirname, "./data/occurrences.json");


function readOccurrencesData() {
  if (!fs.existsSync(occurrencesFilePath)) {
    return { occurrences: [] };
  }
  const data = fs.readFileSync(occurrencesFilePath, "utf8");
  return JSON.parse(data);
}

function writeOccurrencesData(data) {
  fs.writeFileSync(occurrencesFilePath, JSON.stringify(data, null, 2), "utf8");
}

module.exports = {
  readOccurrencesData,
  writeOccurrencesData,
};
