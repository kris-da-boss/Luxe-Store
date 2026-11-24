// Express 4 does not catch errors from async functions by itself.
// This wrapper sends any error to our error handler instead of crashing.
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export default asyncHandler;
