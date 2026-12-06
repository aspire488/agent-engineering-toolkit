import { createServer } from './app.js';

try { process.loadEnvFile(); } catch { /* .env is optional */ }
const port = Number(process.env.PORT ?? 3000);
createServer(process.env.DATABASE_PATH ?? './data/inventory.db').listen(port, () => {
  console.log(`Stockroom listening on http://localhost:${port}`);
});
