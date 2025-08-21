require('dotenv').config();
const fs = require('fs');
const path = require('path');
const db = require('./db');

function toNumberOrNull(v) {
  if (v === null || v === undefined) return null;
  if (typeof v === 'number') {
    if (Number.isNaN(v)) return null;
    return v;
  }
  if (typeof v === 'string') {
    const trimmed = v.trim();
    if (trimmed.toLowerCase() === 'nan' || trimmed === '') return null;
    const n = Number(trimmed);
    return Number.isNaN(n) ? null : n;
  }
  return null;
}

function parseCalories(calStr) {
  if (!calStr && typeof calStr !== 'string') return null;
  // extract numeric part (e.g., "389 kcal" -> 389)
  const s = String(calStr);
  const m = s.match(/(-?\d+(\.\d+)?)/);
  if (!m) return null;
  const val = Number(m[1]);
  return Number.isNaN(val) ? null : Math.round(val);
}

async function createSchema() {
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await db.query(schema);
  console.log('Schema ensured.');
}

async function seed() {
  await createSchema();

  const filePath = path.join(__dirname, 'data', 'recipes.json');
  if (!fs.existsSync(filePath)) {
    console.error('data/recipes.json not found. Put the provided JSON file at backend/data/recipes.json');
    process.exit(1);
  }

  const raw = fs.readFileSync(filePath, 'utf8');
  let arr;
  try {
    arr = JSON.parse(raw);
    if (!Array.isArray(arr)) {
      console.error('Expected an array of recipes in data/recipes.json');
      process.exit(1);
    }
  } catch (err) {
    console.error('Invalid JSON in data/recipes.json', err);
    process.exit(1);
  }

  console.log(`Seeding ${arr.length} recipes...`);

  for (const rec of arr) {
    const cuisine = rec.cuisine || null;
    const title = rec.title || null;
    const rating = toNumberOrNull(rec.rating);
    const prep_time = toNumberOrNull(rec.prep_time);
    const cook_time = toNumberOrNull(rec.cook_time);
    const total_time = toNumberOrNull(rec.total_time);
    const description = rec.description || null;
    const nutrients = rec.nutrients || null;
    const serves = rec.serves || null;
    const calories = nutrients ? parseCalories(nutrients.calories) : null;

    const sql = `
      INSERT INTO recipes (cuisine, title, rating, prep_time, cook_time, total_time, description, nutrients, serves, calories)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      ON CONFLICT DO NOTHING
      RETURNING id
    `;
    const params = [cuisine, title, rating, prep_time, cook_time, total_time, description, nutrients, serves, calories];
    try {
      await db.query(sql, params);
    } catch (err) {
      console.error('Insert error for title:', title, err.message);
    }
  }

  console.log('Seeding complete.');
  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
