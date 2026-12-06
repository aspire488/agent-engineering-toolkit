import { createServer } from './app.js';
import { seedIfEmpty } from './scripts/seed.js';

try { process.loadEnvFile(); } catch { /* .env is optional */ }
const port = Number(process.env.PORT ?? 3000);
const server = createServer(process.env.DATABASE_PATH ?? './data/store.db');
const seeded = seedIfEmpty(server.db);
if (seeded) console.log(`Empty database: seeded ${seeded} SAMPLE orders (fictional store). Run "npm run seed" to reset.`);
server.listen(port, () => console.log(`Dashboard listening on http://localhost:${port}`));
