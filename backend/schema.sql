CREATE TABLE IF NOT EXISTS recipes (
  id SERIAL PRIMARY KEY,
  cuisine VARCHAR,
  title VARCHAR,
  rating REAL,
  prep_time INT,
  cook_time INT,
  total_time INT,
  description TEXT,
  nutrients JSONB,
  serves VARCHAR,
  calories INT
);
