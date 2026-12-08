// Erzeugt site/apps/erdkunde/flaechen.json: grobe Ländergrenzen mit Kontinentzuordnung
// und Ozeanbereiche. Die Erdkunde-App prüft damit, ob ein Tipp auf einem Kontinent oder
// in einem Ozean liegt (Aufgaben mit "area").
//
// Quelle: Natural Earth 1:110m (gemeinfrei), verpackt als world-atlas 2.x (ISC).
// Aufruf:  npm install --no-save world-atlas@2 && node scripts/erdkunde-flaechen.mjs
// Keine weiteren Abhängigkeiten, nur Node >= 18.
import { readFileSync, writeFileSync } from 'node:fs';

const QUELLE = 'node_modules/world-atlas/countries-110m.json';
const ZIEL = 'site/apps/erdkunde/flaechen.json';
const NACHKOMMA = 1; // 0,1° entspricht rund 11 km, die Aufgaben haben Toleranzen von vielen 100 km

// Länder je Kontinent. Russland steht hier nicht: Es wird am Ural geteilt (siehe unten).
const KONTINENTE = {
  'Afrika': [
    'Morocco', 'W. Sahara', 'Algeria', 'Tunisia', 'Libya', 'Egypt', 'Mauritania', 'Mali', 'Niger',
    'Chad', 'Sudan', 'S. Sudan', 'Eritrea', 'Djibouti', 'Ethiopia', 'Somalia', 'Somaliland', 'Kenya',
    'Uganda', 'Rwanda', 'Burundi', 'Tanzania', 'Dem. Rep. Congo', 'Congo', 'Central African Rep.',
    'Cameroon', 'Nigeria', 'Benin', 'Togo', 'Ghana', "Côte d'Ivoire", 'Liberia', 'Sierra Leone',
    'Guinea', 'Guinea-Bissau', 'Gambia', 'Senegal', 'Burkina Faso', 'Eq. Guinea', 'Gabon', 'Angola',
    'Zambia', 'Malawi', 'Mozambique', 'Zimbabwe', 'Botswana', 'Namibia', 'South Africa', 'Lesotho',
    'eSwatini', 'Madagascar'
  ],
  'Antarktika': ['Antarctica'],
  'Asien': [
    'Kazakhstan', 'Uzbekistan', 'Turkmenistan', 'Tajikistan', 'Kyrgyzstan', 'Afghanistan', 'Pakistan',
    'India', 'Nepal', 'Bhutan', 'Bangladesh', 'Myanmar', 'Thailand', 'Cambodia', 'Laos', 'Vietnam',
    'Malaysia', 'Brunei', 'Philippines', 'Indonesia', 'Timor-Leste', 'China', 'Mongolia', 'North Korea',
    'South Korea', 'Japan', 'Taiwan', 'Sri Lanka', 'Armenia', 'Georgia', 'Azerbaijan', 'Cyprus',
    'N. Cyprus', 'Turkey', 'Iran', 'Iraq', 'Syria', 'Lebanon', 'Israel', 'Palestine', 'Jordan',
    'Saudi Arabia', 'Yemen', 'Oman', 'United Arab Emirates', 'Qatar', 'Kuwait'
  ],
  'Europa': [
    'Norway', 'Sweden', 'Finland', 'Denmark', 'Iceland', 'United Kingdom', 'Ireland', 'Netherlands',
    'Belgium', 'Luxembourg', 'Germany', 'France', 'Spain', 'Portugal', 'Italy', 'Switzerland', 'Austria',
    'Poland', 'Czechia', 'Slovakia', 'Hungary', 'Romania', 'Bulgaria', 'Greece', 'Albania', 'Macedonia',
    'Serbia', 'Montenegro', 'Kosovo', 'Bosnia and Herz.', 'Croatia', 'Slovenia', 'Ukraine', 'Belarus',
    'Moldova', 'Lithuania', 'Latvia', 'Estonia'
  ],
  'Nordamerika': [
    'Canada', 'United States of America', 'Mexico', 'Greenland', 'Guatemala', 'Belize', 'Honduras',
    'El Salvador', 'Nicaragua', 'Costa Rica', 'Panama', 'Cuba', 'Jamaica', 'Haiti', 'Dominican Rep.',
    'Bahamas', 'Puerto Rico'
  ],
  'Südamerika': [
    'Argentina', 'Chile', 'Bolivia', 'Brazil', 'Colombia', 'Ecuador', 'Guyana', 'Paraguay', 'Peru',
    'Suriname', 'Uruguay', 'Venezuela', 'Falkland Is.', 'Trinidad and Tobago'
  ],
  'Australien': ['Australia', 'Papua New Guinea']
};
// Land ohne Kontinent-Zuordnung (Pazifikinseln, Inseln im Indischen Ozean): zählt nur als Land.
const OHNE_KONTINENT = ['Fiji', 'Vanuatu', 'Solomon Is.', 'New Caledonia', 'New Zealand', 'Fr. S. Antarctic Lands'];

