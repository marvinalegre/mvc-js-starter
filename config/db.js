import Database from "better-sqlite3";
import config from "./index.js";

const db = new Database(`./database/${config.db}`);
db.pragma("journal_mode = WAL");

export default db;
