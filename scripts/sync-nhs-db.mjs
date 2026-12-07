import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const dbPath = path.join(root, 'database', 'nhs_exercise_database.json');
const posePath = path.join(root, 'database', 'nhs_pose_library.json');
const mdPath = path.join(root, 'database', 'NHS_EXERCISE_PROTOCOLS.md');
const publicDbPath = path.join(root, 'public', 'nhs_exercise_database.json');
const htmlPath = path.join(root, 'kinera_physiotools_standalone.html');
const publicHtmlPath = path.join(root, 'public', 'kinera_physiotools_standalone.html');

const dbRaw = fs.readFileSync(dbPath, 'utf8');
const db = JSON.parse(dbRaw);
const poses = JSON.parse(fs.readFileSync(posePath, 'utf8'));

function assert(cond, msg) {
  if (!cond) {
    throw new Error(`NHS DB validation error: ${msg}`);
  }
}

assert(db && typeof db === 'object', 'Root JSON must be an object');
assert(Array.isArray(db.regions) && db.regions.length > 1, 'regions array missing');
assert(Array.isArray(db.goals) && db.goals.length > 1, 'goals array missing');
assert(db.frequencies && typeof db.frequencies === 'object', 'frequencies map missing');
assert(db.sides && typeof db.sides === 'object', 'sides map missing');
assert(db.sources && typeof db.sources === 'object', 'sources map missing');
assert(Array.isArray(db.protocols) && db.protocols.length > 0, 'protocols array missing');
assert(Array.isArray(db.exercises) && db.exercises.length > 0, 'exercises array missing');

const validRegions = new Set(db.regions.map((r) => r.id).filter((id) => id !== 'all'));
const validGoals = new Set(db.goals.map((g) => g.id).filter((id) => id !== 'all'));
const exById = new Map();
const protoById = new Map();

for (const ex of db.exercises) {
  assert(ex.id && !exById.has(ex.id), `Duplicate or empty exercise id: ${ex.id}`);
  exById.set(ex.id, ex);
}

for (const proto of db.protocols) {
  assert(proto.id && !protoById.has(proto.id), `Duplicate or empty protocol id: ${proto.id}`);
  assert(validRegions.has(proto.region), `Protocol ${proto.id} invalid region: ${proto.region}`);
  assert(db.sources[proto.sourceId], `Protocol ${proto.id} unknown sourceId: ${proto.sourceId}`);
  assert(Array.isArray(proto.exerciseIds) && proto.exerciseIds.length > 0, `Protocol ${proto.id} has no exerciseIds`);
  protoById.set(proto.id, proto);
}

for (const ex of db.exercises) {
  assert(validRegions.has(ex.region), `Exercise ${ex.id} invalid region: ${ex.region}`);
  assert(validGoals.has(ex.goal), `Exercise ${ex.id} invalid goal: ${ex.goal}`);
  assert(poses[ex.pose], `Exercise ${ex.id} references missing pose key "${ex.pose}" in nhs_pose_library.json`);
  assert(db.frequencies[ex.freqKey], `Exercise ${ex.id} unknown freqKey: ${ex.freqKey}`);
  assert(db.sides[ex.sideKey], `Exercise ${ex.id} unknown sideKey: ${ex.sideKey}`);
  assert(db.sources[ex.sourceId], `Exercise ${ex.id} unknown sourceId: ${ex.sourceId}`);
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

fs.copyFileSync(dbPath, publicDbPath);

const regionMap = Object.fromEntries(db.regions.map((r) => [r.id, r]));
const goalMap = Object.fromEntries(db.goals.map((g) => [g.id, g]));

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
  `> **Version**: \`${db.version}\` · **Updated**: \`${db.updatedAt}\` · **${Object.keys(db.sources).length} Official NHS Sources** · **${db.protocols.length} Clinical Protocols** · **${db.exercises.length} Bilingual Exercises** · **${Object.keys(poses).length} Articulated Poses**`,
  '',
  'Auto-generated from [`database/nhs_exercise_database.json`](./nhs_exercise_database.json) and [`database/nhs_pose_library.json`](./nhs_pose_library.json) via `npm run sync:db`.',
  '',
  '---',
  '',
  '## 1. NHS Musculoskeletal Dosage & Pain Guidelines',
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
  `## 2. Official NHS Exercise Protocols (${db.protocols.length})`,
  '',
  '| Code | Protocol (香港繁體中文 / English) | Region | Exercises Included | Official NHS Reference |',
  '| :--- | :--- | :--- | :--- | :--- |',
];

