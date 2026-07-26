# Global Error Handling Guide

This document describes the design, implementation, and utilization of the centralized error handling system in this project.

---

## 1. Why Centralized Error Handling?

In standard Node.js/Express applications, error handling is often scattered. Developers write repetitive `try/catch` blocks inside every route controller, formatting and returning status codes manually. This leads to:
* **Inconsistent Responses**: Different endpoints return different error response payloads (some return string messages, some return nested objects).
* **Leaked Internals**: Unhandled database exceptions or internal stack traces might be exposed to the client, posing a security risk.
* **Process Crashes**: Unhandled promise rejections can crash the Node.js application process.
* **Code Bloat**: Repetitive error-handling boilerplate in controllers.

**Our Solution**: A centralized pattern utilizing an **async wrapper** (`asyncHandler`) and a **global error middleware** (`errorHandler`).

---

## 2. Architecture & Flow

The lifecycle of an error propagation in this project follows this flow:

```mermaid
graph TD
    A[Client Request] --> B[Express Router]
    B --> C[Controller Action inside asyncHandler]
    C -->|Success| D[Send 200/201 Response to Client]
    C -->|Async Exception/Reject| E[asyncHandler catches error]
    E -->|next err| F[Global errorHandler Middleware]
    F -->|Development Env| G[Response 500/Custom + Stack Trace]
    F -->|Production Env| H[Response 500/Custom without Stack Trace]
    G --> I[Client JSON Error Envelope]
    H --> I
```

---

## 3. Core Components

### A. The Asynchronous Handler Wrapper (`middleware/asyncHandler.ts`)
Express does not natively support catching rejected promises from asynchronous handlers. The `asyncHandler` is a higher-order function that wraps async controllers, resolving their promises and automatically passing any errors to `next()`:

```typescript
export const asyncHandler = (fn: (req: Request, res: Response, next: NextFunction) => Promise<any>): RequestHandler => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
```
* **Usage**: Wrap your controller functions in the router file or within the controller export itself.

### B. The Global Error Middleware (`middleware/errorMiddleware.ts`)
Registered as the final middleware in [server.ts](file:///c:/Development/nodemvp/server.ts), this handles formatting and responding to all errors:

```typescript
export const errorHandler = (
  err: CustomError,
  req: Request,
  res: Response,
  next: NextFunction
): Response | void => {
  // If response headers are already sent, delegate to Express's built-in error handler
  if (res.headersSent) {
    return next(err);
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  // Log error console details
  console.error(`[Error] ${req.method} ${req.url} - Status: ${statusCode} - Message: ${message}`);
  if (err.stack && process.env.NODE_ENV !== 'production') {
    console.error(err.stack);
  }

  // Uniform JSON response format
  return res.status(statusCode).json({
    success: false,
    error: statusCode === 500 ? 'Server Error' : message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};
```

### C. The AppError Class (`utils/AppError.ts`)
To make custom API errors cleaner, more type-safe, and easier to scale, we use a dedicated `AppError` class extending `Error`. It is defined in [utils/AppError.ts](file:///c:/Development/nodemvp/utils/AppError.ts) and re-exported from `middleware/errorMiddleware.ts` for convenience. It automatically captures the provided HTTP status code:

```typescript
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
```

---

## 4. How to Use It in Development

### 1. Simple Throwing
Since our controllers are wrapped in `asyncHandler`, you can throw errors synchronously or asynchronously directly in your business logic. You do not need `try/catch` blocks:

```typescript
// Inside an async controller
const order = await Order.findById(req.params.id);
if (!order) {
  throw new Error('Order not found'); // Automatic 500 error returned cleanly
}
```

### 2. Specifying Custom Status Codes (e.g. 404, 400, 403)
To return a specific HTTP status code, simply instantiate and throw an `AppError` with the status code and message:

```typescript
import { AppError } from '../middleware/errorMiddleware';

export const getOrderDetails = asyncHandler(async (req: Request, res: Response) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new AppError(404, 'Order not found'); // The error handler will parse this and return a 404
  }
  
  res.status(200).json({ success: true, data: order });
});
```

---

## 5. Security & Production Considerations

* **Stack Trace Masking**: In development (`NODE_ENV=development`), the error response includes the stack trace (`stack`) for debugging. In production (`NODE_ENV=production`), this property is omitted.
* **Error Message Sanitization**: For `500` status codes, the response text is replaced with a generic `'Server Error'` message to prevent revealing internal database schemas, hostnames, or API keys to external users.
