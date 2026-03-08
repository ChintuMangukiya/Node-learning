// Custom Error class
// Use this to throw errors with specific HTTP status codes
// These are caught by asyncHandler and sent to errorMiddleware

class ApiError extends Error {
    constructor(statusCode, message, errors = []) {
      super(message);
      this.statusCode = statusCode;
      this.success = false;
      this.errors = errors; // optional array of validation errors
  
      // Capture stack trace (excludes constructor from trace)
      Error.captureStackTrace(this, this.constructor);
    }
  }
  
  module.exports = ApiError;
  
  /*
    Usage in service:
    throw new ApiError(404, 'User not found');
    throw new ApiError(400, 'Invalid input', ['email is required']);
    throw new ApiError(401, 'Unauthorized');
    throw new ApiError(403, 'Forbidden');
    throw new ApiError(409, 'Email already exists');
  */