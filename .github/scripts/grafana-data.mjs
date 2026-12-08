// Fetches readings from the sensors.AFRICA Grafana and writes them to JSON for the
// v2 page. The browser can't read Grafana directly (no CORS), so the Pages workflow
// runs this. With GRAFANA_TOKEN set (a Grafana service-account token with the Viewer
// role) it authenticates; without it, it relies on anonymous access.
//
//   node .github/scripts/grafana-data.mjs redesign/data/live.json
//     Current air (PM), noise and weather (temperature and humidity) readings, plus
//     the last 24 hours of hourly means. The workflow fetches this every hour.
//
//   node .github/scripts/grafana-data.mjs --history redesign/data/history.json
//     The 30 whole days (UTC) before today: hourly means for the last 7 of them and
//     daily means for all 30. It changes only at midnight UTC, so the workflow fetches
//     it once a day and keeps it in its cache until the next day. The page adds the
//     hours since midnight from live.json, so the 7-day chart runs up to the hour.

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

const GRAFANA = process.env.GRAFANA_URL || 'https://grafana.aq.sensors.africa';
const DATASOURCE = { type: 'grafana-postgresql-datasource', uid: process.env.GRAFANA_DATASOURCE_UID || 'ceu2sej1lcohsd' };
const WINDOW_DAYS = 30; // sensors silent for longer than this are left out
const HISTORY = process.argv[2] === '--history';
const out = process.argv[HISTORY ? 3 : 2] || (HISTORY ? 'redesign/data/history.json' : 'redesign/data/live.json');

// History: the HISTORY_DAYS whole UTC days before today, hourly for the last HOURLY_DAYS.
const HISTORY_DAYS = 30, HOURLY_DAYS = 7;
const through = new Date(); through.setUTCHours(0, 0, 0, 0); // today, 00:00 UTC
const since = new Date(through - HISTORY_DAYS * 864e5);
const LAST_24H = `sd."timestamp" >= date_trunc('hour', NOW()) - INTERVAL '23 hours'`;
const HISTORY_SPAN = `sd."timestamp" >= '${since.toISOString()}'::timestamptz AND sd."timestamp" < '${through.toISOString()}'::timestamptz`;

// Readings arrive as text: keep plain decimals only. Low-cost PM sensors report 0
// or ~3000+ when they're faulty, so PM counts only above 0 and below 1000; noise
// counts above 0 and below 200 dB. Temperature and humidity sensors send 0 when a
// read fails, so temperature counts above 0 and below 60 °C, humidity above 0 and
// up to 100%.
const NUM = `CASE WHEN sdv.value ~ '^[0-9]+(\\.[0-9]+)?$' THEN sdv.value::float8 END`;
const PM = `CASE WHEN num > 0 AND num < 1000 THEN num END`;
const DB = `CASE WHEN num > 0 AND num < 200 THEN num END`;
const TEMP = `CASE WHEN num > 0 AND num < 60 THEN num END`;
const RH = `CASE WHEN num > 0 AND num <= 100 THEN num END`;
// Decibels are logarithmic: average the sound energy, then convert back to dB.
const LEQ = `10 * LOG(AVG(POWER(10, ${DB} / 10)))`;

// Sensors with a known place, minus the (0, 0) placeholder some carry.
const PLACED = 'sl.latitude IS NOT NULL AND sl.longitude IS NOT NULL AND NOT (sl.latitude = 0 AND sl.longitude = 0)';

// Per sensor (a node carries several, such as a PM sensor and a thermometer): when it
// last sent data, and what it measured in the hour before that. A sensor whose
// readings were all invalid comes back with has_pm/has_noise/has_th set and no value.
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
       EXTRACT(EPOCH FROM l.last_seen) * 1000 AS last_seen, x.has_pm, x.has_noise, x.has_th, x.p2, x.p1, x.leq, x.temp, x.hum
