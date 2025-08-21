// backend/scripts/loadData.js
const fs = require("fs");
const path = require("path");
const pool = require("../db"); // ✅ make sure path is correct

const filePath = path.join(__dirname, "../data/recipes.json");
const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));

(async function loadData() {
  try {
    for (const r of data) {
      await pool.query(
        `INSERT INTO recipes 
        (cuisine, title, rating, prep_time, cook_time, total_time, description, nutrients, serves)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [
          r.cuisine || null,
          r.title || null,
          isNaN(r.rating) ? null : r.rating,
          isNaN(r.prep_time) ? null : r.prep_time,
          isNaN(r.cook_time) ? null : r.cook_time,
          isNaN(r.total_time) ? null : r.total_time,
          r.description || null,
          JSON.stringify(r.nutrients || {}),
          r.serves || null,
        ]
      );
    }
    console.log("Data loaded!");
  } catch (err) {
    console.error(err);
  } finally {
    // ✅ pool.end only exists on Pool objects
    if (typeof pool.end === "function") {
      await pool.end();
    } else {
      console.log("pool.end not found! Check db export.");
    }
  }
})();
