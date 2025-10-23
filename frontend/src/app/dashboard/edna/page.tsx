"use client";

import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { FileUp, PlusCircle, Search } from "lucide-react";

interface EdnaSample {
  biosample: string;
  collection_date: string;
  lat: number;
  lon: number;
  geo_loc_name: string;
  identifiedSpecies?: string; // store as string for input, convert to array for backend
  datasetId?: string;
}
export default function EdnaPage() {
  const { toast } = useToast();
  const [samples, setSamples] = useState<EdnaSample[]>([]);
  const [search, setSearch] = useState("");
  const [newSample, setNewSample] = useState<Partial<EdnaSample>>({
    biosample: "",
    collection_date: "",
    lat: undefined,
    lon: undefined,
    geo_loc_name: "",
    identifiedSpecies: ""
  });
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [toDelete, setToDelete] = useState<string | null>(null);
  const [datasets, setDatasets] = useState<{id: string, title: string}[]>([]);
  const [showUploadDialog, setShowUploadDialog] = useState(false);

  // Fetch all samples
  const fetchSamples = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/edna");
      const data = await res.json();
      setSamples(data || []);
    } catch (err) {
      console.error("Error fetching samples:", err);
    }
  };

  useEffect(() => {
    fetchSamples();
    // Fetch datasets for dropdown
    fetch("http://localhost:4000/api/datasets")
      .then(res => res.json())
      .then(data => setDatasets((data.datasets || data).map((d: any) => ({ id: d.id, title: d.title }))))
      .catch(() => setDatasets([]));
  }, []);

  // Add a new sample
  const handleAdd = async () => {
  const { biosample, collection_date, lat, lon, geo_loc_name, identifiedSpecies } = newSample;
    if (!biosample || !collection_date || lat === undefined || lon === undefined || !geo_loc_name) {
      toast({ title: "Missing Fields", description: "Please fill all required fields.", variant: "destructive" });
      return;
    }
    if (!identifiedSpecies || (identifiedSpecies as string).trim() === "") {
      toast({ title: "Missing Species", description: "Identified Species is required.", variant: "destructive" });
      return;
    }
    try {
      const res = await fetch("http://localhost:4000/api/edna", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          biosample,
          collection_date,
          lat,
          lon,
          geo_loc_name,
          identifiedSpecies: (identifiedSpecies as string).split(/\s*,\s*/).filter(Boolean)
          // datasetId intentionally omitted for manual add
        }),
      });
      if (!res.ok) {
        let msg = "Failed to add sample";
        try {
          const errJson = await res.json();
          if (errJson && errJson.error) msg = errJson.error;
        } catch {}
        toast({ title: "Error", description: msg, variant: "destructive" });
        throw new Error(msg);
      }
      await fetchSamples();
      setShowUploadDialog(false);
      toast({ title: "Sample Added", description: "Sample was successfully added.", variant: "default" });
      // Reset form
      setNewSample({
        biosample: "",
        collection_date: "",
        lat: undefined,
        lon: undefined,
        geo_loc_name: "",
        identifiedSpecies: ""
      });
    } catch (err) {
      if (typeof err === "string") {
        toast({ title: "Error", description: err, variant: "destructive" });
      }
      console.error("Error adding sample:", err);
    }
  };

  const handleUploadCsv = async () => {
    if (!csvFile) {
      toast({ title: "No File", description: "Please choose a CSV file.", variant: "destructive" });
      return;
    }
    try {
      const form = new FormData();
      form.append("file", csvFile);
      const res = await fetch("http://localhost:4000/api/edna/upload", {
        method: "POST",
        body: form,
      });
      if (!res.ok) throw new Error("Upload failed");
      await fetchSamples();
      setCsvFile(null);
      setShowUploadDialog(false);
      toast({ title: "CSV Added", description: "CSV file was successfully uploaded.", variant: "default" });
    } catch (e) {
      toast({ title: "Error", description: "Error uploading CSV.", variant: "destructive" });
      console.error(e);
    }
  };

  // Download all samples as CSV
  const handleDownloadAll = () => {
    if (samples.length === 0) return alert("No samples to download.");

    // Exclude datasetId and join identifiedSpecies as a single cell
    const headers = [
      "biosample",
      "collection_date",
      "lat",
      "lon",
      "geo_loc_name",
      "identifiedSpecies"
    ];
    const rows = samples.map((s) => [
      s.biosample,
      s.collection_date,
      s.lat,
      s.lon,
      s.geo_loc_name,
      Array.isArray(s.identifiedSpecies) ? s.identifiedSpecies.join("; ") : s.identifiedSpecies || ""
    ].join(","));

    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "edna_samples.csv";
    a.click();

    URL.revokeObjectURL(url);
  };

  // Filter samples based on search
  const filteredSamples = samples.filter((s) =>
    typeof s.biosample === "string" && s.biosample.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (biosample: string) => {
    setToDelete(biosample);
    setShowConfirm(true);
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      const res = await fetch(`http://localhost:4000/api/edna/${encodeURIComponent(toDelete)}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setSamples(prev => prev.filter(s => s.biosample !== toDelete));
    } catch (e) {
      console.error(e);
      alert("Error deleting eDNA entry");
    }
    setShowConfirm(false);
    setToDelete(null);
  };

  return (
    <div className="space-y-6">
      {/* Header: Title + Search + Buttons */}
            {/* Header: Title + Search + Buttons */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight font-headline">
                  Molecular (eDNA) Portal
                </h1>
                <p className="text-lg text-muted-foreground">
                  Manage and analyze environmental DNA sequence data.
                </p>
              </div>

              <div className="flex w-full md:w-auto items-center gap-2">
                <div className="relative flex-1 md:flex-initial">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search samples..."
                    className="pl-8"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                {/* Upload Data */}
                <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
                  <DialogTrigger asChild>
                    <Button>
                      <PlusCircle className="mr-2 h-4 w-4" />
                      Upload Data
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[475px] max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Upload Sequence Data</DialogTitle>
                      <DialogDescription>
                        Add a single sample or upload a CSV to aggregate species by biosample.
                      </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-4 py-4">
                      <div className="grid w-full max-w-sm items-center gap-1.5">
                        <Label htmlFor="biosample">Biosample ID</Label>
                        <Input
                          id="biosample"
                          placeholder="e.g., SAMN80987882"
                          value={newSample.biosample || ""}
                          onChange={(e) =>
                            setNewSample({ ...newSample, biosample: e.target.value })
                          }
                        />
                      </div>

                      <div className="grid w-full max-w-sm items-center gap-1.5">
                        <Label htmlFor="lat">Latitude</Label>
                        <Input
                          id="lat"
                          type="number"
                          placeholder="e.g., 12.613782"
                          value={newSample.lat || ""}
                          onChange={(e) =>
                            setNewSample({ ...newSample, lat: parseFloat(e.target.value) })
                          }
                        />
                      </div>

                      <div className="grid w-full max-w-sm items-center gap-1.5">
                        <Label htmlFor="lon">Longitude</Label>
                        <Input
                          id="lon"
                          type="number"
                          placeholder="e.g., 69.246389"
                          value={newSample.lon || ""}
                          onChange={(e) =>
                            setNewSample({ ...newSample, lon: parseFloat(e.target.value) })
                          }
                        />
                      </div>

                      <div className="grid w-full max-w-sm items-center gap-1.5">
                        <Label htmlFor="geo_loc_name">Location Name</Label>
                        <Input
                          id="geo_loc_name"
                          placeholder="e.g., Arabian Sea"
                          value={newSample.geo_loc_name || ""}
                          onChange={(e) =>
                            setNewSample({ ...newSample, geo_loc_name: e.target.value })
                          }
                        />
                      </div>

                      <div className="grid w-full max-w-sm items-center gap-1.5">
                        <Label htmlFor="collection_date">Collection Date</Label>
                        <Input
                          id="collection_date"
                          type="date"
                          value={newSample.collection_date || ""}
                          onChange={(e) =>
                            setNewSample({ ...newSample, collection_date: e.target.value })
                          }
                        />
                      </div>

                      <div className="grid w-full max-w-sm items-center gap-1.5">
                        <Label htmlFor="identifiedSpecies">Identified Species</Label>
                        <Input
                          id="identifiedSpecies"
                          placeholder="Comma-separated list, e.g., Thunnus, Coryphaena"
                          value={newSample.identifiedSpecies || ""}
                          onChange={(e) =>
                            setNewSample({
                              ...newSample,
                              identifiedSpecies: e.target.value,
                            })
                          }
                        />
                      </div>
                      {/* Dataset selection removed as per requirements */}
                    </div>

                    <DialogFooter>
                      <div className="flex flex-col gap-2 w-full">
                        <div className="grid w-full max-w-sm items-center gap-1.5">
                          <Input type="file" accept=".csv" onChange={(e) => setCsvFile(e.target.files?.[0] || null)} />
                        </div>
                        <div className="flex gap-2">
                          <Button type="button" variant="secondary" onClick={handleUploadCsv}>
                            <FileUp className="mr-2 h-4 w-4" />
                            Upload CSV
                          </Button>
                          <Button type="button" onClick={handleAdd}>
                            <FileUp className="mr-2 h-4 w-4" />
                            Add Single Sample
                          </Button>
                        </div>
                      </div>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                {/* Download All CSV */}
                <Button
                  variant="secondary"
                  onClick={handleDownloadAll}
                  className="flex items-center gap-1"
                >
                  <FileUp className="h-4 w-4" />
                  Download All CSV
                </Button>
              </div>
            </div>

            {/* Samples Table */}
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Biosample</TableHead>
                      <TableHead>Latitude</TableHead>
                      <TableHead>Longitude</TableHead>
                      <TableHead>Location Name</TableHead>
                      <TableHead>Collection Date</TableHead>
                      <TableHead>Identified Species</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSamples.map((sample) => (
                      <TableRow key={sample.biosample}>
                        <TableCell className="font-medium">{sample.biosample}</TableCell>
                        <TableCell>{sample.lat}</TableCell>
                        <TableCell>{sample.lon}</TableCell>
                        <TableCell>{sample.geo_loc_name}</TableCell>
                        <TableCell>{sample.collection_date}</TableCell>
                        <TableCell className="max-w-[300px] whitespace-normal break-words">
                          {typeof sample.identifiedSpecies === "string"
                            ? sample.identifiedSpecies
                            : Array.isArray(sample.identifiedSpecies) && sample.identifiedSpecies
                              ? (sample.identifiedSpecies as string[]).join(", ")
                              : ""}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="destructive" size="sm" onClick={() => handleDelete(sample.biosample)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Delete Confirmation Dialog */}
            <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Confirm Deletion</DialogTitle>
                  <DialogDescription>
                    Are you sure you want to delete this entry? This action cannot be undone.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowConfirm(false)}>
                    Cancel
                  </Button>
                  <Button variant="destructive" onClick={confirmDelete}>
                    Delete
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
    </div>
  );
}
