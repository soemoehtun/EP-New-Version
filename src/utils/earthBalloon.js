import { escapeXml } from './geo.js';

// Custom BalloonStyle replaces Earth's automatic title/directions wrapper.
export const EARTH_BALLOON_STYLE = '<BalloonStyle><bgColor>ffffffff</bgColor><textColor>ff3d4021</textColor><text><![CDATA[$[description]]]></text></BalloonStyle>';
export const EARTH_EMPTY_SNIPPET = '<Snippet maxLines="0"></Snippet>';

export const buildEarthBalloon = ({ title, row, columns = [] }) => {
  const rows = [...new Set(columns)].filter(Boolean).map((column) => {
    const label = column === 'SiteName' ? 'Site Name' : column === 'CellName' ? 'Cell Name' : column;
    return `<div data-kmz-field="${escapeXml(column)}" style="margin:0;padding:0;word-wrap:break-word;">${escapeXml(label)} = <span data-kmz-value="true">${escapeXml(row[column] ?? '')}</span></div>`;
  }).join('');
  return `<div style="margin:0;padding:0;max-width:100%;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.32;color:#000000;"><div style="margin:0 0 12px;font-size:15px;font-weight:bold;line-height:1.2;word-wrap:break-word;">${escapeXml(title || '')}</div>${rows || '<div>No additional information.</div>'}</div>`;
};
