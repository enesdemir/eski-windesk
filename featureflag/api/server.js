require("dotenv").config();
const express = require("express");
const session = require("express-session");
const { postgraphile } = require("postgraphile");
const { keycloak, memoryStore } = require("./auth/keycloak");
const cors = require("cors");

const app = express();
const port = process.env.PORT || 4000;
app.use(
  cors({
    origin: "*", // Allow all origins
    credentials: true,
  })
);

// Keycloak middleware
// app.use(keycloak.middleware());

// PostGraphile options
const postgraphileOptions = {
  watchPg: true, // Enable live reloading
  graphiql: true, // Enables the GraphiQL interface for testing
  enhanceGraphiql: true, // Better GraphiQL experience
  disableQueryLog: process.env.NODE_ENV === "production", // Disable logging in production
  allowExplain: true, // Allow `EXPLAIN` queries for debugging
  enableCors: true, // Enable CORS if needed
  dynamicJson: true, // JSON fields are exposed as native JSON in GraphQL
  ignoreRBAC: false, // Enforce PostgreSQL role-based access control
  ignoreIndexes: false, // Enforce index checks
  showErrorStack: "json", // Show error stack in JSON format
  extendedErrors: ["hint", "detail", "errcode"], // Additional error details
  appendPlugins: [require("@graphile-contrib/pg-simplify-inflector")], // Optional: Simplify field names
};

app.use(
  // keycloak.protect(),
  postgraphile(process.env.DATABASE_URL, "public", postgraphileOptions)
);

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
