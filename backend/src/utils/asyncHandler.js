/**
 * @description A high-order function wrapper to eliminate repetitive try-catch blocks in async express controller handlers.
 * Supports both Promise-based resolution and standard functional returns.
 */
const asyncHandler = (requestHandler) => {
  return (req, res, next) => {
    Promise.resolve(requestHandler(req, res, next)).catch((err) => next(err));
  };
};

export { asyncHandler };
