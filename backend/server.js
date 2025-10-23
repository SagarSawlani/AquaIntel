const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");
const multer = require("multer");
const upload = multer({ dest: "backend/data/uploads/" });
const Papa = require("papaparse");

const app = express();
const PORT = 4000;

// Middleware to parse incoming JSON bodies
app.use(express.json());

// Enable CORS for all routes
app.use(cors());

// --- CORE HELPER FUNCTIONS (Place these near the top) ---

// Assuming readOccurrencesData and writeOccurrencesData are available
const { readOccurrencesData, writeOccurrencesData } = require("./occurrencesStore");
const { Parser } = require("json2csv");

// Helper: read/write for eDNA data
const ednaFilePath = path.join(__dirname, "./data/edna.json");
function readEdnaData() {
    if (!fs.existsSync(ednaFilePath)) {
        return { samples: [] };
    }
    const data = fs.readFileSync(ednaFilePath, "utf8");
    return JSON.parse(data);
}
function writeEdnaData(data) {
    fs.writeFileSync(ednaFilePath, JSON.stringify(data, null, 2), "utf8");
}

// Helper: read/write for datasets data
const datasetFilePath = path.join(process.cwd(), "data", "datasets.json");
function readDatasetData() {
    if (!fs.existsSync(datasetFilePath)) {
        return { datasets: [] };
    }
    const data = fs.readFileSync(datasetFilePath, "utf8");
    return JSON.parse(data);
}
function writeDatasetData(data) {
    fs.writeFileSync(datasetFilePath, JSON.stringify(data, null, 2), "utf8");
}

// **GLOBAL KEY MAPPING HELPER**
// Maps case-insensitive header names to their actual key
const keyMap = (row) => {
    const map = {};
    for (const k of Object.keys(row)) {
        map[k.toLowerCase()] = k;
    }
    return map;
};

// **COORDINATE ROUNDING HELPER**
function roundCoord(coord) {
    return Math.round(coord * 100000) / 100000;
}


// ⚠️ YOU MUST REPLACE THIS PLACEHOLDER FUNCTION WITH YOUR ACTUAL AI INTEGRATION LOGIC
// It receives the raw data and should return an object matching the AnalyzeDatasetsOutput type
async function callAIPoweredCorrelationAnalysis(aggregatedData, datasetsMeta) {
    console.log(`[AI Analysis] Received data for: ${datasetsMeta.map(d => d.title).join(', ')}. Starting simulated AI flow...`);
    
    // Simulate AI processing time
    await new Promise(resolve => setTimeout(resolve, 2500));

    const datasetIds = datasetsMeta.map(d => d.id);
    
    // --- FIXED MOCK RESPONSE STRUCTURE ---
    const mockInsights = `
1) **Strong Inverse Correlation (SST & Fisheries):** Analysis of the Oceanographic data (ID: ${datasetIds[0] || 'A'}) and Fisheries data (ID: ${datasetIds[1] || 'B'}) shows that high Sea Surface Temperatures correlate strongly with reduced catch volumes. This suggests a thermal impact on the target species' distribution.
2) **eDNA and Salinity Trends:** eDNA diversity showed minor fluctuations but generally trended inversely with regional salinity measurements over the last year, indicating changes in water chemistry may affect microbial communities.
3) **Data Sparsity Warning:** Datasets are sparse in the months of December and January, limiting the confidence of seasonal correlation findings.
    `;

    // FIXED: Generate proper chart data that matches frontend expectations
    const mockChartData = [
        { Year: 2018, [datasetsMeta[0]?.title || 'Dataset 1']: 22, [datasetsMeta[1]?.title || 'Dataset 2']: 85 },
        { Year: 2019, [datasetsMeta[0]?.title || 'Dataset 1']: 23, [datasetsMeta[1]?.title || 'Dataset 2']: 78 },
        { Year: 2020, [datasetsMeta[0]?.title || 'Dataset 1']: 25, [datasetsMeta[1]?.title || 'Dataset 2']: 65 },
        { Year: 2021, [datasetsMeta[0]?.title || 'Dataset 1']: 24, [datasetsMeta[1]?.title || 'Dataset 2']: 72 },
        { Year: 2022, [datasetsMeta[0]?.title || 'Dataset 1']: 26, [datasetsMeta[1]?.title || 'Dataset 2']: 55 },
        { Year: 2023, [datasetsMeta[0]?.title || 'Dataset 1']: 27, [datasetsMeta[1]?.title || 'Dataset 2']: 48 },
    ];

    console.log(`[AI Analysis] Generated chart data keys:`, Object.keys(mockChartData[0] || {}));

    // If we have more than 2 datasets, add additional data series
    if (datasetsMeta.length > 2) {
        mockChartData.forEach((point, index) => {
            point[datasetsMeta[2]?.title || 'Dataset 3'] = 30 + Math.sin(index) * 10 + Math.random() * 5;
        });
    }
    
    console.log(`[AI Analysis] Generated chart data with keys: ${Object.keys(mockChartData[0] || {}).join(', ')}`);
    
    return {
        insights: mockInsights.trim(),
        chartData: mockChartData,
    };
    // -----------------------------------------------------------------
}


