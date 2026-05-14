export class ApiError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export function asyncHandler<T extends (...args: never[]) => Promise<unknown>>(fn: T) {
  return (req: Parameters<T>[0], res: Parameters<T>[1], next: Parameters<T>[2]) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
