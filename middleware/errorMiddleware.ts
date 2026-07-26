import { Request, Response, NextFunction } from 'express';

// Define a custom error interface extending the built-in Error 
// to allow attaching status codes (e.g. 404, 400) for API error handling.
export interface CustomError extends Error {
  statusCode?: number;
}

import { AppError } from '../utils/AppError';
export { AppError };

/**
 * Global Express Error Handling Middleware.
 * Registered at the bottom of the middleware stack to capture all unhandled errors.
 */
export const errorHandler = (
  err: CustomError,
  req: Request,
  res: Response,
  next: NextFunction
): Response | void => {
  // If response headers have already been sent, delegate to the default Express error handler
  // to avoid trying to send headers again and throwing a write after write error.
  if (res.headersSent) {
    return next(err);
  }

  // Default to 500 (Internal Server Error) if no specific status code was provided
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  // Log error info for monitoring and analytics
  console.error(`[Error] ${req.method} ${req.url} - Status: ${statusCode} - Message: ${message}`);
  if (err.stack && process.env.NODE_ENV !== 'production') {
    console.error(err.stack);
  }

  // Send a clean, standardized error response JSON
  return res.status(statusCode).json({
    success: false,
    // Avoid exposing internal implementation details for 500 errors to the client
    error: statusCode === 500 ? 'Server Error' : message,
    // Expose the raw stack trace only in local development
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};
