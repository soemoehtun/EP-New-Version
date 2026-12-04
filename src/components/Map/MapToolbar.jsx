import React, { useState, useRef, useEffect, useMemo, useLayoutEffect } from 'react';
import { Search, X, BookOpen, Moon, Sun, ZoomIn, ZoomOut, Crosshair, Compass } from 'lucide-react';
import { Guidelines } from '../Modal/Guidelines';

import { DesktopMapIcon } from './DesktopMapIcon';

export const MapToolbar = ({
  baseMap,
  setBaseMap,
  mapTool,
  setMapTool,
  onNavigate,
  searchTerm,
  setSearchTerm,
  headers,
  filterColumn,
  setFilterColumn,
  filterValue,
  setFilterValue,
  uniqueFilterValues,
  data,
  filteredData,
  mapping,
  onSelectSite,
}) => {
  const [showGuidelines, setShowGuidelines] = useState(false);
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('kmz-theme') === 'dark' ? 'dark' : 'light'; }
    catch { return 'light'; }
  });
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('kmz-theme', theme); } catch { /* Storage may not be available. */ }
  }, [theme]);
  const dark = theme === 'dark';
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const containerRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Compute search suggestions from loaded data
  const searchResults = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term || !filteredData.length) return [];

    const siteCol = mapping.SiteName || 'SiteName';
    const sectorCol = mapping.SectorName || 'SectorName';
    const latCol = mapping.Latitude || 'Latitude';
    const lonCol = mapping.Longitude || 'Longitude';

    const matches = [];
    const seen = new Set();

    for (let i = 0; i < filteredData.length; i++) {
      const row = filteredData[i];
      const site = String(row[siteCol] || '');
      const sector = String(row[sectorCol] || '');
      const lat = parseFloat(row[latCol]);
      const lon = parseFloat(row[lonCol]);

      let isMatch = false;
      if (filterColumn) {
        const val = String(row[filterColumn] || '');
        if (val.toLowerCase().includes(term)) isMatch = true;
      } else {
        if (site.toLowerCase().includes(term) || sector.toLowerCase().includes(term)) {
          isMatch = true;
        } else {
          // Check any cell
          for (const key of Object.keys(row)) {
            if (String(row[key] || '').toLowerCase().includes(term)) {
              isMatch = true;
              break;
            }
          }
        }
      }

      if (isMatch) {
        const key = `${site}_${sector}_${lat}_${lon}`;
        if (!seen.has(key)) {
          seen.add(key);
          matches.push({
            site: site || sector || `Item ${i + 1}`,
            sector: sector || site,
            lat: isNaN(lat) ? null : lat,
            lon: isNaN(lon) ? null : lon,
            row,
          });
          if (matches.length >= 30) break;
        }
      }
    }
    return matches;
  }, [searchTerm, filteredData, mapping, filterColumn]);

  const handleSelect = (item) => {
    setSearchTerm(item.site);
    setIsDropdownOpen(false);
    if (onSelectSite && item.lat !== null && item.lon !== null) {
      onSelectSite(item);
    }
  };

  const totalPoints = data.length;
  const activeCount = filteredData.length;

  return (
    <div className="map-toolbar">
      <div className="toolbar-search-group" role="group" aria-label="Search and filter">
      {/* Search Input Box */}
      <div className="map-search" ref={containerRef} style={{ position: 'relative' }}>
        <Search size={15} className="toolbar-search-icon" aria-hidden="true" />
        <input
          type="text"
          aria-label="Search sites or fields"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setIsDropdownOpen(true);
          }}
          onFocus={() => setIsDropdownOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              if (searchResults.length > 0) {
                handleSelect(searchResults[0]);
              }
            } else if (e.key === 'Escape') {
              setIsDropdownOpen(false);
            }
          }}
          placeholder="Search site name or any field…"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              setIsDropdownOpen(false);
            }}
            aria-label="Clear search"
          >
            <X size={13} />
          </button>
        )}

        {/* Dropdown Suggestions */}
        {isDropdownOpen && searchTerm.trim() && searchResults.length > 0 && (
          <div className="search-dropdown" aria-label="Search results">
            <div className="search-dropdown-heading"><span>Search results</span><span>{activeCount.toLocaleString()} matching points</span></div>
            {searchResults.map((item, idx) => (
              <button type="button"
                key={`${item.site}_${item.sector}_${idx}`}
                className="search-dropdown-item"
                onClick={() => handleSelect(item)}
              >
                <span className="search-dropdown-info">
                  <span className="search-dropdown-title">{item.sector || item.site}</span>
                  {item.sector && item.sector !== item.site && (
                    <span className="search-dropdown-sub">Site: {item.site}</span>
                  )}
                </span>
                {item.lat !== null && item.lon !== null && (
                  <small className="search-dropdown-coords">
                    {item.lat.toFixed(4)}, {item.lon.toFixed(4)}
                  </small>
                )}
              </button>
            ))}
            {searchResults.length >= 30 && (
              <div className="search-dropdown-footer">
                Showing first 30 suggestions
              </div>
            )}
          </div>
        )}
      </div>

      <div className="toolbar-divider"></div>

      {/* Column Filter Selector */}
      <div className="status-filter">
        <select
          aria-label="Filter column"
          value={filterColumn}
          onChange={(e) => {
            setFilterColumn(e.target.value);
            setFilterValue('');
          }}
        >
          <option value="">All columns</option>
          {headers.map((h) => (
            <option key={h} value={h}>
              {h}
            </option>
          ))}
        </select>

        {filterColumn && (
          <select
            aria-label="Filter value"
            value={filterValue}
            onChange={(e) => setFilterValue(e.target.value)}
          >
            <option value="">Any value</option>
            {uniqueFilterValues.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="toolbar-count" role="status" aria-label={`${activeCount.toLocaleString()} matching points out of ${totalPoints.toLocaleString()} total`}>
        <strong>{activeCount.toLocaleString()}</strong><span className="toolbar-count-total">/ {totalPoints.toLocaleString()} points</span>
      </div>
      </div>
      <div className="map-toolbar-tools desktop-map-tools">
        <div className="desktop-tool-group desktop-navigation-group" role="group" aria-label="Map navigation">
          <button className="desktop-box-zoom-button" type="button" title="Box Zoom" aria-label="Box Zoom" aria-pressed={mapTool === 'box'} onClick={() => setMapTool(mapTool === 'box' ? null : 'box')}><DesktopMapIcon kind="box" /></button>
          <button type="button" title="Zoom in" aria-label="Zoom in" onClick={() => onNavigate('zoom-in')}><ZoomIn aria-hidden="true" /></button>
          <button type="button" title="Zoom out" aria-label="Zoom out" onClick={() => onNavigate('zoom-out')}><ZoomOut aria-hidden="true" /></button>
          <button type="button" title="Center map / fit all features" aria-label="Center map" onClick={() => onNavigate('center')}><Crosshair aria-hidden="true" /></button>
          <button type="button" title="Reset direction to north" aria-label="Reset map direction" onClick={() => onNavigate('north')}><Compass aria-hidden="true" /></button>
        </div>
        <div className="desktop-tool-group" role="group" aria-label="Map drawing tools">
          <button type="button" title="Add Placemark" aria-label="Add Placemark" aria-pressed={mapTool === 'placemark'} onClick={() => setMapTool(mapTool === 'placemark' ? null : 'placemark')}><DesktopMapIcon kind="placemark" /></button>
          <button type="button" title="Add Polygon" aria-label="Draw Polygon" aria-pressed={mapTool === 'polygon'} onClick={() => setMapTool(mapTool === 'polygon' ? null : 'polygon')}><DesktopMapIcon kind="polygon" /><span className="toolbar-tool-label">Polygon</span></button>
          <button type="button" title="Add Path" aria-label="Add Path" aria-pressed={mapTool === 'path'} onClick={() => setMapTool(mapTool === 'path' ? null : 'path')}><DesktopMapIcon kind="path" /></button>
          <button type="button" title="Add Circle" aria-label="Add Circle" aria-pressed={mapTool === 'circle'} onClick={() => setMapTool(mapTool === 'circle' ? null : 'circle')}><DesktopMapIcon kind="circle" /></button>
          <button className="desktop-ruler-button" type="button" title="Ruler" aria-label="Ruler" aria-pressed={mapTool === 'ruler'} onClick={() => setMapTool(mapTool === 'ruler' ? null : 'ruler')}><DesktopMapIcon kind="ruler" /><span className="toolbar-tool-label">Ruler</span></button>
        </div>
        <div className="map-style-segmented" role="group" aria-label="Map style">
          <button type="button" title="OpenStreetMap" aria-pressed={baseMap === 'osm'} onClick={() => setBaseMap('osm')}>OSM</button>
          <button type="button" title="Satellite" aria-pressed={baseMap === 'satellite'} onClick={() => setBaseMap('satellite')}>SAT</button>
        </div>
        <button className="desktop-guide-button" type="button" title="Guidelines" aria-label="Open Guidelines" aria-haspopup="dialog" onClick={() => setShowGuidelines(true)}><BookOpen size={20} aria-hidden="true" /></button>
        <button className="desktop-theme-button" type="button" title={dark ? 'Switch to light mode' : 'Switch to dark mode'} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} aria-pressed={dark} onClick={() => setTheme(dark ? 'light' : 'dark')}>{dark ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}</button>
      </div>
      {showGuidelines && <Guidelines onClose={() => setShowGuidelines(false)} />}
    </div>
  );
};
