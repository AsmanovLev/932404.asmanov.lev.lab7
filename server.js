const express = require("express");
const path = require("node:path");
const store = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;
const PUBLIC = path.join(__dirname, "public");
const PRIORITIES = ["LOW", "MEDIUM", "HIGH"];

app.use(express.json());
app.use(express.static(PUBLIC));

app.get("/", (req, res) => res.sendFile(path.join(PUBLIC, "index.html")));
app.get("/about", (req, res) => res.sendFile(path.join(PUBLIC, "about.html")));

function parsePriority(value) {
  return typeof value === "string" ? value.trim().toUpperCase() : "";
}

app.get("/api/shopping", (req, res) => {
  const priority = req.query.priority === undefined ? null : parsePriority(String(req.query.priority));

  if (priority !== null && !PRIORITIES.includes(priority)) {
    return res.status(400).json({ error: "Unknown priority" });
  }

  res.json(store.getAll(priority));
});

app.post("/api/shopping", (req, res) => {
  const { item_name, priority } = req.body ?? {};

  if (typeof item_name !== "string" || item_name.trim() === "") {
    return res.status(400).json({ error: "item_name is required" });
  }

  const normalizedPriority = priority === undefined ? "MEDIUM" : parsePriority(priority);
  if (!PRIORITIES.includes(normalizedPriority)) {
    return res.status(400).json({ error: "Unknown priority" });
  }

  res.status(201).json(store.create(item_name.trim(), normalizedPriority));
});

app.patch("/api/shopping/:id", (req, res) => {
  const item = store.togglePurchased(Number(req.params.id));
  if (!item) {
    return res.status(404).json({ error: "Not found" });
  }
  res.json(item);
});

app.delete("/api/shopping/:id", (req, res) => {
  const removed = store.remove(Number(req.params.id));
  if (!removed) {
    return res.status(404).json({ error: "Not found" });
  }
  res.status(204).end();
});

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
