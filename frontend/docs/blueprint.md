# **App Name**: AquaIntel

## Core Features:

- Central Data Dashboard: Display key oceanographic, fisheries, and eDNA data metrics.
- Interactive Geospatial Mapping: Render ocean data layers (temperature, salinity, etc.) on an interactive map using Mapbox API.
- AI-Powered Correlation Tool: Allows researchers to POST datasets to an analysis tool, to surface insights that can be displayed on the frontend.
- Otolith Morphometrics AI: AI powered morphometric data extractor, based on uploaded otolith images.  Uploaded images are uploaded to S3. The system uploads images, triggers a tool based on image analysis, and provides image analysis status updates.
- Species Identification Hub: A central point to show species and images, for a portal based on uploaded files and data. Files are uploaded via API calls.
- Molecular eDNA Portal: A single location for molecular data samples. A UI for uploading and showing sequence matching data, using API calls. Heavy processing is handled by asynchronous workers.
- Dataset Upload and Management: Securely uploads datasets to S3, triggers metadata extraction, and updates the MongoDB database, validating the data first.

## Style Guidelines:

- Primary color: Deep ocean blue (#0A2463) for a professional and scientific feel.
- Background color: Desaturated light blue (#E0F2F7) for a clean and modern backdrop.
- Accent color: Sea green (#3E92CC) to highlight key elements and interactive components.
- Body font: 'Lato' (sans-serif) for a clean and readable interface.
- Headline font: 'Montserrat' (sans-serif) for a clear, modern feel.
- Simple, modern icons that combine data waves/graphs with marine life silhouettes.
- Modern grid-based dashboard layout for optimal data presentation and user experience.