// --- Unified Geospatial Data API ---
app.get("/api/geospatial-data", async (req, res) => {
    try {
        const datasetData = readDatasetData();
        const datasets = datasetData.datasets || [];
        const geoMap = new Map(); // key: `${lat},${lon}`

        function upsertGeo(lat, lon, data) {
            // Use rounded coordinates for grouping
            const rLat = roundCoord(lat);
            const rLon = roundCoord(lon);
            const key = `${rLat},${rLon}`; 
            
            if (!geoMap.has(key)) {
                // Use original lat/lon for the value, but rounded key for lookup
                geoMap.set(key, { lat, lon, ...data }); 
            } else {
                Object.assign(geoMap.get(key), data);
            }
        }
        
        const getKey = (row, name) => {
            const keys = Object.keys(row);
            const idx = keys.findIndex(k => k.toLowerCase() === name.toLowerCase());
            return idx !== -1 ? keys[idx] : null;
        };

        for (const ds of datasets) {
            if (!ds.filePath || !fs.existsSync(ds.filePath)) continue;
            const fileContent = fs.readFileSync(ds.filePath, "utf8");
            const parsed = Papa.parse(fileContent, { header: true, skipEmptyLines: true });
            const rows = parsed.data || [];

            if (ds.dataType && ds.dataType.toLowerCase() === "oceanographic") {
                for (const row of rows) {
                    const lat = Number(row[getKey(row, "lat")] || row[getKey(row, "latitude")]);
                    const lon = Number(row[getKey(row, "lon")] || row[getKey(row, "longitude")]);
                    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
                    upsertGeo(lat, lon, {
                        sst: row[getKey(row, "thetao")] || row[getKey(row, "sst")],
                        salinity: row[getKey(row, "so")] || row[getKey(row, "salinity")],
                        uo: row[getKey(row, "uo")],
                        vo: row[getKey(row, "vo")],
                        datasetId: ds.id,
                    });
                }
            } else if (ds.dataType && ds.dataType.toLowerCase() === "edna") {
                for (const row of rows) {
                    const lat = Number(row[getKey(row, "lat")]);
                    const lon = Number(row[getKey(row, "lon")]);
                    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
                    const species = row[getKey(row, "eDNA_Species")] || row[getKey(row, "species")] || row[getKey(row, "taxon")] || row[getKey(row, "taxa")];
                    if (!species) continue;
                    
                    const rLat = roundCoord(lat); 
                    const rLon = roundCoord(lon);
                    const key = `${rLat},${rLon}`; 

                    if (!geoMap.has(key)) {
                        geoMap.set(key, { lat, lon, edna_species: [species], datasetId: ds.id });
                    } else {
                        const entry = geoMap.get(key);
                        if (!entry.edna_species) entry.edna_species = [];
                        if (!entry.edna_species.includes(species)) entry.edna_species.push(species);
                    }
                }
            }
        }

        res.json({ points: Array.from(geoMap.values()) });
    } catch (err) {
        console.error("/api/geospatial-data error:", err);
        res.status(500).json({ error: "Failed to aggregate geospatial data" });
    }
});


/* ------------------ AI CORRELATION API ------------------ */

