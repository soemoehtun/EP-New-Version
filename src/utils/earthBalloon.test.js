import test from 'node:test';
import assert from 'node:assert/strict';
import { buildEarthBalloon, EARTH_BALLOON_STYLE } from './earthBalloon.js';

test('balloon matches the GSM single-column Field = Value layout in selection order', () => {
  const html = buildEarthBalloon({ title: '505000', row: { FID: 0, STR_TYPE: 'RCP', hidden: 'omit' }, columns: ['FID', 'STR_TYPE', 'FID'] });
  assert.match(html, /<table\b/);
  assert.equal((html.match(/<tr\b/g) || []).length, 2);
  assert.equal((html.match(/<td\b/g) || []).length, 2);
  assert.ok(!html.includes('<th'));
  assert.match(html, /<td>FID = <span data-kmz-value="true">0<\/span><\/td>/);
  assert.match(html, /<td>STR_TYPE = <span data-kmz-value="true">RCP<\/span><\/td>/);
  assert.ok(!html.includes('max-height'));
  assert.ok(!html.includes('overflow:auto'));
  assert.ok(!html.includes('border-bottom'));
  assert.ok(html.indexOf('data-kmz-field="FID"') < html.indexOf('data-kmz-field="STR_TYPE"'));
  assert.match(html, /data-kmz-value="true">0</);
  assert.match(html, /data-kmz-value="true">RCP</);
  assert.ok(!html.includes('omit'));
  assert.match(EARTH_BALLOON_STYLE, /<bgColor>ffffffff<\/bgColor><textColor>ff000000<\/textColor>/);
});

test('balloon escapes titles, field names and values while preserving empty fields', () => {
  const html = buildEarthBalloon({ title: '<script>title</script>', row: { 'A"&': '<img onerror="alert(1)">', empty: null }, columns: ['A"&', 'empty'] });
  assert.ok(!html.includes('<script>'));
  assert.ok(!html.includes('<img'));
  assert.match(html, /data-kmz-field="A&quot;&amp;"/);
  assert.match(html, /data-kmz-value="true">&lt;img/);
  assert.match(html, /data-kmz-value="true"><\/span>/);
});

test('balloon supports no selected fields', () => {
  const html = buildEarthBalloon({ title: 'Site', row: {} });
  assert.match(html, /No additional information/);
  assert.ok(!html.includes('<table'));
});
