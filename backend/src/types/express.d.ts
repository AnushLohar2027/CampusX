// Adds the logged-in user ("actor") to Express's Request type.
import type { Actor } from '../modules/access/actor';

declare global {
  namespace Express {
    interface Request {
      actor?: Actor;
    }
  }
}
export {};