// ✅ POST correlation analysis (Integrates with AI flow)
app.post("/api/correlation", async (req, res) => {
    const { datasetIds } = req.body;
    
    if (!datasetIds || datasetIds.length < 2) {
        return res.status(400).json({ error: "Please select at least two datasets for correlation analysis." });
    }

    try {
        const datasets = readDatasetData().datasets || [];

        // 1. Filter and verify the requested dataset IDs
        const selectedDatasetsMeta = datasets.filter(ds => datasetIds.includes(ds.id));

        if (selectedDatasetsMeta.length !== datasetIds.length) {
             return res.status(404).json({ error: "One or more selected datasets were not found." });
        }

        // 2. Aggregate the raw data from the CSVs
        const aggregatedData = {};
        for (const ds of selectedDatasetsMeta) {
            if (fs.existsSync(ds.filePath)) {
                const fileContent = fs.readFileSync(ds.filePath, "utf8");
                const parsed = Papa.parse(fileContent, { header: true, skipEmptyLines: true });
                aggregatedData[ds.id] = parsed.data;
            } else {
                 return res.status(500).json({ error: `File missing for dataset: ${ds.title}` });
            }
        }

        // 3. Call the external AI flow function
        const aiResponse = await callAIPoweredCorrelationAnalysis(aggregatedData, selectedDatasetsMeta);
        
        // 4. Return the AI results
        res.json(aiResponse);

    } catch (error) {
        console.error("AI Correlation Analysis Failed:", error);
        res.status(500).json({ error: "Failed to run AI correlation analysis." });
    }
});


/* ------------------ SPECIES (data.json) ------------------ */

// Helper: read species JSON 
const speciesFilePath = path.join(__dirname, "./data/data.json");
function readSpeciesData() {
    try {
        const fileContent = fs.readFileSync(speciesFilePath, "utf8");
        return JSON.parse(fileContent);
    } catch (err) {
        console.error("Error reading data.json:", err);
        return { mockSpecies: [] };
    }
}

// Helper: write species JSON 
function writeSpeciesData(data) {
    try {
        fs.writeFileSync(speciesFilePath, JSON.stringify(data, null, 2), "utf8");
    } catch (err) {
        console.error("Error writing data.json:", err);
    }
}

// ✅ GET all species 
app.get("/api/data", (req, res) => {
    const data = readSpeciesData();
    res.json(data);
});

// ✅ POST new species 
app.post("/api/data", (req, res) => {
    const data = readSpeciesData();
    const newSpecies = req.body;

    const newId =
        data.mockSpecies.length > 0
            ? Math.max(...data.mockSpecies.map((s) => s.id)) + 1
            : 1;

    const speciesWithId = { id: newId, ...newSpecies };
    data.mockSpecies.push(speciesWithId);

    writeSpeciesData(data);

    res.json({ success: true, species: speciesWithId });
});

// ✅ DELETE species by id 
app.delete("/api/data/:id", (req, res) => {
    const { id } = req.params;
    let data = readSpeciesData();

    const index = data.mockSpecies.findIndex((s) => s.id === Number(id));
    if (index === -1) {
        return res.status(404).json({ success: false, message: "Species not found" });
    }

    const deleted = data.mockSpecies.splice(index, 1);
    writeSpeciesData(data);

    res.json({ success: true, deleted: deleted[0] });
});

/* ------------------ OCCURRENCES API ------------------ */

// ✅ GET all species occurrences 
app.get("/api/occurrences", (req, res) => {
    try {
        const allOccurrences = readOccurrencesData().occurrences || [];
        const allDatasets = readDatasetData().datasets || [];

        // 1. Create a set of IDs that belong to the allowed data types (eDNA or Fisheries)
        const speciesDatasetIds = new Set(
            allDatasets
                .filter(ds => ds.dataType === "eDNA" || ds.dataType === "Fisheries")
                .map(ds => ds.id)
        );
        
        // Include manual/uploaded IDs (which don't have an entry in datasets.json)
        const manualAndUploaded = allOccurrences
            .filter(o => o.datasetId === "MANUAL" || o.datasetId?.startsWith("UPLOAD-"))
            .map(o => o.datasetId);
        manualAndUploaded.forEach(id => speciesDatasetIds.add(id));


        // 2. Filter the occurrences array using the generated set of allowed IDs
        const filteredOccurrences = allOccurrences
            .filter(occurrence => speciesDatasetIds.has(occurrence.datasetId))
            // 3. (Optional but good) Filter out records that somehow ended up with no species.
            .filter(occurrence => occurrence.species && occurrence.species.length > 0);

        res.json({ occurrences: filteredOccurrences });
    } catch (error) {
        console.error("Error serving filtered occurrences data:", error);
        res.status(500).json({ error: "Failed to retrieve occurrence data." });
    }
});

