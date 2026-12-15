const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const db = new DatabaseSync(path.join(__dirname, "shopping.db"));

db.exec(fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8"));

const PRIORITY_ORDER = "CASE priority WHEN 'HIGH' THEN 1 WHEN 'MEDIUM' THEN 2 ELSE 3 END";

const statements = {
  all: db.prepare(`SELECT * FROM shopping_items ORDER BY ${PRIORITY_ORDER}, id`),
  byPriority: db.prepare(`SELECT * FROM shopping_items WHERE priority = ? ORDER BY ${PRIORITY_ORDER}, id`),
  byId: db.prepare("SELECT * FROM shopping_items WHERE id = ?"),
  insert: db.prepare("INSERT INTO shopping_items (item_name, priority) VALUES (?, ?)"),
  toggle: db.prepare(
    "UPDATE shopping_items SET purchased = CASE purchased WHEN 0 THEN 1 ELSE 0 END, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
  ),
  remove: db.prepare("DELETE FROM shopping_items WHERE id = ?"),
};

function getAll(priority) {
  return priority ? statements.byPriority.all(priority) : statements.all.all();
}

function getById(id) {
  return statements.byId.get(id);
}

function create(itemName, priority) {
  const result = statements.insert.run(itemName, priority);
  return getById(Number(result.lastInsertRowid));
}

function togglePurchased(id) {
  const item = getById(id);
  if (!item) return null;
  statements.toggle.run(id);
  return getById(id);
}

function remove(id) {
  const result = statements.remove.run(id);
  return result.changes > 0;
}

module.exports = { getAll, getById, create, togglePurchased, remove };
