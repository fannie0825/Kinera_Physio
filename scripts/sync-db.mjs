import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateClinicalReviewHtml } from './generate-review-sheet.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const dbPath = path.join(root, 'database', 'exercise_database.json');
const posePath = path.join(root, 'database', 'pose_library.json');
const mdPath = path.join(root, 'database', 'EXERCISE_PROTOCOLS.md');
const publicDbPath = path.join(root, 'public', 'exercise_database.json');
const htmlPath = path.join(root, 'kinera_exercise_sheet_standalone.html');
const publicHtmlPath = path.join(root, 'public', 'kinera_exercise_sheet_standalone.html');
const reviewHtmlPath = path.join(root, 'database', 'CLINICAL_REVIEW_SHEET.html');
const publicReviewHtmlPath = path.join(root, 'public', 'clinical_review_sheet.html');

const dbRaw = fs.readFileSync(dbPath, 'utf8');
const db = JSON.parse(dbRaw);
const poses = JSON.parse(fs.readFileSync(posePath, 'utf8'));

function assert(cond, msg) {
  if (!cond) {
    throw new Error(`Exercise DB validation error: ${msg}`);
  }
}

assert(db && typeof db === 'object', 'Root JSON must be an object');
assert(Array.isArray(db.categories) && db.categories.length > 1, 'categories array missing');
assert(Array.isArray(db.regions) && db.regions.length > 1, 'regions array missing');
assert(Array.isArray(db.goals) && db.goals.length > 1, 'goals array missing');
assert(db.frequencies && typeof db.frequencies === 'object', 'frequencies map missing');
assert(db.sides && typeof db.sides === 'object', 'sides map missing');
assert(Array.isArray(db.protocols) && db.protocols.length > 0, 'protocols array missing');
assert(Array.isArray(db.exercises) && db.exercises.length > 0, 'exercises array missing');
assert(!/https?:\/\//i.test(dbRaw), 'Database must not contain external URLs');
assert(!/"sources?(Id)?"\s*:/.test(dbRaw), 'Database must not contain source/citation fields');
assert(!new RegExp('physio' + 'tools', 'i').test(dbRaw), 'Database must not mention external product names');

const validCategories = new Set(db.categories.map((c) => c.id).filter((id) => id !== 'all'));
const validRegions = new Set(db.regions.map((r) => r.id).filter((id) => id !== 'all'));
const validGoals = new Set(db.goals.map((g) => g.id).filter((id) => id !== 'all'));
const exById = new Map();
const protoById = new Map();
const usedPoses = new Set();

for (const ex of db.exercises) {
  assert(ex.id && !exById.has(ex.id), `Duplicate or empty exercise id: ${ex.id}`);
  exById.set(ex.id, ex);
}

for (const proto of db.protocols) {
  assert(proto.id && !protoById.has(proto.id), `Duplicate or empty protocol id: ${proto.id}`);
  assert(validRegions.has(proto.region), `Protocol ${proto.id} invalid region: ${proto.region}`);
  assert(validCategories.has(proto.category), `Protocol ${proto.id} invalid category: ${proto.category}`);
  assert(Array.isArray(proto.exerciseIds) && proto.exerciseIds.length > 0, `Protocol ${proto.id} has no exerciseIds`);
  protoById.set(proto.id, proto);
}

for (const ex of db.exercises) {
  assert(validRegions.has(ex.region), `Exercise ${ex.id} invalid region: ${ex.region}`);
  assert(validCategories.has(ex.category), `Exercise ${ex.id} invalid category: ${ex.category}`);
  assert(validGoals.has(ex.goal), `Exercise ${ex.id} invalid goal: ${ex.goal}`);
  assert(poses[ex.pose], `Exercise ${ex.id} references missing pose key "${ex.pose}" in pose_library.json`);
  usedPoses.add(ex.pose);
  assert(db.frequencies[ex.freqKey], `Exercise ${ex.id} unknown freqKey: ${ex.freqKey}`);
  assert(db.sides[ex.sideKey], `Exercise ${ex.id} unknown sideKey: ${ex.sideKey}`);
  assert(typeof ex.sets === 'number' && Number.isFinite(ex.sets), `Exercise ${ex.id} invalid sets`);
  assert(typeof ex.reps === 'number' && Number.isFinite(ex.reps), `Exercise ${ex.id} invalid reps`);
  assert(typeof ex.holdSec === 'number' && Number.isFinite(ex.holdSec), `Exercise ${ex.id} invalid holdSec`);
  assert(Array.isArray(ex.protocolIds), `Exercise ${ex.id} protocolIds must be array`);

  for (const pid of ex.protocolIds) {
    const p = protoById.get(pid);
    assert(p, `Exercise ${ex.id} references unknown protocolId: ${pid}`);
    assert(
      p.exerciseIds.includes(ex.id),
      `Reciprocal link mismatch: exercise ${ex.id} lists protocol ${pid}, but ${pid}.exerciseIds omits ${ex.id}`,
    );
  }
}

for (const proto of db.protocols) {
  for (const eid of proto.exerciseIds) {
    const ex = exById.get(eid);
    assert(ex, `Protocol ${proto.id} references unknown exerciseId: ${eid}`);
    assert(
      ex.protocolIds.includes(proto.id),
      `Reciprocal link mismatch: protocol ${proto.id} lists exercise ${eid}, but ${eid}.protocolIds omits ${proto.id}`,
    );
  }
}

for (const [poseKey, pair] of Object.entries(poses)) {
  assert(usedPoses.has(poseKey), `Unused pose "${poseKey}" in pose_library.json`);
  assert(pair && pair.start && pair.end, `Pose "${poseKey}" must define start and end frames`);
  assert(pair.start.prop === pair.end.prop, `Pose "${poseKey}" prop mismatch between start and end`);
  for (const [label, frame] of [
    ['start', pair.start],
    ['end', pair.end],
  ]) {
    const pts = [
      frame.head,
      frame.sh,
      frame.hip,
      ...(frame.legF || []),
      ...(frame.legB || []),
      ...(frame.armF || []),
      ...(frame.armB || []),
    ];
    for (const pt of pts) {
      assert(
        Array.isArray(pt) && pt.length === 2 && pt[0] >= 10 && pt[0] <= 170 && pt[1] >= 12 && pt[1] <= 102,
        `Pose "${poseKey}" ${label} point out of bounds [10..170, 12..102]: ${JSON.stringify(pt)}`,
      );
    }
  }
}

fs.copyFileSync(dbPath, publicDbPath);

const regionMap = Object.fromEntries(db.regions.map((r) => [r.id, r]));
const goalMap = Object.fromEntries(db.goals.map((g) => [g.id, g]));
const catMap = Object.fromEntries(db.categories.map((c) => [c.id, c]));

function fmtAmtCell(ex) {
  const f = db.frequencies[ex.freqKey];
  const s = db.sides[ex.sideKey];
  const holdPart = ex.holdSec > 0 ? ` / ${ex.holdSec}s` : '';
  return `${ex.sets}×${ex.reps}${holdPart} · ${f.zh} (${f.en}) · ${s.zh}`;
}

const mdLines = [
  `# ${db.nameEn}`,
  `# ${db.nameZh}`,
  '',
  `> **Version**: \`${db.version}\` · **Updated**: \`${db.updatedAt}\` · **${db.categories.length - 1} Specialties** · **${db.protocols.length} Protocols** · **${db.exercises.length} Bilingual Exercises** · **${Object.keys(poses).length} Articulated Poses**`,
  '',
  'Auto-generated from [`database/exercise_database.json`](./exercise_database.json) and [`database/pose_library.json`](./pose_library.json) via `npm run sync:db`.',
  '',
  '---',
  '',
  '## 1. Dosage & Pain Guidelines',
  '',
  `- **Pain Monitoring (痛楚指標)**: ${db.dosageGuidelines.painRuleEn}  `,
  `  ${db.dosageGuidelines.painRuleZh}`,
  `- **Stretching (伸展原則)**: ${db.dosageGuidelines.stretchingEn}  `,
  `  ${db.dosageGuidelines.stretchingZh}`,
  `- **Strengthening (肌力漸進)**: ${db.dosageGuidelines.strengtheningEn}  `,
  `  ${db.dosageGuidelines.strengtheningZh}`,
  `- **Early 24–48h Mobility (急性期早期活動)**: ${db.dosageGuidelines.earlyMobilityEn}  `,
  `  ${db.dosageGuidelines.earlyMobilityZh}`,
  '',
  '---',
  '',
  `## 2. Clinical & Sports Protocols (${db.protocols.length})`,
  '',
  '| Code | Protocol (香港繁體中文 / English) | Specialty | Region | Exercises Included |',
  '| :--- | :--- | :--- | :--- | :--- |',
];

for (const proto of db.protocols) {
  const reg = regionMap[proto.region];
  const cat = catMap[proto.category];
  const exCodes = proto.exerciseIds.map((eid) => exById.get(eid).code).join(', ');
  mdLines.push(
    `| \`${proto.code}\` | **${proto.nameZh}**<br>${proto.nameEn} | ${cat.zh} (${cat.en}) | ${reg.zh} (${reg.en}) | \`${exCodes}\` (${proto.exerciseIds.length}) |`,
  );
}

mdLines.push('', '---', '', `## 3. Exercise Catalog by Body Region (${db.exercises.length} Exercises)`);

for (const reg of db.regions) {
  if (reg.id === 'all') continue;
  const regExercises = db.exercises.filter((ex) => ex.region === reg.id);
  mdLines.push(
    '',
    `### ${reg.zh} — ${reg.en} (${regExercises.length})`,
    '',
    '| Code | 香港繁體中文 | English | Specialty | Goal | Default Amount | Pose |',
    '| :--- | :--- | :--- | :--- | :--- | :--- | :--- |',
  );
  for (const ex of regExercises) {
    const goal = goalMap[ex.goal];
    const cat = catMap[ex.category];
    mdLines.push(
      `| \`${ex.code}\` | ${ex.nameZh} | ${ex.nameEn} | ${cat.zh} | ${goal.zh} / ${goal.en} | ${fmtAmtCell(ex)} | \`${ex.pose}\` |`,
    );
  }
}

mdLines.push(
  '',
  '---',
  '',
  '## 4. Extending & Customising the Database',
  '',
  '1. **Repository workflow**: Edit [`database/exercise_database.json`](./exercise_database.json) (or add new vector mannequin frames to [`database/pose_library.json`](./pose_library.json)), then run:',
  '   ```bash',
  '   npm run sync:db',
  '   ```',
  '   This validates all foreign keys and pose bounds, updates [`public/exercise_database.json`](../public/exercise_database.json), regenerates this Markdown reference, and embeds the updated JSON directly into [`kinera_exercise_sheet_standalone.html`](../kinera_exercise_sheet_standalone.html) and [`public/kinera_exercise_sheet_standalone.html`](../public/kinera_exercise_sheet_standalone.html).',
  '2. **No-build standalone HTML workflow**: Open [`kinera_exercise_sheet_standalone.html`](../kinera_exercise_sheet_standalone.html) offline via `file://`, click **`載入 JSON / Load JSON`** to import your customised `.json` file, then click **`離線 HTML / Offline HTML`** to save a new self-contained copy with your database baked in.',
  '',
);

fs.writeFileSync(mdPath, `${mdLines.join('\n')}`, 'utf8');

function escapeJsonForScript(obj) {
  return JSON.stringify(obj).replace(/<\//g, '<\\/');
}

if (fs.existsSync(htmlPath)) {
  let html = fs.readFileSync(htmlPath, 'utf8');
  const exTagRe = /(<script id="kinera-exercise-db" type="application\/json">)[\s\S]*?(<\/script>)/;
  const poseTagRe = /(<script id="kinera-pose-db" type="application\/json">)[\s\S]*?(<\/script>)/;

  assert(exTagRe.test(html) && poseTagRe.test(html), 'Standalone HTML is missing kinera-exercise-db / kinera-pose-db script tags');
  html = html.replace(exTagRe, () => `<script id="kinera-exercise-db" type="application/json">${escapeJsonForScript(db)}</script>`);
  html = html.replace(poseTagRe, () => `<script id="kinera-pose-db" type="application/json">${escapeJsonForScript(poses)}</script>`);
  fs.writeFileSync(htmlPath, html, 'utf8');
  fs.copyFileSync(htmlPath, publicHtmlPath);
}

const reviewHtml = generateClinicalReviewHtml(db, poses);
fs.writeFileSync(reviewHtmlPath, reviewHtml, 'utf8');
fs.copyFileSync(reviewHtmlPath, publicReviewHtmlPath);

console.log(
  `Synced exercise DB v${db.version}: ${db.categories.length - 1} specialties, ${db.protocols.length} protocols, ${db.exercises.length} exercises, ${Object.keys(poses).length} poses + clinical review sheet.`,
);
