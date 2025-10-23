"use client";

import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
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
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Search, PlusCircle, FileDown, FileUp, Trash2 } from "lucide-react";

interface Dataset {
  id: string;
  title: string;
  dataType: string;
  region: string;
  dateRange: string;
  fileName?: string;
  uploadedAt?: string;
}

export default function DatasetsPage() {
  const { toast } = useToast();
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [search, setSearch] = useState("");
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [datasetToDelete, setDatasetToDelete] = useState<Dataset | null>(null);
  const [open, setOpen] = useState(false);

  // Form state
  const [title, setTitle] = useState("");
  const [dataType, setDataType] = useState("");
  const [region, setRegion] = useState("");
  const [dateRange, setDateRange] = useState("");
  const [csvFile, setCsvFile] = useState<File | null>(null);

  // Fetch datasets (initial + interval for near real-time updates)
  useEffect(() => {
    const load = () => {
      fetch("http://localhost:4000/api/datasets")
        .then((res) => res.json())
        .then((data) => setDatasets(data.datasets || data))
        .catch((err) => console.error("Error fetching datasets:", err));
    };
    load();
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
  }, []);

  // Add dataset (supports optional CSV upload)
  const handleAddDataset = async () => {
    try {
      let saved: Dataset | null = null;
      if (csvFile) {
        // Use multipart upload endpoint to persist CSV on server
        const form = new FormData();
        form.append("title", title);
        form.append("dataType", dataType);
        form.append("region", region);
        form.append("dateRange", dateRange);
        form.append("file", csvFile);
        
        const res = await fetch("http://localhost:4000/api/datasets/upload", {
          method: "POST",
          body: form,
        });
        if (!res.ok) throw new Error("Failed to upload dataset");
        saved = await res.json();
      } else {
        if (!title || !dataType || !region || !dateRange) {
          alert("Please fill all fields OR choose a CSV file to upload.");
          return;
        }
        const res = await fetch("http://localhost:4000/api/datasets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, dataType, region, dateRange }),
        });
        if (!res.ok) throw new Error("Failed to add dataset");
        saved = await res.json();
      }

      if (saved) {
        setDatasets((prev) => [...prev, saved!]);
      }
      setOpen(false);
      setCsvFile(null);
      setTitle(""); setDataType(""); setRegion(""); setDateRange("");
    } catch (err) {
      console.error(err);
      alert("Error adding dataset. See console for details.");
    }
  };

  // Row-level CSV download
  const handleDownloadRow = (dataset: Dataset) => {
    // If uploaded file exists, download original from backend; fallback to JSON-as-CSV
    const url = `http://localhost:4000/api/datasets/${dataset.id}/download`;
    window.open(url, "_blank");
  };

  // Row-level delete
  const handleDeleteRow = (dataset: Dataset) => {
    setDatasetToDelete(dataset);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    if (!datasetToDelete) return;
    try {
      const res = await fetch(`http://localhost:4000/api/datasets/${datasetToDelete.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete dataset");
      setDatasets(prev => prev.filter(d => d.id !== datasetToDelete.id));
      toast({ title: "Dataset Deleted", description: `Dataset '${datasetToDelete.title}' was deleted.`, variant: "default" });
    } catch (e) {
      console.error(e);
      toast({ title: "Error", description: "Error deleting dataset.", variant: "destructive" });
    } finally {
      setShowDeleteDialog(false);
      setDatasetToDelete(null);
    }
  };

  const filtered = datasets.filter(d =>
    (d.title || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header + Search + Upload */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search datasets by Title..."
              className="pl-8"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {/* Upload Dataset */}
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Upload
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[475px]">
              <DialogHeader>
                <DialogTitle>Upload Dataset</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <Label>Title</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} />
                <Label>Data Type</Label>
                <select
                  value={dataType}
                  onChange={(e) => setDataType(e.target.value)}
                  className="border border-gray-300 rounded px-2 py-1"
                >
                  <option value="">Select Data Type</option>
                  <option value="Oceanographic">Oceanographic</option>
                  <option value="Fisheries">Fisheries</option>
                  <option value="eDNA">eDNA</option>
                </select>
                <Label>Region</Label>
                <Input value={region} onChange={(e) => setRegion(e.target.value)} />
                <Label>Date Range</Label>
                <Input value={dateRange} onChange={(e) => setDateRange(e.target.value)} />
                <Label>CSV File</Label>
                <Input
                  type="file"
                  accept=".csv"
                  onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                />
              </div>
              <DialogFooter>
                <Button onClick={handleAddDataset}>
                  <FileUp className="mr-2 h-4 w-4" />
                  Add Dataset
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Data Type</TableHead>
                <TableHead>Region</TableHead>
                <TableHead>Date Range</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((dataset) => (
                <TableRow key={dataset.id}>
                  <TableCell>{dataset.title}</TableCell>
                  <TableCell>{dataset.dataType}</TableCell>
                  <TableCell>{dataset.region}</TableCell>
                  <TableCell>{dataset.dateRange}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDownloadRow(dataset)}
                        className="flex items-center gap-1"
                        title="Download CSV"
                      >
                        <FileDown className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteRow(dataset)}
                        className="flex items-center gap-1"
                        title="Delete dataset"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
          </DialogHeader>
          <div>Are you sure you want to delete this entry? This action cannot be undone.</div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
