import JSZip from 'jszip';
import { getKMZNames } from './exportNames';
import { buildEarthBalloon, EARTH_BALLOON_STYLE, EARTH_EMPTY_SNIPPET } from './earthBalloon';
import { getSiteMarkerStyles, siteMarkerKey, isFlatCircleMarker, createCircleIconDataUrl, DEFAULT_SITE_ICON } from './siteMarkers';
import { generateKMZWasm } from './wasmBridge';
import { hexToKml, escapeXml, calculateSectorPolygon, evaluateRangeMatch } from './geo';

// Vector dot icon — shaded_dot is the best KML equivalent of a circle marker
const VECTOR_DOT_ICON = 'https://www.google.com/mapfiles/kml/shapes/shaded_dot.png';

export const exportKMZ = async ({
  inputFilename,
  filteredData,
  mapping,
  legends,
  globalIconScale,
  defaultBeamwidth,
  defaultRadius,
  beamMode = 'default',
  radiusMode = 'default',
  defaultSectorColor,
  defaultSiteColor = '#ffffff',
  siteColorMode = 'default',
  colorMode,
  colorRanges,
  opacity,
  visibility = { siteLabels: true, cellLabels: false },
  siteCategoryIcons = {},
  kmlIconConfig = DEFAULT_SITE_ICON,
}) => {
  if (!filteredData || !filteredData.length) {
    alert('No data rows available to export.');
    return;
  }

  const markerStyles = getSiteMarkerStyles({ siteIcon: kmlIconConfig, siteCategoryIcons, siteColorMode, legends, defaultSiteColor });
  const markerStylesByKey = new Map(markerStyles.map((style) => [style.key, style]));
  const iconAssets = {};
  const assetPaths = new Map();
  const exportIconUrl = (url) => {
    if (!url?.startsWith('data:image/png;base64,')) return url;
    if (!assetPaths.has(url)) {
      const path = `icons/custom-site-${assetPaths.size}.png`;
      assetPaths.set(url, path);
      iconAssets[path] = url.split(',')[1];
    }
    return assetPaths.get(url);
  };
  const circleImages = new Map();
  const circleIconUrl = (color) => {
    if (!circleImages.has(color)) circleImages.set(color, createCircleIconDataUrl(color));
    return exportIconUrl(circleImages.get(color));
  };
  const sitesProcessed = {};
  const sitesList = [];
  const sectorsList = [];

  // Build sites (Vector circle or selected Google Earth icon)
  filteredData.forEach((row) => {
    const site = row[mapping.SiteName];
    const lon = parseFloat(row[mapping.Longitude]);
    const lat = parseFloat(row[mapping.Latitude]);
    if (!site || isNaN(lon) || isNaN(lat)) return;

    if (!sitesProcessed[site]) {
      sitesProcessed[site] = true;
      const marker = markerStylesByKey.get(siteMarkerKey(row, mapping, siteColorMode)) || markerStyles[0];
      const centered = isFlatCircleMarker(marker);
      const iconUrl = centered ? circleIconUrl(marker.color) : marker.type === 'ge_icon' && marker.url ? exportIconUrl(marker.url) : VECTOR_DOT_ICON;
      const iconColor = centered ? '#ffffff' : marker.color;
      const iconScale = (globalIconScale || 1) * (marker.scale ?? 1);

      const sDesc = buildEarthBalloon({ title: String(site), row, columns: mapping.sitePopupCols || [] });

      sitesList.push({
        name: String(site),
        lat,
        lon,
        iconUrl,
        iconColor,
        centered,
        opacity: marker.type === 'none' ? 0 : (marker.opacity ?? 100),
        scale: iconScale,
        description: sDesc,
      });
    }
  });

  if (sitesList.length === 0) {
    alert('No valid rows found to export. Please verify Location and Site mappings.');
    return;
  }

  // Build sectors
  filteredData.forEach((row) => {
    const sec = row[mapping.SectorName];
    const lon = parseFloat(row[mapping.Longitude]);
    const lat = parseFloat(row[mapping.Latitude]);
    const az = parseFloat(row[mapping.Azimuth]);
    if (isNaN(lat) || isNaN(lon) || isNaN(az)) return;

    let bw = defaultBeamwidth;
    let rad = defaultRadius;
    let color = defaultSectorColor;

    // Beamwidth resolution: 'default', 'category', or 'custom'
    if (
      beamMode !== 'default' &&
      mapping.BeamCategory &&
      row[mapping.BeamCategory] !== undefined &&
      row[mapping.BeamCategory] !== null &&
      String(row[mapping.BeamCategory]).trim() !== ''
    ) {
      const rawVal = String(row[mapping.BeamCategory]).trim();
      const numVal = parseFloat(rawVal);

      if (legends.beam?.[rawVal] !== undefined) {
        const customBw = parseFloat(legends.beam[rawVal]);
        if (!isNaN(customBw) && customBw > 0) bw = customBw;
      } else if (!isNaN(numVal) && numVal > 0) {
        // direct / auto numeric
        bw = numVal;
      }
    }

    // Radius resolution: 'default', 'category', or 'custom'
    if (
      radiusMode !== 'default' &&
      mapping.RadiusCategory &&
      row[mapping.RadiusCategory] !== undefined &&
      row[mapping.RadiusCategory] !== null &&
      String(row[mapping.RadiusCategory]).trim() !== ''
    ) {
      const rawVal = String(row[mapping.RadiusCategory]).trim();
      const numVal = parseFloat(rawVal);

      if (legends.radius?.[rawVal] !== undefined) {
        const customRad = parseFloat(legends.radius[rawVal]);
        if (!isNaN(customRad) && customRad > 0) rad = customRad;
      } else if (!isNaN(numVal) && numVal > 0) {
        // direct / auto numeric
        rad = numVal;
      }
    }

    // Color evaluation: 'default', 'category', or 'range'
    if (colorMode !== 'default' && mapping.ColorCode) {
      if (colorMode === 'range') {
        const numVal = parseFloat(row[mapping.ColorCode]);
        if (!isNaN(numVal)) {
          for (const range of colorRanges) {
            if (evaluateRangeMatch(numVal, range)) {
              color = range.color;
              break;
            }
          }
        }
      } else if (legends.color?.[row[mapping.ColorCode]]) {
        color = legends.color[row[mapping.ColorCode]];
      }
    }

    const desc = buildEarthBalloon({ title: String(sec || 'Sector'), row, columns: mapping.sectorPopupCols || [] });

    sectorsList.push({
      name: String(sec || ''),
      lat,
      lon,
      az,
      bw,
      rad,
      hexColor: color || '#0ea5e9',
      opacity: opacity ?? 50,
      description: desc,
    });
  });

  const names = getKMZNames(inputFilename);
  const payload = {
    docName: names.docName,
    sites: sitesList,
    sectors: sectorsList,
    iconAssets,
    siteLabels: Boolean(visibility.siteLabels),
    cellLabels: Boolean(visibility.cellLabels),
  };

  // 1. Try Go WebAssembly KMZ generation
  const wasmKmzBytes = generateKMZWasm(payload);
  if (wasmKmzBytes && wasmKmzBytes.length > 0) {
    const blob = new Blob([wasmKmzBytes], { type: 'application/vnd.google-earth.kmz' });
    downloadBlob(blob, names.filename);
    return;
  }

  // 2. JS Fallback KMZ generation using JSZip
  let kml = `<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>${escapeXml(names.docName)}</name>`;
  kml += `<Folder><name>Sites</name>`;

  sitesList.forEach((site, idx) => {
    const styleId = `s_${idx}`;
    const iconColor = hexToKml(site.iconColor || '#ffffff', site.opacity ?? 100);
    kml += `<Style id="${styleId}"><IconStyle><color>${iconColor}</color><scale>${site.scale.toFixed(2)}</scale><Icon><href>${escapeXml(site.iconUrl)}</href></Icon>${site.centered ? '<hotSpot x="0.5" y="0.5" xunits="fraction" yunits="fraction"/>' : ''}</IconStyle><LabelStyle><scale>${payload.siteLabels ? '0.55' : '0'}</scale></LabelStyle>${EARTH_BALLOON_STYLE}</Style>`;
    kml += `<Placemark><name>${escapeXml(site.name)}</name>${EARTH_EMPTY_SNIPPET}<description><![CDATA[${site.description}]]></description><styleUrl>#${styleId}</styleUrl><Point><coordinates>${site.lon},${site.lat},0</coordinates></Point></Placemark>`;
  });
  kml += `</Folder><Folder><name>Sectors</name>`;

  sectorsList.forEach((sec) => {
    const kmlColor = hexToKml(sec.hexColor, sec.opacity);
    const polyCoords = calculateSectorPolygon(sec.lat, sec.lon, sec.az, sec.bw, sec.rad);
    const kmlCoords = polyCoords
      .filter((c) => Number.isFinite(c[0]) && Number.isFinite(c[1]))
      .map((c) => `${c[1]},${c[0]},0`)
      .join(' ');

    if (kmlCoords) {
      const polygon = `<Polygon><outerBoundaryIs><LinearRing><coordinates>${kmlCoords}</coordinates></LinearRing></outerBoundaryIs></Polygon>`;
      const arcMiddle = polyCoords[Math.floor(polyCoords.length / 2)];
      const labelPoint = payload.cellLabels ? `<Point><coordinates>${sec.lon + (arcMiddle[1] - sec.lon) * 0.6},${sec.lat + (arcMiddle[0] - sec.lat) * 0.6},0</coordinates></Point>` : '';
      const geometry = labelPoint ? `<MultiGeometry>${polygon}${labelPoint}</MultiGeometry>` : polygon;
      kml += `<Placemark><name>${escapeXml(sec.name)}</name>${EARTH_EMPTY_SNIPPET}<description><![CDATA[${sec.description}]]></description><Style><IconStyle><scale>0</scale></IconStyle><LabelStyle><scale>${payload.cellLabels ? '0.8' : '0'}</scale></LabelStyle><LineStyle><color>${kmlColor}</color><width>1</width></LineStyle><PolyStyle><color>${kmlColor}</color></PolyStyle>${EARTH_BALLOON_STYLE}</Style>${geometry}</Placemark>`;
    }
  });

  kml += `</Folder></Document></kml>`;

  const zip = new JSZip();
  zip.file('doc.kml', kml);
  Object.entries(iconAssets).forEach(([path, base64]) => zip.file(path, base64, { base64: true }));
  const blob = await zip.generateAsync({ type: 'blob' });
  downloadBlob(blob, names.filename);
};

const downloadBlob = (blob, filename) => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
