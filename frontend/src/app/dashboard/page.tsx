"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Activity,
  ArrowUp,
  Database,
  Fish,
  Thermometer,
} from "lucide-react";
import { useEffect, useState } from "react";
import DashboardChart from "./dashboard-chart";
import Link from "next/link";
import { Button } from "@/components/ui/button";

// --- Live stats ---
interface StatCardDef {
  title: string;
  value: string;
  change: string;
  icon: any;
}

export default function DashboardPage() {
  const [recentDatasets, setRecentDatasets] = useState<any[]>([]);
  const [totalDatasets, setTotalDatasets] = useState<number>(0);
  const [avgSst, setAvgSst] = useState<string>("—");
  const [ednaSpeciesCount, setEdnaSpeciesCount] = useState<number | null>(null);

  useEffect(() => {
    const load = () => {
      fetch("http://localhost:4000/api/datasets")
        .then((res) => res.json())
        .then((data) => {
          const arr = data.datasets || data || [];
          setTotalDatasets(arr.length);
          const sorted = [...arr].sort((a, b) => {
            if (a.uploadedAt && b.uploadedAt) {
              return (
                new Date(b.uploadedAt).getTime() -
                new Date(a.uploadedAt).getTime()
              );
            }
            return (Number(b.id) || 0) - (Number(a.id) || 0);
          });
          setRecentDatasets(sorted.slice(0, 5));
        })
        .catch((err) =>
          console.error("Error fetching datasets:", err)
        );

      fetch("http://localhost:4000/api/stats/avg-sst")
        .then((res) => res.json())
        .then((data) => {
          if (data && typeof data.averageSST === "number") {
            setAvgSst(`${data.averageSST.toFixed(2)} °C`);
          } else {
            setAvgSst("—");
          }
        })
        .catch(() => setAvgSst("—"));

      // Fetch eDNA samples and count unique species
      fetch("http://localhost:4000/api/edna")
        .then((res) => res.json())
        .then((samples) => {
          const allSpecies = new Set<string>();
          for (const sample of samples) {
            if (Array.isArray(sample.identifiedSpecies)) {
              sample.identifiedSpecies.forEach((s: string) => allSpecies.add(s));
            }
          }
          setEdnaSpeciesCount(allSpecies.size);
        })
        .catch(() => setEdnaSpeciesCount(null));
    };
    load();
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight font-headline">
          Welcome back
        </h1>
        <p className="text-lg text-muted-foreground">
          Here is a summary of the latest insights from your marine data
          platform.
        </p>
      </div>

      {/* Stats Cards (live) */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="transition-all duration-300 hover:shadow-soft-md hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Sea Temperature</CardTitle>
            <Thermometer className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgSst}</div>
            <p className="text-xs text-muted-foreground">Across all uploaded datasets</p>
          </CardContent>
        </Card>
        <Card className="transition-all duration-300 hover:shadow-soft-md hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Datasets</CardTitle>
            <Database className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalDatasets}</div>
            <p className="text-xs text-muted-foreground">Updating in real time</p>
          </CardContent>
        </Card>
        <Card className="transition-all duration-300 hover:shadow-soft-md hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Species Identified (eDNA)</CardTitle>
            <Fish className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{ednaSpeciesCount !== null ? ednaSpeciesCount : "—"}</div>
            <p className="text-xs text-muted-foreground">Unique species from all eDNA samples</p>
          </CardContent>
        </Card>
        <Card className="transition-all duration-300 hover:shadow-soft-md hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active AI Analyses</CardTitle>
            <Activity className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">—</div>
            <p className="text-xs text-muted-foreground">Coming soon</p>
          </CardContent>
        </Card>
      </div>

      {/* Chart + Recent Datasets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Section */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>
              Sea Surface Temperature (SST) Trends
            </CardTitle>
            <CardDescription>
              Monthly or yearly average SST based on available datasets.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-80 pl-2">
            <DashboardChart />
          </CardContent>
        </Card>

        {/* Recent Datasets Section */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Dataset Uploads</CardTitle>
            <CardDescription>
              The latest datasets added to the platform.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableBody>
                {recentDatasets.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={2}
                      className="text-center text-muted-foreground py-3 px-4"
                    >
                      No recent dataset uploads.
                    </TableCell>
                  </TableRow>
                ) : (
                  recentDatasets.map((dataset) => (
                    <TableRow
                      key={dataset.id}
                      className="hover:bg-muted/50"
                    >
                      <TableCell className="font-medium py-3 px-4">
                        {dataset.title ||
                          dataset.sampleId ||
                          "Untitled"}
                      </TableCell>
                      <TableCell className="text-right py-3 px-4">
                        <Badge className="text-xs">
                          {dataset.identifiedSpecies &&
                          dataset.identifiedSpecies.length > 0
                            ? "Biodiversity"
                            : "Dataset"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
          <CardHeader className="pt-0">
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/datasets">
                View All Datasets
              </Link>
            </Button>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
}
