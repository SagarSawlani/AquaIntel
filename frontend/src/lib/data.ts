export const mockSpecies = [
  {
    id: 1,
    name: "Clownfish",
    scientificName: "Amphiprioninae",
    description: "Known for their bright orange and white stripes and symbiotic relationship with sea anemones.",
    imageUrl: "https://picsum.photos/400/300?random=1",
    aiHint: "orange fish"
  },
  {
    id: 2,
    name: "Blue Tang",
    scientificName: "Paracanthurus hepatus",
    description: "A species of surgeonfish with a vibrant blue body, popular in aquariums.",
    imageUrl: "https://picsum.photos/400/300?random=2",
    aiHint: "blue fish"
  },
  {
    id: 3,
    name: "Manta Ray",
    scientificName: "Manta birostris",
    description: "The largest type of ray in the world, known for their large triangular pectoral fins.",
    imageUrl: "https://picsum.photos/400/300?random=3",
    aiHint: "manta ray"
  },
  {
    id: 4,
    name: "Green Sea Turtle",
    scientificName: "Chelonia mydas",
    description: "A large, migratory sea turtle found in tropical and subtropical seas.",
    imageUrl: "https://picsum.photos/400/300?random=4",
    aiHint: "sea turtle"
  },
  {
    id: 5,
    name: "Great White Shark",
    scientificName: "Carcharodon carcharias",
    description: "A species of large mackerel shark, known for its size and as a powerful predator.",
    imageUrl: "https://picsum.photos/400/300?random=5",
    aiHint: "shark animal"
  },
  {
    id: 6,
    name: "Humpback Whale",
    scientificName: "Megaptera novaeangliae",
    description: "A species of baleen whale known for its breaching behavior and complex songs.",
    imageUrl: "https://picsum.photos/400/300?random=6",
    aiHint: "whale ocean"
  },
  {
    id: 7,
    name: "Giant Pacific Octopus",
    scientificName: "Enteroctopus dofleini",
    description: "A large marine cephalopod with remarkable intelligence and camouflage abilities.",
    imageUrl: "https://picsum.photos/400/300?random=7",
    aiHint: "octopus water"
  },
  {
    id: 8,
    name: "Atlantic Cod",
    scientificName: "Gadus morhua",
    description: "A benthopelagic fish of the family Gadidae, widely consumed by humans.",
    imageUrl: "https://picsum.photos/400/300?random=8",
    aiHint: "cod fish"
  },
];

export const mockDatasets = [
    { id: 1, title: 'Arctic Sea Ice Concentration', dataType: 'Oceanographic', region: 'Arctic', dateRange: '2020-2023', uploader: 'Dr. Evans' },
    { id: 2, title: 'North Atlantic Cod Survey', dataType: 'Fisheries', region: 'North Atlantic', dateRange: '2022', uploader: 'Dr. Chen' },
    { id: 3, title: 'Coral Triangle eDNA Samples', dataType: 'eDNA', region: 'Coral Triangle', dateRange: '2023', uploader: 'Dr. Reynolds' },
    { id: 4, title: 'Global Salinity Anomaly', dataType: 'Oceanographic', region: 'Global', dateRange: '2019-2023', uploader: 'Dr. Singh' },
    { id: 5, title: 'Pacific Tuna Catch Data', dataType: 'Fisheries', region: 'Pacific Ocean', dateRange: '2021-2023', uploader: 'Dr. Rodriguez' },
    { id: 6, title: 'Antarctic Krill Biomass', dataType: 'Oceanographic', region: 'Antarctica', dateRange: '2023', uploader: 'Dr. Kim' },
];

export const mockEdnaSamples = [
    { sampleId: "PAC-24-001", location: "34.05, -118.24", collectionDate: "2024-03-15", identifiedSpecies: ["Sardina sagax", "Engraulis mordax"] },
    { sampleId: "ATL-24-015", location: "40.71, -74.00", collectionDate: "2024-02-28", identifiedSpecies: ["Gadus morhua", "Clupea harengus", "Morone saxatilis"] },
    { sampleId: "COR-23-112", location: "6.93, 118.06", collectionDate: "2023-11-20", identifiedSpecies: ["Amphiprioninae", "Pterois volitans", "Carcharhinus amblyrhynchos"] },
    { sampleId: "ARC-23-056", location: "80.65, 15.23", collectionDate: "2023-08-10", identifiedSpecies: ["Boreogadus saida", "Somniosus microcephalus"] },
]
