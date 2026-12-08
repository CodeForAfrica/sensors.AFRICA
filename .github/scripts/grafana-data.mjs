// Fetches current air readings and the last 24 hours of hourly PM2.5 from the
// sensors.AFRICA Grafana and writes them to one JSON file for the v2 page.
//
//   node .github/scripts/grafana-data.mjs redesign/data/live.json
//
// The browser can't read Grafana directly (no CORS), so the Pages workflow runs
// this every hour. With GRAFANA_TOKEN set (a Grafana service-account token with
// the Viewer role) it authenticates; without it, it relies on anonymous access.

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

const GRAFANA = process.env.GRAFANA_URL || 'https://grafana.aq.sensors.africa';
const DATASOURCE = { type: 'grafana-postgresql-datasource', uid: process.env.GRAFANA_DATASOURCE_UID || 'ceu2sej1lcohsd' };
const WINDOW_DAYS = 30; // nodes silent for longer than this are left out
const out = process.argv[2] || 'redesign/data/live.json';

// Readings arrive as text. Keep plain decimals only, then drop the 0 and ~3000+
// values that low-cost PM sensors report when they're faulty.
const NUM = `CASE WHEN sdv.value ~ '^[0-9]+(\\.[0-9]+)?$' THEN sdv.value::float8 END`;
const VALID = 'num > 0 AND num < 1000';

// Nodes with a known place, minus the (0, 0) placeholder some carry.
const PLACED = 'sl.latitude IS NOT NULL AND sl.longitude IS NOT NULL AND NOT (sl.latitude = 0 AND sl.longitude = 0)';

// Per node: when it last sent data, and its mean PM2.5/PM10 over the hour before
// that. The lateral join reads only each node's last hour, which keeps this to a
// few seconds; joining a month of values in one pass took about a minute.
const NODES_SQL = `
WITH last AS (
  SELECT ss.node_id, MAX(sd."timestamp") AS last_seen
  FROM sensors_sensordata sd JOIN sensors_sensor ss ON ss.id = sd.sensor_id
  WHERE sd."timestamp" >= NOW() - INTERVAL '${WINDOW_DAYS} days'
  GROUP BY ss.node_id
)
SELECT sn.uid, sl.location, sl.city, sl.country,
       sl.latitude::float8 AS lat, sl.longitude::float8 AS lng,
       EXTRACT(EPOCH FROM l.last_seen) * 1000 AS last_seen, x.p2, x.p1
FROM last l
JOIN sensors_node sn ON sn.id = l.node_id
JOIN sensors_sensorlocation sl ON sl.id = sn.location_id
CROSS JOIN LATERAL (
  SELECT AVG(num) FILTER (WHERE vt = 'P2' AND ${VALID}) AS p2,
         AVG(num) FILTER (WHERE vt = 'P1' AND ${VALID}) AS p1
  FROM (
    SELECT sdv.value_type AS vt, ${NUM} AS num
    FROM sensors_sensor ss
    JOIN sensors_sensordata sd ON sd.sensor_id = ss.id
    JOIN sensors_sensordatavalue sdv ON sdv.sensordata_id = sd.id
    WHERE ss.node_id = l.node_id AND sd."timestamp" > l.last_seen - INTERVAL '1 hour' AND sd."timestamp" <= l.last_seen
      AND sdv.value_type IN ('P1', 'P2')
  ) q
) x
WHERE ${PLACED}`;

// Per city and hour, last 24 hours: mean PM2.5 of each node's hourly mean.
const HOURLY_SQL = `
WITH vals AS (
  SELECT ss.node_id, date_trunc('hour', sd."timestamp") AS h, ${NUM} AS num
  FROM sensors_sensordata sd
  JOIN sensors_sensor ss ON ss.id = sd.sensor_id
  JOIN sensors_sensordatavalue sdv ON sdv.sensordata_id = sd.id
  WHERE sd."timestamp" >= date_trunc('hour', NOW()) - INTERVAL '23 hours' AND sdv.value_type = 'P2'
), per_node AS (
  SELECT node_id, h, AVG(num) AS p2 FROM vals WHERE ${VALID} GROUP BY node_id, h
)
SELECT sl.city, sl.country, EXTRACT(EPOCH FROM pn.h) * 1000 AS hour, AVG(pn.p2) AS p2, COUNT(*) AS nodes
FROM per_node pn
JOIN sensors_node sn ON sn.id = pn.node_id
JOIN sensors_sensorlocation sl ON sl.id = sn.location_id
WHERE ${PLACED}
GROUP BY sl.city, sl.country, pn.h`;