// Ozeanbereiche in Länge/Breite. Länge bis 293 meint den Bereich über die Datumsgrenze hinweg.
// Die Ränder liegen in offenem Meer, Land wird beim Prüfen ausgenommen. Sie grenzen aneinander,
// ohne sich zu überlappen: Atlantik/Pazifik an Amerika, Atlantik/Indik bei 20° Ost,
// Indik/Pazifik bei 100° und 140° Ost, Arktis ab 66,5° Nord.
const MEERE = {
  'Arktischer Ozean': [[-180, 66.5], [180, 66.5], [180, 90], [-180, 90]],
  'Atlantischer Ozean': [
    [-100, 66.5], [20, 66.5], [20, -60], [-67, -60], [-70, -50], [-76, -40], [-78, -10], [-80, 5],
    [-83, 9], [-88, 15], [-95, 19], [-100, 30]
  ],
  'Pazifischer Ozean': [
    [100, 30], [120, 45], [140, 50], [140, 66.5], [260, 66.5], [260, 30], [265, 19], [272, 15],
    [277, 9], [280, 5], [282, -10], [284, -40], [290, -50], [293, -60], [140, -60], [140, -8], [100, -8]
  ],
  'Indischer Ozean': [[20, 30], [100, 30], [100, -8], [140, -8], [140, -60], [20, -60]]
};

const topo = JSON.parse(readFileSync(process.argv[2] ?? QUELLE, 'utf8'));

// TopoJSON: Punkte der Bögen sind als Differenzen gespeichert und müssen aufsummiert werden.
const [sx, sy] = topo.transform.scale;
const [tx, ty] = topo.transform.translate;
const arcs = topo.arcs.map((bogen) => {
  let x = 0, y = 0;
  return bogen.map(([dx, dy]) => {
    x += dx; y += dy;
    return [x * sx + tx, y * sy + ty];
  });
});

// Ring aus Bogen-Indizes. Ein negativer Index bedeutet: Bogen rückwärts.
function ring(indizes) {
  const punkte = [];
  for (const i of indizes) {
    const bogen = i >= 0 ? arcs[i] : [...arcs[~i]].reverse();
    punkte.push(...(punkte.length ? bogen.slice(1) : bogen));
  }
  return punkte;
}

const runden = (v) => Math.round(v * 10 ** NACHKOMMA) / 10 ** NACHKOMMA;

// Ringe, die über die Datumsgrenze laufen (Russland, Fidschi), werden durchgezählt: 180° bis 190°
// statt -180° bis -170°. Sonst entsteht eine Naht quer über den Kontinent. Ringe, die um den Pol
// laufen (Antarktis), bleiben unverändert, weil sie sich nicht schließen.
function entwickelt(r) {
  const out = [r[0]];
  let versatz = 0;
  for (let i = 1; i < r.length; i++) {
    const d = r[i][0] - r[i - 1][0];
    if (d > 180) versatz -= 360;
    else if (d < -180) versatz += 360;
    out.push([r[i][0] + versatz, r[i][1]]);
  }
  return versatz === 0 ? out : r;
}

