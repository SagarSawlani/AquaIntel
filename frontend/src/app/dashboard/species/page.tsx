"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Trash2, PlusCircle, XCircle } from "lucide-react";

interface Species {
  id: number;
  name: string;
  scientificName: string;
  description: string;
  imageUrl: string;
  aiHint: string;
}

export default function SpeciesPage() {
  const [species, setSpecies] = useState<Species[]>([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false); // ✅ Toggle for form
  const [newSpecies, setNewSpecies] = useState<Omit<Species, "id">>({
    name: "",
    scientificName: "",
    description: "",
    imageUrl: "",
    aiHint: "",
  });

  // ✅ Fetch species from backend
  const fetchSpecies = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/data");
      const data = await res.json();
      setSpecies(data.mockSpecies || []);
    } catch (err) {
      console.error("Error fetching species:", err);
    }
  };

  useEffect(() => {
    fetchSpecies();
  }, []);

  // ✅ Add new species
  const handleAddSpecies = async () => {
    if (!newSpecies.name || !newSpecies.scientificName) return;

    try {
      const res = await fetch("http://localhost:4000/api/data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newSpecies),
      });

      const result = await res.json();
      if (result.success) {
        setSpecies((prev) => [...prev, result.species]);
        setNewSpecies({
          name: "",
          scientificName: "",
          description: "",
          imageUrl: "",
          aiHint: "",
        });
        setShowForm(false); // ✅ Hide form after saving
      }
    } catch (err) {
      console.error("Error adding species:", err);
    }
  };

  // ✅ Delete species
  const handleDeleteSpecies = async (id: number) => {
    try {
      const res = await fetch(`http://localhost:4000/api/data/${id}`, {
        method: "DELETE",
      });
      const result = await res.json();
      if (result.success) {
        setSpecies((prev) => prev.filter((s) => s.id !== id));
      }
    } catch (err) {
      console.error("Error deleting species:", err);
    }
  };

  // ✅ Filtered search
  const filteredSpecies = species.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight font-headline">
          Species Identification Hub
        </h1>
        <p className="text-lg text-muted-foreground">
          A visual catalog of marine species with taxonomic details.
        </p>
      </div>

      {/* Search */}
      <div className="relative flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search for a species..."
            className="max-w-sm pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Toggle Add Form Button */}
        <Button onClick={() => setShowForm((prev) => !prev)}>
          {showForm ? (
            <>
              <XCircle className="mr-2 h-4 w-4" /> Cancel
            </>
          ) : (
            <>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Species
            </>
          )}
        </Button>
      </div>

      {/* Add Species Form (hidden until button clicked) */}
      {showForm && (
        <div className="p-4 border rounded-lg space-y-3 bg-muted/30">
          <h2 className="font-semibold text-lg">Add New Species</h2>
          <Input
            placeholder="Name"
            value={newSpecies.name}
            onChange={(e) =>
              setNewSpecies({ ...newSpecies, name: e.target.value })
            }
          />
          <Input
            placeholder="Scientific Name"
            value={newSpecies.scientificName}
            onChange={(e) =>
              setNewSpecies({ ...newSpecies, scientificName: e.target.value })
            }
          />
          <Input
            placeholder="Description"
            value={newSpecies.description}
            onChange={(e) =>
              setNewSpecies({ ...newSpecies, description: e.target.value })
            }
          />
          <Input
            placeholder="Image URL"
            value={newSpecies.imageUrl}
            onChange={(e) =>
              setNewSpecies({ ...newSpecies, imageUrl: e.target.value })
            }
          />
          <Input
            placeholder="AI Hint (optional)"
            value={newSpecies.aiHint}
            onChange={(e) =>
              setNewSpecies({ ...newSpecies, aiHint: e.target.value })
            }
          />
          <Button onClick={handleAddSpecies}>
            <PlusCircle className="mr-2 h-4 w-4" /> Save Species
          </Button>
        </div>
      )}

      {/* Species Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredSpecies.map((s) => (
          <Card key={s.id} className="overflow-hidden group relative">
            <CardHeader className="p-0">
              <div className="overflow-hidden">
                <Image
                  src={s.imageUrl}
                  alt={s.name}
                  width={400}
                  height={300}
                  data-ai-hint={s.aiHint}
                  className="aspect-[4/3] w-full object-cover rounded-t-lg transition-transform duration-300 group-hover:scale-105"
                />
              </div>
            </CardHeader>
            <CardContent className="p-4">
              <CardTitle className="text-xl font-headline group-hover:text-primary transition-colors">
                {s.name}
              </CardTitle>
              <CardDescription className="italic">
                {s.scientificName}
              </CardDescription>
              <p className="text-sm text-muted-foreground mt-2 line-clamp-3">
                {s.description}
              </p>
            </CardContent>

            {/* Delete button - only visible on hover */}
            <button
              onClick={() => handleDeleteSpecies(s.id)}
              className="absolute top-2 right-2 p-2 rounded-full bg-red-500 text-white 
                         opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            >
              <Trash2 size={16} />
            </button>
          </Card>
        ))}
      </div>
    </div>
  );
}
