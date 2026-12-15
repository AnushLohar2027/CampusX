// server.ts - starts the API. The only file that listens on a port.
import { createApp } from './app';
import { env } from './config/env';
import { pool } from './config/db';
import { startEmailWorker } from './jobs/emailWorker';

const app = createApp();
const server = app.listen(env.PORT, () => {
  console.log(`CampusX API listening on http://localhost:${env.PORT}  (${env.NODE_ENV})`);
});
startEmailWorker();

// Graceful shutdown: finish in-flight requests, then close the database pool.
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    server.close(async () => { await pool.end(); process.exit(0); });
  });
}
