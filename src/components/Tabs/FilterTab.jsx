import React from 'react';
import { Play, Download, Trash2 } from 'lucide-react';

export const FilterTab = ({
  dataLength,
  isDrawing,
  drawProgress,
  hasDrawn,
  originalMode,
  hasOriginalGIS,
  onRestoreOriginal,
  onCalculateAndDraw,
  onExportKMZ,
  onClearData,
}) => {
  return (
    <div className="panel-enter export-panel">
      <div className="sidebar-section intro-section">
        <h1>Generate & export layers.</h1>
        <p>Calculate sector geometries client-side and export 3D Google Earth KMZ packages.</p>
      </div>


      <div className="sidebar-section border-top">
        <div className="section-kicker" style={{ fontSize: '8.5px', marginBottom: '14px' }}>
          ACTIONS & EXPORT
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {hasOriginalGIS && <div style={{ fontSize: '11px', color: 'var(--theme-muted, #395652)' }}>
            {originalMode ? 'Original GIS geometry and available styles are displayed.' : <button type="button" className="action-button" onClick={onRestoreOriginal}>Restore Original GIS</button>}
          </div>}
          {/* Calculate & Draw Button */}
          <button
            type="button"
            className="action-button action-blue"
            disabled={dataLength === 0 || isDrawing}
            onClick={onCalculateAndDraw}
          >
            <Play size={14} />
            {isDrawing ? 'Calculating Geometries...' : hasDrawn ? 'Recalculate & Redraw' : 'Calculate & Draw'}
          </button>

          {/* Progress bar */}
          {isDrawing && (
            <div className="progress-row">
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${drawProgress}%` }}
                ></div>
              </div>
              <span className="progress-pct">{drawProgress}%</span>
            </div>
          )}

          {/* Export KMZ Button */}
          <button
            type="button"
            className="action-button action-green"
            disabled={dataLength === 0}
            onClick={onExportKMZ}
            style={{ marginTop: '4px' }}
          >
            <Download size={14} />
            <span>Export KMZ (Earth 3D)</span>
          </button>

          {/* Clear Session Button */}
          <button
            type="button"
            className="action-button action-red"
            disabled={dataLength === 0}
            onClick={onClearData}
            style={{ marginTop: '6px' }}
          >
            <Trash2 size={14} />
            <span>Clear Session</span>
          </button>
        </div>
      </div>
    </div>
  );
};
