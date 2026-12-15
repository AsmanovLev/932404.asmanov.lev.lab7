const express = require("express");
const crypto = require("node:crypto");
const path = require("node:path");

const app = express();
const PORT = process.env.PORT || 3000;
const PUBLIC = path.join(__dirname, "public");

app.use(express.static(PUBLIC));

app.get("/", (req, res) => res.sendFile(path.join(PUBLIC, "index.html")));
app.get("/about", (req, res) => res.sendFile(path.join(PUBLIC, "about.html")));

app.get("/api/uuid", (req, res) => {
  const raw = req.query.count === undefined ? "1" : String(req.query.count);
  const count = Number(raw);

  if (!Number.isInteger(count) || count < 1 || count > 10) {
    return res.status(400).json({ error: "count must be an integer from 1 to 10" });
  }

  const uuids = Array.from({ length: count }, () => crypto.randomUUID());
  res.json({ count, uuids });
});

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
