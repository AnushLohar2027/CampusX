// emailWorker.ts - every 15 seconds, sends emails waiting in the outbox and retries failures.
// Stage 7 adds the reminder jobs (deadlines, low attendance) next to this file.
import { flushOutbox } from '../modules/notifications/email.service';

export function startEmailWorker() {
  const timer = setInterval(() => {
    flushOutbox().catch((err) => console.error('email worker error', err));
  }, 15_000);
  timer.unref(); // does not keep the process alive on its own
  return timer;
}