async function query(rawSql) {
  const headers = { 'content-type': 'application/json' };
  if (process.env.GRAFANA_TOKEN) headers.authorization = 'Bearer ' + process.env.GRAFANA_TOKEN;
  const res = await fetch(GRAFANA + '/api/ds/query', {
    method: 'POST', headers,
    body: JSON.stringify({ from: 'now-' + WINDOW_DAYS + 'd', to: 'now', queries: [{ refId: 'A', datasource: DATASOURCE, rawSql, format: 'table' }] }),
    signal: AbortSignal.timeout(120_000)
  });
  const body = await res.json().catch(() => ({}));
  const r = body.results && body.results.A;
  if (!res.ok || !r || r.error) throw new Error('Grafana answered ' + res.status + ': ' + ((r && r.error) || body.message || 'no result'));
  const frame = r.frames[0], names = frame.schema.fields.map(f => f.name), cols = frame.data.values;
  return (cols[0] || []).map((_, i) => Object.fromEntries(names.map((n, j) => [n, cols[j][i]])));
}

const clean = s => (s || '').replace(/\s+/g, ' ').trim();
const title = s => s === s.toLowerCase() ? s.replace(/\b\w/g, c => c.toUpperCase()) : s;
const slug = s => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const round = v => v == null ? null : Math.round(v * 10) / 10;
const median = a => { const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

const t0 = Date.now();
const [nodes, hourly] = await Promise.all([query(NODES_SQL), query(HOURLY_SQL)]);

const cities = new Map();
const cityOf = (name, country) => {
  const n = title(clean(name)), c = clean(country), id = slug(n);
  if (!id) return null;
  if (!cities.has(id)) cities.set(id, { id, name: n, country: c, nodes: [], hourly: [] });
  const city = cities.get(id);
  if (!city.country && c) city.country = c;
  return city;
};

for (const n of nodes) {
  if (n.p2 == null) continue; // no valid PM2.5 in its last hour: faulty or not a PM sensor
  const city = cityOf(n.city, n.country); if (!city) continue;
  city.nodes.push({ id: n.uid, location: clean(n.location) || city.name, lat: n.lat, lng: n.lng, lastSeen: Math.round(n.last_seen), p2: round(n.p2), p1: round(n.p1) });
}
for (const h of hourly) {
  const city = cities.get(slug(title(clean(h.city))));
  if (city) city.hourly.push({ t: Math.round(h.hour), p2: round(h.p2), nodes: h.nodes });
}

const list = [...cities.values()].filter(c => c.nodes.length).map(c => {
  c.nodes.sort((a, b) => b.lastSeen - a.lastSeen);
  c.hourly.sort((a, b) => a.t - b.t);
  return { id: c.id, name: c.name, country: c.country, lat: round6(median(c.nodes.map(n => n.lat))), lng: round6(median(c.nodes.map(n => n.lng))), lastSeen: c.nodes[0].lastSeen, nodes: c.nodes, hourly: c.hourly };
}).sort((a, b) => a.name.localeCompare(b.name));
function round6(v) { return Math.round(v * 1e6) / 1e6; }

const data = { source: GRAFANA, generatedAt: new Date().toISOString(), windowDays: WINDOW_DAYS, cities: list };
await mkdir(dirname(out), { recursive: true });
await writeFile(out, JSON.stringify(data));
console.log(`Wrote ${out}: ${list.length} cities, ${nodes.length} nodes, ${hourly.length} city-hours in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
