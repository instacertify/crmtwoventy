import { seed } from "../src/server/seed";

seed().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
