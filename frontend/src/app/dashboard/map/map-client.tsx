"use client";

import {
    APIProvider,
    Map as GoogleMap,
    InfoWindow,
    MapMouseEvent,
} from "@vis.gl/react-google-maps";

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
    MapPin,
    Thermometer,
    Dna,
    Droplets,
    Wind,
    Waves,
    Anchor,
} from "lucide-react";
import { useState, useEffect } from "react";

// --- INTERFACES ---

interface GeoDataPoint {
    lat: number;
    lon: number;
    datasetId: string;
    sst?: string | number;
    salinity?: string | number;
    uo?: string | number;
    vo?: string | number;
    edna_species?: string[];
    species?: string[];
    biosample?: string;
    date?: string;
}

interface LayersState {
    oceanographic: boolean;
    occurrences: boolean;
    currents: boolean;
}

interface SelectedLocation {
    lat: number;
    lng: number;
    data: GeoDataPoint;
    nearestSpecies?: GeoDataPoint[]; // Nearest species occurrences
}

interface MapClientProps {
    uploadedData: any[];
}

// --- HELPER FUNCTIONS ---

const convertCurrentComponents = (eastward: number, northward: number) => {
    const speed = Math.sqrt(eastward * eastward + northward * northward);
    const radians = Math.atan2(northward, eastward);
    let direction = (90 - (radians * 180) / Math.PI + 360) % 360;
    if (direction < 0) direction += 360;
    return {
        currentSpeed: Math.round(speed * 100) / 100,
        currentDirection: Math.round(direction),
    };
};

const findNearestDataPoint = (geoData: GeoDataPoint[], clickedLat: number, clickedLng: number): GeoDataPoint | null => {
    if (!geoData.length) return null;
    
    let minDistance = Infinity;
    let closest: GeoDataPoint | null = null;
    
    geoData.forEach((point) => {
        const distance = Math.sqrt(
            Math.pow(point.lat - clickedLat, 2) + Math.pow(point.lon - clickedLng, 2)
        );
        if (distance < minDistance) {
            minDistance = distance;
            closest = point;
        }
    });

    if (minDistance < 1.0) {
        return closest;
    }
    return null;
};

const findNearestSpeciesOccurrences = (allData: GeoDataPoint[], clickedLat: number, clickedLng: number, maxDistance: number = 2.0, maxResults: number = 5) => {
    const speciesPoints = allData.filter(point => 
        (point.species && point.species.length > 0) || 
        (point.edna_species && point.edna_species.length > 0)
    );
    
    if (!speciesPoints.length) return [];

    // Calculate distances and sort by proximity
    const pointsWithDistance = speciesPoints.map(point => {
        const distance = Math.sqrt(
            Math.pow(point.lat - clickedLat, 2) + Math.pow(point.lon - clickedLng, 2)
        );
        return { point, distance };
    });

    // Filter by max distance and sort by proximity
    return pointsWithDistance
        .filter(({ distance }) => distance <= maxDistance)
        .sort((a, b) => a.distance - b.distance)
        .slice(0, maxResults)
        .map(({ point }) => point);
};

const cleanSpeciesData = (rawSpecies: any[]): string[] => {
    return rawSpecies
        .map(species => {
            if (typeof species === 'string') {
                return species.replace(/[^\w\s\-\.]/g, '').trim();
            }
            return String(species).replace(/[^\w\s\-\.]/g, '').trim();
        })
        .filter(species => species.length > 0 && !species.match(/^(undefined|null|NaN)$/i));
};