// ✅ POST new single occurrence (Manual Add)
app.post("/api/occurrences", (req, res) => {
    try {
        const { date, lat, lon, species } = req.body;

        if (!date || lat === undefined || lon === undefined || !Array.isArray(species) || species.length === 0) {
            return res.status(400).json({ error: "Missing required fields or species array is empty." });
        }

        const occurrences = readOccurrencesData();
        // Generate a simple unique ID for manual entries
        const newId = `MANUAL-${Date.now().toString()}`; 

        const newOccurrence = {
            id: newId, 
            date,
            lat: Number(lat),
            lon: Number(lon),
            species,
            datasetId: "MANUAL", // Identifier for manual entry
        };

        occurrences.occurrences.push(newOccurrence);
        writeOccurrencesData(occurrences);

        res.status(201).json(newOccurrence);
    } catch (error) {
        console.error("Error adding single occurrence:", error);
        res.status(500).json({ error: "Failed to add occurrence." });
    }
});

// ✅ POST CSV to add multiple occurrences
app.post("/api/occurrences/upload", upload.single("file"), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "CSV file is required" });
        }
        
        const csvText = fs.readFileSync(req.file.path, "utf8");
        const parsed = Papa.parse(csvText, { header: true, skipEmptyLines: true });
        const rows = parsed.data || [];
        
        const occurrences = readOccurrencesData();
        const uploadedId = `UPLOAD-${Date.now().toString()}`; // Unique ID for this upload batch
        let count = 0;
        const addedOccurrences = [];

        for (const row of rows) {
            if (!row) continue;
            const km = keyMap(row); 

            const date = String(row[km["date"]] || row[km["time"]] || row[km["collection_date"]] || "").trim();
            const lat = Number(String(row[km["lat"]] || row[km["latitude"]] || "").trim());
            const lon = Number(String(row[km["lon"]] || row[km["long"]] || row[km["longitude"]] || "").trim());
            const speciesKey = km["species"] || km["taxon"] || km["taxa"] || km["edna_species"];
            const species = speciesKey ? String(row[speciesKey]).trim() : "";
            
            if (Number.isFinite(lat) && Number.isFinite(lon) && date && species) {
                const newOccurrence = {
                    id: `${uploadedId}-${count}`, 
                    date,
                    lat,
                    lon,
                    species: [species],
                    datasetId: uploadedId, // Tie all of these to a batch ID
                };
                occurrences.occurrences.push(newOccurrence);
                addedOccurrences.push(newOccurrence);
                count++;
            }
        }

        writeOccurrencesData(occurrences);

        res.status(201).json({ success: true, addedCount: count, occurrences: addedOccurrences, datasetId: uploadedId });
    } catch (err) {
        console.error("Occurrence CSV upload error:", err);
        res.status(500).json({ error: "Failed to process Occurrence CSV" });
    } finally {
        // Clean up the uploaded file
        try { if (req.file && req.file.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path); } catch {}
    }
});

// ✅ DELETE occurrence by id (for Manual or CSV entries)
app.delete("/api/occurrences/:id", (req, res) => {
    const { id } = req.params;
    try {
        const occurrences = readOccurrencesData();
        const initialLength = occurrences.occurrences.length;
        
        // Filter out the occurrence by its unique ID
        occurrences.occurrences = occurrences.occurrences.filter((o) => o.id !== id);

        if (occurrences.occurrences.length === initialLength) {
            return res.status(404).json({ error: "Occurrence not found or cannot be deleted." });
        }

        writeOccurrencesData(occurrences);
        res.json({ success: true, message: "Occurrence deleted successfully." });

    } catch (e) {
        console.warn("Failed to delete Occurrence entry:", e);
        res.status(500).json({ error: "Failed to delete occurrence." });
    }
});


/* ------------------ eDNA SAMPLES (edna.json) ------------------ */

// GET all eDNA samples 
app.get("/api/edna", (req, res) => {
    const data = readEdnaData();
    res.json(data.samples || []);
});

