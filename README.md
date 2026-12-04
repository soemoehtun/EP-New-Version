# Engineering-Parameter-Creator

A browser-based telecom site and sector visualization tool built with React, Vite, MapLibre GL, and Go WebAssembly.

## Features

- Import CSV, TSV, Excel, TXT, KML, KMZ, ZIP Shapefile, and MapInfo TAB data and map coordinate fields. Select all GIS companion files together or upload a ZIP containing them.
- Draw antenna sectors and customize beamwidth, radius, colors, icons, and labels.
- Switch between Satellite, OpenStreetMap, and Topographic maps.
- Search and filter site data and preview attributes beneath the map.
- Measure point-to-point distance and azimuth, draw polygons, and save measurements as GIS files.
- Export Google Earth KMZ packages.
- Use the responsive mobile layout with a collapsible settings drawer.

Imported files are processed locally. Online map tiles and other map resources require an internet connection and are requested from their respective providers.

## Development

Requirements: Node.js with npm and Go.

```sh
npm ci
npm run build:wasm
npm run dev
```

## Build

```sh
npm run build:all
```

This builds the WebAssembly engine, the static application in `dist/`, and the standalone `kml-creator` executable. Run `./kml-creator` to serve the embedded application locally. Generated builds and dependencies are excluded from this repository.

## Tests

```sh
go test ./pkg/telecom/...
```

## Project structure

- `src/`: React UI, MapLibre map, import utilities, and JavaScript export support.
- `pkg/telecom/`: Go geometry and KMZ generation.
- `wasm/`: Go WebAssembly bridge.
- `public/`: Browser WebAssembly runtime.
- `main.go`: Standalone Go server embedding the production build.
- `index.original.html`: Original standalone HTML implementation.

Map data and imagery belong to their respective providers, including Esri and OpenStreetMap contributors. Provider terms apply to map services.
