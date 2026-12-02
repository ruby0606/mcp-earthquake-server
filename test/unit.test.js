// Offline unit tests: no network access required.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseTenv3 } from '../dist/providers/gnss-provider.js';
import { kmToDegrees } from '../dist/providers/iris-provider.js';
import { numericStats, formatCoords, pathSegments } from '../dist/utils/format.js';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

// Two lines in NGL tenv3 layout (positions and sigmas in meters).
const TENV3 = `site YYMMMDD yyyy.yyyy __MJD week d reflon _e0(m) __east(m) ____n0(m) _north(m) u0(m) ____up(m) _ant(m) sig_e(m) sig_n(m) sig_u(m) __corr_en __corr_eu __corr_nu _latitude(deg) _longitude(deg) __height(m)
P595 24JAN01 2024.0007 60310 2295 1 -117.5 -2563 0.627320 3742617 0.373567 -59 0.791497 0.0000 0.000785 0.000944 0.003298 -0.032389 0.020434 -0.004302 33.68 -117.53 -58.2
P595 24JAN02 2024.0034 60311 2295 2 -117.5 -2563 0.627820 3742617 0.373067 -59 0.789497 0.0000 0.000790 0.000950 0.003300 -0.03 0.02 -0.004 33.68 -117.53 -58.2`;

test('parseTenv3 reads dates from MJD and converts meters to mm', () => {
  const up = parseTenv3(TENV3, 'up');
  assert.equal(up.length, 2);
  assert.equal(up[0].timestamp, '2024-01-01');
  assert.equal(up[1].timestamp, '2024-01-02');
  // u0 + up = -59 + 0.791497 m = -58208.503 mm
  assert.ok(Math.abs(up[0].value - -58208.503) < 1e-6);
  assert.ok(Math.abs(up[0].error - 3.298) < 1e-6);
  // Day-to-day change: 0.789497 - 0.791497 m = -2 mm (subsidence)
  assert.ok(Math.abs((up[1].value - up[0].value) - -2) < 1e-6);

  const east = parseTenv3(TENV3, 'east');
  assert.ok(Math.abs((east[1].value - east[0].value) - 0.5) < 1e-6);
  const north = parseTenv3(TENV3, 'north');
  assert.ok(Math.abs((north[1].value - north[0].value) - -0.5) < 1e-6);
});

test('parseTenv3 skips header, blank and malformed lines', () => {
  assert.deepEqual(parseTenv3('site header\n\nP595 bad line\n', 'up'), []);
});

test('kmToDegrees converts kilometers to FDSN maxradius degrees', () => {
  assert.ok(Math.abs(kmToDegrees(111.195) - 1) < 1e-9);
  assert.ok(kmToDegrees(100) < 1);
});

test('numericStats ignores null magnitudes and handles empty input', () => {
  assert.equal(numericStats([]), null);
  assert.equal(numericStats([null, undefined, NaN]), null);
  assert.deepEqual(numericStats([2, null, 4]), { min: 2, max: 4, mean: 3, count: 2 });
});

test('formatCoords uses S and W for negative values', () => {
  assert.equal(formatCoords(-33.45, -70.66, 2), '33.45°S, 70.66°W');
  assert.equal(formatCoords(35.68, 139.69, 1), '35.7°N, 139.7°E');
});

test('pathSegments reads template variables from custom-scheme URIs', () => {
  assert.deepEqual(pathSegments(new URL('usgs://earthquakes/day?magnitude=4.5')), ['day']);
  assert.deepEqual(pathSegments(new URL('usgs://shakemap/us6000jllz')), ['us6000jllz']);
});

test('server starts over stdio and exposes tools and resource templates', async () => {
  const transport = new StdioClientTransport({ command: process.execPath, args: ['dist/index.js'], stderr: 'ignore' });
  const client = new Client({ name: 'unit-test', version: '0.0.0' });
  await client.connect(transport);
  try {
    const { tools } = await client.listTools();
    const names = tools.map(t => t.name);
    for (const n of ['get-usgs-earthquakes', 'search-usgs-earthquakes', 'get-seismic-hazard', 'monitor-gnss-displacement']) {
      assert.ok(names.includes(n), `missing tool ${n}`);
    }
    const { resourceTemplates } = await client.listResourceTemplates();
    const templates = resourceTemplates.map(r => r.uriTemplate);
    assert.ok(templates.includes('usgs://earthquakes/{timeframe}'));
    assert.ok(templates.includes('usgs://shakemap/{eventid}'));
  } finally {
    await client.close();
  }
});
