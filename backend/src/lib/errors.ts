// errors.ts - one error type for "expected" failures. The error handler turns it into a JSON
// response with the right HTTP status. Anything else becomes a generic 500.
export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
  }
  static badRequest(message: string, details?: unknown) { return new AppError(400, 'BAD_REQUEST', message, details); }
  static unauthorized(message = 'Authentication required') { return new AppError(401, 'UNAUTHORIZED', message); }
  static forbidden(message = 'You do not have permission to do this') { return new AppError(403, 'FORBIDDEN', message); }
  static notFound(message = 'Not found') { return new AppError(404, 'NOT_FOUND', message); }
  static tooMany(message = 'Too many requests, try again later') { return new AppError(429, 'TOO_MANY_REQUESTS', message); }
}