// POST new eDNA sample 
app.post("/api/edna", (req, res) => {
    const { biosample, collection_date, lat, lon, geo_loc_name, identifiedSpecies, datasetId } = req.body;

    if (!biosample || !collection_date || lat === undefined || lon === undefined || !geo_loc_name) {
        return res.status(400).json({ error: "Missing required fields." });
    }

    const data = readEdnaData();
    const newSample = {
        biosample,
        collection_date,
        lat,
        lon,
        geo_loc_name,
        identifiedSpecies: Array.isArray(identifiedSpecies)
            ? identifiedSpecies
            : typeof identifiedSpecies === "string" && identifiedSpecies
            ? identifiedSpecies.split(/\s*,\s*/).filter(Boolean)
            : [],
        datasetId: datasetId || null,
    };

    data.samples.push(newSample);
    writeEdnaData(data);

    res.status(201).json(newSample);
});

// DELETE by biosample 
app.delete("/api/edna/:biosample", (req, res) => {
    const { biosample } = req.params;
    const data = readEdnaData();

    const index = data.samples.findIndex((s) => s.biosample === biosample);
    if (index === -1) {
        return res.status(404).json({ error: "Sample not found" });
    }

    const [removed] = data.samples.splice(index, 1);
    writeEdnaData(data);

    try {
        // If this sample belonged to a dataset and no other samples reference it, cascade delete the dataset 
        if (removed && removed.datasetId) {
            const remaining = data.samples.some((s) => s.datasetId === removed.datasetId);
            if (!remaining) {
                const datasets = readDatasetData();
                const idx = datasets.datasets.findIndex((d) => d.id === removed.datasetId);
                if (idx !== -1) {
                    const ds = datasets.datasets.splice(idx, 1)[0];
                    writeDatasetData(datasets);
                    try {
                        if (ds && ds.filePath && fs.existsSync(ds.filePath)) fs.unlinkSync(ds.filePath);
                    } catch {}
                }
            }
        }
    } catch {}

    res.json({ success: true, message: "Sample removed successfully!" });
});

// ✅ Upload eDNA CSV (aggregates rows by biosample and merges species) 
app.post("/api/edna/upload", upload.single("file"), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "CSV file is required" });
        }
        const csvText = fs.readFileSync(req.file.path, "utf8");
        const parsed = Papa.parse(csvText, { header: true, skipEmptyLines: true });
        const rows = parsed.data || [];

        // keyMap is defined globally.

        // Group rows by biosample and aggregate species 
        const grouped = new Map();
        for (const row of rows) {
            if (!row) continue;
            const km = keyMap(row);
            const biosample = String(row[km["biosample"]] || "").trim();
            if (!biosample) continue;
            const collection_date = String(row[km["collection_date"]] || "").trim();
            const lat = Number(String(row[km["lat"]] || "").trim());
            const lon = Number(String(row[km["lon"]] || row[km["long"]] || "").trim());
            const geo_loc_name = String(row[km["geo_loc_name"]] || "").trim();
            const speciesKey = km["edna_species"] || km["species"] || km["taxon"] || km["taxa"];
            const species = speciesKey ? String(row[speciesKey]).trim() : "";

            if (!grouped.has(biosample)) {
                grouped.set(biosample, {
                    biosample,
                    collection_date,
                    lat: Number.isFinite(lat) ? lat : undefined,
                    lon: Number.isFinite(lon) ? lon : undefined,
                    geo_loc_name,
                    identifiedSpecies: new Set(),
                });
            }
            if (species) {
                grouped.get(biosample).identifiedSpecies.add(species);
            }
        }

        const data = readEdnaData();
        const existingById = new Map((data.samples || []).map((s) => [s.biosample, s]));
        const output = [];

        for (const [biosample, entry] of grouped.entries()) {
            const list = Array.from(entry.identifiedSpecies);
            const existing = existingById.get(biosample);
            if (existing) {
                const merged = new Set([...(existing.identifiedSpecies || []), ...list]);
                existing.collection_date = entry.collection_date || existing.collection_date;
                existing.lat = entry.lat ?? existing.lat;
                existing.lon = entry.lon ?? existing.lon;
                existing.geo_loc_name = entry.geo_loc_name || existing.geo_loc_name;
                existing.identifiedSpecies = Array.from(merged);
                output.push(existing);
            } else {
                output.push({
                    biosample,
                    collection_date: entry.collection_date,
                    lat: entry.lat,
                    lon: entry.lon,
                    geo_loc_name: entry.geo_loc_name,
                    identifiedSpecies: list,
                    datasetId: req.body.datasetId || null,
                });
            }
        }

        // Merge back into data.samples by biosample (upsert) 
        const mergedSamples = [...(data.samples || [])];
        const indexById = new Map(mergedSamples.map((s, i) => [s.biosample, i]));
        for (const sample of output) {
            if (indexById.has(sample.biosample)) {
                mergedSamples[indexById.get(sample.biosample)] = sample;
            } else {
                mergedSamples.push(sample);
            }
        }

        writeEdnaData({ samples: mergedSamples });

        res.status(201).json({ addedOrUpdated: output.length, samples: output });
    } catch (err) {
        console.error("eDNA upload error:", err);
        res.status(500).json({ error: "Failed to process eDNA CSV" });
    } finally {
        // Best-effort cleanup of temp uploaded file 
        try { if (req.file && req.file.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path); } catch {}
    }
});


