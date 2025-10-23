"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { FileUp, PlusCircle, Trash2 } from "lucide-react";

interface Occurrence {
  id?: string;
  date: string;
  lat: number;
  lon: number;
  species: string[];
  datasetId?: string;
}

export default function OccurrencesPage() {
  const [occurrences, setOccurrences] = useState<Occurrence[]>([]);
  const [newOccurrence, setNewOccurrence] = useState<Partial<Omit<Occurrence, 'species'>> & { species: string }>({
    date: "",
    lat: undefined,
    lon: undefined,
    species: ""
  });
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [showUploadDialog, setShowUploadDialog] = useState(false);

  // Fetch all occurrences
  const fetchOccurrences = async () => {
    try {
        const res = await fetch("http://localhost:4000/api/occurrences");
        const json = await res.json();
        
        // FIX: Check if the response contains the 'occurrences' property and set the state to that array.
        setOccurrences(json.occurrences || []);
    } catch (err) {
        console.error("Error fetching occurrences:", err);
    }
};

  useEffect(() => {
    fetchOccurrences();
  }, []);

  // Add a new occurrence
  const handleAdd = async () => {
    const { date, lat, lon, species } = newOccurrence;
    if (!date || lat === undefined || lon === undefined || !species || species.trim() === "") {
      alert("Please fill all required fields.");
      return;
    }
    try {
      const res = await fetch("http://localhost:4000/api/occurrences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          lat,
          lon,
          species: species.split(/\s*,\s*/).filter(Boolean)
        }),
      });
      if (!res.ok) throw new Error("Failed to add occurrence");
      await fetchOccurrences();
      setShowUploadDialog(false);
      setNewOccurrence({ date: "", lat: undefined, lon: undefined, species: "" });
    } catch (err) {
      alert("Error adding occurrence.");
      console.error(err);
    }
  };

  // Upload CSV
  const handleUploadCsv = async () => {
    if (!csvFile) {
      alert("Please choose a CSV file.");
      return;
    }
    try {
      const form = new FormData();
      form.append("file", csvFile);
      const res = await fetch("http://localhost:4000/api/occurrences/upload", {
        method: "POST",
        body: form,
      });
      if (!res.ok) throw new Error("Upload failed");
      await fetchOccurrences();
      setCsvFile(null);
      setShowUploadDialog(false);
    } catch (e) {
      alert("Error uploading CSV.");
      console.error(e);
    }
  };

  // Delete occurrence
  const handleDelete = async (id: string) => {
    if (!confirm("Delete this occurrence?")) return;
    try {
      const res = await fetch(`http://localhost:4000/api/occurrences/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete occurrence");
      await fetchOccurrences();
    } catch (e) {
      alert("Error deleting occurrence.");
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Occurrences</h2>
        <Button onClick={() => setShowUploadDialog(true)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Occurrence
        </Button>
      </div>

      {/* Upload Dialog */}
      {showUploadDialog && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-neutral-900 text-white p-6 rounded shadow-lg w-full max-w-md">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold">Add Occurrence</h3>
                <p className="text-sm text-neutral-400">Add a single occurrence or upload a CSV to aggregate occurrences.</p>
              </div>
              <button
                aria-label="Close"
                className="ml-4 text-neutral-400 hover:text-white text-2xl font-bold focus:outline-none"
                onClick={() => setShowUploadDialog(false)}
                style={{ lineHeight: 1 }}
              >
                &times;
              </button>
            </div>
            <div className="grid gap-4 py-4">
              <div className="grid w-full max-w-sm items-center gap-1.5">
                <Label htmlFor="date">Date</Label>
                <Input id="date" type="date" value={newOccurrence.date || ""} onChange={e => setNewOccurrence({ ...newOccurrence, date: e.target.value })} />
              </div>
              <div className="grid w-full max-w-sm items-center gap-1.5">
                <Label htmlFor="lat">Latitude</Label>
                <Input id="lat" type="number" placeholder="e.g., 12.613782" value={newOccurrence.lat ?? ""} onChange={e => setNewOccurrence({ ...newOccurrence, lat: parseFloat(e.target.value) })} />
              </div>
              <div className="grid w-full max-w-sm items-center gap-1.5">
                <Label htmlFor="lon">Longitude</Label>
                <Input id="lon" type="number" placeholder="e.g., 69.246389" value={newOccurrence.lon ?? ""} onChange={e => setNewOccurrence({ ...newOccurrence, lon: parseFloat(e.target.value) })} />
              </div>
              <div className="grid w-full max-w-sm items-center gap-1.5">
                <Label htmlFor="species">Species Identified</Label>
                <Input id="species" placeholder="Comma-separated list, e.g., Sardinella, Thunnus" value={newOccurrence.species || ""} onChange={e => setNewOccurrence({ ...newOccurrence, species: e.target.value })} />
              </div>
              <div className="grid w-full max-w-sm items-center gap-1.5">
                <Label htmlFor="csv">CSV File (optional)</Label>
                <Input id="csv" type="file" accept=".csv" onChange={e => setCsvFile(e.target.files?.[0] || null)} />
              </div>
            </div>
            <div className="flex gap-2 mt-4 justify-end">
              <Button variant="secondary" onClick={handleUploadCsv}>
                <FileUp className="mr-2 h-4 w-4" />
                Upload CSV
              </Button>
              <Button onClick={handleAdd}>
                <FileUp className="mr-2 h-4 w-4" />
                Add Single Occurrence
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Occurrences Table */}
      <Card>
        <CardContent className="p-0">
          <table className="min-w-full text-sm">
            <thead>
              <tr>
                <th className="px-4 py-2">Date</th>
                <th className="px-4 py-2">Latitude</th>
                <th className="px-4 py-2">Longitude</th>
                <th className="px-4 py-2">Occurrences</th>
                <th className="px-4 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {occurrences.map((occ, idx) => (
                <tr key={occ.id ? occ.id : `occ-fallback-${idx}-${Math.random()}`}> 
                  <td className="px-4 py-2">{occ.date}</td>
                  <td className="px-4 py-2">{occ.lat}</td>
                  <td className="px-4 py-2">{occ.lon}</td>
                  <td className="px-4 py-2">{Array.isArray(occ.species) ? occ.species.join(", ") : String(occ.species)}</td>
                  <td className="px-4 py-2 text-right">
                    <Button variant="destructive" size="sm" onClick={() => occ.id && handleDelete(occ.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
