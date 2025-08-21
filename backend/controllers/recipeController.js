const pool = require("../db");

exports.getAllRecipes = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const totalResult = await pool.query("SELECT COUNT(*) FROM recipes");
    const total = parseInt(totalResult.rows[0].count);

    const result = await pool.query(
      `SELECT * FROM recipes ORDER BY rating DESC NULLS LAST LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    res.json({
      page,
      limit,
      total,
      data: result.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.searchRecipes = async (req, res) => {
  try {
    const { title, cuisine, rating, total_time, calories } = req.query;
    let query = "SELECT * FROM recipes WHERE 1=1";
    const values = [];

    if (title) {
      values.push(`%${title}%`);
      query += ` AND title ILIKE $${values.length}`;
    }
    if (cuisine) {
      values.push(cuisine);
      query += ` AND cuisine = $${values.length}`;
    }
    if (rating) {
      const match = rating.match(/(>=|<=|=|>|<)(\d+(\.\d+)?)/);
      if (match) {
        const [, op, val] = match;
        values.push(parseFloat(val));
        query += ` AND rating ${op} $${values.length}`;
      }
    }
    if (total_time) {
      const match = total_time.match(/(>=|<=|=|>|<)(\d+)/);
      if (match) {
        const [, op, val] = match;
        values.push(parseInt(val));
        query += ` AND total_time ${op} $${values.length}`;
      }
    }
    if (calories) {
      const match = calories.match(/(>=|<=|=|>|<)(\d+)/);
      if (match) {
        const [, op, val] = match;
        query += ` AND CAST(nutrients->>'calories' AS INTEGER) ${op} $${values.length + 1}`;
        values.push(parseInt(val));
      }
    }

    const result = await pool.query(query, values);
    res.json({ data: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};