/* ------------------ DATASETS (datasets.json) ------------------ */

// ✅ GET all datasets 
app.get("/api/datasets", (req, res) => {
    const data = readDatasetData();
    res.json(data);
});

// ✅ POST new dataset 
app.post("/api/datasets", (req, res) => {
    const { title, dataType, region, dateRange } = req.body;

    if (!title || !dataType || !region || !dateRange) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    const data = readDatasetData();

    // FIXED ID GENERATION LOGIC
    const maxId = data.datasets.length > 0
        ? Math.max(...data.datasets.map((d) => Number(d.id) || 0)) // Ensure non-numeric IDs default to 0
        : 0; 

    const newId = (maxId + 1).toString();
    // END FIX

    const newDataset = { id: newId, title, dataType, region, dateRange };

    data.datasets.push(newDataset);
    writeDatasetData(data);

    res.status(201).json(newDataset);
});

// ✅ Upload dataset with CSV file (multipart/form-data) 
app.post("/api/datasets/upload", upload.single("file"), (req, res) => {
    try {
        const { title, dataType, region, dateRange } = req.body;

        if (!req.file) {
            return res.status(400).json({ error: "CSV file is required" });
        }
        if (!title || !dataType || !region || !dateRange) {
            // Clean up file on validation error
            try { if (req.file && req.file.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path); } catch {}
            return res.status(400).json({ error: "Missing required fields" });
        }

        const data = readDatasetData();
        
        // FIXED ID GENERATION LOGIC
        const maxId = data.datasets.length > 0
            ? Math.max(...data.datasets.map((d) => Number(d.id) || 0))
            : 0;

        const newId = (maxId + 1).toString();
        // END FIX

        const filePath = req.file.path;
        const fileName = path.basename(filePath);

        const newDataset = {
            id: newId,
            title,
            dataType,
            region,
            dateRange,
            fileName,
            filePath, // absolute path on server
            uploadedAt: new Date().toISOString(),
        };

        data.datasets.push(newDataset);
        writeDatasetData(data);


        // --- SYNC: eDNA and Occurrences --- 
        const csvText = fs.readFileSync(filePath, "utf8");
        const parsed = Papa.parse(csvText, { header: true, skipEmptyLines: true });
        const rows = parsed.data || [];
        // keyMap is defined globally

        // --- eDNA dataset: group by biosample, aggregate species, sync to eDNA store --- 
        if (dataType.toLowerCase() === "edna") {
            const grouped = new Map();
            for (const row of rows) {
                if (!row) continue;
                const km = keyMap(row);
                const biosample = String(row[km["biosample"]] || "").trim();
                if (!biosample) continue;
                const collection_date = String(row[km["collection_date"]] || "").trim();
                const lat = Number(String(row[km["lat"]] || "").trim());
                const lon = Number(String(row[km["lon"]] || row[km["long"]] || "").trim());
                const geo_loc_name = String(row[km["geo_loc_name"]] || "").trim();
                const speciesKey = km["edna_species"] || km["species"] || km["taxon"] || km["taxa"];
                const species = speciesKey ? String(row[speciesKey]).trim() : "";
                if (!grouped.has(biosample)) {
                    grouped.set(biosample, {
                        biosample,
                        collection_date,
                        lat: Number.isFinite(lat) ? lat : undefined,
                        lon: Number.isFinite(lon) ? lon : undefined,
                        geo_loc_name,
                        identifiedSpecies: new Set(),
                        datasetId: newId,
                    });
                }
                if (species) {
                    grouped.get(biosample).identifiedSpecies.add(species);
                }
            }
            // Write to eDNA data store 
            const edna = readEdnaData();
            const existingById = new Map((edna.samples || []).map((s) => [s.biosample, s]));
            const output = [];
            for (const [biosample, entry] of grouped.entries()) {
                const list = Array.from(entry.identifiedSpecies);
                const existing = existingById.get(biosample);
                if (existing) {
                    const merged = new Set([...(existing.identifiedSpecies || []), ...list]);
                    existing.collection_date = entry.collection_date || existing.collection_date;
                    existing.lat = entry.lat ?? existing.lat;
                    existing.lon = entry.lon ?? existing.lon;
                    existing.geo_loc_name = entry.geo_loc_name || existing.geo_loc_name;
                    existing.identifiedSpecies = Array.from(merged);
                    if (!existing.datasetId) existing.datasetId = newId;
                    output.push(existing);
                } else {
                    output.push({
                        biosample,
                        collection_date: entry.collection_date,
                        lat: entry.lat,
                        lon: entry.lon,
                        geo_loc_name: entry.geo_loc_name,
                        identifiedSpecies: list,
                        datasetId: newId,
                    });
                }
            }
            // Merge back into edna.samples by biosample (upsert) 
            const mergedSamples = [...(edna.samples || [])];
            const indexById = new Map(mergedSamples.map((s, i) => [s.biosample, i]));
            for (const sample of output) {
                if (indexById.has(sample.biosample)) {
                    mergedSamples[indexById.get(sample.biosample)] = sample;
                } else {
                    mergedSamples.push(sample);
                }
            }
            writeEdnaData({ samples: mergedSamples });

            // --- Occurrences: add one entry per biosample, aggregate all species --- 
            const occurrences = readOccurrencesData();
            for (const [biosample, entry] of grouped.entries()) {
                // Remove any existing occurrence for this biosample+datasetId 
                occurrences.occurrences = (occurrences.occurrences || []).filter(
                    (o) => !(o.biosample === biosample && o.datasetId === newId)
                );
                occurrences.occurrences.push({
                    biosample,
                    date: entry.collection_date,
                    lat: entry.lat,
                    lon: entry.lon,
                    geo_loc_name: entry.geo_loc_name,
                    species: Array.from(entry.identifiedSpecies),
                    datasetId: newId,
                });
            }
            writeOccurrencesData(occurrences);
        } else {
            // --- Fisheries or other dataset: add one occurrence per row --- 
            const occurrences = readOccurrencesData();
            for (const row of rows) {
                if (!row) continue;
                const km = keyMap(row);
                const date = String(row[km["date"]] || row[km["time"]] || row[km["collection_date"]] || "").trim();
                const lat = Number(String(row[km["lat"]] || row[km["latitude"]] || "").trim());
                const lon = Number(String(row[km["lon"]] || row[km["long"]] || row[km["longitude"]] || "").trim());
                // Try to find a species column, fallback to empty
                const speciesKey = km["species"] || km["taxon"] || km["taxa"];
                const species = speciesKey ? String(row[speciesKey]).trim() : "";
                
                // Add a new occurrence record
                occurrences.occurrences.push({
                    date,
                    lat: Number.isFinite(lat) ? lat : undefined,
                    lon: Number.isFinite(lon) ? lon : undefined,
                    species: species ? [species] : [],
                    datasetId: newId,
                });
            }
            writeOccurrencesData(occurrences);
        }

        res.status(201).json(newDataset);
    } catch (err) {
        console.error("Upload error:", err);
        res.status(500).json({ error: "Failed to upload dataset" });
    }
});

