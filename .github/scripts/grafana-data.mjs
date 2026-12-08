// Fetches current air (PM) and noise readings, plus the last 24 hours of hourly
// means, from the sensors.AFRICA Grafana and writes them to one JSON file for
// the v2 page.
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
const WINDOW_DAYS = 30; // sensors silent for longer than this are left out
const out = process.argv[2] || 'redesign/data/live.json';

// Readings arrive as text: keep plain decimals only. Low-cost PM sensors report 0
// or ~3000+ when they're faulty, so PM counts only above 0 and below 1000; noise
// counts above 0 and below 200 dB.
const NUM = `CASE WHEN sdv.value ~ '^[0-9]+(\\.[0-9]+)?$' THEN sdv.value::float8 END`;
const PM = `CASE WHEN num > 0 AND num < 1000 THEN num END`;
const DB = `CASE WHEN num > 0 AND num < 200 THEN num END`;
// Decibels are logarithmic: average the sound energy, then convert back to dB.
const LEQ = `10 * LOG(AVG(POWER(10, ${DB} / 10)))`;

// Sensors with a known place, minus the (0, 0) placeholder some carry.
const PLACED = 'sl.latitude IS NOT NULL AND sl.longitude IS NOT NULL AND NOT (sl.latitude = 0 AND sl.longitude = 0)';

// Per sensor (a node carries several, such as a PM sensor and a thermometer): when it
// last sent data, and what it measured in the hour before that. A PM or noise sensor
// whose readings were all invalid comes back with has_pm/has_noise set and no value.
// The lateral join reads only each sensor's last hour, which keeps this to a few
// seconds; joining a month of values in one pass took about a minute.
const SENSORS_SQL = `
WITH last AS (
  SELECT sd.sensor_id, MAX(sd."timestamp") AS last_seen
  FROM sensors_sensordata sd
  WHERE sd."timestamp" >= NOW() - INTERVAL '${WINDOW_DAYS} days'
  GROUP BY sd.sensor_id
)
SELECT sn.uid, sl.location, sl.city, sl.country,
       sl.latitude::float8 AS lat, sl.longitude::float8 AS lng,
       EXTRACT(EPOCH FROM l.last_seen) * 1000 AS last_seen, x.has_pm, x.has_noise, x.p2, x.p1, x.leq
FROM last l
JOIN sensors_sensor ss ON ss.id = l.sensor_id
JOIN sensors_node sn ON sn.id = ss.node_id
JOIN sensors_sensorlocation sl ON sl.id = sn.location_id
CROSS JOIN LATERAL (
  SELECT BOOL_OR(vt IN ('P1', 'P2')) AS has_pm, BOOL_OR(vt = 'noise_Leq') AS has_noise,
         AVG(${PM}) FILTER (WHERE vt = 'P2') AS p2,
         AVG(${PM}) FILTER (WHERE vt = 'P1') AS p1,
         10 * LOG(AVG(POWER(10, ${DB} / 10)) FILTER (WHERE vt = 'noise_Leq')) AS leq
  FROM (
    SELECT sdv.value_type AS vt, ${NUM} AS num
    FROM sensors_sensordata sd
    JOIN sensors_sensordatavalue sdv ON sdv.sensordata_id = sd.id
    WHERE sd.sensor_id = l.sensor_id AND sd."timestamp" > l.last_seen - INTERVAL '1 hour' AND sd."timestamp" <= l.last_seen
      AND sdv.value_type IN ('P1', 'P2', 'noise_Leq')
  ) q
) x
WHERE ${PLACED} AND (x.has_pm OR x.has_noise)`;

