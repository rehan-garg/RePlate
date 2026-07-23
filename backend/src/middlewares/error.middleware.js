import { ApiError } from "../utils/ApiError.js";

/**
 * @description Global error handler middleware for Express
 */
const errorHandler = (err, req, res, next) => {
  let error = err;

  // Check if error is not an instance of ApiError, if so wrap it
  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || 500;
    const message = error.message || "Internal Server Error";
    error = new ApiError(statusCode, message, error?.errors || [], err.stack);
  }

  const response = {
    ...error,
    message: error.message,
    ...(process.env.APP_ENV === "development" ? { stack: error.stack } : {}),
  };

  res.status(error.statusCode).json({
    success: false,
    message: response.message,
    errors: response.errors,
    ...(response.stack ? { stack: response.stack } : {}),
  });
};

export { errorHandler };
export default errorHandler;