FROM last l
JOIN sensors_sensor ss ON ss.id = l.sensor_id
JOIN sensors_node sn ON sn.id = ss.node_id
JOIN sensors_sensorlocation sl ON sl.id = sn.location_id
CROSS JOIN LATERAL (
  SELECT BOOL_OR(vt IN ('P1', 'P2')) AS has_pm, BOOL_OR(vt = 'noise_Leq') AS has_noise,
         BOOL_OR(vt IN ('temperature', 'humidity')) AS has_th,
         AVG(${PM}) FILTER (WHERE vt = 'P2') AS p2,
         AVG(${PM}) FILTER (WHERE vt = 'P1') AS p1,
         10 * LOG(AVG(POWER(10, ${DB} / 10)) FILTER (WHERE vt = 'noise_Leq')) AS leq,
         AVG(${TEMP}) FILTER (WHERE vt = 'temperature') AS temp,
         AVG(${RH}) FILTER (WHERE vt = 'humidity') AS hum
  FROM (
    SELECT sdv.value_type AS vt, ${NUM} AS num
    FROM sensors_sensordata sd
    JOIN sensors_sensordatavalue sdv ON sdv.sensordata_id = sd.id
    WHERE sd.sensor_id = l.sensor_id AND sd."timestamp" > l.last_seen - INTERVAL '1 hour' AND sd."timestamp" <= l.last_seen
      AND sdv.value_type IN ('P1', 'P2', 'noise_Leq', 'temperature', 'humidity')
  ) q
) x
WHERE ${PLACED} AND (x.has_pm OR x.has_noise OR x.has_th)`;

// Per city, measure and hour in the span: the mean of each node's hourly mean (PM2.5)
// or hourly Leq (noise).
const hourlySql = span => `
WITH vals AS (
  SELECT ss.node_id, sdv.value_type AS vt, date_trunc('hour', sd."timestamp") AS h, ${NUM} AS num
  FROM sensors_sensordata sd
  JOIN sensors_sensor ss ON ss.id = sd.sensor_id
  JOIN sensors_sensordatavalue sdv ON sdv.sensordata_id = sd.id
  WHERE ${span} AND sdv.value_type IN ('P2', 'noise_Leq')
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

// Per node and hour in the span: mean temperature and humidity, averaged per city in
// cityHours().
const weatherSql = span => `
WITH vals AS (
  SELECT ss.node_id, sdv.value_type AS vt, date_trunc('hour', sd."timestamp") AS h, ${NUM} AS num
  FROM sensors_sensordata sd
  JOIN sensors_sensor ss ON ss.id = sd.sensor_id
  JOIN sensors_sensordatavalue sdv ON sdv.sensordata_id = sd.id
  WHERE ${span} AND sdv.value_type IN ('temperature', 'humidity')
)
SELECT sl.city, sl.country, EXTRACT(EPOCH FROM v.h) * 1000 AS hour,
       AVG(${TEMP}) FILTER (WHERE vt = 'temperature') AS temp,
       AVG(${RH}) FILTER (WHERE vt = 'humidity') AS hum
FROM vals v
JOIN sensors_node sn ON sn.id = v.node_id
JOIN sensors_sensorlocation sl ON sl.id = sn.location_id
WHERE ${PLACED}
GROUP BY sl.city, sl.country, v.node_id, v.h`;

// Dew point in °C (Magnus formula). Sensors in a sunny housing or with a wet humidity
// element can report pairs whose dew point is above anything recorded on Earth (about
// 35 °C); above 32 °C the humidity is treated as invalid.
const MAX_DEW = 32;
function dewPoint(tc, rh) { const g = Math.log(rh / 100) + 17.62 * tc / (243.12 + tc); return 243.12 * g / (17.62 - g); }
const plausibleHum = (tc, rh) => tc != null && rh != null && dewPoint(tc, rh) <= MAX_DEW ? rh : null;

// Heat index ("feels like") in °C from air temperature (°C) and relative humidity (%),
// with the US National Weather Service formula: the simple formula below about 27 °C,
// the Rothfusz regression and its adjustments above.
function heatIndex(tc, rh) {
  const T = tc * 9 / 5 + 32;
  let hi = 0.5 * (T + 61 + (T - 68) * 1.2 + rh * 0.094);
  if (hi >= 80) {
    hi = -42.379 + 2.04901523 * T + 10.14333127 * rh - 0.22475541 * T * rh - 0.00683783 * T * T - 0.05481717 * rh * rh
      + 0.00122874 * T * T * rh + 0.00085282 * T * rh * rh - 0.00000199 * T * T * rh * rh;
    if (rh < 13 && T >= 80 && T <= 112) hi -= (13 - rh) / 4 * Math.sqrt((17 - Math.abs(T - 95)) / 17);
    else if (rh > 85 && T >= 80 && T <= 87) hi += (rh - 85) / 10 * ((87 - T) / 5);
  }
  return (hi - 32) * 5 / 9;
}

async function query(rawSql, timeoutSeconds = 120) {
  const headers = { 'content-type': 'application/json' };
  if (process.env.GRAFANA_TOKEN) headers.authorization = 'Bearer ' + process.env.GRAFANA_TOKEN;
  const res = await fetch(GRAFANA + '/api/ds/query', {
    method: 'POST', headers,
    body: JSON.stringify({ from: 'now-' + WINDOW_DAYS + 'd', to: 'now', queries: [{ refId: 'A', datasource: DATASOURCE, rawSql, format: 'table' }] }),
    signal: AbortSignal.timeout(timeoutSeconds * 1000)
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
const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
const cityId = name => slug(title(clean(name)));

// Hourly points per city from hourlySql and weatherSql rows: add(city, country, measure,
// point) for each. Weather is the mean temperature of the nodes that sent one, and the
// mean humidity and heat index of those whose humidity is plausible.
function cityHours(hourly, weather, add) {
  for (const h of hourly) add(h.city, h.country, h.vt === 'P2' ? 'air' : 'sound', { t: Math.round(h.hour), v: round(h.v), nodes: h.nodes });
  const wx = new Map();
  for (const r of weather) {
    if (r.temp == null) continue;
    const k = cityId(r.city) + '|' + r.hour, a = wx.get(k) || { city: r.city, country: r.country, t: Math.round(r.hour), temp: 0, n: 0, hum: 0, hi: 0, nh: 0 };
    const hum = plausibleHum(r.temp, r.hum);
    a.temp += r.temp; a.n++;
    if (hum != null) { a.hum += hum; a.hi += heatIndex(r.temp, hum); a.nh++; }
    wx.set(k, a);
  }
  for (const a of wx.values()) add(a.city, a.country, 'weather', { t: a.t, v: round(a.temp / a.n), nodes: a.n, hum: a.nh ? round(a.hum / a.nh) : null, hi: a.nh ? round(a.hi / a.nh) : null });
}

// Daily points (UTC days) from a city's hourly points: the mean of the hourly means, or
// for noise the energy mean of the hourly levels (the day's Leq). nodes is the most
// sensors that reported in any one hour of the day.
function days(measure, hours) {
  const by = new Map();
  for (const h of hours) if (h.v != null) { const d = Math.floor(h.t / 864e5) * 864e5; (by.get(d) || by.set(d, []).get(d)).push(h); }
  return [...by].map(([t, hs]) => {
    const vs = hs.map(h => h.v), p = { t, v: round(measure === 'sound' ? 10 * Math.log10(mean(vs.map(x => 10 ** (x / 10)))) : mean(vs)), nodes: Math.max(...hs.map(h => h.nodes)) };
    if (measure === 'weather') { const w = hs.filter(h => h.hum != null); p.hum = w.length ? round(mean(w.map(h => h.hum))) : null; p.hi = w.length ? round(mean(w.map(h => h.hi))) : null; }
    return p;
  });
}

async function writeJson(data) {
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, JSON.stringify(data));
}

async function writeHistory() {
  const t0 = Date.now();
  // A month of readings takes about a minute to read.
  const [hourly, weather] = await Promise.all([query(hourlySql(HISTORY_SPAN), 300), query(weatherSql(HISTORY_SPAN), 300)]);
  const cities = new Map();
  cityHours(hourly, weather, (name, country, measure, p) => {
    const id = cityId(name); if (!id) return;
    if (!cities.has(id)) cities.set(id, { id, name: title(clean(name)), country: clean(country), hours: { air: [], sound: [], weather: [] } });
    const c = cities.get(id);
    if (!c.country && country) c.country = clean(country);
    c.hours[measure].push(p);
  });
  const from = through - HOURLY_DAYS * 864e5;
  const list = [...cities.values()].map(c => {
    const hourly = {}, daily = {};
    for (const m in c.hours) {
      const hs = c.hours[m].sort((a, b) => a.t - b.t);
      hourly[m] = hs.filter(h => h.t >= from);
      daily[m] = days(m, hs);
    }
    return { id: c.id, name: c.name, country: c.country, hourly, daily };
  }).sort((a, b) => a.name.localeCompare(b.name));
  await writeJson({ source: GRAFANA, generatedAt: new Date().toISOString(), since: since.toISOString(), through: through.toISOString(), hourlyDays: HOURLY_DAYS, cities: list });
  const n = g => list.reduce((s, c) => s + Object.values(c[g]).reduce((a, x) => a + x.length, 0), 0);
  console.log(`Wrote ${out}: ${list.length} cities, ${n('hourly')} hourly and ${n('daily')} daily points, ${since.toISOString().slice(0, 10)} to ${new Date(through - 1).toISOString().slice(0, 10)}, in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}

async function writeLive() {
  const t0 = Date.now();
  const [sensors, hourly, weather] = await Promise.all([query(SENSORS_SQL), query(hourlySql(LAST_24H)), query(weatherSql(LAST_24H))]);

  const cities = new Map();
  const cityOf = (name, country) => {
    const n = title(clean(name)), c = clean(country), id = slug(n);
    if (!id) return null;
    if (!cities.has(id)) cities.set(id, { id, name: n, country: c, nodes: new Map(), hourly: { air: [], sound: [], weather: [] } });
    const city = cities.get(id);
    if (!city.country && c) city.country = c;
    return city;
  };

  // One entry per node, with an air, sound and/or weather reading. A measure's value is
  // null when the sensor sent only invalid readings in its last hour ("No valid
  // reading"). If a node has two sensors for one measure, the one that reported last
  // wins; for weather, a value the newer sensor lacks comes from the older one.
  for (const s of sensors) {
    const city = cityOf(s.city, s.country); if (!city) continue;
    const node = city.nodes.get(s.uid) || { id: s.uid, location: clean(s.location) || city.name, lat: s.lat, lng: s.lng, lastSeen: 0 };
    city.nodes.set(s.uid, node);
    const at = Math.round(s.last_seen);
    node.lastSeen = Math.max(node.lastSeen, at);
    if (s.has_pm && !(node.air && node.air.at > at)) node.air = { at, p2: round(s.p2), p1: round(s.p1) };
    if (s.has_noise && !(node.sound && node.sound.at > at)) node.sound = { at, leq: round(s.leq) };
    if (s.has_th) {
      const w = node.weather, mine = { at, temp: round(s.temp), hum: round(s.hum) };
      node.weather = !w ? mine : at > w.at ? { at, temp: mine.temp ?? w.temp, hum: mine.hum ?? w.hum } : { at: w.at, temp: w.temp ?? mine.temp, hum: w.hum ?? mine.hum };
    }
  }
  // Weather's value is the air temperature; humidity (if plausible) and the heat index
  // go alongside it.
  for (const c of cities.values()) for (const n of c.nodes.values()) {
    const w = n.weather;
    if (w) { w.hum = plausibleHum(w.temp, w.hum); w.hi = w.hum != null ? round(heatIndex(w.temp, w.hum)) : null; }
  }
  cityHours(hourly, weather, (name, country, measure, p) => { const city = cities.get(cityId(name)); if (city) city.hourly[measure].push(p); });

  const list = [...cities.values()].map(c => {
    const nodes = [...c.nodes.values()].sort((a, b) => b.lastSeen - a.lastSeen);
    for (const k in c.hourly) c.hourly[k].sort((a, b) => a.t - b.t);
    return { id: c.id, name: c.name, country: c.country, lat: round6(median(nodes.map(n => n.lat))), lng: round6(median(nodes.map(n => n.lng))), lastSeen: nodes[0].lastSeen, nodes, hourly: c.hourly };
  }).filter(c => c.nodes.length).sort((a, b) => a.name.localeCompare(b.name));

  await writeJson({ source: GRAFANA, generatedAt: new Date().toISOString(), windowDays: WINDOW_DAYS, cities: list });
  const nodes = list.flatMap(c => c.nodes);
  const invalid = n => (n.air && n.air.p2 == null) || (n.sound && n.sound.leq == null) || (n.weather && n.weather.temp == null);
  console.log(`Wrote ${out}: ${list.length} cities, ${nodes.length} nodes (${nodes.filter(n => n.air).length} air, ${nodes.filter(n => n.sound).length} noise, ${nodes.filter(n => n.weather).length} weather; ${nodes.filter(invalid).length} with a measure that has no valid reading) in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}

if (HISTORY) await writeHistory(); else await writeLive();