// ✅ DELETE dataset by id 
app.delete("/api/datasets/:id", (req, res) => {
    const { id } = req.params;
    const data = readDatasetData();

    const index = data.datasets.findIndex((d) => d.id === id);
    if (index === -1) {
        return res.status(404).json({ error: "Dataset not found" });
    }
    const toDelete = data.datasets[index];
    const deleted = data.datasets.splice(index, 1);
    writeDatasetData(data);
    
    // Best-effort removal of uploaded file from disk 
    try {
        if (toDelete && toDelete.filePath && fs.existsSync(toDelete.filePath)) {
            fs.unlinkSync(toDelete.filePath);
        }
    } catch (e) {
        console.warn("Failed to remove dataset file:", e);
    } 

    // Cascade delete eDNA samples linked to this dataset 
    try {
        const edna = readEdnaData();
        const before = (edna.samples || []).length;
        edna.samples = (edna.samples || []).filter((s) => s.datasetId !== id);
        if (edna.samples.length !== before) {
            writeEdnaData(edna);
        }
    } catch (e) {
        console.warn("Failed to cascade delete eDNA entries:", e);
    } 

    // Cascade delete Occurrences linked to this dataset 
    try {
        const { readOccurrencesData, writeOccurrencesData } = require("./occurrencesStore");
        const occurrences = readOccurrencesData();
        const before = (occurrences.occurrences || []).length;
        occurrences.occurrences = (occurrences.occurrences || []).filter((o) => o.datasetId !== id);
        if (occurrences.occurrences.length !== before) {
            writeOccurrencesData(occurrences);
        }
    } catch (e) {
        console.warn("Failed to cascade delete Occurrences entries:", e);
    } 

    res.json({ success: true, deleted: deleted[0] });
});

