import { escapeXml } from './geo.js';

// Custom BalloonStyle replaces Earth's automatic title/directions wrapper.
export const EARTH_BALLOON_STYLE = '<BalloonStyle><bgColor>ffffffff</bgColor><textColor>ff000000</textColor><text><![CDATA[$[description]]]></text></BalloonStyle>';
export const EARTH_EMPTY_SNIPPET = '<Snippet maxLines="0"></Snippet>';

export const buildEarthBalloon = ({ title, row, columns = [] }) => {
  const rows = [...new Set(columns)].filter(Boolean).map((column) => {
    const label = column === 'SiteName' ? 'Site Name' : column === 'CellName' ? 'Cell Name' : column;
    return `<tr data-kmz-field="${escapeXml(column)}"><td>${escapeXml(label)} = <span data-kmz-value="true">${escapeXml(row[column] ?? '')}</span></td></tr>`;
  }).join('');
  return `<style>.kmz-attributes td{padding:0;text-align:left;vertical-align:top;overflow-wrap:break-word;word-wrap:break-word}</style><div style="width:360px;max-width:100%;margin:0;padding:0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.35;color:#000000;background-color:#ffffff;"><div style="margin:0 0 14px;font-size:14px;font-weight:bold;word-wrap:break-word;">${escapeXml(title || '')}</div>${rows ? `<table class="kmz-attributes" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;color:#000000;background-color:#ffffff;font-size:12px;line-height:1.35;">${rows}</table>` : '<div>No additional information.</div>'}</div>`;
};
