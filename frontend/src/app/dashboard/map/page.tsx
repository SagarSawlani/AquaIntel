"use client";
import MapClient from "./map-client";
import { useState } from "react";
import Papa, { ParseResult } from "papaparse";

export default function MapPage() {
    const [uploadedData, setUploadedData] = useState<any[]>([]);

    const handleCsvUpload = (file: File) => {
        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results: ParseResult<any>) => {
                // When CSV upload completes, replace the state
                setUploadedData(results.data); 
            },
            error: (err: any) => {
                alert("Error parsing CSV: " + err.message);
            },
        });
    };

    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight font-headline">
                    Interactive Geospatial Map
                </h1>
                <p className="text-lg text-muted-foreground">
                    Visualize oceanographic and biodiversity data layers in real-time.
                </p>
            </div>
            <div className="mb-4">
                <label className="block mb-2 font-semibold">Upload CSV for Map Data (Overlay):</label>
                <input
                    type="file"
                    accept=".csv"
                    onChange={e => {
                        if (e.target.files && e.target.files.length > 0) {
                            handleCsvUpload(e.target.files[0]);
                        }
                    }}
                />
            </div>
            {/* Pass uploadedData to MapClient */}
            <MapClient uploadedData={uploadedData} /> 
        </div>
    );
}