// ✅ Download datasets as CSV 
app.get("/api/datasets/download", (req, res) => {
    const data = readDatasetData();
    const datasets = data.datasets || [];

    if (datasets.length === 0) {
        return res.status(404).send("No datasets available to download.");
    }

    try {
        const parser = new Parser();
        const csv = parser.parse(datasets);

        res.header("Content-Type", "text/csv");
        res.attachment("datasets.csv");
        res.send(csv);
    } catch (err) {
        console.error("CSV generation error:", err);
        res.status(500).send("Failed to generate CSV.");
    }
});

// ✅ Download original CSV file for a dataset by id 
app.get("/api/datasets/:id/download", (req, res) => {
    const { id } = req.params;
    const data = readDatasetData();
    const ds = (data.datasets || []).find((d) => d.id === id);
    if (!ds || !ds.filePath || !fs.existsSync(ds.filePath)) {
        return res.status(404).json({ error: "Original file not found" });
    }
    res.download(ds.filePath, ds.fileName || path.basename(ds.filePath));
});

// ✅ Compute Average Sea Surface Temperature across all uploaded CSVs 
app.get("/api/stats/avg-sst", (_req, res) => {
    try {
        const data = readDatasetData();
        const datasets = data.datasets || [];

        let total = 0;
        let count = 0;

        for (const ds of datasets) {
            if (!ds.filePath || !fs.existsSync(ds.filePath)) continue;
            const fileContent = fs.readFileSync(ds.filePath, "utf8");
            const parsed = Papa.parse(fileContent, { header: true, skipEmptyLines: true });
            const rows = parsed.data || [];

            // Determine SST column per file once 
            let sstKey = null;
            if (rows.length > 0) {
                const keys = Object.keys(rows[0]).map((k) => k.toLowerCase());
                const originalKeys = Object.keys(rows[0]);
                const findKey = (candidates) => {
                    for (const candidate of candidates) {
                        const idx = keys.indexOf(candidate);
                        if (idx !== -1) return originalKeys[idx];
                    }
                    return null;
                };
                sstKey = findKey([
                    "thetao", "theato", "sst", "sea_surface_temperature",
                    "sea_surface_temp", "sea_surface_temperature_c", "sst_c", "temperature",
                ]);
            }

            if (!sstKey) continue;

            for (const row of rows) {
                const val = Number(String(row[sstKey]).trim());
                if (!Number.isNaN(val)) {
                    total += val;
                    count += 1;
                }
            }
        }

        const avg = count > 0 ? total / count : null;
        res.json({ averageSST: avg, samples: count });
    } catch (err) {
        console.error("avg-sst error:", err);
        res.status(500).json({ error: "Failed to compute average SST" });
    }
});

/* ------------------ START SERVER ------------------ */
app.listen(PORT, () => {
    console.log(`✅ Server running at http://localhost:${PORT}`);
});