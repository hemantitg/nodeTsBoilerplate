/**
 * Custom application error class that extends the standard Error.
 * Automatically associates an HTTP status code with the thrown error.
 */
export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string
  ) {
    super(message);
    // Restore prototype chain explicitly to ensure instanceof works correctly
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