// Sutherland-Hodgman: schneidet einen Ring an der senkrechten Linie x = c (innen: Bedingung für x).
function halbebene(ringPunkte, innen, c) {
  const out = [];
  for (let i = 0; i < ringPunkte.length; i++) {
    const a = ringPunkte[(i + ringPunkte.length - 1) % ringPunkte.length];
    const b = ringPunkte[i];
    const bInnen = innen(b[0]), aInnen = innen(a[0]);
    if (bInnen !== aInnen) out.push([c, a[1] + ((c - a[0]) / (b[0] - a[0])) * (b[1] - a[1])]);
    if (bInnen) out.push(b);
  }
  return out;
}
function ausschnitt(ringPunkte, min, max) {
  const r = halbebene(halbebene(ringPunkte, (x) => x >= min, min), (x) => x <= max, max);
  return r.length >= 3 ? r : null;
}

// Russland: Der Ural (60° Ost) trennt Europa und Asien. Tschukotka liegt nach dem Abwickeln bei 180° bis 190°.
const URAL = 60;
const kontinentVon = new Map();
for (const [kontinent, namen] of Object.entries(KONTINENTE)) {
  for (const n of namen) kontinentVon.set(n, [...(kontinentVon.get(n) ?? []), kontinent]);
}
const unbekannt = [];
const laender = [];
for (const g of topo.objects.countries.geometries) {
  const name = g.properties?.name;
  // Nur der äußere Ring jedes Teils. Enklaven (z. B. Lesotho in Südafrika) hat ein eigener Eintrag.
  const teile = g.type === 'Polygon' ? [g.arcs] : g.type === 'MultiPolygon' ? g.arcs : [];
  const roh = teile.map((teil) => entwickelt(ring(teil[0])));
  if (name === 'Russia') {
    const europa = roh.map((r) => ausschnitt(r, 0, URAL)).filter(Boolean);
    const asien = roh.map((r) => ausschnitt(r, URAL, 200)).filter(Boolean);
    laender.push({ name: 'Russland (Europa)', kontinente: ['Europa'], ringe: europa });
    laender.push({ name: 'Russland (Asien)', kontinente: ['Asien'], ringe: asien });
    continue;
  }
  const kontinente = kontinentVon.get(name);
  if (!kontinente && !OHNE_KONTINENT.includes(name)) unbekannt.push(name);
  laender.push({ name, kontinente: kontinente ?? [], ringe: roh });
}
if (unbekannt.length) {
  throw new Error('Land ohne Kontinent-Zuordnung in KONTINENTE oder OHNE_KONTINENT: ' + unbekannt.join(', '));
}
// Runden erst am Ende: Schnittpunkte liegen sonst neben den Originalpunkten.
for (const l of laender) l.ringe = l.ringe.map((r) => r.map(([x, y]) => [runden(x), runden(y)]));

const meere = Object.fromEntries(
  Object.entries(MEERE).map(([name, punkte]) => [name, [punkte]])
);

const zeilen = [
  '{',
  '"quelle": ' + JSON.stringify('Natural Earth 1:110m (gemeinfrei), über world-atlas (ISC), erzeugt durch scripts/erdkunde-flaechen.mjs') + ',',
  '"laender": [',
  laender.map((l) => JSON.stringify(l)).join(',\n'),
  '],',
  '"meere": ' + JSON.stringify(meere),
  '}'
];
writeFileSync(ZIEL, zeilen.join('\n') + '\n');
console.log(`Flächen geschrieben: ${laender.length} Länder, ${Object.keys(MEERE).length} Ozeane nach ${ZIEL}`);