for (const proto of db.protocols) {
  const reg = regionMap[proto.region];
  const src = db.sources[proto.sourceId];
  const exCodes = proto.exerciseIds.map((eid) => exById.get(eid).code).join(', ');
  mdLines.push(
    `| \`${proto.code}\` | **${proto.nameZh}**<br>${proto.nameEn} | ${reg.zh} (${reg.en}) | \`${exCodes}\` (${proto.exerciseIds.length}) | [${src.org}](${src.url}) |`,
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
    '| Code | 香港繁體中文 | English | Goal | Default Amount | Pose | NHS Source |',
    '| :--- | :--- | :--- | :--- | :--- | :--- | :--- |',
  );
  for (const ex of regExercises) {
    const goal = goalMap[ex.goal];
    const src = db.sources[ex.sourceId];
    mdLines.push(
      `| \`${ex.code}\` | ${ex.nameZh} | ${ex.nameEn} | ${goal.zh} / ${goal.en} | ${fmtAmtCell(ex)} | \`${ex.pose}\` | [${src.org}](${src.url}) |`,
    );
  }
}

mdLines.push(
  '',
  '---',
  '',
  `## 4. Official NHS Reference Sources (${Object.keys(db.sources).length})`,
  '',
  '| ID | Organisation | Title (香港繁體中文 / English) | URL |',
  '| :--- | :--- | :--- | :--- |',
);

for (const src of Object.values(db.sources)) {
  mdLines.push(`| \`${src.id}\` | ${src.org} | ${src.titleZh} / ${src.titleEn} | ${src.url} |`);
}

mdLines.push(
  '',
  '---',
  '',
  '## 5. Extending & Customising the Database',
  '',
  '1. **Repository workflow**: Edit [`database/nhs_exercise_database.json`](./nhs_exercise_database.json) (or add new vector mannequin frames to [`database/nhs_pose_library.json`](./nhs_pose_library.json)), then run:',
  '   ```bash',
  '   npm run sync:db',
  '   ```',
  '   This validates all foreign keys, updates [`public/nhs_exercise_database.json`](../public/nhs_exercise_database.json), regenerates this Markdown reference, and embeds the updated JSON directly into [`kinera_physiotools_standalone.html`](../kinera_physiotools_standalone.html) and [`public/kinera_physiotools_standalone.html`](../public/kinera_physiotools_standalone.html).',
  '2. **No-build standalone HTML workflow**: Open [`kinera_physiotools_standalone.html`](../kinera_physiotools_standalone.html) offline via `file://`, click **`載入 JSON / Load JSON`** to import your customised `.json` file, then click **`離線 HTML / Offline HTML`** to save a new self-contained copy with your database baked in.',
  '',
);

fs.writeFileSync(mdPath, `${mdLines.join('\n')}`, 'utf8');

function escapeJsonForScript(obj) {
  return JSON.stringify(obj).replace(/<\//g, '<\\/');
}

if (fs.existsSync(htmlPath)) {
  let html = fs.readFileSync(htmlPath, 'utf8');
  const exTagRe = /(<script id="nhs-exercise-db" type="application\/json">)[\s\S]*?(<\/script>)/;
  const poseTagRe = /(<script id="nhs-pose-db" type="application\/json">)[\s\S]*?(<\/script>)/;

  if (exTagRe.test(html) && poseTagRe.test(html)) {
    html = html.replace(exTagRe, `$1${escapeJsonForScript(db)}$2`);
    html = html.replace(poseTagRe, `$1${escapeJsonForScript(poses)}$2`);
    fs.writeFileSync(htmlPath, html, 'utf8');
    fs.copyFileSync(htmlPath, publicHtmlPath);
  }
}

console.log(
  `Synced NHS DB v${db.version}: ${Object.keys(db.sources).length} sources, ${db.protocols.length} protocols, ${db.exercises.length} exercises, ${Object.keys(poses).length} poses.`,
);
