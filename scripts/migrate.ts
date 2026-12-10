import { appliedMigrations, getDb } from "../src/server/db";

getDb();
for (const row of appliedMigrations()) console.log(row.id);