const renderInfoWindowContent = (data: GeoDataPoint, nearestSpecies: GeoDataPoint[], layers: LayersState) => {
    const sst = Number(data.sst);
    const salinity = Number(data.salinity);
    const uo = Number(data.uo);
    const vo = Number(data.vo);

    // Get species from the clicked point
    const rawSpecies = data.species || data.edna_species || [];
    const cleanSpecies = cleanSpeciesData(rawSpecies);
    const hasSpecies = cleanSpecies.length > 0;

    // Get species from nearest occurrences
    const allNearestSpecies = nearestSpecies.flatMap(point => 
        cleanSpeciesData(point.species || point.edna_species || [])
    );
    const uniqueNearestSpecies = [...new Set(allNearestSpecies)];

    const hasOceanographic = Number.isFinite(sst) || Number.isFinite(salinity);
    const hasCurrents = Number.isFinite(uo) && Number.isFinite(vo);

    let currentInfo = null;
    if (layers.currents && hasCurrents) {
        const converted = convertCurrentComponents(uo, vo);
        currentInfo = (
            <Badge variant="secondary" className="mr-2 mb-1 bg-gray-600 text-white hover:bg-gray-700">
                <Wind className="h-3 w-3 mr-1" />
                Current: {converted.currentSpeed} m/s @ {converted.currentDirection}°
            </Badge>
        );
    }

    return (
        <div className="min-w-[300px] max-w-sm">
        {/* Header Section - No top margin/padding */}
        <div className="pt-0 px-3 pb-2"> {/* pt-0 removes top padding */}
            <div className="flex items-center justify-between mb-1"> {/* Reduced margin */}
                <h3 className="text-lg font-bold text-black">Data Layers</h3>
            </div>
            
            <div className="grid grid-cols-2 gap-1 text-sm mb-2"> {/* Reduced gaps */}
                <div className="text-black">
                    <span className="font-medium">Lat:</span> {data.lat.toFixed(4)}
                </div>
                <div className="text-black">
                    <span className="font-medium">Lon:</span> {data.lon.toFixed(4)}
                </div>
                {data.date && (
                    <div className="col-span-2 text-black">
                        <span className="font-medium">Date:</span> {data.date}
                    </div>
                )}
            </div>
        </div>

            {/* Oceanographic Data - Show if layer is enabled and data exists */}
            {hasOceanographic && layers.oceanographic && (
                <div className="mb-3 p-2 bg-blue-50 rounded border">
                    <h4 className="flex items-center text-sm font-semibold text-blue-700 mb-2">
                        <Waves className="h-4 w-4 mr-1" />
                        Oceanographic Data
                    </h4>
                    <div className="space-y-1">
                        {Number.isFinite(sst) && (
                            <Badge className="bg-blue-500 hover:bg-blue-600 mr-6">
                                <Thermometer className="h-3 w-3 mr-1" />
                                SST: {sst.toFixed(2)} °C
                            </Badge>
                        )}
                        {Number.isFinite(salinity) && (
                            <Badge className="bg-blue-500 hover:bg-blue-600">
                                <Droplets className="h-3 w-3 mr-1" />
                                Salinity: {salinity.toFixed(2)} PSU
                            </Badge>
                        )}
                        {currentInfo}
                    </div>
                </div>
            )}

            {/* Species Data from Clicked Point - Show if layer is enabled and data exists */}
            {hasSpecies && layers.occurrences && (
                <div className="mb-3 p-2 bg-green-50 rounded border">
                    <h4 className="flex items-center text-sm font-semibold text-green-700 mb-2">
                        <Dna className="h-4 w-4 mr-1 text-black" />
                        Species at This Point ({cleanSpecies.length})
                    </h4>
                    <div className="max-h-24 overflow-y-auto">
                        <div className="flex flex-wrap gap-1">
                            {cleanSpecies.map((species, index) => (
                                <Badge key={index} variant="outline" className="text-xs text-black bg-white">
                                    {species}
                                </Badge>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Nearest Species Occurrences - Always show if layer is enabled and we have nearest species */}
            {layers.occurrences && uniqueNearestSpecies.length > 0 && (
                <div className="p-2 bg-emerald-50 rounded border">
                    <h4 className="flex items-center text-sm font-semibold text-emerald-700 mb-2">
                        <Dna className="h-4 w-4 mr-1" />
                        Nearest Species ({uniqueNearestSpecies.length})
                    </h4>
                    <div className="max-h-32 overflow-y-auto">
                        <div className="flex flex-wrap gap-1">
                            {uniqueNearestSpecies.map((species, index) => (
                                <Badge key={index} variant="outline" className="text-xs bg-white text-emerald-700 border-emerald-300">
                                    {species}
                                </Badge>
                            ))}
                        </div>
                    </div>
                    <p className="text-xs text-emerald-600 mt-1 italic">
                        Found within 2° radius ({nearestSpecies.length} points)
                    </p>
                </div>
            )}

            {/* No data message */}
            {!hasOceanographic && !hasSpecies && uniqueNearestSpecies.length === 0 && (
                <p className="text-xs text-gray-500 italic text-center py-2">
                    No specific data available at this point
                </p>
            )}

            {/* Layer status info */}
            {/* <div className="mt-2 p-2 bg-gray-50 rounded">
                <p className="text-xs text-gray-600">
                    <span className="font-medium">Active layers:</span> 
                    {layers.oceanographic ? ' Oceanographic' : ''}
                    {layers.occurrences ? ' Species' : ''}
                    {layers.currents ? ' Currents' : ''}
                </p>
            </div> */}
        </div>
    );
};

// --- MAIN COMPONENT ---

export default function MapClient({ uploadedData }: MapClientProps) {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

    const [isClient, setIsClient] = useState(false);
    const [loading, setLoading] = useState(true);
    const [debugInfo, setDebugInfo] = useState<string>("");

    const [layers, setLayers] = useState<LayersState>({
        oceanographic: true,
        occurrences: true,
        currents: false,
    });

    const [selectedLocation, setSelectedLocation] = useState<SelectedLocation | null>(null);
    const [backendGeoData, setBackendGeoData] = useState<GeoDataPoint[]>([]);
    const [occurrencesData, setOccurrencesData] = useState<GeoDataPoint[]>([]);
    const [mapData, setMapData] = useState<GeoDataPoint[]>([]);

    // 1. Fetch data from backend on mount
    useEffect(() => {
        setIsClient(true);
        
        console.log("Fetching data from backend...");
        
        Promise.all([
            fetch("http://localhost:4000/api/geospatial-data").then(res => res.json()),
            fetch("http://localhost:4000/api/occurrences").then(res => res.json())
        ])
        .then(([geoData, occurrences]) => {
            console.log("Geospatial data:", geoData.points?.length || 0, "points");
            console.log("Occurrences data:", occurrences.occurrences?.length || 0, "occurrences");
            
            setBackendGeoData(geoData.points || []);
            
            // Convert occurrences to GeoDataPoint format
            const occurrencesAsGeoData: GeoDataPoint[] = (occurrences.occurrences || []).map((occ: any) => ({
                lat: occ.lat,
                lon: occ.lon,
                datasetId: occ.datasetId || 'OCCURRENCE',
                species: occ.species || [],
                date: occ.date,
            }));
            
            setOccurrencesData(occurrencesAsGeoData);
            setLoading(false);
            
            setDebugInfo(`Loaded: ${geoData.points?.length || 0} geo points, ${occurrencesAsGeoData.length} occurrences`);
        })
        .catch((err) => {
            console.error("Failed to fetch data:", err);
            setDebugInfo(`Error: ${err.message}`);
            setLoading(false);
        });
    }, []);
    
    // 2. Merge all data sources
    useEffect(() => {
        let mergedData = [...backendGeoData, ...occurrencesData];

        if (uploadedData.length > 0) {
            const getCol = (row: any, names: string[]) => {
                const keys = Object.keys(row);
                for (const name of names) {
                    const key = keys.find(k => k.toLowerCase() === name.toLowerCase());
                    if (key) return row[key];
                }
                return undefined;
            };

            const csvPoints: GeoDataPoint[] = uploadedData.map(row => {
                const lat = Number(getCol(row, ['lat', 'latitude']));
                const lon = Number(getCol(row, ['lon', 'longitude', 'long']));
                const speciesRaw = getCol(row, ['species', 'taxon', 'edna_species', 'taxa']);
                
                if (Number.isFinite(lat) && Number.isFinite(lon)) {
                    const speciesArray = speciesRaw ? 
                        (Array.isArray(speciesRaw) ? speciesRaw : String(speciesRaw).split(/[\s,;]+/).filter(Boolean)) 
                        : [];
                    
                    return {
                        lat: lat,
                        lon: lon,
                        datasetId: 'CSV_UPLOAD',
                        edna_species: speciesArray,
                        species: speciesArray,
                        sst: getCol(row, ['sst', 'thetao']),
                        salinity: getCol(row, ['salinity', 'so']),
                        uo: getCol(row, ['uo']),
                        vo: getCol(row, ['vo']),
                    } as GeoDataPoint;
                }
                return null;
            }).filter((p): p is GeoDataPoint => p !== null);
            
            mergedData = mergedData.concat(csvPoints);
        }
        
        // Log data summary
        const oceanographicCount = mergedData.filter(d => Number.isFinite(Number(d.sst)) || Number.isFinite(Number(d.salinity))).length;
        const speciesCount = mergedData.filter(d => (d.species && d.species.length > 0) || (d.edna_species && d.edna_species.length > 0)).length;
        
        console.log("Data summary:", { oceanographicCount, speciesCount, total: mergedData.length });
        
        setMapData(mergedData);
        setDebugInfo(`${mergedData.length} total points (Oceanographic: ${oceanographicCount}, Species: ${speciesCount})`);
    }, [backendGeoData, occurrencesData, uploadedData]);

    const handleLayerToggle = (layer: keyof LayersState) => {
        setLayers((prev) => ({
            ...prev,
            [layer]: !prev[layer],
        }));
        setSelectedLocation(null);
    };

    const handleMapClick = (event: MapMouseEvent) => {
        // Use a more specific type assertion for the event detail
        const eventDetail = event.detail as unknown as {
            latLng?: {
                lat: number | (() => number);
                lng: number | (() => number);
            };
        };
        
        const latLng = eventDetail?.latLng;
        
        if (!latLng) return;
    
        let lat: number, lng: number;
        
        // Extract coordinates - handle both function and value cases
        if (typeof latLng.lat === 'function') {
            lat = (latLng.lat as () => number)();
            lng = (latLng.lng as () => number)();
        } else {
            lat = latLng.lat as number;
            lng = latLng.lng as number;
        }
    
        // If we have valid coordinates, proceed
        if (lat !== undefined && lng !== undefined) {
            const nearestData = findNearestDataPoint(mapData, lat, lng); 
            const nearestSpecies = findNearestSpeciesOccurrences(mapData, lat, lng);
            
            if (nearestData) {
                setSelectedLocation({
                    lat: nearestData.lat,
                    lng: nearestData.lon,
                    data: nearestData,
                    nearestSpecies: nearestSpecies,
                });
            } else {
                setSelectedLocation(null);
            }
        }
    };

    if (!isClient || loading) {
        return (
            <div className="space-y-4">
                <Card className="h-[75vh] w-full overflow-hidden">
                    <CardContent className="h-full flex items-center justify-center bg-gradient-to-br from-blue-900 to-blue-700">
                        <div className="text-center text-white">
                            <MapPin className="h-16 w-16 mx-auto mb-4 animate-pulse opacity-75" />
                            <h3 className="text-xl font-semibold mb-2">Loading Marine Data...</h3>
                            <p className="text-sm opacity-75">{debugInfo}</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (!apiKey) {
        return (
            <Card className="p-4 bg-red-100 border-red-400 text-red-700">
                <CardTitle>API Key Missing</CardTitle>
                <CardContent>
                    Please set the <code className="font-mono">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> environment variable.
                </CardContent>
            </Card>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="text-center">
                <h1 className="text-4xl font-bold text-blue-900 mb-2">Aqualntel Platform</h1>
                <div className="flex justify-center space-x-4 text-sm text-gray-600">
                    <span>• Satellite</span>
                    <span>• Terrain</span>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-6">
                {/* Map */}
                <div className="lg:w-3/4">
                    <Card className="h-[70vh] w-full overflow-hidden shadow-lg">
                        <APIProvider apiKey={apiKey}>
                            <GoogleMap
                                defaultCenter={{ lat: 15.0, lng: 72.0 }}
                                defaultZoom={6}
                                mapId="marine_data_explorer" 
                                onClick={handleMapClick}
                                style={{ width: '100%', height: '100%' }}
                                mapTypeControl={true}
                                mapTypeControlOptions={{
                                    position: 3, // TOP_RIGHT
                                }}
                            >
                                {selectedLocation && (
                                    <InfoWindow
                                        position={{
                                            lat: selectedLocation.data.lat,
                                            lng: selectedLocation.data.lon,
                                        }}
                                        onCloseClick={() => setSelectedLocation(null)}
                                    >
                                        {renderInfoWindowContent(selectedLocation.data, selectedLocation.nearestSpecies || [], layers)}
                                    </InfoWindow>
                                )}
                            </GoogleMap>
                        </APIProvider>
                    </Card>
                </div>

                {/* Controls Panel */}
                <div className="lg:w-1/4">
                    <Card className="shadow-lg">
                        <CardHeader className="bg-blue-50 border-b">
                            <CardTitle className="text-xl text-blue-900">Data Layers</CardTitle>
                        </CardHeader>
                        <CardContent className="p-4 space-y-4">
                            {/* Layer Controls */}
                            <div className="space-y-3">
                                <div className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded">
                                    <Checkbox
                                        id="oceanographic"
                                        checked={layers.oceanographic}
                                        onCheckedChange={() => handleLayerToggle("oceanographic")}
                                    />
                                    <Label htmlFor="oceanographic" className="flex items-center cursor-pointer flex-1">
                                        <Waves className="h-5 w-5 mr-2 text-blue-500" />
                                        <span>Oceanographic Data</span>
                                    </Label>
                                </div>
                                
                                <div className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded">
                                    <Checkbox
                                        id="occurrences"
                                        checked={layers.occurrences}
                                        onCheckedChange={() => handleLayerToggle("occurrences")}
                                    />
                                    <Label htmlFor="occurrences" className="flex items-center cursor-pointer flex-1">
                                        <Dna className="h-5 w-5 mr-2 text-green-500" />
                                        <span>Species Occurrences</span>
                                    </Label>
                                </div>
                                
                                <div className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded">
                                    <Checkbox
                                        id="currents"
                                        checked={layers.currents}
                                        onCheckedChange={() => handleLayerToggle("currents")}
                                    />
                                    <Label htmlFor="currents" className="flex items-center cursor-pointer flex-1">
                                        <Wind className="h-5 w-5 mr-2 text-gray-500" />
                                        <span>Currents Data</span>
                                    </Label>
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="p-3 bg-gray-50 rounded-lg">
                                <h4 className="font-semibold text-sm mb-2 text-black">Data Summary</h4>
                                <p className="text-xs text-gray-600">{debugInfo}</p>
                            </div>

                            {/* Instructions */}
                            <div className="p-3 bg-blue-50 rounded-lg">
                                <h4 className="font-semibold text-sm mb-2 text-blue-700">How to Use</h4>
                                <ul className="text-xs text-blue-600 space-y-1">
                                    <li>• Click anywhere on the map to explore data</li>
                                    <li>• All enabled layers will show simultaneously</li>
                                    <li>• Species data shows nearest occurrences if none at point</li>
                                    <li>• Multiple data types can be visible together</li>
                                </ul>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}