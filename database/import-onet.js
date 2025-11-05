const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../backend/.env') });
const mongoose = require('mongoose');
const Skill = require('../backend/models/Skill');

function escapeRegex(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseCSV(content) {
  // very simple CSV parser (expects header row). For complex CSVs, switch to a library.
  const lines = content.split(/\r?\n/).filter(Boolean);
  if (lines.length === 0) return [];
  const headers = lines[0].split(',').map(h => h.trim());
  const out = [];
  for (let i = 1; i < lines.length; i++) {
    const row = lines[i];
    // naive split; works if fields don't contain commas. For more complex input, use a CSV lib.
    const cols = row.split(',');
    const obj = {};
    headers.forEach((h, idx) => (obj[h] = (cols[idx] || '').trim()));
    out.push(obj);
  }
  return out;
}

function coerceAliases(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val.filter(Boolean);
  // allow pipe or semicolon or comma separated
  return String(val).split(/\||;|,/).map(s => s.trim()).filter(Boolean);
}

function normalizeRecord(r, source) {
  // Try to map flexible field names into a common shape
  const keys = Object.keys(r).reduce((acc, k) => ({ ...acc, [k.toLowerCase()]: k }), {});
  const nameKey = keys.name || keys.skill || keys.preferredlabel || keys.label || keys.skillname;
  const idKey = keys.id || keys.onet || keys.onetid || keys.onet_code || keys.code;
  const aliasKey = keys.aliases || keys.altlabels || keys.synonyms || keys.alternativelabels;
  const categoryKey = keys.category || keys.type || keys.group;

  const name = nameKey ? String(r[nameKey]).trim() : undefined;
  const id = idKey ? String(r[idKey]).trim() : undefined;
  const aliases = coerceAliases(aliasKey ? r[aliasKey] : []);
  const category = categoryKey ? String(r[categoryKey]).trim() : undefined;

  if (!name || !id) return null;
  return { name, id, aliases, category };
}

async function upsertFromItems(items) {
  let created = 0;
  let updated = 0;
  let aliasAdded = 0;

  for (const item of items) {
    const nameRegex = new RegExp(`^${escapeRegex(item.name)}$`, 'i');
    let skill = await Skill.findOne({ skillName: nameRegex });

    if (!skill && item.aliases.length) {
      const aliasRegexes = item.aliases.map(a => new RegExp(`^${escapeRegex(a)}$`, 'i'));
      skill = await Skill.findOne({
        $or: [
          { skillName: { $in: aliasRegexes } },
          { aliases: { $in: [nameRegex, ...aliasRegexes] } },
        ],
      });
    }

    if (!skill) {
      // create a new skill with minimal defaults
      const doc = new Skill({
        skillName: item.name,
        category: item.category || 'Technical',
        aliases: item.aliases,
        externalIds: { onet: item.id },
        difficulty: 'Beginner',
      });
      await doc.save();
      created++;
      continue;
    }

    // update existing
    let changed = false;
    if (!skill.externalIds) skill.externalIds = {};
    if (skill.externalIds.onet !== item.id) {
      skill.externalIds.onet = item.id;
      changed = true;
    }
    // merge aliases
    const existingAliases = new Set((skill.aliases || []).map(a => a.toLowerCase()))
    for (const a of item.aliases) {
      const al = String(a).trim();
      if (!al) continue;
      if (!existingAliases.has(al.toLowerCase()) && al.toLowerCase() !== String(skill.skillName).toLowerCase()) {
        skill.aliases = skill.aliases || [];
        skill.aliases.push(al);
        existingAliases.add(al.toLowerCase());
        aliasAdded++;
        changed = true;
      }
    }
    if (changed) {
      await skill.save();
      updated++;
    }
  }

  return { created, updated, aliasAdded };
}

async function run() {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/skill-career-mapper';
    await mongoose.connect(mongoURI);

    const argFileIdx = process.argv.findIndex(a => a === '--file');
    const filePath = argFileIdx !== -1 ? process.argv[argFileIdx + 1] : null;
    if (!filePath) {
      console.error('Usage: node database/import-onet.js --file <path-to-ONET-skills.(json|csv)>');
      process.exit(1);
    }

    const abs = path.isAbsolute(filePath) ? filePath : path.join(process.cwd(), filePath);
    if (!fs.existsSync(abs)) {
      console.error('Input file not found:', abs);
      process.exit(1);
    }

    const raw = fs.readFileSync(abs, 'utf8');
    const ext = path.extname(abs).toLowerCase();
    let rows;
    if (ext === '.json') {
      const data = JSON.parse(raw);
      rows = Array.isArray(data) ? data : data.items || [];
    } else if (ext === '.csv') {
      rows = parseCSV(raw);
    } else {
      console.error('Unsupported file type. Provide JSON or CSV.');
      process.exit(1);
    }

    const items = rows.map(r => normalizeRecord(r, 'onet')).filter(Boolean);
    console.log(`Loaded ${items.length} O*NET skill items from ${abs}`);

    const { created, updated, aliasAdded } = await upsertFromItems(items);
    console.log(`\nO*NET import complete: created=${created}, updated=${updated}, aliases_added=${aliasAdded}`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('O*NET import failed:', err);
    try { await mongoose.disconnect(); } catch {}
    process.exit(1);
  }
}

if (require.main === module) {
  run();
}
