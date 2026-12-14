/* global use, db */
// MongoDB Playground
// Use Ctrl+Space inside a snippet or a string literal to trigger completions.

// The current database to use.
use("daily-nono");

// Find a document in a collection.
db.getCollection("puzzles").findOne({});