// Per city, measure and hour, last 24 hours: the mean of each node's hourly mean
// (PM2.5) or hourly Leq (noise).
const HOURLY_SQL = `
WITH vals AS (
  SELECT ss.node_id, sdv.value_type AS vt, date_trunc('hour', sd."timestamp") AS h, ${NUM} AS num
  FROM sensors_sensordata sd
  JOIN sensors_sensor ss ON ss.id = sd.sensor_id
  JOIN sensors_sensordatavalue sdv ON sdv.sensordata_id = sd.id
  WHERE sd."timestamp" >= date_trunc('hour', NOW()) - INTERVAL '23 hours' AND sdv.value_type IN ('P2', 'noise_Leq')
), per_node AS (
  SELECT node_id, vt, h, CASE WHEN vt = 'P2' THEN AVG(${PM}) ELSE ${LEQ} END AS v
  FROM vals GROUP BY node_id, vt, h
)
SELECT sl.city, sl.country, pn.vt, EXTRACT(EPOCH FROM pn.h) * 1000 AS hour, AVG(pn.v) AS v, COUNT(*) AS nodes
FROM per_node pn
JOIN sensors_node sn ON sn.id = pn.node_id
JOIN sensors_sensorlocation sl ON sl.id = sn.location_id
WHERE ${PLACED} AND pn.v IS NOT NULL
GROUP BY sl.city, sl.country, pn.vt, pn.h`;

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
const round6 = v => Math.round(v * 1e6) / 1e6;
const median = a => { const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

const t0 = Date.now();
const [sensors, hourly] = await Promise.all([query(SENSORS_SQL), query(HOURLY_SQL)]);

const cities = new Map();
const cityOf = (name, country) => {
  const n = title(clean(name)), c = clean(country), id = slug(n);
  if (!id) return null;
  if (!cities.has(id)) cities.set(id, { id, name: n, country: c, nodes: new Map(), hourly: { air: [], sound: [] } });
  const city = cities.get(id);
  if (!city.country && c) city.country = c;
  return city;
};

// One entry per node, with an air and/or a sound reading. A measure's value is null
// when the sensor sent only invalid readings in its last hour ("No valid reading").
// If a node has two sensors for one measure, the one that reported last wins.
for (const s of sensors) {
  const city = cityOf(s.city, s.country); if (!city) continue;
  const node = city.nodes.get(s.uid) || { id: s.uid, location: clean(s.location) || city.name, lat: s.lat, lng: s.lng, lastSeen: 0 };
  city.nodes.set(s.uid, node);
  const at = Math.round(s.last_seen);
  node.lastSeen = Math.max(node.lastSeen, at);
  if (s.has_pm && !(node.air && node.air.at > at)) node.air = { at, p2: round(s.p2), p1: round(s.p1) };
  if (s.has_noise && !(node.sound && node.sound.at > at)) node.sound = { at, leq: round(s.leq) };
}
for (const h of hourly) {
  const city = cities.get(slug(title(clean(h.city))));
  if (city) city.hourly[h.vt === 'P2' ? 'air' : 'sound'].push({ t: Math.round(h.hour), v: round(h.v), nodes: h.nodes });
}

const list = [...cities.values()].map(c => {
  const nodes = [...c.nodes.values()].sort((a, b) => b.lastSeen - a.lastSeen);
  for (const k in c.hourly) c.hourly[k].sort((a, b) => a.t - b.t);
  return { id: c.id, name: c.name, country: c.country, lat: round6(median(nodes.map(n => n.lat))), lng: round6(median(nodes.map(n => n.lng))), lastSeen: nodes[0].lastSeen, nodes, hourly: c.hourly };
}).filter(c => c.nodes.length).sort((a, b) => a.name.localeCompare(b.name));

const data = { source: GRAFANA, generatedAt: new Date().toISOString(), windowDays: WINDOW_DAYS, cities: list };
await mkdir(dirname(out), { recursive: true });
await writeFile(out, JSON.stringify(data));
const nodes = list.flatMap(c => c.nodes);
console.log(`Wrote ${out}: ${list.length} cities, ${nodes.length} nodes (${nodes.filter(n => n.air).length} air, ${nodes.filter(n => n.sound).length} noise, ${nodes.filter(n => (n.air && n.air.p2 == null) || (n.sound && n.sound.leq == null)).length} with no valid reading) in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
