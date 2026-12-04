import React, { useState } from 'react';
import { Plus, Trash2, Search } from 'lucide-react';
import { IconPicker } from '../Modal/IconPicker';
import { MarkerIconPreview } from '../MarkerIconPreview';



const pickerIconColor = (color) => {
  const [r, g, b] = color.replace('#', '').match(/.{2}/g).map((part) => parseInt(part, 16));
  return (r * 299 + g * 587 + b * 114) / 1000 > 160 ? '#395652' : '#fff';
};

export const StyleTab = ({
  defaultBeamwidth,
  setDefaultBeamwidth,
  defaultRadius,
  setDefaultRadius,
  defaultSectorColor,
  setDefaultSectorColor,
  defaultSiteColor = '#ffffff',
  setDefaultSiteColor,
  siteColorMode = 'default',
  setSiteColorMode,
  globalIconScale,
  setGlobalIconScale,
  siteIcon,
  onSiteIconChange,
  siteCategoryIcons = {},
  onCategoryIconChange,
  opacity,
  setOpacity,
  mapping,
  setMapping,
  headers = [],
  beamMode = 'default',
  setBeamMode,
  radiusMode = 'default',
  setRadiusMode,
  legends,
  updateLegend,
  colorMode = 'default',
  setColorMode,
  colorRanges = [],
  setColorRanges,
  visibility,
  setVisibility,
}) => {
  const [iconPickerTarget, setIconPickerTarget] = useState(null);
  // Category search filters for high-cardinality columns
  const [beamSearch, setBeamSearch] = useState('');
  const [radiusSearch, setRadiusSearch] = useState('');
  const [colorSearch, setColorSearch] = useState('');
  const [siteColorSearch, setSiteColorSearch] = useState('');

  // Color Range handlers
  const addColorRange = () => {
    setColorRanges((prev) => [
      ...prev,
      { opMin: '>=', min: '', opMax: '<=', max: '', color: '#3b82f6' },
    ]);
  };

  const removeColorRange = (index) => {
    setColorRanges((prev) => prev.filter((_, idx) => idx !== index));
  };

  const updateColorRange = (index, field, value) => {
    setColorRanges((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  // Filtered categories
  const filteredBeamCats = Object.keys(legends.beam || {}).filter((k) =>
    k.toLowerCase().includes(beamSearch.toLowerCase())
  );
  const filteredRadiusCats = Object.keys(legends.radius || {}).filter((k) =>
    k.toLowerCase().includes(radiusSearch.toLowerCase())
  );
  const filteredColorCats = Object.keys(legends.color || {}).filter((k) =>
    k.toLowerCase().includes(colorSearch.toLowerCase())
  );
  const filteredSiteColorCats = Object.keys(legends.siteColor || {}).filter((k) =>
    k.toLowerCase().includes(siteColorSearch.toLowerCase())
  );

  return (
    <div className="panel-enter style-panel">
      <section className="sidebar-section intro-section compact">
        <h1>Customize sector styling.</h1>
        <p>Configure antenna spread angles, coverage distance, sector colors and tower pins.</p>
      </section>


      {/* 1. ANTENNA BEAMWIDTH */}
      <section className="sidebar-section border-top">
        <div className="section-kicker" style={{ fontSize: '8.5px', marginBottom: '10px' }}>
          ANTENNA BEAMWIDTH
        </div>

        {/* 2-Way Mode Toggle */}
        <div className="analysis-box" style={{ marginBottom: '14px' }}>
          <div className="analysis-tablist" role="tablist" aria-label="Antenna beamwidth mode">
            <button
              type="button"
              role="tab"
              aria-selected={beamMode === 'default'}
              className={`analysis-tab ${beamMode === 'default' ? 'active' : ''}`}
              onClick={() => setBeamMode('default')}
            >
              <span>Default</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={beamMode === 'category' || beamMode === 'custom'}
              className={`analysis-tab ${beamMode === 'category' || beamMode === 'custom' ? 'active' : ''}`}
              onClick={() => setBeamMode('category')}
            >
              <span>By Category</span>
            </button>
          </div>
        </div>

        {/* DEFAULT MODE */}
        {beamMode === 'default' && (
          <div className="setting-pair">
            <label>
              Default Beamwidth
              <span>Horizontal antenna spread angle</span>
            </label>
            <div className="setting-number">
              <input
                type="number"
                className="field-control"
                value={defaultBeamwidth}
                min="1"
                max="360"
                onChange={(e) => setDefaultBeamwidth(parseFloat(e.target.value) || 35)}
                style={{ textAlign: 'right' }}
              />
              <span style={{ fontSize: '11px', color: 'var(--theme-muted, #68827e)', fontWeight: 600 }}>°</span>
            </div>
          </div>
        )}

        {/* BY CATEGORY MODE */}
        {(beamMode === 'category' || beamMode === 'custom') && (
          <div>
            <div className="setting-pair">
              <label>
                Beamwidth Column
                <span>Read spread angle from column</span>
              </label>
              <select
                className="field-control"
                value={mapping?.BeamCategory || ''}
                onChange={(e) => { setBeamSearch(''); setMapping((prev) => ({ ...prev, BeamCategory: e.target.value })); }}
              >
                <option value="">-- Select Column --</option>
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            {mapping?.BeamCategory ? (
              <div style={{ marginTop: '10px' }}>
                {Object.keys(legends.beam || {}).length > 5 && (
                  <div style={{ position: 'relative', marginBottom: '6px' }}>
                    <input
                      type="text"
                      className="field-control"
                      placeholder="Search categories..."
                      value={beamSearch}
                      onChange={(e) => setBeamSearch(e.target.value)}
                      style={{ height: '26px', fontSize: '10px', paddingLeft: '22px' }}
                    />
                    <Search
                      size={11}
                      style={{ position: 'absolute', left: '7px', top: '7px', color: 'var(--theme-muted, #82938f)' }}
                    />
                  </div>
                )}
                <div style={{ maxHeight: '160px', overflowY: 'auto' }}>
                  {filteredBeamCats.length === 0 ? (
                    <div style={{ fontSize: '10px', color: 'var(--theme-muted, #888)', fontStyle: 'italic', padding: '6px' }}>
                      No categories found in column
                    </div>
                  ) : (
                    filteredBeamCats.map((val) => (
                      <div key={val} className="cat-row">
                        <span className="cat-name" title={val}>
                          {val}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <input
                            type="number"
                            className="field-control"
                            value={legends.beam[val] ?? defaultBeamwidth}
                            min="1"
                            max="360"
                            onChange={(e) => updateLegend('beam', val, e.target.value)}
                            style={{
                              width: '56px',
                              height: '24px',
                              fontSize: '10px',
                              padding: '2px 4px',
                              textAlign: 'right',
                            }}
                          />
                          <span style={{ fontSize: '10px', color: 'var(--theme-muted, #68827e)' }}>°</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div className="field-help" style={{ marginTop: '4px' }}>
                Select a column above to map distinct categories to antenna beamwidths.
              </div>
            )}
          </div>
        )}

      </section>

      {/* 2. COVERAGE RADIUS */}
      <section className="sidebar-section border-top">
        <div className="section-kicker" style={{ fontSize: '8.5px', marginBottom: '10px' }}>
          COVERAGE RADIUS
        </div>

        {/* 2-Way Mode Toggle */}
        <div className="analysis-box" style={{ marginBottom: '14px' }}>
          <div className="analysis-tablist" role="tablist" aria-label="Coverage radius mode">
            <button
              type="button"
              role="tab"
              aria-selected={radiusMode === 'default'}
              className={`analysis-tab ${radiusMode === 'default' ? 'active' : ''}`}
              onClick={() => setRadiusMode('default')}
            >
              <span>Default</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={radiusMode === 'category' || radiusMode === 'custom'}
              className={`analysis-tab ${radiusMode === 'category' || radiusMode === 'custom' ? 'active' : ''}`}
              onClick={() => setRadiusMode('category')}
            >
              <span>By Category</span>
            </button>
          </div>
        </div>

        {/* DEFAULT MODE */}
        {radiusMode === 'default' && (
          <div className="setting-pair">
            <label>
              Default Radius
              <span>Coverage reach in meters</span>
            </label>
            <div className="setting-number">
              <input
                type="number"
                className="field-control"
                value={defaultRadius}
                min="5"
                max="50000"
                onChange={(e) => setDefaultRadius(parseFloat(e.target.value) || 120)}
                style={{ textAlign: 'right' }}
              />
              <span style={{ fontSize: '11px', color: 'var(--theme-muted, #68827e)', fontWeight: 600 }}>m</span>
            </div>
          </div>
        )}

        {/* BY CATEGORY MODE */}
        {(radiusMode === 'category' || radiusMode === 'custom') && (
          <div>
            <div className="setting-pair">
              <label>
                Radius Column
                <span>Read distance category from column</span>
              </label>
              <select
                className="field-control"
                value={mapping?.RadiusCategory || ''}
                onChange={(e) => { setRadiusSearch(''); setMapping((prev) => ({ ...prev, RadiusCategory: e.target.value })); }}
              >
                <option value="">-- Select Column --</option>
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            {mapping?.RadiusCategory ? (
              <div style={{ marginTop: '10px' }}>
                {Object.keys(legends.radius || {}).length > 5 && (
                  <div style={{ position: 'relative', marginBottom: '6px' }}>
                    <input
                      type="text"
                      className="field-control"
                      placeholder="Search categories..."
                      value={radiusSearch}
                      onChange={(e) => setRadiusSearch(e.target.value)}
                      style={{ height: '26px', fontSize: '10px', paddingLeft: '22px' }}
                    />
                    <Search
                      size={11}
                      style={{ position: 'absolute', left: '7px', top: '7px', color: 'var(--theme-muted, #82938f)' }}
                    />
                  </div>
                )}
                <div style={{ maxHeight: '160px', overflowY: 'auto' }}>
                  {filteredRadiusCats.length === 0 ? (
                    <div style={{ fontSize: '10px', color: 'var(--theme-muted, #888)', fontStyle: 'italic', padding: '6px' }}>
                      No categories found in column
                    </div>
                  ) : (
                    filteredRadiusCats.map((val) => (
                      <div key={val} className="cat-row">
                        <span className="cat-name" title={val}>
                          {val}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <input
                            type="number"
                            className="field-control"
                            value={legends.radius[val] ?? defaultRadius}
                            min="1"
                            max="50000"
                            onChange={(e) => updateLegend('radius', val, e.target.value)}
                            style={{
                              width: '56px',
                              height: '24px',
                              fontSize: '10px',
                              padding: '2px 4px',
                              textAlign: 'right',
                            }}
                          />
                          <span style={{ fontSize: '10px', color: 'var(--theme-muted, #68827e)' }}>m</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div className="field-help" style={{ marginTop: '4px' }}>
                Select a column above to map distinct categories to coverage radiuses.
              </div>
            )}
          </div>
        )}

      </section>

      {/* 3. SECTOR COLOR */}
      <section className="sidebar-section border-top">
        <div className="section-kicker" style={{ fontSize: '8.5px', marginBottom: '10px' }}>
          SECTOR COLOR
        </div>

        {/* 3-Way Mode Toggle */}
        <div className="analysis-box" style={{ marginBottom: '14px' }}>
          <div className="analysis-tablist" role="tablist" aria-label="Sector color mode">
            <button
              type="button"
              role="tab"
              aria-selected={colorMode === 'default'}
              className={`analysis-tab ${colorMode === 'default' ? 'active' : ''}`}
              onClick={() => setColorMode('default')}
            >
              <span>Default</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={colorMode === 'category'}
              className={`analysis-tab ${colorMode === 'category' ? 'active' : ''}`}
              onClick={() => setColorMode('category')}
            >
              <span>By Category</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={colorMode === 'range'}
              className={`analysis-tab ${colorMode === 'range' ? 'active' : ''}`}
              onClick={() => setColorMode('range')}
            >
              <span>Numeric Range</span>
            </button>
          </div>
        </div>

        {/* DEFAULT MODE — Sector Color Selector */}
        {colorMode === 'default' && (
          <div className="mapping-field" style={{ marginBottom: '6px' }}>
            {/* Live Preview + Label */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '10px',
                padding: '8px 10px',
                background: 'var(--theme-card, #f4f4f4)',
                border: '1px solid var(--theme-field-border, #c9c9c9)',
                borderRadius: '4px',
              }}
            >
              {/* Dot preview */}
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background: defaultSectorColor,
                  border: '2px solid #fff',
                  boxShadow: '0 0 0 1px #cfdad7',
                  flexShrink: 0,
                }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--theme-text, #133a36)' }}>
                  Default Sector Color
                </div>
                <div style={{ fontSize: '9px', color: 'var(--theme-muted, #68827e)', fontFamily: 'monospace' }}>
                  {(defaultSectorColor || '#ffffff').toUpperCase()}
                </div>
              </div>
              {/* Inline color input */}
              <label
                title="Pick custom color"
                style={{
                  position: 'relative',
                  width: 26,
                  height: 26,
                  borderRadius: 4,
                  border: '1px solid #cfdad7',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: defaultSectorColor,
                  flexShrink: 0,
                }}
              >
                <input
                  type="color"
                  aria-label="Default Sector Color"
                  value={defaultSectorColor || '#ffffff'}
                  onChange={(e) => setDefaultSectorColor(e.target.value)}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    opacity: 0,
                    width: '100%',
                    height: '100%',
                    cursor: 'pointer',
                    border: 'none',
                    padding: 0,
                  }}
                />
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={pickerIconColor(defaultSectorColor)} strokeWidth="2.5" style={{ pointerEvents: 'none' }}>
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                </svg>
              </label>
            </div>

          </div>
        )}

        {/* BY CATEGORY MODE */}
        {colorMode === 'category' && (
          <div>
            <div className="setting-pair">
              <label>
                Color Column
                <span>Determine color by column category</span>
              </label>
              <select
                className="field-control"
                value={mapping?.ColorCode || ''}
                onChange={(e) => { setColorSearch(''); setMapping((prev) => ({ ...prev, ColorCode: e.target.value })); }}
              >
                <option value="">-- Select Column --</option>
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            {mapping?.ColorCode ? (
              <div style={{ marginTop: '10px' }}>
                {Object.keys(legends.color || {}).length > 5 && (
                  <div style={{ position: 'relative', marginBottom: '6px' }}>
                    <input
                      type="text"
                      className="field-control"
                      placeholder="Search categories..."
                      value={colorSearch}
                      onChange={(e) => setColorSearch(e.target.value)}
                      style={{ height: '26px', fontSize: '10px', paddingLeft: '22px' }}
                    />
                    <Search
                      size={11}
                      style={{ position: 'absolute', left: '7px', top: '7px', color: 'var(--theme-muted, #82938f)' }}
                    />
                  </div>
                )}
                <div style={{ maxHeight: '160px', overflowY: 'auto' }}>
                  {filteredColorCats.length === 0 ? (
                    <div style={{ fontSize: '10px', color: 'var(--theme-muted, #888)', fontStyle: 'italic', padding: '6px' }}>
                      No categories found in column
                    </div>
                  ) : (
                    filteredColorCats.map((val) => (
                      <div key={val} className="cat-row">
                        <span className="cat-name" title={val}>
                          {val}
                        </span>
                        <input
                          type="color"
                          value={legends.color[val] || '#0ea5e9'}
                          onChange={(e) => updateLegend('color', val, e.target.value)}
                          style={{
                            width: '24px',
                            height: '24px',
                            padding: 0,
                            border: '1px solid #cfdad7',
                            cursor: 'pointer',
                            borderRadius: '2px',
                          }}
                        />
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div className="field-help" style={{ marginTop: '4px' }}>
                Select a column above to assign colors per distinct category.
              </div>
            )}
          </div>
        )}

        {/* NUMERIC RANGE MODE */}
        {colorMode === 'range' && (
          <div>
            <div className="setting-pair">
              <label>
                Numeric Column
                <span>Read numeric value to evaluate</span>
              </label>
              <select
                className="field-control"
                value={mapping?.ColorCode || ''}
                onChange={(e) => setMapping((prev) => ({ ...prev, ColorCode: e.target.value }))}
              >
                <option value="">-- Select Numeric Column --</option>
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
              {colorRanges.map((r, idx) => (
                <div key={idx} className="range-rule-box">
                  <select
                    value={r.opMin}
                    onChange={(e) => updateColorRange(idx, 'opMin', e.target.value)}
                    className="field-control"
                    style={{ width: '46px', height: '26px', padding: '0 2px', fontSize: '10px' }}
                  >
                    <option value=">=">&gt;=</option>
                    <option value=">">&gt;</option>
                    <option value="=">=</option>
                  </select>
                  <input
                    type="number"
                    placeholder="Min"
                    value={r.min}
                    onChange={(e) => updateColorRange(idx, 'min', e.target.value)}
                    className="field-control"
                    style={{ flex: 1, height: '26px', fontSize: '10px', padding: '0 4px' }}
                  />
                  <select
                    value={r.opMax}
                    onChange={(e) => updateColorRange(idx, 'opMax', e.target.value)}
                    className="field-control"
                    style={{ width: '46px', height: '26px', padding: '0 2px', fontSize: '10px' }}
                  >
                    <option value="<=">&lt;=</option>
                    <option value="<">&lt;</option>
                    <option value="=">=</option>
                  </select>
                  <input
                    type="number"
                    placeholder="Max"
                    value={r.max}
                    onChange={(e) => updateColorRange(idx, 'max', e.target.value)}
                    className="field-control"
                    style={{ flex: 1, height: '26px', fontSize: '10px', padding: '0 4px' }}
                  />
                  <input
                    type="color"
                    value={r.color}
                    onChange={(e) => updateColorRange(idx, 'color', e.target.value)}
                    style={{
                      width: '24px',
                      height: '24px',
                      border: '1px solid #cfdad7',
                      padding: 0,
                      cursor: 'pointer',
                      borderRadius: '2px',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => removeColorRange(idx)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--theme-danger, #b0392c)',
                      cursor: 'pointer',
                      padding: '2px',
                    }}
                    title="Remove range rule"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addColorRange}
                className="btn-dashed-add"
              >
                <Plus size={11} /> Add Color Range
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 4. SITE TOWER MARKER */}
      <section className="sidebar-section border-top">
        <div className="section-kicker" style={{ fontSize: '8.5px', marginBottom: '10px' }}>
          SITE TOWER MARKER
        </div>

        <IconPicker
          isOpen={iconPickerTarget !== null}
          onClose={() => setIconPickerTarget(null)}
          currentIcon={iconPickerTarget?.category !== undefined
            ? { ...siteIcon, ...siteCategoryIcons[iconPickerTarget.category], color: siteCategoryIcons[iconPickerTarget.category]?.color || legends.siteColor?.[iconPickerTarget.category] || '#ffffff', scale: siteCategoryIcons[iconPickerTarget.category]?.scale ?? 1 }
            : { ...siteIcon, color: defaultSiteColor, scale: globalIconScale }}
          onSelect={(config) => {
            if (iconPickerTarget?.category !== undefined) onCategoryIconChange(iconPickerTarget.category, config);
            else onSiteIconChange(config);
          }}
        />

        {/* 2-Way Mode Toggle */}
        <div className="analysis-box" style={{ marginBottom: '14px' }}>
          <div className="analysis-tablist" role="tablist" aria-label="Site marker mode">
            <button
              type="button"
              role="tab"
              aria-selected={siteColorMode === 'default'}
              className={`analysis-tab ${siteColorMode === 'default' ? 'active' : ''}`}
              onClick={() => setSiteColorMode('default')}
            >
              <span>Default</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={siteColorMode === 'category'}
              className={`analysis-tab ${siteColorMode === 'category' ? 'active' : ''}`}
              onClick={() => setSiteColorMode('category')}
            >
              <span>By Category</span>
            </button>
          </div>
        </div>

        {/* DEFAULT MODE — Vector Point Color Selector */}
        {siteColorMode === 'default' && (
          <div className="mapping-field" style={{ marginBottom: '6px' }}>
            {/* Live Preview + Label */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '10px',
                padding: '8px 10px',
                background: 'var(--theme-card, #f4f4f4)',
                border: '1px solid var(--theme-field-border, #c9c9c9)',
                borderRadius: '4px',
              }}
            >
              {siteIcon?.type === 'ge_icon'
                ? <MarkerIconPreview url={siteIcon.url} color={defaultSiteColor} label={siteIcon.name || 'Selected marker'} />
                : <span className="site-icon-circle" style={{ background: siteIcon?.type === 'none' ? 'transparent' : defaultSiteColor, borderStyle: siteIcon?.type === 'none' ? 'dashed' : 'solid' }} />}
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--theme-text, #133a36)' }}>
                  {siteIcon?.type === 'none' ? 'No Icon' : 'Default Marker Color'}
                </div>
                <div style={{ fontSize: '9px', color: 'var(--theme-muted, #68827e)', fontFamily: 'monospace' }}>
                  {siteIcon?.type === 'none' ? 'Site marker hidden' : (defaultSiteColor || '#ffffff').toUpperCase()}
                </div>
              </div>
              {/* Inline color input */}
              <button
                type="button"
                title="Choose site marker icon"
                aria-label="Choose site marker icon"
                onClick={() => setIconPickerTarget({})}
                style={{
                  position: 'relative',
                  width: 26,
                  height: 26,
                  borderRadius: 4,
                  border: '1px solid #cfdad7',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: defaultSiteColor,
                  flexShrink: 0,
                }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={pickerIconColor(defaultSiteColor || '#ffffff')} strokeWidth="2.5" style={{ pointerEvents: 'none' }}>
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                </svg>
              </button>
            </div>

          </div>
        )}

        {/* BY CATEGORY MODE */}
        {siteColorMode === 'category' && (
          <div>
            <div className="setting-pair">
              <label>
                Marker Icon Column
                <span>Customize marker icons and colors by category</span>
              </label>
              <select
                className="field-control"
                value={mapping?.SiteColorColumn || ''}
                onChange={(e) => { setSiteColorSearch(''); setMapping((prev) => ({ ...prev, SiteColorColumn: e.target.value })); }}
              >
                <option value="">-- Select Column --</option>
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            {mapping?.SiteColorColumn ? (
              <div style={{ marginTop: '10px' }}>
                {Object.keys(legends.siteColor || {}).length > 5 && (
                  <div style={{ position: 'relative', marginBottom: '6px' }}>
                    <input
                      type="text"
                      className="field-control"
                      placeholder="Search categories..."
                      value={siteColorSearch}
                      onChange={(e) => setSiteColorSearch(e.target.value)}
                      style={{ height: '26px', fontSize: '10px', paddingLeft: '22px' }}
                    />
                    <Search
                      size={11}
                      style={{ position: 'absolute', left: '7px', top: '7px', color: 'var(--theme-muted, #82938f)' }}
                    />
                  </div>
                )}
                <div style={{ maxHeight: '160px', overflowY: 'auto' }}>
                  {filteredSiteColorCats.length === 0 ? (
                    <div style={{ fontSize: '10px', color: 'var(--theme-muted, #888)', fontStyle: 'italic', padding: '6px' }}>
                      No categories found in column
                    </div>
                  ) : (
                    filteredSiteColorCats.map((val) => (
                      <div key={val} className="cat-row">
                        <span className="cat-name" title={val}>
                          {val}
                        </span>
                        <button
                          type="button"
                          className="category-marker-picker"
                          aria-label={`Choose icon for ${val}`}
                          title={`Choose icon for ${val}`}
                          onClick={() => setIconPickerTarget({ category: val })}
                        >
                          {(siteCategoryIcons[val] || siteIcon)?.type === 'ge_icon'
                            ? <MarkerIconPreview url={(siteCategoryIcons[val] || siteIcon).url} color={siteCategoryIcons[val]?.color || legends.siteColor?.[val] || '#ffffff'} size={22} />
                            : <span className="category-marker-dot" style={{ background: legends.siteColor[val] || defaultSiteColor }} />}
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20h9M16 4l4 4L8 20H4v-4z" /></svg>
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div className="field-help" style={{ marginTop: '4px' }}>
                Select a column above to assign marker icons and colors per category.
              </div>
            )}
          </div>
        )}
      </section>

      {/* 5. MAP DISPLAY & VISIBILITY */}
      <section className="sidebar-section border-top">
        <div className="section-kicker" style={{ fontSize: '8.5px', marginBottom: '12px' }}>
          MAP DISPLAY &amp; VISIBILITY
        </div>

        {/* Global Marker Scale Slider */}
        <div className="range-setting" style={{ marginTop: '4px' }}>
          <div>
            <span>Marker scale</span>
            <span>{globalIconScale.toFixed(1)}×</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="2.5"
            step="0.1"
            value={globalIconScale}
            onChange={(e) => setGlobalIconScale(parseFloat(e.target.value))}
          />
        </div>

        {/* Sector Fill Opacity Slider */}
        <div className="range-setting" style={{ marginTop: '14px', marginBottom: '18px' }}>
          <div>
            <span>Sector fill opacity</span>
            <span>{opacity}%</span>
          </div>
          <input
            type="range"
            min="10"
            max="100"
            step="5"
            value={opacity}
            onChange={(e) => setOpacity(parseInt(e.target.value, 10))}
          />
        </div>

        {/* Layer Visibility Toggles */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            borderTop: '1px solid var(--theme-field-border, #eef3f1)',
            paddingTop: '14px',
          }}
        >
          {[
            { id: 'beams', label: 'Sector Beams', desc: 'Render antenna wedge polygons on map' },
            {id: 'siteMarkers', label: 'Site Markers', desc: 'Show site tower markers' },
            { id: 'siteLabels', label: 'Site Labels', desc: 'Always show site names beside points' },
            { id: 'cellLabels', label: 'Cell Labels', desc: 'Always show cell / sector IDs on map' },
          ].map((opt) => (
            <label key={opt.id} className="check-row" style={{ marginTop: 0, padding: '2px 0' }}>
              <input
                type="checkbox"
                checked={visibility[opt.id]}
                onChange={(e) =>
                  setVisibility((prev) => ({ ...prev, [opt.id]: e.target.checked }))
                }
              />
              <span>
                <strong>{opt.label}</strong>
                <small>{opt.desc}</small>
              </span>
            </label>
          ))}
        </div>
      </section>
    </div>
  );
};
