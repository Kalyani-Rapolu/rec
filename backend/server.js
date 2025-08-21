const express = require("express");
const bodyParser = require("body-parser");
require("dotenv").config();

const recipeRoutes = require("./routes/recipeRoutes");

const app = express();
app.use(bodyParser.json());

app.use("/api/recipes", recipeRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
