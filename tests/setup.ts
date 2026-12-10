import fs from "fs";
import os from "os";
import path from "path";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "icrm-"));
process.env.APP_ENV = "development";
process.env.DATABASE_PATH = path.join(dir, "test.sqlite");
process.env.SESSION_SECRET = "test-secret";
process.env.CREDENTIALS_KEY = "test-credentials-key";
process.env.APP_URL = "http://localhost:3000";
